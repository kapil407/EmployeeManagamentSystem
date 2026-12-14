import store, { persistor } from "../Redux/store.js";
import { clearUser } from "../Redux/UserSlice.js";
import { clearEmployee } from "../Redux/EmployeeSlice.js";
import { clearManager } from "../Redux/ManagerSlice.js";
import { clearDepartment } from "../Redux/DepartmentSlice.js";
import { clearLeave } from "../Redux/LeaveSlice.js";

export async function signOutLocally() {
  for (const clear of [clearUser, clearEmployee, clearManager, clearDepartment, clearLeave]) {
    store.dispatch(clear());
  }
  await persistor.flush();
  window.history.replaceState(null, "", "/login");
  window.dispatchEvent(new PopStateEvent("popstate"));
}
