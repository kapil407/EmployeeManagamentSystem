import express from "express";
import { getAnnouncements, markAnnouncementRead, publishAnnouncement } from "../Controller/Announcements.js";
import Authorization from "../Middleware/Authorization.js";
import isVerify from "../Middleware/isVerify.js";

const router = express.Router();
const canRead = Authorization("ADMIN", "MANAGER", "EMPLOYEE");

router.get("/", isVerify, canRead, getAnnouncements);
router.post("/", isVerify, Authorization("ADMIN", "MANAGER"), publishAnnouncement);
router.patch("/:id/read", isVerify, canRead, markAnnouncementRead);

export default router;
