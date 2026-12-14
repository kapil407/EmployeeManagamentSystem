import { startSession } from "./Devices.js";
import { setAuthCookies } from "../../Utils/SetAutheCookies.js";
import User from "../../Models/User.js";
import bcrypt from "bcrypt";
import dotenv from "dotenv";
import validator from "validator";

dotenv.config();

const loginController = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "All fields are required",
        success: false,
      });
    }

    if (!validator.isEmail(email)) {
      return res.status(400).json({
        success: false,
        message: "Invalid email format",
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        message: "User not found",
        success: false,
      });
    }

    // Verify password
    const isMatched = await bcrypt.compare(password, user.password);

    if (!isMatched) {
      return res.status(400).json({
        message: "Password is incorrect",
        success: false,
      });
    }

    const tokens = await startSession(req, res, user);
    if (!tokens) return;

    setAuthCookies(res, tokens.accessToken, tokens.refreshToken);

    const safeUser = user.toObject();
    delete safeUser.password;
    delete safeUser.refreshTokens;
    return res.status(200).json({
      message: "Login successfully",
      user: safeUser,
      mode: tokens.mode,
      sessionId: tokens.sessionId,
      success: true,
    });
  } catch (error) {
    console.log("Login error:", error);

    return res.status(500).json({
      message: "Login error",
      success: false,
    });
  }
};

export default loginController;
