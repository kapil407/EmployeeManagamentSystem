import { API_END_POINT } from "../constant.js";
import ManageDevices from "../Auth/ManageDevices.jsx";
import {
  FaCamera,
  FaEdit,
  FaInbox,
  FaUserCircle,
  FaEnvelope,
  FaPhone,
  FaEye,
  FaUsers,
  FaUser,
  FaBox,
  FaBriefcase,
  FaShieldAlt,
  FaEyeSlash,
} from "react-icons/fa";
import { toast } from "react-toastify";
import SideBar from "./SideBar";
import { motion, steps } from "motion/react";
import { FaLock, FaKey } from "react-icons/fa";
import { MdOutlineMail, MdLockReset } from "react-icons/md";
import { FiAtSign } from "react-icons/fi";
import { RiLockUnlockLine } from "react-icons/ri";
import { useState } from "react";
import axios from "axios";
import {
  clearUser,
  updateUser,
  updateUserProfileImage,
} from "../Redux/UserSlice.js";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

const MyProfileComponent = () => {
  const [image, setImage] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPass, setShowPass] = useState(false);
  const [selectedEmail, setSelectedEmail] = useState(false);
  const [selectedPassword, setSelectedPassword] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((store) => store.user.user);
  console.log("user  ", user);
  const ImageHandler = async (e) => {
    try {
      const file = e.target.files[0];
      // console.log("kapil",file);
      const formData = new FormData();
      formData.append("image", file);
      const res = await axios.patch(
        `${API_END_POINT}/change-profileImage`,
        formData,
        {
          withCredentials: true,
        },
      );
      // console.log("res in image controller ",res);
      if (res.data.success) {
        toast.success(res.data.message);
        setImage(res?.data?.user?.profilePicture);
        dispatch(updateUserProfileImage(res.data.user.profilePicture));
      }
    } catch (error) {
      console.log("error in imageHandler ", error);
    }
  };

  // console.log(image)
  const logoutHandler = async () => {
    try {
      const res = await axios.post(
        `${API_END_POINT}/logout`,
        {},
        {
          withCredentials: true,
        },
      );
      // console.log("res in logout ",res);
      if (res.data.success) {
        dispatch(clearUser());
        toast.success(res.data.message);
        navigate("/");
      }
    } catch (error) {
      console.log("error in logout handler ", error);
    }
  };

  const ChangePasswordHandler = async () => {
    try {
      const res = await axios.patch(
        `${API_END_POINT}/change-password`,
        { password },
        {
          withCredentials: true,
        },
      );
      console.log("res  password change ", res);
      if (res.data.success) {
        dispatch(updateUser(res?.data?.user));
        toast.success(res?.data?.message);
        navigate("/my-profile");
        setSelectedPassword((prev) => !prev);
      }
    } catch (error) {
      console.error("error ", error);
    }
  };

  const ChangeEmailHandler = async () => {
    try {
      const res = await axios.patch(
        `${API_END_POINT}/change-email`,
        { email },
        {
          withCredentials: true,
        },
      );
      console.log("res  email change ", res);
      if (res.data.success) {
        dispatch(updateUser(res?.data?.user));
        toast.success(res?.data?.message);
        navigate("/my-profile");
        setSelectedEmail((prev) => !prev);
      }
    } catch (error) {
      console.error("error ", error);
    }
  };

  const date = new Date(user.joiningDate);

  // console.log(date.toLocaleDateString("en-GB"));

  return (
    <>
      <main 
      style={{
    backgroundImage: `url('/employeeSide2.webp')`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
  }}
      className="flex justify-between  text-white h-screen w-screen overflow-hidden">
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
          className="m-1 border border-slate-700 rounded-xl  w-full px-3"
        >
          <header className="mt-1  flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-bold text-cyan-500">My Profile</h1>
              <h1>View and manage your personal information.</h1>
            </div>
          </header>
          <motion.div
            whileInView={{
              boxShadow: "0px 0px 20px rgba(241, 236, 236, 0.6)",
            }}
            className="mt-2  flex justify-between backdrop-blur-xs px-2 py-2 rounded-xl bg-center object-cover"
            
          >
            <div className="flex items-center gap-8">
              <div className=" ml-2 w-[39%] relative flex ">
               
                  <motion.img
                   
                    src={user?.profilePicture || './User.png'}
                    alt="profile Image"
                    className={` w-54 h-54  object-cover  bg-center rounded-full`}
                  />
                

                <div className=" p-1 rounded-xl absolute w-fit h-fit ml-46">
                  <input
                    type="file"
                    id="img"
                    accept="image/*"
                    hidden
                    onChange={(e) => ImageHandler(e)}
                  />
                  <label htmlFor="img" className="">
                    {" "}
                    <FaCamera size={30} className="  mt-32  text-white/65 rounded-xl" />
                  </label>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="text-3xl font-bold text-cyan-500">
                    {user?.name} {user?.lastName}
                  </span>
                  <span className="font-semibold px-2 py-1 ml-2 rounded-xl bg-green-600">
                    Manager
                  </span>
                </div>
                <h1 className="text-gray-300 mt-2">
                  MGR-{user?.employeeId.split("-")[1]}
                </h1>
                <p className="font-bold break-lines max-w-[80%]">
                  {" "}
                  {user?.Bio}
                </p>
              </div>
            </div>
          </motion.div>

          <div className="flex h-[51.5%] mt-3 rounded-xl gap-2">
            <section className=" rounded-xl min-w-[35.5%] bg-white/5 border border-slate-600 h-full">
              <div className="flex items-center backdrop-blur-xl px-2 py-1   rounded-t-xl justify-between">
                <h1 className="text-2xl font-bold flex items-center gap-2 text-cyan-500">
                  <FaUser size={25} /> Personal Information
                </h1>

                <motion.button
                  onClick={() => navigate("/edite-profile")}
                  whileTap={{
                    scale: 1.01,
                    boxShadow: "0px 0px 15px rgba(242, 237, 237, 0.7)",
                  }}
                  className="flex gap-2 items-center mr-2   px-2 py-1 cursor-pointer rounded-xl  bg-green-800 "
                >
                  <FaEdit />
                  <span>Edit Profile</span>
                </motion.button>
              </div>
              <div className="mt-2 flex justify-between">
                <div className="text-gray-300 flex flex-col gap-3 text-xl px-2">
                  <div className="flex justify-between w-105 bg-white/5 backdrop-blur-xl p-1 rounded-xl">
                    {" "}
                    <span className="px-1">Full Name </span>
                    <span className="px-1">
                      {user.name} {user.lastName}
                    </span>
                  </div>
                  <div className="flex justify-between w-105 bg-white/5 backdrop-blur-xl  py-1  rounded-xl">
                    {" "}
                    <span className="px-2">Gender</span>
                    <span className="px-2">{user?.gender || "Male"}</span>
                  </div>
                  <div className="flex h-[15%] justify-between w-105 bg-white/5 backdrop-blur-xl p-1 rounded-xl overflow-hidden">
                    {" "}
                    <span className="w-[20%] h-full px-1">Address</span>
                    <span className="break-lines h-full w-[80%] text-sm text-end  px-1">
                      {user?.address}
                    </span>
                  </div>
                  <div className="flex justify-between w-105 bg-white/5 backdrop-blur-xl px-2 py-1 rounded-xl ">
                    {" "}
                    <span>Phone Number</span>
                    <span>{user?.phone}</span>
                  </div>
                  <div className="flex justify-between w-105 bg-white/5 backdrop-blur-xl px-2 py-1 rounded-xl">
                    <span>Email</span>
                    <span>{user?.email}</span>
                  </div>
                  <div className="flex justify-between w-105 bg-white/5 backdrop-blur-xl px-2 py-1 rounded-xl">
                    {" "}
                    <span>Date of birth</span>
                    <span>15 Jun. 1999</span>
                  </div>
                </div>
                <div className="text-gray-400 flex flex-col gap-4.5 font-bold max-w-[35%]"></div>
              </div>
            </section>
            <section className=" rounded-xl min-w-[63.5%] flex gap-2 ">
              <div className="bg-white/5 w-[60%]   rounded-xl border border-slate-600 ">
                <h1 className="text-2xl font-bold rounded-t-xl text-cyan-500 flex backdrop-blur-xl px-2 py-1 items-center gap-2">
                  {" "}
                  <FaBriefcase /> Professional Information
                </h1>
                <div className="mt-3 w-full flex justify-between flex-col gap-4 px-2">
                  <div className="bg-white/5 backdrop-blur-xl px-2 py-2 rounded-xl justify-between w-full flex">
                    <span>EmployeeId </span>
                    <span>MGR-{user?.employeeId.split("-")[1]}</span>
                  </div>
                  <div className="bg-white/5 backdrop-blur-xl px-2 py-2 rounded-xl justify-between w-full flex">
                    <span>Joining Date</span>
                    <span>{date.toLocaleDateString("en-GB")}</span>
                  </div>
                  <div className="bg-white/5 backdrop-blur-xl px-2 py-2 rounded-xl justify-between w-full flex">
                    {" "}
                    <span>Department</span>
                    <span className="break-lines">IT</span>
                  </div>
                  <div className="bg-white/5 backdrop-blur-xl px-2 py-2 rounded-xl justify-between w-full flex">
                    <span>Designation</span>
                    <span>{user?.designation}</span>
                  </div>
                  <div className="bg-white/5 backdrop-blur-xl px-2 py-2 rounded-xl justify-between w-full flex">
                    <span>Reporting To </span>
                    <span className="text-blue-600">Admin</span>
                  </div>
                </div>
              </div>
              <div className="flex w-[40%] rounded-xl flex-col gap-8 bg-white/5 border h-full  border-slate-600 ">
                <h1 className="text-2xl backdrop-blur-xl px-2 rounded-t-xl gap-2 text-cyan-500 font-bold flex items-center">
                  {" "}
                  <FaShieldAlt />
                  Account & Security
                </h1>

                <div className="w-full flex flex-col gap-7 px-2"><motion.button
                  onClick={() => setSelectedPassword((prev) => !prev)}
                  whileTap={{
                    scale: 1.02,
                    boxShadow: "0px 0px 15px rgba(76, 142, 235, 0.7)",
                  }}
                  className=" flex gap-2 mt-8 font-bold justify-center items-center cursor-pointer  px-4 py-2 rounded-xl bg-blue-600 hover:brightness-110"
                >
                  <FaLock size={15} /> Change Password
                </motion.button>
                <motion.button
                  onClick={() => setSelectedEmail((prev) => !prev)}
                  whileTap={{
                    scale: 1.02,
                    boxShadow: "0px 0px 15px rgba(84, 241, 152, 0.7)",
                  }}
                  className=" flex gap-2 font-bold justify-center items-center cursor-pointer  px-4 py-2 rounded-xl bg-teal-600 hover:brightness-110"
                >
                  <MdOutlineMail size={19} /> Change Email{" "}
                </motion.button>
                <ManageDevices variant="manager" className="w-full"/>
                <motion.button
                  onClick={logoutHandler}
                  whileTap={{
                    scale: 1.02,
                    boxShadow: "0px 0px 15px rgba(238, 85, 238, 0.7)",
                  }}
                  className=" flex gap-2 font-bold justify-center items-center cursor-pointer  px-4 py-2 rounded-xl bg-violet-600 hover:brightness-110"
                >
                  <MdLockReset size={19} /> Logout
                </motion.button></div>
              </div>
            </section>
          </div>
        </motion.div>

        {selectedPassword && (
          <div className="fixed inset-0 z-50 backdrop-blur-sm flex items-center justify-center p-3">
            <motion.div
              whileInView={{
                boxShadow: "0px 0px 17px rgba(248, 193, 193, 0.6)",
              }}
              className="text-white gap-4 flex-col py-8 w-[40%] p-2 rounded-xl h-[30%] flex items-center justify-center bg-white/15"
            >
              <div className="border flex items-center gap-4 w-[70%] rounded-xl">
                <input
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  type={showPass ? "text" : `password`}
                  placeholder="Enter new password "
                  className="outline-none  w-[90%] px-3 font-bold rounded-xl  py-2"
                />
                <span
                  onClick={() => setShowPass((prev) => !prev)}
                  className="cursor-pointer"
                >
                  {showPass ? <FaEyeSlash /> : <FaEye />}
                </span>
              </div>
              <div className="flex gap-8">
                <button
                  className="border border-gray-500 cursor-pointer px-2 py-1 rounded-xl bg-slate-700 hover:bg-slate-600 text-gray-200"
                  onClick={() => setSelectedPassword((prev) => !prev)}
                >
                  Cancel Changes
                </button>
                <button
                  onClick={ChangePasswordHandler}
                  className="border border-blue-400 rounded-xl px-2 py-1 bg-blue-500 hover:bg-blue-600 text-white cursor-pointer "
                >
                  Update Password
                </button>
              </div>
            </motion.div>
          </div>
        )}
        {selectedEmail && (
          <div className="fixed inset-0 z-50 backdrop-blur-sm flex items-center justify-center p-3">
            <motion.div
              whileInView={{
                boxShadow: "0px 0px 17px rgba(248, 193, 193, 0.6)",
              }}
              className="text-white gap-4 flex-col py-8 w-[40%] p-2 rounded-xl h-[30%] flex items-center justify-center bg-white/15"
            >
              <div className="border flex items-center gap-4 w-[70%] rounded-xl">
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  type="email"
                  placeholder="Enter new email address "
                  className="outline-none  w-[90%] px-3 font-bold rounded-xl  py-2"
                />
              </div>
              <div className="flex gap-8">
                <button
                  className="border border-gray-500 cursor-pointer px-2 py-1 rounded-xl bg-slate-700 hover:bg-slate-600 text-gray-200"
                  onClick={() => setSelectedEmail((prev) => !prev)}
                >
                  Cancel Changes
                </button>
                <button
                  onClick={ChangeEmailHandler}
                  className="border border-blue-400 rounded-xl px-2 py-1 bg-blue-500 hover:bg-blue-600 text-white cursor-pointer "
                >
                  Update Email
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </main>
    </>
  );
};
export default MyProfileComponent;
