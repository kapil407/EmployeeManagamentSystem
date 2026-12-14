import { FaPlus, FaSearch, FaTasks, FaClock, FaPlayCircle, FaCheckCircle } from "react-icons/fa";
import SideBar from "./SideBar"
import { motion } from "motion/react"
import { useState } from "react";
import { useSelector } from "react-redux";
import TaskDialog from "../Tasks/TaskDialog";
import TaskListMessage from "../Tasks/TaskListMessage";
import { formatTaskDate, personName } from "../Tasks/taskApi";
import useTasks from "../Tasks/useTasks";

const MyTaskComponent=()=>{

  const user = useSelector((state) => state.user.user);
  const [personal, setPersonal] = useState(false);
  const [search, setSearch] = useState("");
  const [dialog, setDialog] = useState(null);
  const [notice, setNotice] = useState("");
  const list = useTasks(personal ? "/get-my-tasks" : "/get-team-tasks");
  const { tasks } = list;
  const query = search.trim().toLowerCase();
  const visibleTasks = tasks.filter((task) => {
    const person = personal ? task.assignedBy : task.assignedTo;
    return [task.title, personName(person), person?.employeeId]
      .some((value) => value?.toLowerCase().includes(query));
  });

    return(
        <>
      <div 
      style={{
         backgroundImage: `url('/employeeSide2.webp')`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
      className="flex justify-between bg-slate-950 text-white h-screen w-screen">
        <SideBar />
        <motion.div
          initial={{
            opacity: 0,
            y: 0,
          }}
          whileInView={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: 1,
          }}
          className="m-1  w-full "
        >
         <header className="flex justify-between flex-col">
                    <div className="flex justify-between">
                      <div>
                        <h1 className="text-4xl font-bold text-cyan-400">{personal ? "My Tasks" : "Team Tasks"}</h1>
                        <div className="flex flex-wrap items-center gap-2">
                          <span>{personal ? "View tasks assigned to you" : "View and manage your tasks assigned to each team member"}</span>
                          <button type="button" onClick={() => {
                            setPersonal((value) => !value);
                            setNotice("");
                            setSearch("");
                          }} className="text-sm font-semibold text-cyan-300 hover:underline">
                            {personal ? "Team Tasks" : "My Tasks"}
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 mr-4 w-[50%]">
                        <div className="flex items-center gap-3 px-3 py-1.5 rounded-xl border border-slate-700 font-bold w-[80%] bg-white/5  border border-slate-600">
                          <FaSearch />
                          <input
                            type="text"
                            className="outline-none"
                            placeholder={personal ? "Search my tasks" : "Search team member"}
                            aria-label="Search tasks"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                          />
                        </div>
                        <button type="button" onClick={() => setDialog({ id: null })} className="flex items-center bg-green-600 font-semibold gap-3 border border-green-900 px-2 py-1.5 rounded-xl">
                          <FaPlus />
                          Add Task
                        </button>
                      </div>
                    </div>
                    <div className="flex gap-10 flex-wrap   min-w-full mt-2 ">
                      <div className="task-glass flex w-[22.5%] items-center justify-center gap-5 px-6 py-3">
                        <FaTasks size={65} className="bg-blue-600 p-1 rounded-xl " />
                        <div className="flex flex-col">
                          {/* <span className="font-bold text-2xl">Team Members</span> */}
                          <span className="text-4xl font-bold">{tasks.length}</span>
                          <span className="font-semibold">Total Tasks</span>
                        </div>
                      </div>
                      <div className="task-glass flex w-[22.5%] items-center justify-center gap-5 px-6 py-3">
                        <FaClock
                          size={65}
                          className="bg-green-600 p-1 rounded-xl"
                        />
                        <div className="flex flex-col">
                          {/* <span className="font-bold text-2xl">Present Today</span> */}
                          <span className="text-4xl font-bold">{tasks.filter((task) => task.status === "Pending").length}</span>
                          <span className="font-semibold">Pending</span>
                        </div>
                       
                      </div>
                      <div className="task-glass flex w-[22.5%] items-center justify-center gap-5 px-6 py-3">
                        <FaPlayCircle
                          size={65}
                          className="bg-yellow-600 p-1 rounded-xl"
                        />
                        <div className="flex flex-col">
                          {/* <span className="font-bold text-2xl">Leave Request</span> */}
                          <span className="text-4xl font-bold">{tasks.filter((task) => task.status === "In Progress").length}</span>
                          <span className="font-semibold">In Progress</span>
                        </div>
                      </div>
                      <div className="task-glass flex w-[22.5%] items-center justify-center gap-5 px-6 py-3">
                        <FaCheckCircle size={65} className="bg-purple-600 p-1.5 rounded-xl" />
                        <div className="flex flex-col">
                          {/* <span className="font-bold text-2xl">My Tasks</span> */}
                          <span className="text-4xl font-bold">{tasks.filter((task) => task.status === "Completed").length}</span>
                          <span className="font-semibold">Completed</span>
                        </div>
                      </div>
                    </div>
                  </header>
                  <div className="overflow-hidden h-[75.5%] rounded-xl border mt-2 border-slate-700">
                    <div className="pt-3 px-4 pb-4 flex items-center justify-between bg-white/15 backdrop-blur-lg border border-slate-600 mb-1 font-bold">
                      <span className="w-[5%] ">Sr. No.</span>
                      <span className="min-w-[13%] ml-1">{personal ? "Assigned by" : "Name"}</span>
                      <span className="min-w-[15%] ">Task Title</span>
                      <span className="min-w-[30%] ">Responsibility/description</span>
                      <span className="min-w-[5%] ">Priority</span>
                      <span className="min-w-[11%] text-center">Due date</span>
                        <span className="min-w-[7%] ">Status</span>
                          <span className="min-w-[13%] ">Action</span>
                    </div>
        
                  <div className="overflow-y-auto px-2 custom-scrollbar max-h-[90%] flex flex-col gap-2">
                    {notice && <p role="status" className="text-sm text-green-300">{notice}</p>}
                    <TaskListMessage {...list} empty={!visibleTasks.length} />
                   {
                    visibleTasks.map((task, index)=>{
                      return   <div key={task._id} className="task-glass mx-1 flex items-center justify-between px-4 py-1 transition-colors focus-within:border-cyan-500/50 hover:border-cyan-500/50">
                      <span className="min-w-[4%] ">{index + 1}</span>
                      <span className="min-w-[13%] flex flex-col ">{personName(personal ? task.assignedBy : task.assignedTo)} <span className="text-xs text-gray-500 ml-4">{personal ? task.assignedBy?.designation : task.assignedTo?.employeeId}</span></span>
                      <span className="min-w-[15%] ">{task.title}</span>
                      <span className="min-w-[30%] ">{task.description}</span>
                      <span className={`min-w-[5%] ${task.priority=="High"?"bg-red-600 px-3 py-1 rounded-xl":""} ${task.priority=="Medium"?"bg-yellow-600 px-3 py-1 rounded-xl":""}${task.priority=="Low"?"bg-blue-600 px-3 py-1 rounded-xl":""}`}>{task.priority}</span>
                      <span className="min-w-[11%] text-center ">{formatTaskDate(task.dueDate)}</span>
                        <span className={`min-w-[7%] text-center ${task.status=="Completed"?"bg-cyan-600 py-1 rounded-xl":""} ${task.status=="Pending"?"bg-yellow-600 py-1 rounded-xl":""} ${task.status=="In Progress"?"bg-blue-600 py-1 rounded-xl":""}`}>{task.status}</span>
                          <span className="min-w-[13%] "><button type="button" onClick={() => setDialog({ id: task._id })} className="font-semibold text-cyan-300 hover:underline">Open Task</button></span>
                    </div>
                    })
                  }
                   
                  </div>
                  </div>
        </motion.div>
      </div>
      {dialog && <TaskDialog taskId={dialog.id} user={user} onClose={() => setDialog(null)} onSaved={(message) => {
        setNotice(message);
        list.reload();
        setDialog(null);
      }} />}
        </>
    )
}
export default MyTaskComponent