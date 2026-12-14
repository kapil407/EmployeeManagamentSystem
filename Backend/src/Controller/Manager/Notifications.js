import mongoose from "mongoose";
import Leave from "../../Models/Leave.js";
import Task from "../../Models/Tasks.js";
import { countUnreadAnnouncements, listReceivedAnnouncements, setAnnouncementRead } from "../Announcements.js";

function notificationSources(user) {
  // Task and leave records are the notifications, so a successful create always appears here.
  return new Map([
    ["leave", {
      model: Leave,
      scope: { manager: user._id },
      fields: "name leaveType startDate endDate status createdAt",
      readField: "notificationReadAt",
    }],
    ["tasks", {
      model: Task,
      scope: { assignedTo: user._id, admin: user.admin, assignedBy: user.admin },
      fields: "title status dueDate createdAt",
      readField: "notificationReadAt",
    }],
  ]);
}

function unreadFilter(source) {
  return { ...source.scope, [source.readField]: null };
}

export async function getUnreadCounts(req, res) {
  const entries = await Promise.all([
    ...Array.from(notificationSources(req.user), async ([type, source]) => [
      type,
      await source.model.countDocuments(unreadFilter(source)),
    ]),
    countUnreadAnnouncements(req.user, req.user.admin).then((count) => ["announcement", count]),
  ]);
  res.json({ counts: Object.fromEntries(entries) });
}

export async function getNotifications(req, res) {
  if (req.params.type === "announcement") {
    const notifications = await listReceivedAnnouncements(req.user, req.user.admin);
    return res.json({ notifications });
  }
  const source = notificationSources(req.user).get(req.params.type);
  if (!source) return res.status(404).json({ message: "Notification category not found" });

  const records = await source.model.find(source.scope)
    .select(`${source.fields} ${source.readField}`)
    .sort({ createdAt: -1, _id: -1 })
    .lean();

  res.json({ notifications: records.map(({ [source.readField]: readAt, ...record }) => ({
    ...record,
    isRead: Boolean(readAt),
  })) });
}

export async function markNotificationRead(req, res) {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return res.status(404).json({ message: "Notification not found" });
  }
  if (req.params.type === "announcement") {
    await setAnnouncementRead(req.user, req.user.admin, req.params.id);
    return res.sendStatus(204);
  }
  const source = notificationSources(req.user).get(req.params.type);
  if (!source) {
    return res.status(404).json({ message: "Notification not found" });
  }

  await source.model.updateOne(
    { _id: req.params.id, ...unreadFilter(source) },
    { $set: { [source.readField]: new Date() } },
    { timestamps: false },
  );
  res.sendStatus(204);
}
