import { FaPlus, FaTasks } from "react-icons/fa";
import NavBarHandler from "../Home/PrivateNavbar";
import { motion } from "motion/react";
import { useState } from "react";
import { useSelector } from "react-redux";
import TaskDialog from "../Tasks/TaskDialog";
import TaskListMessage from "../Tasks/TaskListMessage";
import { formatTaskDate, personName } from "../Tasks/taskApi";
import useTasks from "../Tasks/useTasks";

const taskTabs = [
  { value: "", label: "All" },
  { value: "MANAGER", label: "Managers Tasks" },
  { value: "EMPLOYEE", label: "Employees Tasks" },
   
];

const Notification = () => {
  const user = useSelector((state) => state.user.user);
  const [assigneeRole, setAssigneeRole] = useState("");
  const [dialog, setDialog] = useState(null);
  const [notice, setNotice] = useState("");
  const list = useTasks("/get-all-tasks");
  const tasks = list.tasks.filter((task) => !assigneeRole || task.assignedTo?.role === assigneeRole);

  return (
    <>
      <main
        style={{
          backgroundImage: `url('/dashboard2.avif')`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
        className="h-screen w-screen overflow-hidden text-white"
      >
        <NavBarHandler />

        <header className="flex w-full items-center justify-between gap-3 px-2">
          <div className="mt-2">
            <h1 className="text-4xl font-bold text-cyan-400">Tasks</h1>
            <p className="font-semibold">
              View your recent notifications and announcements.
            </p>
          </div>
          <button type="button" onClick={() => setDialog({ id: null })} className="mr-2 flex shrink-0 items-center gap-2 rounded-xl border border-green-900 bg-green-600 px-3 py-2 font-semibold">
            <FaPlus aria-hidden="true" /> Add Task
          </button>
        </header>
        <div className="m-2 w-full  h-full ">
          <div className="flex gap-3">
            {taskTabs.map(({ value, label }) => (
              <motion.button
                key={value}
                type="button"
                aria-pressed={assigneeRole === value}
                onClick={() => setAssigneeRole(value)}
                className="border px-3 sm:px-8 font-bold rounded-t-xl bg-white/5 cursor-pointer border-slate-700 py-2 aria-pressed:border-cyan-500"
              >
                {label}
              </motion.button>
            ))}
          </div>
          <div className="border h-[72%] rounded-b-xl mt-0.5 mb-1 border-slate-700 px-3  py-3 gap-2 flex flex-col overflow-auto custom-scrollbar">
            {notice && <p role="status" className="px-2 text-sm text-green-300">{notice}</p>}
            <TaskListMessage {...list} empty={!tasks.length} />
            {tasks.map((task) => (
              <button key={task._id} type="button" onClick={() => setDialog({ id: task._id })} className="task-glass flex w-full items-center gap-4 px-2 py-1 text-left transition-colors hover:border-cyan-500/50 hover:bg-white/10">
                <FaTasks size={35} className="shrink-0 bg-purple-400 p-1 rounded-sm" />
                <span className="flex w-full flex-wrap items-center justify-between gap-2">
                  <span className="min-w-0">
                    <span className="block break-words text-xl font-bold">{task.title}</span>
                    <span className="block font-semibold text-gray-400">{personName(task.assignedTo)}</span>
                  </span>
                  <span className="text-sm">
                    <span className="block font-semibold text-cyan-300">{task.status} · {task.progress}%</span>
                    <span>Due {formatTaskDate(task.dueDate)}</span>
                  </span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </main>
      {dialog && <TaskDialog taskId={dialog.id} user={user} onClose={() => setDialog(null)} onSaved={(message) => {
        setNotice(message);
        list.reload();
        setDialog(null);
      }} />}
    </>
  );
};
export default Notification;
