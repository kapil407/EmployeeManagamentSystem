import Session from "../Models/Session.js";
import User from "../Models/User.js";
import { generateTokens, hashToken, REFRESH_MS, verifyToken } from "../Utils/GenerateTokens.js";
import { setAuthCookies } from "../Utils/SetAutheCookies.js";

export default async function refreshSession(req, res) {
  // A losing concurrent request must never clear the winner's cookies.
  const reject = () => res.status(401).json({
    success: false, message: "Session expired. Please sign in again.",
  });

  try {
    const token = req.cookies?.refreshToken;
    const claims = verifyToken(token, "refresh");
    if (!claims) return reject();

    const user = await User.findById(claims.userId).select("role");
    if (!user) return reject();

    const { accessToken, refreshToken } = generateTokens(user, claims.sessionId);
    // Compare and replace in one write so a refresh token can only be used once.
    const result = await Session.updateOne(
      {
        sessionId: claims.sessionId,
        user: user._id,
        refreshHash: hashToken(token),
        expiresAt: { $gt: new Date() },
      },
      {
        $set: {
          refreshHash: hashToken(refreshToken),
          expiresAt: new Date(Date.now() + REFRESH_MS),
        },
      },
    );
    if (!result.modifiedCount) return reject();

    setAuthCookies(res, accessToken, refreshToken);
    return res.json({ success: true });
  } catch {
    return res.status(500).json({ success: false, message: "Session refresh failed" });
  }
}
