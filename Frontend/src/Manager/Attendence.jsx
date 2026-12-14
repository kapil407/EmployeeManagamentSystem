import SideBar from "./SideBar";
import {
  FaUsers,
  FaCalendarCheck,
  FaCalendarAlt,
  FaTasks,
  FaChartPie,
  FaClock,
  FaCheckCircle,
  FaHome,
  FaUser,
  FaBell,
  FaHeadset,
  FaSearch,
  FaCircle,
  FaUserCircle,
} from "react-icons/fa";
import { calcGeneratorDuration, motion } from "motion/react";
import { useEffect, useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
// import TeamAttendanceCalendar from "./TeamCalender";
import useFetchTeamAttendence from "../Hooks/useFetchTeamAttendence";

const AttendenceComponent = () => {
  const teamAttendence = useFetchTeamAttendence();
  console.log("teamattendence", teamAttendence);
  const user = useSelector((store) => store.user.user);
  const teamAttendenceFilter = teamAttendence.filter(
    (e) => e.manager === user._id,
  );
  console.log("attedene", teamAttendenceFilter);
  let cnt = 0;

  return (
    <main
      style={{
         backgroundImage: `url('/employeeSide2.webp')`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
      className="w-screen h-screen justify-between flex bg-slate-950"
    >
      <SideBar />
      <motion.section
        initial={{
          opacity: 0,
          y: 5,
        }}
        whileInView={{
          opacity: 1,
          y: 0,
        }}
        transition={{
          duration: 1,
        }}
        className="  text-white min-w-0 min-w-[82%] rounded-xl m-2 border-slate-700 overflow-hidden "
      >
        <header className="">
          <div className="flex  justify-between item-center">
            <div className="">
              <h1 className="text-4xl font-black text-cyan-400">Attendence</h1>
              <p className="text-lg font-semibold">
                View your team's attendence.
              </p>
            </div>
            <div>
              <span className="text-lg font-semibold">
                {new Date().toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                  timeZone: "Asia/Kolkata",
                })}
              </span>
            </div>
          </div>
          <div className="flex flex-wrap gap-4 ">
            <div className="flex items-center  gap-3  bg-white/5 border border-slate-600 backdrop-blur-xl px-4  min-w-[24%] rounded-xl ">
              <FaUsers size={55} className="bg-blue-600 p-1 rounded-xl " />
              <div className="w-[80%]">
                <div className="flex flex-col">
                  <span className="text-3xl  font-bold">10</span>
                  <span className="font-semibold">Present</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-[90%] bg-red-600 h-[4px] rounded-xl">
                    <div className="w-[25%] bg-green-600 h-[4px] rounded-xl" />
                  </div>
                  <span className="text-sm">{parseInt((10 / 12) * 100)}%</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-5 bg-white/5 border border-slate-600 backdrop-blur-xl px-4  min-w-[24%] rounded-xl ">
              <FaCalendarCheck
                size={55}
                className="bg-green-600 p-1 rounded-xl"
              />
              <div className="w-[80%]">
                <div className="flex flex-col">
                  <span className="text-3xl  font-bold">2</span>
                  <span className="font-semibold">Absent</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-[90%] bg-red-600 h-[4px] rounded-xl">
                    <div className="w-[25%] bg-green-600 h-[4px] rounded-xl" />
                  </div>
                  <span className="text-sm">{parseInt((2 / 12) * 100)}%</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-5 bg-white/5 border border-slate-600 backdrop-blur-xl px-4  min-w-[24%] rounded-xl ">
              <FaCalendarAlt
                size={55}
                className="bg-yellow-600 p-1 rounded-xl"
              />
              <div className="w-[80%]">
                <div className="flex flex-col">
                  <span className="text-3xl  font-bold">3</span>
                  <span className="font-semibold">On Leave</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-[90%] bg-red-600 h-[4px] rounded-xl">
                    <div className="w-[25%] bg-green-600 h-[4px] rounded-xl" />
                  </div>
                  <span className="text-sm">{parseInt((3 / 12) * 100)}%</span>
                </div>
              </div>
            </div>
            <div className="flex min-w-0 items-center gap-5 bg-white/5 border border-slate-600 backdrop-blur-xl px-4  min-w-[24%] rounded-xl ">
              <FaTasks
                size={55}
                className="bg-purple-600 p-1.5 min-w-0 rounded-xl"
              />
              <div className="w-[80%]">
                <div className="flex flex-col">
                  <span className="text-3xl  font-bold">1</span>
                  <span className="font-semibold">On Holiday</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-[90%] bg-red-600 h-[4px] rounded-xl">
                    <div className="w-[25%] bg-green-600 h-[4px] rounded-xl" />
                  </div>
                  <span className="text-sm">{parseInt((1 / 12) * 100)}%</span>
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className="w-full  h-[100%] ">
          <section className="w-full   h-[83%]  mt-5 bg-white/5 border border-slate-600 rounded-xl py-2">
            <div className="flex items-center justify-between mb-1">
              <h1 className="text-2xl font-bold text-cyan-300 backdrop-blur-xl px-2 rounded-xl">
                Marks Attendence 
              </h1>
              <div className="flex items-center font-bold  gap-3 border px-3 py-1.5 w-[50%] rounded-xl border-slate-600">
                <FaSearch />
                <input
                  type="text"
                  placeholder="Search team member..."
                  className="outline-none"
                />
              </div>
            </div>
            <div className="mt-5  pb-3 bg-white/5  flex backdrop-blur-xl items-center justify-between pt-2 font-bold px-4">
              <span className="w-[5%] ">Sr. No.</span>
              <span className="w-[20%] ">Name</span>
              <span className="w-[15%] ">checkIn</span>
              <span className="w-[15%] ">Department</span>
              <span className="w-[15%] ">Designation</span>
              <span className="w-[15%] ">Status</span>
            </div>
            <div className="overflow-y-auto custom-scrollbar space-y-2 px-2 max-h-[72%] rounded-xl">
              {teamAttendenceFilter?.map((emp) => {
                cnt++;
                return (
                  <>
                    <div
                      key={emp.empId}
                      className="mt-2 flex justify-between bg-white/5 backdrop-blur-lg px-4 items-center py-1 rounded-xl "
                    >
                      <span className="w-[2%] ">{cnt}</span>
                      <span className="w-[20%]  flex  gap-3 cursor-pointer items-center text-lg font-bold text-cyan-400">
                        <img
                          src={emp.employee.profilePicture || "/User.png"}
                          alt=""
                          className="w-13  h-13 object-cover bg-center rounded-full border"
                        />{" "}
                        {emp?.employee?.name} {emp?.employee?.lastName}
                      </span>
                      <span className="w-[15%] ">
                        {emp?.checkIn
                          ? new Date(emp.checkIn).toLocaleString("en-IN", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                              hour12: true,
                              timeZone: "Asia/Kolkata",
                            })
                          : "Not Checked In"}
                      </span>
                      <span className="min-w-[15%]  ">
                        {emp?.employee?.departmentName}
                      </span>
                      <span className="min-w-[15%]  ">
                        {emp.employee?.designation}
                      </span>

                      <div className="w-[15%]">
                        {(emp.status === "Present" ||
                          emp.status === "In-Progress") && (
                          <span className="px-2 py-1 text-green-400 bg-green-500/15 rounded-xl font-bold">
                           Present
                          </span>
                        )}

                        {emp.status === "Absent" && (
                          <span className="px-2 py-1 text-red-400 bg-red-500/15 rounded-xl font-bold">
                            Absent
                          </span>
                        )}

                        {emp.status === "Half-Day" && (
                          <span className="px-2 py-1 text-yellow-400 bg-yellow-500/15 rounded-xl font-bold">
                            Half-Day
                          </span>
                        )}
                      </div>
                    </div>
                  </>
                );
              })}
            </div>
          </section>
        </div>
      </motion.section>
    </main>
  );
};
export default AttendenceComponent;
