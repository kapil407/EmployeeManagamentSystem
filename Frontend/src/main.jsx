import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";
import store, { persistor } from "./Redux/store.js";
import { PersistGate } from "redux-persist/integration/react";

import axios from "axios";
import { taskApi } from "./Tasks/taskApi.js";
import { installSessionRefresh } from "./Auth/session.js";
import { signOutLocally } from "./Auth/signOut.js";

installSessionRefresh(
  [axios, taskApi],
  () => store.getState().user.user?._id,
  signOutLocally,
);

createRoot(document.getElementById("root")).render(
  <Provider store={store}>
    <PersistGate loading={null} persistor={persistor}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </PersistGate>
  </Provider>
);