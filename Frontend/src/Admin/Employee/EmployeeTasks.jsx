import { FaTasks, FaCheckCircle, FaClock, FaRegCircle } from "react-icons/fa";
import { LuClipboardPlus, LuSearch } from "react-icons/lu";

import { useState } from "react";
import { useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import TaskDialog from "../../Tasks/TaskDialog";
import TaskListMessage from "../../Tasks/TaskListMessage";
import { formatTaskDate, priorities, taskStatuses } from "../../Tasks/taskApi";
import useTasks from "../../Tasks/useTasks";

const EmployeeTasks = () => {
  const { id } = useParams();
  const user = useSelector((state) => state.user.user);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [taskId, setTaskId] = useState(null);
  const [notice, setNotice] = useState("");
  const list = useTasks("/get-all-tasks", id);
  const { tasks } = list;
  const completed = tasks.filter((task) => task.status === "Completed").length;
  const inProgress = tasks.filter((task) => task.status === "In Progress").length;
  const pending = tasks.filter((task) => task.status === "Pending").length;
  const percentage = (count) => tasks.length ? Math.round((count / tasks.length) * 100) : 0;
  const query = search.trim().toLowerCase();
  const visibleTasks = tasks.filter((task) =>
    (!status || task.status === status || (status === "Overdue" && task.isOverdue)) &&
    (!priority || task.priority === priority) &&
    [task.title, task.description].some((value) => value?.toLowerCase().includes(query))
  );
  return (
    <>
      <div className="w-screen h-full pt-1.5">
        <div className="flex gap-5 w-full h-full flex-wrap px-2">
          <div className="task-glass flex w-[24%] items-center justify-center gap-6 text-white">
            <FaTasks
              size={50}
              className="text-blue-600 bg-blue-400 p-2 rounded-xl "
            />
            <div>
              <h1 className="text-xl font-bold">Total Tasks</h1>
              <div className="flex items-center gap-4">
                {" "}
                <h1 className="font-bold text-2xl">{tasks.length}</h1>
                <h1 className="font-semibold">Assigned </h1>
              </div>
            </div>
          </div>
          <div className="task-glass flex h-[25%] w-[24%] items-center justify-center gap-6 text-white">
            <FaCheckCircle
              size={50}
              className="bg-green-200 text-green-600 rounded-xl p-2"
            />
            <div>
              <h1 className="text-xl font-bold">Compeleted</h1>
              <div className="flex items-center gap-4">
                <h1 className="font-bold text-2xl">{completed}</h1>
                <h1 className="font-semibold">{percentage(completed)}%</h1>
              </div>
            </div>
          </div>
          <div className="task-glass flex h-[25%] w-[24%] items-center justify-center gap-6 text-white">
            <FaClock
              size={50}
              className="bg-yellow-200 p-2 rounded-xl text-yellow-600"
            />
            <div>
              <h1 className="text-xl font-bold">In Progress</h1>
              <div className="flex items-center gap-4">
                <h1 className="font-bold text-2xl">{inProgress}</h1>
                <h1 className="font-semibold">{percentage(inProgress)}%</h1>
              </div>
            </div>
          </div>
          <div className="task-glass flex h-[25%] w-[24%] items-center justify-center gap-6 text-white">
            <FaRegCircle
              size={50}
              className="text-gray-600 bg-gray-200 p-2 rounded-xl"
            />
            <div>
              <h1 className="text-xl font-bold">To Do</h1>
              <div className="flex items-center gap-4">
                {" "}
                <h1 className="font-bold text-2xl">{pending}</h1>
                <h1 className="font-semibold">{percentage(pending)}%</h1>
              </div>
            </div>
          </div>
        </div>
        <div className="task-glass m-2 flex flex-col justify-between p-2 text-white">
          <div className="flex w-full justify-between rounded-xl ">
            <div className="flex items-center gap-6 px-4  bg-white/5 backdrop-blur-xl border border-slate-600">
              <LuClipboardPlus size={35} />
              <div className="flex flex-col">
                <h1 className="text-xl font-bold text-cyan-400">
                  {" "}
                  Assigned Tasks
                </h1>
                <h1>Tasks assigned to this employee</h1>
              </div>
            </div>
            <div className=" flex   justify-evenly gap-4 items-center    w-[70%] ">
              <div className="flex items-center border backdrop-blur-xl border-slate-600  py-2 px-2 w-[50%]  gap-2 rounded-xl text-gray-400   font-semibold ">
                <LuSearch size={25} />
                <input
                  type="text"
                  placeholder="Search tasks"
                  aria-label="Search employee tasks"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  className="outline-none text-gray-200 font-semibold"
                />
              </div>
              <div className="   font-semibold items-center bg-white/5 backdrop-blur-xl border border-slate-600  justify-center py-2 px-6 text-gray-500 rounded-xl">
                <select aria-label="Status" value={status} onChange={(event) => setStatus(event.target.value)} className="outline-none">
                  <option value="">All Status</option>
                  {taskStatuses.map((value) => <option key={value}>{value}</option>)}
                </select>
              </div>
              <div className="text-gray-500 bg-white/5 backdrop-blur-xl border border-slate-600 font-semibold border border-slate-600 px-8 flex  items-center justify-center py-2 rounded-xl ">
                <select aria-label="Priority" value={priority} onChange={(event) => setPriority(event.target.value)} className="outline-none">
                  <option value="">All Priority</option>
                  {priorities.map((value) => <option key={value}>{value}</option>)}
                </select>
              </div>
            </div>
          </div>
          <div className="flex flex-col  w-full h-70 gap-2 mt-1 overflow-hidden">
            <div className="flex bg-white/5 backdrop-blur-xl border border-slate-600  justify-between w-full  py-2 px-2">
              <span className="w-[5%] text-center  ">Sr. No.</span>
              <span className="w-[50%] text-center   mx-4">Tasks</span>
              <span className="w-[10%] text-center ">Periority</span>
              <span className="w-[15%] text-center  ">Due Date</span>
              <span className="w-[10%] text-center ">Status</span>
              <span className="w-[10%] text-center ">Progress</span>
            </div>
            <div className="h-full overflow-auto custom-scrollbar space-y-1">
              {notice && <p role="status" className="text-sm text-green-300">{notice}</p>}
              <TaskListMessage {...list} empty={!visibleTasks.length} />
              {visibleTasks.map((task, index) => (
                <button type="button" key={task._id} onClick={() => setTaskId(task._id)} className="task-glass flex w-full px-2 py-1 transition-colors hover:border-cyan-500/50 hover:bg-white/10">
                  <span className="w-[5%] text-center">{index + 1}.</span>
                  <span className="flex w-[50%] flex-col text-center mx-4">
                    {task.title}
                    <span className="text-gray-400">{task.description}</span>
                  </span>
                  <span className="w-[10%] text-center">{task.priority}</span>
                  <span className="w-[15%] text-center">{formatTaskDate(task.dueDate)}</span>
                  <span className="w-[10%] text-center">{task.status}</span>
                  <span className="w-[10%] text-center">{task.progress}%</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
      {taskId && <TaskDialog taskId={taskId} user={user} onClose={() => setTaskId(null)} onSaved={(message) => {
        setNotice(message);
        list.reload();
        setTaskId(null);
      }} />}
    </>
  );
};
export default EmployeeTasks;
