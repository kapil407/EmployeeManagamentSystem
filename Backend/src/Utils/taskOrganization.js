import User from "../Models/User.js";

export async function getTaskOrganization(user) {
  if (user.role === "ADMIN") return user._id;
  if (user.admin) return user.admin;
  if (user.role !== "EMPLOYEE" || !user.manager) return null;

  const manager = await User.findOne({ _id: user.manager, role: "MANAGER" })
    .select("admin")
    .lean();
  return manager?.admin ?? null;
}

export function taskTeamMemberScope(manager, admin) {
  return { role: "EMPLOYEE", manager, admin: { $in: [admin, null] } };
}

export async function taskAssigneeScope(user, admin) {
  if (user.role === "MANAGER") return taskTeamMemberScope(user._id, admin);

  const managers = await User.find({ role: "MANAGER", admin }).select("_id").lean();
  return {
    $or: [
      { role: { $in: ["MANAGER", "EMPLOYEE"] }, admin },
      { role: "EMPLOYEE", admin: null, manager: { $in: managers.map(({ _id }) => _id) } },
    ],
  };
}
