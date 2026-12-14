import Attendance from "../../Models/Attendance.js";
import EmployeeNotificationState from "../../Models/EmployeeNotificationState.js";
import Leave from "../../Models/Leave.js";
import Notification from "../../Models/Notification.js";
import Task from "../../Models/Tasks.js";
import { getTaskOrganization } from "../../Utils/taskOrganization.js";
import { listReceivedAnnouncements, markAnnouncementsRead } from "../Announcements.js";

const storedScope = (user) => ({ recipient: user._id, type: { $ne: "Announcement" } });
const dayLabel = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" });

async function loadInbox(user) {
  const admin = await getTaskOrganization(user);
  const [tasks, leave, attendance, announcements, stored, states] = await Promise.all([
    admin ? Task.find({ assignedTo: user._id, admin })
      .select("title status createdAt reviewedAt reviewRemark notificationReadAt").lean() : [],
    Leave.find({ employee: user._id, status: { $in: ["Approved", "Rejected"] } })
      .select("leaveType startDate endDate status reviewedAt updatedAt createdAt").lean(),
    Attendance.find({ employee: user._id, date: { $lte: new Date() }, status: { $in: ["Present", "Absent", "Half-Day", "On Leave"] } })
      .select("date status checkOut updatedAt").lean(),
    listReceivedAnnouncements(user, admin),
    Notification.find(storedScope(user)).select("title message type isRead createdAt referenceId referenceModel").lean(),
    EmployeeNotificationState.find({ employee: user._id }).select("key readAt dismissedAt").lean(),
  ]);

  const items = [];
  for (const task of tasks) {
    items.push({
      key: `task:${task._id}`, type: "task", title: "New task assigned", message: task.title,
      createdAt: task.createdAt, referenceId: task._id, isRead: Boolean(task.notificationReadAt),
    });

    if (task.reviewedAt && ["Completed", "Revision Required"].includes(task.status)) {
      items.push({
        key: `review:${task._id}:${task.reviewedAt.getTime()}`, type: "task",
        title: task.status === "Completed" ? "Task approved" : "Task revision requested",
        message: task.reviewRemark ? `${task.title}: ${task.reviewRemark}` : task.title,
        createdAt: task.reviewedAt, referenceId: task._id,
      });
    }
  }

  for (const request of leave) {
    const decidedAt = request.reviewedAt ?? request.updatedAt ?? request.createdAt;
    items.push({
      key: `leave:${request._id}:${request.status}:${decidedAt.getTime()}`, type: "leave",
      title: `Leave ${request.status.toLowerCase()}`,
      message: `${request.leaveType} leave from ${dayLabel.format(request.startDate)} to ${dayLabel.format(request.endDate)}.`,
      createdAt: decidedAt,
    });
  }

  for (const record of attendance) {
    items.push({
      key: `attendance:${record._id}:${record.status}`, type: "attendance", title: "Attendance recorded",
      message: `${dayLabel.format(record.date)}: ${record.status}.`, createdAt: record.checkOut ?? record.updatedAt ?? record.date,
    });
  }

  for (const item of announcements) {
    items.push({
      key: `announcement:${item._id}`, type: "announcement", title: item.title, message: item.message,
      createdAt: item.createdAt, isRead: item.isRead,
    });
  }

  for (const item of stored) {
    items.push({
      key: `stored:${item._id}`, type: item.type.toLowerCase(), title: item.title, message: item.message,
      createdAt: item.createdAt, isRead: item.isRead,
      referenceId: item.referenceModel === "Task" ? item.referenceId : undefined,
    });
  }

  const stateByKey = new Map(states.map((state) => [state.key, state]));
  return {
    admin,
    items: items.filter(({ key }) => !stateByKey.get(key)?.dismissedAt)
      .map((item) => ({ ...item, isRead: Boolean(item.isRead || stateByKey.get(item.key)?.readAt) })),
  };
}

function updateState(user, key, fields) {
  return {
    filter: { employee: user._id, key },
    update: { $set: fields },
    upsert: true,
  };
}

async function markItemsRead(user, admin, items) {
  const announcements = [];
  const stored = [];
  const states = [];
  const readAt = new Date();
  for (const item of items) {
    if (item.isRead) continue;
    if (item.key.startsWith("announcement:")) announcements.push(item.key.slice("announcement:".length));
    else if (item.key.startsWith("stored:")) stored.push(item.key.slice("stored:".length));
    else states.push({ updateOne: updateState(user, item.key, { readAt }) });
  }

  await Promise.all([
    announcements.length ? markAnnouncementsRead(user, admin, announcements) : null,
    stored.length ? Notification.updateMany(
      { ...storedScope(user), _id: { $in: stored }, isRead: { $ne: true } },
      { $set: { isRead: true, readAt } },
      { timestamps: false },
    ) : null,
    states.length ? EmployeeNotificationState.bulkWrite(states, { ordered: false }) : null,
  ]);
}

export async function getEmployeeNotifications(req, res) {
  const { items } = await loadInbox(req.user);
  items.sort((first, second) => second.createdAt - first.createdAt || first.key.localeCompare(second.key));
  return res.json({ notifications: items });
}

export async function getEmployeeUnreadCount(req, res) {
  const { items } = await loadInbox(req.user);
  return res.json({ unread: items.filter(({ isRead }) => !isRead).length });
}

export async function readEmployeeNotifications(req, res) {
  const { admin, items } = await loadInbox(req.user);
  const key = req.params.key;
  const selected = key ? items.filter((item) => item.key === key) : items;
  await markItemsRead(req.user, admin, selected);
  return res.sendStatus(204);
}

export async function dismissEmployeeNotification(req, res) {
  const { items } = await loadInbox(req.user);
  if (items.some(({ key }) => key === req.params.key)) {
    const { filter, update, upsert } = updateState(req.user, req.params.key, { dismissedAt: new Date() });
    await EmployeeNotificationState.updateOne(filter, update, { upsert });
  }
  return res.sendStatus(204);
}
