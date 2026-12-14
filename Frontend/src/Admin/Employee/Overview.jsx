import { API_END_POINT } from "../../constant.js";
import {
  FaArrowLeft,
  FaUserCircle,
  FaCircle,
  FaEdit,
  FaTrash,
  FaUser,
  FaUsers,
  FaShieldAlt,
  FaCross,
} from "react-icons/fa";
import {
  FaEnvelope,
  FaPhone,
  FaMapMarkerAlt,
  FaCalendarAlt,
  FaUserTie,
  FaBuilding,
} from "react-icons/fa";
import { FaRupeeSign, FaEye } from "react-icons/fa";
import { FiActivity, FiCalendar, FiFileText } from "react-icons/fi";
import { toast } from "react-toastify";
import { MdEventNote } from "react-icons/md";
import {
  LuClipboardCheck,
  LuChartNoAxesColumnIncreasing,
} from "react-icons/lu";
import { motion } from "motion/react";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { EmpProfile, updateEmployee } from "../../Redux/EmployeeSlice";
import { IoClose } from "react-icons/io5";
import axios from "axios";
// import { managers } from "../../data";

const EmployeeOver = ({ empProfile, setUpdateprofile }) => {
  const deptData = useSelector((store) => store.department.department);
  const managerData = useSelector((store) => store.manager.manager);
   console.log("mana",managerData)
  const navigate = useNavigate();

  const AccountCreateddate = new Date(empProfile?.createdAt);
  const AccountUpdate = new Date(empProfile?.updatedAt);

  const formattedAccountUpdateDate = AccountUpdate.toLocaleString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  const formattedAccountCreatedDate = AccountCreateddate.toLocaleString(
    "en-IN",
    {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    },
  );

  // console.log(formattedAccountCreatedDate);
  const [selectCompansation, setSelectedCompansation] = useState(false);
  const [selectEmpInfo, setSelectEmpInfo] = useState(false);
  const [role, setRole] = useState(""|| empProfile.role);
  const [department, setDepartment] = useState("");
  const [designation, setDesignation] = useState(""|| empProfile.designation);
  const [manager, setManager] = useState("");
  const [annaulPackage, setAnnualPackage] = useState(""|| empProfile.salary);

  const { id } = useParams();
  const dispatch = useDispatch();
  const UpdateEmpInfo = async () => {
    try {
      const res = await axios.patch(
        `${API_END_POINT}/update-employee/${id}`,
        {
          role,
          department,
          designation,
          manager,
        },
        {
          withCredentials: true,
        },
      );
      console.log("res ", res);
      if (res.data.success) {
        dispatch(updateEmployee(res.data.newUser));
        toast.success(res.data.message);
        setSelectEmpInfo((prev) => !prev);
        setUpdateprofile((prev) => !prev);
      }
    } catch (error) {
      console.log("error ", error);
    }
  };
  const AnnualPackageHandler = async () => {
    console.log("id  ", id);
    try {
      const res = await axios.patch(
        `${API_END_POINT}/update-annualPackage/${id}`,
        { annaulPackage },
        {
          withCredentials: true,
        },
      );
      console.log("res annual", res);
      if (res.data.success) {
        dispatch(updateEmployee(res.data.user));
        setSelectedCompansation((prev) => !prev);
        setUpdateprofile((prev) => !prev);
        toast.success(res.data.message);
        setAnnualPackage("");
      }
    } catch (error) {
      console.log(error);
      // throw new error(error)
    }
  };
  return (
    <>
      <div className="w-screen h-full ">
        <div className="w-full  h-[32%] px-1 flex ">
          <div className="w-[50%] border pb-1 rounded-xl text-sm  backdrop-blur-lg text-gray-100 my-1 mx-1 border-slate-600 bg-white/5 ">
            <div className="">
              <div className="flex justify-between items-center px-4 pt-1 ">
                <div className="flex items-center gap-2 text-white">
                  <FaUser size={20} className="text-blue-800" />
                  <h1 className="font-bold text-xl text-cyan-500">
                    Personal Information
                  </h1>
                </div>
              </div>
            </div>
            <div className="flex justify-evenly  px-2 pt-4 font-semibold  w-full">
              <div className="text-gray-200 flex flex-col gap-1">
                <div className="flex w-140 justify-between items-center bg-white/5 py-.5 px-1">
                  <span>FullName</span>
                  <span>
                    {empProfile?.name} {empProfile?.lastName}
                  </span>
                </div>
                <div className="flex w-140 justify-between items-center bg-white/5 py-.5 px-1">
                  {" "}
                  <span>Email Address </span>
                  <span>{empProfile?.email}</span>
                </div>
                <div className="flex w-140 justify-between items-center bg-white/5 py-.5 px-1">
                  {" "}
                  <span>Phone Number</span>
                  <span>{empProfile?.phone}</span>
                </div>
                <div className="flex w-140 justify-between items-center bg-white/5 py-.5 px-1">
                  <span>Address</span>
                  <span>{empProfile?.address || "Not Mention"}</span>
                </div>
                <div className="flex w-140 justify-between items-center bg-white/5 py-.5 px-1">
                  <span>Bank Account</span>
                  <span>{empProfile?.account || "Not Mention"}</span>
                </div>
              </div>
             
            </div>
          </div>
          <div className="border w-[50%] text-sm text-white m-1 rounded-xl border-slate-600 px-2 py-.5 bg-white/5 backdrop-blur-lg">
            <div className="">
              <div className="flex justify-between items-center px-4  ">
                <div className="flex items-center gap-2 text-white">
                  <FaCalendarAlt size={20} className="text-blue-800" />
                  <h1 className="font-bold text-xl text-cyan-500">
                    Employee Information
                  </h1>
                </div>

                <button
                  onClick={() => setSelectEmpInfo((prev) => !prev)}
                  className="font-bold border text-sm  border-slate-600 text-blue-600 px-4 cursor-pointer py-0.5 flex gap-3 items-center rounded-xl "
                >
                  <FaEdit size={15} />
                  <h1>Edite</h1>
                </button>
              </div>
            </div>
            <div className="flex justify-evenly  px-2   py-1 w-full">
              <div className="text-gray-200 flex  flex-col gap-1 ">
                <div className="flex w-125 bg-white/5 justify-between px-1 "><span>EmployeeId</span>
                <span>EMP-{empProfile?.employeeId?.split("-")[1]}</span></div>
                <div className="flex w-125 bg-white/5 justify-between px-1 "><span>Role</span>
                <span>{empProfile?.role}</span></div>
               <div className="flex w-125 bg-white/5 justify-between px-1 "> <span>Department</span>
                 <span>{empProfile?.departmentName}</span></div>
               <div className="flex w-125 bg-white/5 justify-between px-1 "> <span>Desination</span>
                 <span>{empProfile?.designation}</span></div>
                <div className="flex w-125 bg-white/5 justify-between px-1 "><span>Manager</span>
                <span>{empProfile?.managerName}</span></div>
               <div className="flex w-125 bg-white/5 justify-between px-1 "> <span>Joining Date</span>
                <span>{formattedAccountCreatedDate}</span></div>
                <div className="flex w-125 bg-white/5 justify-between px-1 "><span>Status</span>
                 <span className="text-green-400">
                 
                  {empProfile?.status}
                </span></div>
              </div>
             
            </div>
          </div>
        </div>
        <div className="w-full   flex gap-2  px-2 pb-1   rounded-xl ">
          <div className="w-[50%] bg-white/5 border border-slate-600  backdrop-blur-lg rounded-xl h-auto ">
            <div className="">
              <div className="flex justify-between items-center px-4 pt-1 ">
                <div className="flex items-center gap-2 text-white">
                  <FaRupeeSign size={20} className="text-blue-800" />
                  <h1 className="font-bold text-xl text-cyan-500">
                    {" "}
                    Compansastion Details
                  </h1>
                </div>

                <button
                  onClick={() => setSelectedCompansation((prev) => !prev)}
                  className="font-bold border px-4 items-center cursor-pointer py-.5 flex gap-3 text-blue-600 rounded-xl "
                >
                  <FaEdit size={15} />
                  <h1>Edite</h1>
                </button>
              </div>
            </div>
            <div className="flex items-center justify-evenly">
              <div className="text-gray-200 flex flex-col gap-1 pt-2">
                <div className="flex bg-white/5 w-135 justify-between px-2"><h1>Salary(Annual)</h1>
                 <h1> ₹ {empProfile?.salary}</h1></div>
                <div className="flex bg-white/5 w-135 justify-between px-2"><h1>Gross Salary(Annual)</h1>
                 <h1>₹ {empProfile?.salary}</h1></div>
                <div className="flex bg-white/5 w-135 justify-between px-2"><h1>Net Salary(Monthly)</h1>
                 <h1>₹ {Math.round(Number(empProfile?.salary) / 12)}</h1></div>
              </div>
              {/* <div className="text-white flex flex-col gap-2 ">
               
               
               
              </div> */}
            </div>
          </div>
          <div className="w-[50%]  rounded-xl gap-1 flex flex-col">
            <div className="h-[50%] border border-slate-600  pl-6 bg-white/5 backdrop-blur-lg text-white rounded-xl">
              <div className="flex items-center gap-2 text-white ">
                <FaUsers size={22} className="text-blue-800" />
                <h1 className="font-bold text-xl text-cyan-300">
                  Manager Information
                </h1>
              </div>
              <div className="flex gap-4  items-center justify-between">
                <div className="flex gap-4 pb-1 items-center justify-between">
                  <FaUserCircle
                    style={{
                      boxShadow: "0px 0px 10px rgba(230, 220, 220, 0.4)",
                    }}
                    className="w-8 h-8 border-2 border-gray-400 rounded-full  "
                  />
                  <div className="flex flex-col">
                    <div className="flex gap-4">
                      <h1 className="font-bold text-xl">
                        {empProfile?.managerName}
                      </h1>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() =>
                    navigate(`/manager-profile/${empProfile?.manager}`)
                  }
                  className="border border-slate-600 px-1 mr-2 rounded-xl  flex items-center gap-2 text-blue-400 hover:bg-blue-600 hover:text-white"
                >
                  <FaEye />
                  View Profile
                </button>
              </div>
            </div>
            <div className="h-[50%] bg-white/5 backdrop-blur-lg border border-slate-600   rounded-xl text-white px-2 py-">
              <div className="flex items-center gap-2 ">
                <FaBuilding className="text-blue-600" />
                <h1 className="text-cyan-500 font-bold"> Department details</h1>
              </div>
              <div className="flex justify-between">
                <div className="flex items-center gap-6 py-1 ml-6">
                  <h1 className="border rounded-full h-8 text-center flex items-center justify-center bg-blue-600 text-lg w-8">
                    IT
                  </h1>
                  <div>
                    <h1 className="font-bold">{empProfile?.departmentName}</h1>
                  </div>
                </div>
                <div>
                  <button
                    onClick={() =>
                      navigate(`/dept-details/${empProfile?.department}`)
                    }
                    className="border border-slate-400 px-2 py-.5 mr-2 rounded-xl  flex items-center gap-2 text-gray-300 hover:bg-blue-600 hover:text-white"
                  >
                    <FaEye />
                    View Department{" "}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="w-full   flex  gap-2 px-2">
          <div className="w-[50%] bg-white/5 backdrop-blur-lg px-2 border border-slate-600  py-.5 rounded-xl">
            <div className="flex items-center gap-2 text-white">
              <FaBuilding className="text-blue-600 " size={20} />
              <h1 className="font-bold text-cyan-500"> Account Information</h1>
            </div>
            <div className="flex ml-5 gap-8 ">
              <div className="text-gray-400 mt-1">
                <h1> Account Created</h1>
                <h1>Last Updated</h1>
              </div>
              <div className="text-white mt-1">
                <h1> {formattedAccountCreatedDate}</h1>
                <h1>{formattedAccountUpdateDate}</h1>
              </div>
            </div>
          </div>
          <div className="w-[50%] bg-white/5 backdrop-blur-lg border border-slate-600 px-2 py-.5 text-white rounded-xl">
            <div className="flex items-center gap-2 ">
              <FaShieldAlt className="text-blue-600 " size={20} />
              <h1 className="font-bold text-cyan-500"> Security Information</h1>
            </div>
            <div className="flex ml-5 gap-8">
              <div className="text-gray-400 mt-2">
                <h1>Acive Refresh Token</h1>
                <h1>Last Login</h1>
              </div>
              <div className="text-white mt-2">
                <h1>{EmpProfile?.refreshTokens?.length || "0"}</h1>
                <h1>05 Aug 2026 11:30 AM</h1>
              </div>
            </div>
          </div>
        </div>
        {selectCompansation && (
          <div className="fixed inset-0 z-50 backdrop-blur-sm flex items-center justify-center p-3">
            <IoClose
              onClick={() => setSelectedCompansation((prev) => !prev)}
              size={55}
              className="cursor-pointer absolute mb-115 ml-238 text-white/29 hover:text-white/39 p-1"
            />
            <div className="w-[50%] h-[40%] rounded-xl bg-white/15 flex items-center gap-10 text-white flex-col">
              <h1 className="text-2xl font-bold mt-2 text-cyan-500">
                Update Employee Annual Package
              </h1>
              <motion.input
                value={annaulPackage}
                onChange={(e) => setAnnualPackage(e.target.value)}
                whileHover={{
                  boxShadow: "0px 0px 15px rgba(244, 237, 237, 0.6)",
                }}
                type="Number"
                placeholder="Enter Annual Package"
                className="outline-none hover:border-blue-300 border w-[60%] px-1 py-3 rounded-xl font-bold"
              />
              <button
                onClick={AnnualPackageHandler}
                className="font-bold px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700"
              >
                Save Changes
              </button>
            </div>
          </div>
        )}
        {selectEmpInfo && (
          <div className="fixed inset-0 z-50 backdrop-blur-lg flex items-center justify-center p-3">
            <IoClose
              onClick={() => setSelectEmpInfo((prev) => !prev)}
              size={55}
              className="cursor-pointer absolute mb-120 ml-238 text-white/29 hover:text-white/39 p-1"
            />
            <div className="bg-white/15 w-[50%] text-center items-center h-[63%] rounded-xl text-white px-3 py-2  flex flex-col  ">
              <h1 className="text-2xl font-bold text-cyan-500">
                Update Employee Information{" "}
              </h1>
              <div className="w-[80%] h-full mt-10 space-y-8">
                <motion.input
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  whileHover={{
                    boxShadow: "0px 0px 15px rgba(242, 234, 234, 0.4)",
                  }}
                  type="text"
                  placeholder="Enter new role "
                  className="px-5 py-3 rounded-xl outline-none border w-full font-bold border-white/19 backdrop-blur-xs hover:border-cyan-400 "
                />
                <select
               
                  name="department"
                  id=""
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="outline-none text-gray-200 hover:border-cyan-500   border w-full py-3 px-3 rounded-xl backdrop-blur-xs  border-gray-500 font-bold"
                >
                  <option
                    value=""
                    className="bg-slate-600 font-bold text-white"
                  >
                    Select department
                  </option>
                  {deptData?.map((d) => {
                    return (
                      <option
                        key={d?._id}
                        value={d?.departmentName}
                        className="font-bold bg-slate-600 text-white"
                      >
                        {d?.departmentName}
                      </option>
                    );
                  })}
                </select>

                <motion.input
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  whileHover={{
                    boxShadow: "0px 0px 15px rgba(242, 234, 234, 0.4)",
                  }}
                  type="text"
                  placeholder="Enter new designation "
                  className="px-5 py-3 rounded-xl outline-none border w-full font-bold border-white/19 backdrop-blur-xs  hover:border-cyan-400 text-white placeholder:text-gray-200"
                />

                <select
                  name="manager"
                  id=""
                  value={manager}
                  onChange={(e) => setManager(e.target.value)}
                  className="outline-none text-gray-400    border w-full py-3 px-3 rounded-xl border-gray-200 backdrop-blur-xs  hover:border-cyan-500 font-bold"
                >
                  <option
                    value=""
                    className="bg-slate-600 font-bold text-white"
                  >
                    Select manager
                  </option>
                  {managerData?.map((d) => {
                    return (
                      <option
                        key={d?._id}
                        value={d?.name + " " + d?.lastName}
                        className="font-bold bg-slate-600 text-white"
                      >
                        {d?.name} {d?.lastName}
                      </option>
                    );
                  })}
                </select>
              </div>
              <div className="flex gap-8 font-bold">
                <button
                disabled={!role || !department || !designation || !manager}
                  onClick={UpdateEmpInfo}
                  className=" border px-3 hover:bg-blue-700 cursor-pointer py-1 rounded-xl bg-blue-600 disabled:cursor-not-allowed disabled:bg-gray-600"
                >
                  Update Changes
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};
export default EmployeeOver;
