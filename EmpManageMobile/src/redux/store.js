import { configureStore } from "@reduxjs/toolkit";

import userReducer from "./UserSlice.js";
import departmentReducer from "./DepartmentSlice.js";
import managerReducer from "./ManagerSlice.js";
import employeeReducer from "./EmployeeSlice.js";
import leaveReducer from "./LeaveSlice.js";

import { persistStore, persistReducer } from "redux-persist";
import AsyncStorage from "@react-native-async-storage/async-storage";

const persistConfig = {
  key: "root",
  storage: AsyncStorage,
};

const persistedUserReducer = persistReducer(
  { ...persistConfig, key: "user", whitelist: ["user"] },
  userReducer
);

const persistedDepartmentReducer = persistReducer(
  { ...persistConfig, key: "department" },
  departmentReducer
);

const persistedManagerReducer = persistReducer(
  { ...persistConfig, key: "manager" },
  managerReducer
);

const persistedEmployeeReducer = persistReducer(
  { ...persistConfig, key: "employee" },
  employeeReducer
);

const persistedLeaveReducer = persistReducer(
  { ...persistConfig, key: "leave" },
  leaveReducer
);

const store = configureStore({
  reducer: {
    user: persistedUserReducer,
    department: persistedDepartmentReducer,
    manager: persistedManagerReducer,
    employee: persistedEmployeeReducer,
    leave: persistedLeaveReducer,
  },

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [
          "persist/PERSIST",
          "persist/REHYDRATE",
          "persist/PAUSE",
          "persist/PURGE",
          "persist/REGISTER",
          "persist/FLUSH",
        ],
      },
    }),
});

export const persistor = persistStore(store);

export default store;