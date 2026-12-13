import axios from "axios";
import { API_END_POINT } from "../constants";

export const workApi = axios.create({ baseURL: API_END_POINT, withCredentials: true });

export function apiError(error, fallback) {
  return error.response?.data?.message || fallback;
}

export function personName(person) {
  return [person?.name, person?.lastName].filter(Boolean).join(" ") || "Unavailable";
}

export function displayDate(value) {
  return value ? new Date(value).toLocaleString("en-IN", {
    day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit",
  }) : "?";
}
