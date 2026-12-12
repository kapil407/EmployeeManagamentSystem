import { useState } from "react";
import EmployeeSideBar from "../Employee/EmployeeSideBar";

import {
  FaTasks,
  FaCalendarAlt,
  FaPlane,
  FaWallet,
  FaUser,
  FaCalendarCheck,
  FaRupeeSign,
  FaArrowRight,
  FaCircle,
  FaChevronLeft,
  FaChevronRight,
} from "react-icons/fa";
import { motion } from "motion/react";
import { useSelector } from "react-redux";
import useFetchMyAttendence from "../Hooks/useFetchMyAttendence";

const EmployeeDashboard = () => {
  const attendence=useFetchMyAttendence();
  console.log("attendence",attendence);
  const presentAttendence=attendence.filter((att)=>att.status==='Present' || att.status=='Half-Day');
  const emp=useSelector(store=>store.employee.employee);
  const monthlyGross = Math.round((emp?.salary || 0) / 12); // 38026

// Earnings Breakdown
const basicSalary = Math.round(monthlyGross * 0.50); // 50% Basic
const allowances = monthlyGross - basicSalary;       // Remaining 50% Allowances

// Deductions Breakdown
const pf = Math.round(basicSalary * 0.12);           // 12% PF (ya Math.min(Math.round(basicSalary * 0.12), 1800) cap ke liye)
const professionalTax = monthlyGross > 15000 ? 200 : 0;
const otherDeductions = 0;

const totalDeductions = pf + professionalTax + otherDeductions;
const netSalary = monthlyGross - totalDeductions;
  const [currentDate, setCurrentDate] = useState(new Date(2026, 9, 1));

  

  return (
    <motion.div 
     style={{
        backgroundImage: `url('/empProfile1.avif')`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    className="w-screen h-screen flex  overflow-x-hidden overflow-y-hidden" >
      <EmployeeSideBar />

      <motion.div 
       initial={{opacity:0,y:0}}
        whileInView={{
            opacity:1,y:0
        }}
        transition={{
            duration:.3
        }}
      className="flex p-1 w-full overflow-y-hidden ">
        <motion.div className="border border-slate-700 rounded-xl bg-white/5 px-4 h-full w-full">
          {/* Dashboard Header */}
          <header className="p-1">
            <h1 className="text-3xl font-bold text-cyan-500 ">
              Welcome Back, {emp?.name} {emp?.lastName}
            </h1>

            <span className="text-slate-400">
              Here's what's happening with your work today
            </span>

            {/* Summary Cards */}
            <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mt-4">
              {/* Tasks */}
              <motion.div className="text-white bg-white/5 backdrop-blur-xl border border-white/15 rounded-xl px-3 py-2 flex items-center gap-3">
                <FaTasks
                  size={55}
                  className="shrink-0 rounded-xl text-blue-600 bg-blue-500/15 p-2"
                />

                <motion.div>
                  <h1 className="text-lg font-bold">My Tasks</h1>
                  <h1 className="text-4xl font-bold">08</h1>
                  <span className="text-gray-300 text-sm">
                    5 Completed · 3 Pending
                  </span>
                </motion.div>
              </motion.div>

              {/* Attendance */}
              <motion.div className="text-white bg-white/5 backdrop-blur-xl border border-white/15 rounded-xl px-3 py-2 flex items-center gap-3">
                <FaCalendarAlt
                  size={55}
                  className="shrink-0 rounded-xl text-green-600 bg-green-500/15 p-2"
                />

                <motion.div>
                  <h1 className="text-lg font-bold">Present Days</h1>
                  <h1 className="text-4xl font-bold">{presentAttendence.length}</h1>
                  <span className="text-gray-300 text-sm">
                    Out of 22 working days
                  </span>
                </motion.div>
              </motion.div>

              {/* Leave */}
              <motion.div className="text-white bg-white/5 backdrop-blur-xl border border-white/15 rounded-xl px-3 py-2 flex items-center gap-3">
                <FaPlane
                  size={55}
                  className="shrink-0 rounded-xl text-yellow-600 bg-yellow-500/15 p-2"
                />

                <motion.div>
                  <h1 className="text-lg font-bold">Leave Remaining</h1>
                  <h1 className="text-4xl font-bold">06</h1>
                  <span className="text-gray-300 text-sm">Out of 12 days</span>
                </motion.div>
              </motion.div>

              {/* Salary */}
              <motion.div className="text-white bg-white/5 backdrop-blur-xl border border-white/15 rounded-xl px-3 py-2 flex items-center gap-3">
                <FaWallet
                  size={55}
                  className="shrink-0 rounded-xl text-purple-600 bg-purple-500/15 p-2"
                />

                <motion.div>
                  <h1 className="text-lg font-bold">Monthly Salary</h1>

                  <h1 className="text-3xl font-bold flex items-center gap-1">
                    <FaRupeeSign size={22} />
                    {Math.floor(emp?.salary/12)}
                  </h1>

                  <span className="text-gray-300 text-sm">
                    Credited on 1st Oct.
                  </span>
                </motion.div>
              </motion.div>
            </section>
          </header>

          {/* Dashboard Main Content */}
          <motion.div className="grid grid-cols-1 lg:grid-cols-3 gap-2 mt-0.5 mx-1.5">
            {/* Task Overview */}
            <motion.div className="text-white bg-white/5 backdrop-blur-xl border border-white/15 px-4 py-2 rounded-xl">
              <header className="flex justify-between items-center">
                <h1 className="flex items-center gap-2 text-xl font-bold">
                  <FaUser className="text-blue-600" size={25}/> Task Overview
                </h1>

                {/* <button className="flex items-center gap-2 text-sm hover:text-cyan-400">
                  View All <FaArrowRight />
                </button> */}
              </header>

              <motion.div className="mt-5 space-y-5">
                {[
                  { name: "Completed", count: 5, color: "text-green-500" },
                  { name: "In Progress", count: 2, color: "text-blue-500" },
                  { name: "Pending", count: 1, color: "text-yellow-500" },
                  { name: "Overdue", count: 0, color: "text-red-500" },
                ].map((task) => (
                  <motion.div
                    key={task.name}
                    className="flex justify-between items-center px-4"
                  >
                    <span className="flex items-center gap-3 font-semibold">
                      <FaCircle className={task.color} />
                      {task.name}
                    </span>

                    <span className="font-bold">{task.count}</span>
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>

           
            {/* Recent Tasks */}
            <motion.div className="text-white bg-white/5 backdrop-blur-xl border border-white/15 px-4 py-2 rounded-xl">
              <header className="flex justify-between items-center">
                <h1 className="flex items-center gap-2 text-xl font-bold">
                  <FaCalendarCheck className="text-blue-600" size={25} /> Recent Tasks
                </h1>

                {/* <button className="flex items-center gap-2 text-sm hover:text-cyan-400">
                  View All <FaArrowRight />
                </button> */}
              </header>

              <motion.div className="mt-5 space-y-4">
                {[
                  {
                    name: "Homepage UI Design",
                    status: "Completed",
                    color: "text-green-400",
                  },
                  {
                    name: "API Integration",
                    status: "In Progress",
                    color: "text-blue-400",
                  },
                  {
                    name: "Testing Dashboard",
                    status: "Pending",
                    color: "text-yellow-400",
                  },
                ].map((task) => (
                  <motion.div key={task.name} className="border-b border-slate-600 ">
                    <h2 className="font-semibold">{task.name}</h2>

                    <span className={`text-sm ${task.color}`}>
                      {task.status}
                    </span>
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>

            <motion.div className="text-white bg-white/5 backdrop-blur-xl border border-white/15 px-4 py-2  rounded-xl">
              <header className="flex justify-between items-center">
                <h1 className="flex items-center gap-2 text-xl font-bold">
                  <FaUser className="text-blue-600" size={25} />
                  Leave Balance
                </h1>

                {/* <button className="flex items-center gap-2 text-sm hover:text-cyan-400">
                  View All <FaArrowRight />
                </button> */}
              </header>

              <motion.div className="flex  justify-evenly mt-4">
                <h1 className="flex items-center gap-4">
                  <FaCircle className="text-green-600" /> Casual Leave{" "}
                </h1>{" "}
                <span>3/6</span>
              </motion.div>

              <motion.div className="flex  justify-evenly mt-4">
                <h1 className="flex items-center gap-4">
                  <FaCircle className="mr-5 text-blue-600" /> Sick Leave{" "}
                </h1>{" "}
                <span>2/4</span>
              </motion.div>

              <motion.div className="flex  justify-evenly mt-4">
                <h1 className="flex items-center gap-4">
                  <FaCircle className="text-yellow-400" /> Earned Leave{" "}
                </h1>{" "}
                <span>1/2</span>
              </motion.div>
            </motion.div>

            <motion.div className="text-white bg-white/5 backdrop-blur-xl border border-white/15 px-2   rounded-xl py-3">
              <header className="flex justify-between items-center">
                <h1 className="flex items-center gap-2 text-xl font-bold">
                  <FaWallet size={25} className="text-blue-600"/>
                  Salary Overview 
                </h1>

                {/* <button className="flex items-center gap-2 text-sm hover:text-cyan-400">
                  View All <FaArrowRight />
                </button> */}
              </header>
                <h1 className="flex items-center gap-2 text-2xl px-2 mb-1"><FaRupeeSign/> {monthlyGross} </h1>
              <motion.div className="bg-white/5 backdrop-blur-xl space-y-1  rounded-xl pt-1">
                <motion.div className="flex  justify-evenly ">
                <h1 className="flex items-center gap-3">
                  <FaCircle className="text-green-600" /> Basic Salary{" "}
                </h1>{" "}
                <span className="flex items-center gap-2"><FaRupeeSign/>{basicSalary}</span>
              </motion.div>

              {/* <motion.div className="flex  justify-evenly gap-14">
                <h1 className="flex items-center gap-3">
                  <FaCircle className=" text-blue-600" /> HRA
                </h1>{" "}
                 <span className="flex items-center gap-2"><FaRupeeSign/>8000</span>
              </motion.div> */}

              <motion.div className="flex  justify-evenly ">
                <h1 className="flex items-center gap-3">
                  <FaCircle className="text-yellow-400" /> Allowances{" "}
                </h1>{" "}
                 <span className="flex items-center gap-2"><FaRupeeSign/>{allowances}</span>
              </motion.div>
              <motion.div className="flex  justify-evenly gap-2">
                <h1 className="flex items-center gap-3">
                  <FaCircle className="text-yellow-400" /> Deduction {" "}
                </h1>{" "}
                 <span className="flex items-center gap-2"><FaRupeeSign/>{totalDeductions}</span>
              </motion.div>
            <motion.div className="flex items-center gap-2 bg-blue-200 text-blue-800 p-1 rounded-b-xl font-bold justify-evenly ">
                  <h1>Net Salary </h1>
             <span className="flex items-center gap-2"><FaRupeeSign/>{netSalary}</span>
            </motion.div>
              </motion.div>
            </motion.div>
          </motion.div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
};

export default EmployeeDashboard;
