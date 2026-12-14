import { API_END_POINT } from "../constant.js";
import { FaSearch, FaUserCircle } from "react-icons/fa";

import { motion } from "motion/react";
import { useSelector } from "react-redux";
import useFetchManagersLeave from "../Hooks/useFetchAllManagersLeave";
import axios from "axios";
import { useEffect, useState } from "react";

import { FaLeftLong } from "react-icons/fa6";
import { useNavigate } from "react-router-dom";
import useUpdateLeaveStatus from "../Hooks/useUpdateLeaveStatus";
import NavBarHandler from "../Home/PrivateNavbar";

const ManagerLeaveComponent = () => {
  const [loading,setLoading]=useState(false)
  const navigate = useNavigate();
  const [flag, setFlag] = useState(false);
  const leaveRequests = useFetchManagersLeave(flag);

  const [searchLeave, setSearchLeave] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [activeTab, setActiveTab] = useState("Pending");
  const user=useSelector(store=>store.user.user);

 
  const leaveDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
      timeZone: "Asia/Kolkata",
    });
  };

  const filteredLeaves =
    activeTab === "All"
      ? leaveRequests
      : leaveRequests.filter((leave) => leave.status === activeTab);
  console.log("filter leave ", filteredLeaves);

   const updateLeaveStatus=useUpdateLeaveStatus();
   const LeaveStatusChangedHandler = async (id, status) => {
       const result=await updateLeaveStatus({
         id,status
       },user.role)
       if(result){
        setFlag(prev=>!prev);
       }
   };

  useEffect(() => {
    if (!searchText?.trim()) {
      setSearchLeave([]);
      setLoading(true)
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setLoading(true)
        const res = await axios.post(
          `${API_END_POINT}/manager-leave/search-leave`,
          { value: searchText?.trim() },
          { withCredentials: true },
        );

        setSearchLeave(res.data.FilterLeave || []);
        console.log("res search ", res.data);
      } catch (error) {
        console.log("Search error:", error);
        setSearchLeave([]);
      }finally{
        setLoading(false);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [searchText]);

  let cnt = 0;
  return (
    <>
      <div  style={{
    backgroundImage: "url('/dashboard9.avif')",
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
  }}  className="flex  overflow-hidden flex-col bg-slate-950 text-white h-screen w-screen">
        <NavBarHandler/>
       
          <section    className="w-full  px-2 h-full  bg-white/5 ">
            <div className="flex items-center justify-between mb-1">
              <div className="">
               
                <h1 className="text-4xl font-bold text-cyan-300">
                  Leave Requests
                </h1>
                <p>Review and manage leave requests for your team </p>
              </div>
              <div className="flex items-center gap-3 border px-3 py-2 w-[40%] rounded-xl border-slate-700">
                <FaSearch />
                <input
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  type="text"
                  placeholder="Search team member..."
                  className="outline-none"
                />
              </div>
            </div>
            <div className="mt-4 flex gap-4">
              <button
                onClick={() => {
                  (setActiveTab("Pending"),
                    setFlag((prev) => !prev),
                    setSearchText(""));
                }}
                className={` ${activeTab === "Pending" ? "bg-cyan-500/15 text-cyan-400 border-cyan-400" : " border-slate-700"} hover:bg-cyan-500/15 font-bold hover:text-cyan-400 hover:border-cyan-400 cursor-pointer border px-4 w-[10%] rounded-t-xl  py-3`}
              >
                Pending
              </button>
              <button
                onClick={() => {
                  (setActiveTab("Approved"),
                    setFlag((prev) => !prev),
                    setSearchText(""));
                }}
                className={` ${activeTab === "Approved" ? "bg-cyan-500/15 text-cyan-400 border-cyan-400" : " border-slate-700"} hover:bg-cyan-500/15 font-bold hover:text-cyan-400 hover:border-cyan-400 cursor-pointer border px-4 w-[10%] rounded-t-xl  py-3`}
              >
                Approved
              </button>
              <button
                onClick={() => {
                  (setActiveTab("Rejected"),
                    setFlag((prev) => !prev),
                    setSearchText(""));
                }}
                className={` ${activeTab === "Rejected" ? "bg-cyan-500/15 text-cyan-400 border-cyan-400" : " border-slate-700"} hover:bg-cyan-500/15 font-bold hover:text-cyan-400 hover:border-cyan-400 cursor-pointer border px-4 w-[10%] rounded-t-xl  py-3`}
              >
                Rejected
              </button>
              <button
                onClick={() => {
                  (setActiveTab("All"),
                    setFlag((prev) => !prev),
                    setSearchText(""));
                }}
                className={` ${activeTab === "All" ? "bg-cyan-500/15 text-cyan-400 border-cyan-400" : " border-slate-700"} hover:bg-cyan-500/15 font-bold hover:text-cyan-400 hover:border-cyan-400 cursor-pointer border px-4 w-[10%] rounded-t-xl  py-3`}
              >
                All
              </button>
            </div>
            <div className="border border-slate-700 mt-1 h-[79%] rounded-xl pb-16">
              <div className=" py-4 pb-3 px-4 backdrop-blur-xl border-b border-slate-600 rounded-t-xl flex items-center justify-between  ">
                <span className="min-w-[4%] ">Sr. No.</span>
                <span className="min-w-[12%] text-center">Name</span>
                <span className="min-w-[11%] text-center ">Leave Type</span>
                <span className="min-w-[11%] text-center">From</span>
                <span className="min-w-[11%] ">To</span>
                <span className="min-w-[5%] ">Days</span>
                <span className="min-w-[17%] ">Reason</span>
                <span className="min-w-[5%] ">Status</span>
                <span className="min-w-[20%] border-l px-2 border-slate-700">
                  Action
                </span>
              </div>
              <div className="overflow-y-auto custom-scrollbar h-[90%] px-2 gap-1 flex flex-col rounded-xl">
                {!filteredLeaves.length && activeTab === "Pending" && (
                  <h1 className="w-full  h-full text-center flex items-center justify-center font-bold">
                    <span className="backdrop-blur-xl rounded-xl p-2">No Pending Leave</span>
                  </h1>
                )}
                {!filteredLeaves.length && activeTab === "Rejected" && (
                  <h1 className="w-full  h-full text-center flex items-center justify-center font-bold">
                    <span className="backdrop-blur-xl rounded-xl p-2"> No Rejected Leave</span>
                   
                  </h1>
                )}
                {!filteredLeaves.length && activeTab === "Approved" && (
                  <h1 className="w-full  h-full text-center flex items-center justify-center font-bold">
                    <span className="backdrop-blur-xl rounded-xl p-2">  No Approved Leave</span>
                   
                  </h1>
                )}

                {searchText.trim() && searchLeave.length === 0 ? (
                  <h1 className="w-full h-full flex items-center justify-center font-bold">
                   {loading ? "Searching..":(searchText.length>0 && searchLeave.length===0)?"No Leave":null}
                  </h1>
                ) : (
                  (searchText.trim() ? searchLeave : filteredLeaves).map(
                    (leave) => {
                      cnt++;
                      console.log(leave?.manager);
                      return (
                        <>
                          <motion.div
                            initial={{ opacity: 0, y: 0 }}
                            whileInView={{ opacity: 1 }}
                            transition={{ duration: 0.6 }}
                            key={leave._id}
                            className="mt-1 flex w-full justify-between border border-slate-600 items-center py-1 backdrop-blur-xl bg-white/5 rounded-xl "
                          >
                            <span className="min-w-[4%] px-4">{cnt}</span>

                            {!leave?.employee?.profilePicture ? (
                              <FaUserCircle size={35} />
                            ) : (
                              <img
                                src={leave?.employee?.profilePicture}
                                className="w-12 h-12 border border-slate-600 object-cover rounded-full"
                              />
                            )}

                            <span className="min-w-[10%] text-cyan-400 text-center font-bold text-xl ml-3 ">
                              {leave.name}
                            </span>
                            <span className="min-w-[9%]  text-center ">
                              {leave.leaveType}
                            </span>
                            <span className="min-w-[11%] pr-5 text-center ">
                              {leaveDate(leave.createdAt)}
                            </span>
                            <span className="min-w-[11%]  ">
                              {leaveDate(leave?.endDate)}
                            </span>
                            <span className="min-w-[5%] font-bold text-center ">
                              {leave?.totalDays}
                            </span>
                            <span
                              className={` ${leave?.status === "Approved" ? " min-w-[24%]" : "min-w-[17%]"} ${leave?.status === "Rejected" ? "min-w-[24%]  " : "min-w-[17%]"}`}
                            >
                              {leave?.reason}
                            </span>
                            <span
                              className={`w-[5%] ${leave?.status === "Approved" ? "hidden " : ""} ${leave?.status === "Rejected" ? "hidden " : ""} px-3 py-1 rounded-xl font-bold bg-yellow-600 w-fit `}
                            >
                              {leave.status}
                            </span>
                            <div className="w-[20%]   items-center justify-between flex">
                              <button
                                onClick={() =>
                                  LeaveStatusChangedHandler(
                                    leave?._id,
                                    "Approved",
                                  )
                                }
                                className={`border px-3 py-1  font-bold rounded-xl ml-2 text-center  ${leave?.status === "Rejected" ? " bg-red-600 border-red-800 " : "bg-green-600 border-green-800"}`}
                              >
                                {leave.status === "Pending"
                                  ? "Approve"
                                  : `${leave?.status}`}
                              </button>
                              <button
                                onClick={() =>
                                  LeaveStatusChangedHandler(
                                    leave?._id,
                                    "Rejected",
                                  )
                                }
                                className={`border ${leave?.status === "Approved" ? "hidden" : ""} ${leave?.status === "Rejected" ? "hidden  " : ""} px-6 mr-2 py-1 font-bold bg-red-600 rounded-xl border-red-900 `}
                              >
                                Reject
                              </button>
                            </div>
                          </motion.div>
                        </>
                      );
                    },
                  )
                )}
              </div>
            </div>
          </section>
        
      </div>
    </>
  );
};
export default ManagerLeaveComponent;
