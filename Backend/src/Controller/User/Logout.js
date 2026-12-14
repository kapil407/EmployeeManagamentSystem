import { indiaDay } from "../../Utils/WorkDay.js";
import Session from "../../Models/Session.js";
import Attendance from "../../Models/Attendance.js";
import { verifyToken, hashToken } from "../../Utils/GenerateTokens.js";
import { clearAuthCookies } from "../../Utils/SetAutheCookies.js";
import { calculateAttendanceStatus } from "../../Utils/AttendenceTime.js";

const logOutController = async (req, res) => {
  try {
    let userId;
    let workSession = req.mode === 'WORK';
    if (req.method === "DELETE") {
      userId = req.userId;
      await Session.deleteMany({ user: userId });
    } else {
      const token = req.cookies?.refreshToken;
      const refresh = verifyToken(token, "refresh");
      const claims = refresh || verifyToken(req.cookies?.accessToken, "access");
      const session = claims && await Session.findOneAndDelete({
        sessionId: claims.sessionId,
        user: claims.userId,
        ...(refresh && { refreshHash: hashToken(token) }),
      });
      userId = session?.user;
      workSession = session?.mode === 'WORK' && session.workDate === indiaDay();
    }
    clearAuthCookies(res);

    if (userId && workSession) {
      const now = new Date();

      const date = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
      }).format(now);

      if (await Session.exists({ user: userId, mode: "WORK", workDate: date, expiresAt: { $gt: now } })) {
        return res.json({ message: "Logout successful", success: true });
      }
      const attendance = await Attendance.findOne({
        employee: userId,
        date,
      });

      if (attendance && attendance.checkIn && !attendance.checkOut) {
        const totalMilliseconds = now - new Date(attendance.checkIn);

        const workingHours = totalMilliseconds / (1000 * 60);

        attendance.checkOut = now;

        attendance.workingHours = Number(workingHours.toFixed(2));

        attendance.status = calculateAttendanceStatus(
          attendance.checkIn,
          attendance.checkOut,
          now,
        );

        await attendance.save();
      }
    }

    return res.status(200).json({
      message: "Logout successful",
      success: true,
    });
  } catch (error) {
    console.error("Logout error:", error);
    return res.status(500).json({
      message: "Logout failed",
      success: false,
    });
  }
};

export default logOutController;
