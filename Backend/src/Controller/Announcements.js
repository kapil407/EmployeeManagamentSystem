import mongoose from "mongoose";
import Announcement from "../Models/Announcement.js";
import Notification from "../Models/Notification.js";
import User from "../Models/User.js";
import { getTaskOrganization, taskAssigneeScope } from "../Utils/taskOrganization.js";

const announcementFields = "title message audience senderName createdAt";

const legacyScope = (user) => ({ recipient: user._id, type: "Announcement" });
const receivedScope = (user, admin) => ({ admin, recipients: user._id });

export async function countUnreadAnnouncements(user, admin) {
  const [received, legacy] = await Promise.all([
    admin ? Announcement.countDocuments({ ...receivedScope(user, admin), readBy: { $ne: user._id } }) : 0,
    Notification.countDocuments({ ...legacyScope(user), isRead: { $ne: true } }),
  ]);
  return received + legacy;
}

export async function listReceivedAnnouncements(user, admin) {
  const [received, legacy] = await Promise.all([
    admin ? Announcement.find(receivedScope(user, admin)).select(`${announcementFields} readBy`).lean() : [],
    Notification.find(legacyScope(user)).select("title message createdAt isRead").lean(),
  ]);

  return [
    ...received.map(({ readBy, ...item }) => ({
      ...item,
      isRead: Boolean(readBy?.some((id) => String(id) === String(user._id))),
    })),
    ...legacy.map((item) => ({ ...item, isRead: Boolean(item.isRead) })),
  ].sort((first, second) => second.createdAt - first.createdAt || String(second._id).localeCompare(String(first._id)));
}

export async function setAnnouncementRead(user, admin, id) {
  if (admin) {
    const result = await Announcement.updateOne(
      { _id: id, ...receivedScope(user, admin) },
      { $addToSet: { readBy: user._id } },
      { timestamps: false },
    );
    if (result.matchedCount) return;
  }

  await Notification.updateOne(
    { _id: id, ...legacyScope(user), isRead: { $ne: true } },
    { $set: { isRead: true, readAt: new Date() } },
    { timestamps: false },
  );
}

export async function markAnnouncementsRead(user, admin, ids) {
  await Promise.all([
    admin ? Announcement.updateMany(
      { _id: { $in: ids }, ...receivedScope(user, admin), readBy: { $ne: user._id } },
      { $addToSet: { readBy: user._id } },
      { timestamps: false },
    ) : null,
    Notification.updateMany(
      { _id: { $in: ids }, ...legacyScope(user), isRead: { $ne: true } },
      { $set: { isRead: true, readAt: new Date() } },
      { timestamps: false },
    ),
  ]);
}

export async function getAnnouncements(req, res) {
  const user = req.user;
  const admin = await getTaskOrganization(user);
  const [received, published] = await Promise.all([
    listReceivedAnnouncements(user, admin),
    admin && user.role !== "EMPLOYEE"
      ? Announcement.find({ admin, sender: user._id }).select(announcementFields).sort({ createdAt: -1, _id: -1 }).lean()
      : [],
  ]);
  return res.json({ received, published });
}

export async function publishAnnouncement(req, res) {
  const user = req.user;
  const title = typeof req.body?.title === "string" ? req.body.title.trim() : "";
  const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
  if (!title || title.length > 120 || !message || message.length > 4000) {
    return res.status(400).json({ message: "Enter a title of up to 120 characters and a message of up to 4,000 characters." });
  }

  const admin = await getTaskOrganization(user);
  if (!admin) return res.status(403).json({ message: "Organization not found." });

  const scope = await taskAssigneeScope(user, admin);
  const recipients = await User.distinct("_id", scope);
  if (!recipients.length) {
    return res.status(400).json({ message: user.role === "MANAGER" ? "No employees are assigned to your team." : "No recipients in your organization." });
  }

  const announcement = await Announcement.create({
    admin,
    sender: user._id,
    senderName: [user.name, user.lastName].filter(Boolean).join(" "),
    audience: user.role === "ADMIN" ? "organization" : "team",
    title,
    message,
    recipients,
  });
  return res.status(201).json({ id: announcement._id, recipientCount: recipients.length });
}

export async function markAnnouncementRead(req, res) {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return res.status(404).json({ message: "Announcement not found." });
  }
  const user = req.user;
  await setAnnouncementRead(user, await getTaskOrganization(user), req.params.id);
  return res.sendStatus(204);
}

