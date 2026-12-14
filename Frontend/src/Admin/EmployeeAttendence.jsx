import { API_END_POINT } from "../constant.js";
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
import { FaLeftLong } from "react-icons/fa6";
import { useNavigate } from "react-router-dom";
import NavBarHandler from "../Home/PrivateNavbar";
import useFetchManagersLeave from "../Hooks/useFetchAllManagersLeave.js";

const ManagersAttendenceComponent = () => {
  const [attendence, setAttendence] = useState([]);
  const navigate = useNavigate();
  const leaveRequests = useFetchManagersLeave();
  console.log("leave", leaveRequests);

  useEffect(() => {
    try {
      const fetchAttendence = async () => {
        const res = await axios.get(
          `${API_END_POINT}/get-Allemployee-attendence`,
          { withCredentials: true },
        );
        console.log("res attendence", res);
        if (res.data.success) {
          setAttendence(res.data.managersAttendence);
        }
      };
      fetchAttendence();
    } catch (error) {
      console.error(error);
    }
  }, []);

  let cnt = 0;

  const todayStr = new Date().toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
  });

  const todayPresentAttendence = attendence.filter((att) => {
    const isPresentOrActive =
      att.status === "Present" || att.status === "In-Progress";

    
    const attDateStr = att?.date
      ? new Date(att.date).toLocaleDateString("en-IN", {
          timeZone: "Asia/Kolkata",
        })
      : "";

    return (
      (isPresentOrActive && attDateStr === todayStr)
     
    );
  });
  const todayOnLeave = attendence.filter((att) => {
    const isPresentOrActive =
      att.status === "On Leave" 

   
    const attDateStr = att?.date
      ? new Date(att.date).toLocaleDateString("en-IN", {
          timeZone: "Asia/Kolkata",
        })
      : "";

    return (
      (isPresentOrActive && attDateStr === todayStr)
     
    );
  });
  const todayAbsentAttendence = attendence.filter((att) => {
    const isAbsentOrInactive = att.status === "Absent";

    const attDateStr = att?.date
      ? new Date(att.date).toLocaleDateString("en-IN", {
          timeZone: "Asia/Kolkata",
        })
      : "";

    return isAbsentOrInactive && attDateStr === todayStr;
  });

  const todayHalf_DayAttendence = attendence.filter((att) => {
    const isHalf_Day = att.status === "Half-Day";
    const attDateStr = att?.date
      ? new Date(att.date).toLocaleDateString("en-IN", {
          timeZone: "Asia/Kolkata",
        })
      : "";

    return isHalf_Day && attDateStr === todayStr;
  });

  console.log("day", todayHalf_DayAttendence);
  return (
    <main
      style={{
        backgroundImage: `url('/dashboard9.avif')`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
      className="w-screen h-screen justify-center overflow-hidden flex-col flex bg-slate-950"
    >
      <NavBarHandler />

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
        className=" px-2 text-white min-w-0 w-full h-full rounded-xl  border-slate-700 overflow-hidden "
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
                  month: "long",
                  year: "numeric",
                })}
              </span>
            </div>
          </div>
          <div className="flex flex-wrap gap-4 ">
            <div className="flex items-center  gap-3  bg-white/5 border border-slate-600 backdrop-blur-xl px-4  min-w-[24%] rounded-xl ">
              <FaUsers size={55} className="bg-blue-600 p-1 rounded-xl " />
              <div className="w-[80%]">
                <div className="flex flex-col">
                  <span className="text-3xl  font-bold">
                    {todayPresentAttendence.length}
                  </span>
                  <span className="font-semibold">Present</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-[90%] bg-red-600 h-[4px] rounded-xl">
                    <div className="w-[25%] bg-green-600 h-[4px] rounded-xl" />
                  </div>
                  <span className="text-sm">
                    {parseInt(
                      (todayPresentAttendence.length / attendence.length) * 100,
                    )}
                    %
                  </span>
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
                  <span className="text-3xl  font-bold">
                    {todayAbsentAttendence.length}
                  </span>
                  <span className="font-semibold">Absent</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-[90%] bg-red-600 h-[4px] rounded-xl">
                    <div className="w-[25%] bg-green-600 h-[4px] rounded-xl" />
                  </div>
                  <span className="text-sm">
                    {parseInt(
                      (todayAbsentAttendence.length / attendence.length) * 100,
                    )}
                    %
                  </span>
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
                  <span className="text-3xl  font-bold">{todayOnLeave.length}</span>
                  <span className="font-semibold">On Leave</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-[90%] bg-red-600 h-[4px] rounded-xl">
                    <div className="w-[25%] bg-green-600 h-[4px] rounded-xl" />
                  </div>
                  <span className="text-sm">{parseInt((todayOnLeave.length / attendence.length) * 100)}%</span>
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
                  <span className="text-3xl  font-bold">
                    {todayHalf_DayAttendence.length}
                  </span>
                  <span className="font-semibold">Half Day</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-[90%] bg-red-600 h-[4px] rounded-xl">
                    <div className="w-[25%] bg-green-600 h-[4px] rounded-xl" />
                  </div>
                  <span className="text-sm">
                    {parseInt(
                      (todayHalf_DayAttendence.length / attendence.length) *
                        100,
                    )}
                    %
                  </span>
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className="w-full  h-[100%] ">
          <section className="w-full   h-[84%] pb-8 mt-3 bg-white/5 border border-slate-600 rounded-xl py-2">
            <div className="flex items-center justify-between mb-1">
              <h1 className="text-2xl font-bold text-cyan-300 backdrop-blur-xl px-2 rounded-r-xl">
                Marks Attendence
              </h1>
              <div className="flex items-center font-bold  gap-3 border px-3 py-1.5 w-[50%] rounded-l-xl border-slate-600">
                <FaSearch />
                <input
                  type="text"
                  placeholder="Search team member..."
                  className="outline-none"
                />
              </div>
            </div>
            <div className="mt-2  pb-3 bg-white/5  flex backdrop-blur-xl items-center justify-between pt-2 font-bold px-4">
              <span className="w-[5%] ">Sr. No.</span>
              <span className="w-[20%] ">Name</span>
              <span className="w-[15%] ">Date</span>
              <span className="w-[15%] ">Department</span>
              <span className="w-[15%] ">Designation</span>
              <span className="w-[15%] ">Status</span>
            </div>
            <div className="overflow-y-auto custom-scrollbar space-y-1.5 px-2 max-h-[75%] rounded-xl">
              {attendence?.map((emp) => {
                cnt++;
                return (
                  <>
                    <div
                      key={emp.empId}
                      className="mt-2 flex justify-between bg-white/5 backdrop-blur-lg px-4 items-center py-1 rounded-xl "
                    >
                      <span className="w-[5%] ">{cnt}</span>
                      <span className="w-[20%] flex  gap-3 cursor-pointer items-center text-lg font-bold text-cyan-400">
                        <img
                          src={emp.employee.profilePicture || "/User.png"}
                          alt=""
                          className="w-13  h-13 object-cover bg-center rounded-full border"
                        />{" "}
                        {emp?.employee?.name} {emp?.employee?.lastName}
                      </span>
                      <span className="min-w-[15%]">
                        {emp?.date
                          ? 
                      new Date(emp.checkIn).toLocaleString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                          hour12: true,
                          timeZone: "Asia/Kolkata",
                        }): "-"}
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
                         {emp.status === "On Leave" && (
                          <span className="px-2 py-1 text-blue-400 bg-blue-500/15 rounded-xl font-bold">
                            On Leave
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
export default ManagersAttendenceComponent;
