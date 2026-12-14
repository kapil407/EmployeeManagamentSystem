import { FiCheckCircle } from "react-icons/fi";
import DeviceDialog from "./DeviceDialog.jsx";
import { confirmLogin } from "./session.js";
import { API_END_POINT } from "../constant.js";
import { useState } from "react";
import { RiLockPasswordLine } from "react-icons/ri";
import { MdOutlineEmail } from "react-icons/md";
import { BiShow } from "react-icons/bi";
import { BiSolidHide } from "react-icons/bi";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import axios from "axios";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import { setUser } from "../Redux/UserSlice.js";

import PublicNavbar from "../Home/PublicNavbar.jsx";
import { setEmployee } from "../Redux/EmployeeSlice.js";
// import Footer from "../LandingPages/Footer.jsx";

const LoginHandler = () => {
  const dispatch = useDispatch();
  const [email, setEmail] = useState();
  const [password, setPassword] = useState();
  const [FocusedInput, setFocusedInput] = useState(null);
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(true);

  const showPasswordHandler = () => {
    setShowPassword(!showPassword);
  };
  const [devices, setDevices] = useState(null);
  const [busy, setBusy] = useState(false);
  const loginHandler = async (replaceSessionId) => {
    setBusy(true);
    try {
      const res = await axios.post(
        API_END_POINT + "/login",
        {
          email,
          password,
          replaceSessionId,
        },
        {
          withCredentials: true,
        },
      );

      if (res.data.success) {
        setDevices(null);
        if (!await confirmLogin(axios, res.data.sessionId)) {
          toast.error("Session could not be verified. Check site cookies and sign in again.");
          return;
        }
        toast.success(res.data.message);
        dispatch(setUser(res.data.user));
        dispatch(setEmployee(res.data.user));

        navigate("/");
      }
    } catch (error) {
      const data = error.response?.data;
      if (data?.code === "DEVICE_LIMIT") {
        setDevices(data);
      } else {
        setDevices(null);
        toast.error(data?.message || "Login failed");
      }
    } finally {
      setBusy(false);
    }
  };
  return (
    <div
      style={{
        backgroundImage: `url('/login3.jpg')`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
      className="w-screen h-screen"
    >
      <PublicNavbar />
      {devices && <DeviceDialog data={devices} busy={busy} onSelect={loginHandler} onClose={() => setDevices(null)} />}
      <div className="h-[15%]"></div>
      <motion.div
        initial={{ opacity: 0, y: 0 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className=" flex justify-center   items-center h-[80%] w-screen text-white  "
      >
        <div className=" border-cyan-950 h-full w-[40%] pl-8 flex flex-col rounded-xl  bg-white/5 items-center">
          <div className="w-full ">
            <motion.h1
              animate={{
                textShadow: "0px 0px 10px rgba(12, 126, 239, 0.8)",
              }}
              className="text-4xl font-black  "
            >
              Employee <br />{" "}
              <span className="text-blue-400">Management System</span>
            </motion.h1>
            <h1 className="font-bold flex flex-start w-full  text-gray-400 ">
              Manage people, streamline operations, and <br />
              build a productive workplace.
            </h1>
          </div>
          <div className="flex flex-col gap-8 mt-10 w-[90%]">
          <div className=" px-4 py-3 backdrop-blur-xs rounded-xl">
             <div className="flex items-center gap-4">
            <motion.span whileInView={{boxShadow:'0px 0px 27px rgba(241, 244, 245, 0.8)'}} className="rounded-full bg-white/8"> <FiCheckCircle className="w-5 h-5 text-sky-400 shrink-0 " /></motion.span>
            <h1 className="text-xl font-bold"> Smart Attendance</h1>
           </div>
            <h1 className="ml-8 text-gray-200">
              {" "}
              Automatic check-in tracking with <br/> custom  half-day & absent logic.
            </h1>
          </div>
           <div className=" px-4 py-3 backdrop-blur-xs rounded-xl">
             <div className="flex gap-4 items-center">
             <motion.span whileInView={{boxShadow:'0px 0px 27px rgba(241, 244, 245, 0.8)'}} className="rounded-full bg-white/8"> <FiCheckCircle className="w-5 h-5 text-sky-400 shrink-0 " /></motion.span>
            <h1 className="text-xl  font-bold">
              {" "}
              Department & Role Management  </h1>
              </div> <h1 className="ml-8 text-gray-200">Easily organize admins, managers, and<br/>
              employees with role-based dashboard access.
           </h1>
           </div>
          <div className=" px-4 py-3 backdrop-blur-xs rounded-xl">
             <div className="flex items-center gap-4">
           <motion.span whileInView={{boxShadow:'0px 0px 27px rgba(241, 244, 245, 0.8)'}} className="rounded-full bg-white/8"> <FiCheckCircle className="w-5 h-5 text-sky-400 shrink-0 " /></motion.span>
            <h1 className="text-xl font-bold">
              {" "}
              Real-Time Insights & Dashboard  </h1>
            </div> <h1 className="ml-8 text-gray-200">View instant analytics, track
              working hours, and manage <br/> team performance in one place.</h1>
          </div>
           
          </div>
        </div>
        <div className=" h-full  w-[50%] rounded-r-xl  border-cyan-950 flex flex-col  justify-center items-center  ">
          <motion.div
            animate={{
              boxShadow: "0px 0px 15px rgba(21, 144, 172, 0.6)",
            }}
            className="bg-white/5  border border-slate-600 bg-blur-sm w-[70%] h-full flex justify-center flex-col items-center rounded-xl"
          >
            <motion.strong
              animate={{
                textShadow: "0px 0px 10px rgba(49, 196, 233, 0.8)",
              }}
              className="text-center text-4xl mb-4  text-white"
            >
              Welcome Back
            </motion.strong>
            <p className="text-gray-400 ">
              Login to your Employee Management System
            </p>
            <div className="flex flex-col gap-6  w-[70%] ">
              <motion.div
                animate={{
                  scale: FocusedInput == "Email" ? 1.01 : 1,
                  boxShadow:
                    FocusedInput == "Email"
                      ? "0px 0px 15px rgba(55, 162, 233, 0.6)"
                      : "",
                }}
                transition={{
                  duration: 0.3,
                }}
                className="flex mb-6 border h-[65%] mt-4 rounded-lg justify-center items-center backdrop-blur-lg  border border-slate-600 hover:border-blue-400"
              >
                <MdOutlineEmail className="ml-2" size={22} />
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onFocus={() => setFocusedInput("Email")}
                  onBlur={() => setFocusedInput(null)}
                  type="email"
                  placeholder="Enter Email "
                  className=" outline-none font-black text-lg py-3 px-2 w-full "
                />
              </motion.div>
              <div className="">
                <motion.div
                  animate={{
                    scale: FocusedInput == "Password" ? 1.01 : 1,
                    boxShadow:
                      FocusedInput == "Password"
                        ? "0px 0px 15px rgba(55, 162, 233, 0.6)"
                        : "",
                  }}
                  transition={{
                    duration: 0.3,
                  }}
                  className="flex border backdrop-blur-lg rounded-lg border-slate-600 hover:border-blue-400  h-[65%] justify-center font-black text-lg items-center"
                >
                  <RiLockPasswordLine className="ml-2" size={22} />
                  <input
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onFocus={() => setFocusedInput("Password")}
                    onBlur={() => setFocusedInput(null)}
                    type={`${showPassword ? "password" : "text"}`}
                    placeholder="Enter password "
                    className=" outline-none py-3 px-2 w-full "
                  />
                  <span
                    onClick={showPasswordHandler}
                    className="mr-2 cursor-pointer "
                  >
                    {showPassword ? (
                      <BiShow className="mr-2" />
                    ) : (
                      <BiSolidHide className="mr-2" />
                    )}
                  </span>
                </motion.div>
                <span className="text-blue-600 font-bold ml-[60%]  cursor-pointer">
                  Forgot Password
                </span>
              </div>
              <motion.button
                disabled={busy || !email || !password}
                onClick={() => loginHandler()}
                whileTap={{
                  scale: 1.05,
                }}
                whileHover={{
                  boxShadow: "0px 0px 10px rgba(248, 245, 244, 0.5)",
                }}
                transition={{
                  duration: 0.4,
                }}
                className="bg-blue-600 py-3 text-xl disabled:cursor-not-allowed disabled:text-gray-600 disabled:bg-blue-400 rounded-lg font-bold cursor-pointer"
              >
                Login
              </motion.button>
            </div>
            {/* <div className="text-lg mt-2">
              <p>
                Don't have an account?{" "}
                <span
                  onClick={signUpHandler}
                  className=" text-blue-600 underline cursor-pointer"
                >
                  Sign-up
                </span>
              </p>
            </div> */}
          </motion.div>
        </div>
      </motion.div>
      {/* <Footer/> */}
    </div>
  );
};
export default LoginHandler;
