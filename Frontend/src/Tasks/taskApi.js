import axios from "axios";
import { API_END_POINT } from "../constant";

export const taskApi = axios.create({
  baseURL: `${API_END_POINT}/api/tasks`,
  withCredentials: true,
});

export const priorities = ["Low", "Medium", "High", "Urgent"];
export const taskStatuses = ["Pending", "In Progress", "Under Review", "Revision Required", "Completed", "Overdue"];

export function taskError(error, fallback) {
  return error.response?.data?.message || fallback;
}

export function personName(person) {
  return [person?.name, person?.lastName].filter(Boolean).join(" ") || "Unavailable";
}

export function formatTaskDate(date) {
  return date ? new Date(date).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }) : "—";
}
