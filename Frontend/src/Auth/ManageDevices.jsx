import { useState } from "react";
import axios from "axios";
import { FaDesktop } from "react-icons/fa";
import { motion } from "motion/react";
import { toast } from "react-toastify";
import { API_END_POINT } from "../constant.js";
import DeviceDialog from "./DeviceDialog.jsx";
import { signOutLocally } from "./signOut.js";

const url = API_END_POINT + "/sessions";

const styles = {
  employee: "gap-3 border border-slate-700 bg-white/5 px-2 py-1 text-left backdrop-blur-xl hover:bg-white/10",
  manager: "justify-center gap-2 bg-indigo-600 px-4 py-2 text-white hover:brightness-110",
  admin: "justify-center gap-2 border border-slate-600 bg-sky-300 px-2 py-2 text-sky-950 hover:brightness-110",
};

export default function ManageDevices({ variant = "admin" }) {
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(false);

  async function manage(id) {
    setBusy(true);
    try {
      if (id === "all") {
        if (!window.confirm("Sign out everywhere, including this device?")) return;
        await axios.delete(url);
        await signOutLocally();
        return;
      }
      if (id) {
        await axios.delete(url + "/" + id);
        toast.success("Device signed out");
      }
      const response = await axios.get(url);
      setData(response.data);
    } catch (error) {
      setData(null);
      toast.error(error.response?.data?.message || "Could not manage devices. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <motion.button
        type="button"
        aria-haspopup="dialog"
        onClick={() => manage()}
        disabled={busy}
        whileTap={{ scale: 1.02, boxShadow: "0 0 15px rgba(129, 140, 248, 0.5)" }}
        className={"flex  max-w-57 cursor-pointer items-center rounded-xl font-bold transition-colors disabled:cursor-wait " + styles[variant]}
      >
        {variant === "employee" ? (
          <>
            <FaDesktop size={45} className="shrink-0 rounded-xl bg-blue-500/15 p-2 text-blue-400" />
            <span className="flex flex-col">
              <span className="text-xl">Manage devices</span>
              <span className="text-xs text-slate-300">Review active sessions</span>
            </span>
          </>
        ) : (
          <><FaDesktop size={17} /> Manage devices</>
        )}
      </motion.button>
      {data && <DeviceDialog data={data} busy={busy} onClose={() => setData(null)}
        onSelect={manage} onAll={() => manage("all")} />}
    </>
  );
}
