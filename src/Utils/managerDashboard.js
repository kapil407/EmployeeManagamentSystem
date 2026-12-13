const dateFormat = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" });
const attendanceOrder = ["Absent", "Half-Day", "On Leave", "Not recorded", "Present"];

export function indiaDate(value = new Date()) {
  return dateFormat.format(value);
}

export function getTeamAttendanceToday(team, records, managerId, day) {
  const people = new Set(team.map(({ _id }) => String(_id)));
  const latest = new Map();
  for (const row of records) {
    const employee = String(row.employee?._id ?? row.employee);
    const manager = String(row.manager?._id ?? row.manager);
    const date = new Date(row.date ?? row.checkIn ?? NaN);
    if (manager !== String(managerId) || !people.has(employee) || !Number.isFinite(date.getTime()) || indiaDate(date) !== day) continue;

    const previous = latest.get(employee);
    const recordedAt = new Date(row.updatedAt ?? row.checkIn ?? date).getTime();
    if (!previous || recordedAt >= previous.recordedAt) latest.set(employee, { row, recordedAt });
  }

  const totals = Object.fromEntries(attendanceOrder.map((status) => [status, 0]));
  const rows = team.map((employee) => {
    const record = latest.get(String(employee._id))?.row;
    const status = record?.status === "In-Progress" ? "Present" : record?.status;
    const label = Object.hasOwn(totals, status) ? status : "Not recorded";
    totals[label] += 1;
    return { employee, status: label, checkIn: record?.checkIn };
  }).sort((first, second) => attendanceOrder.indexOf(first.status) - attendanceOrder.indexOf(second.status));
  return { rows, totals };
}
