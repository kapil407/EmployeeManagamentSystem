import { API_END_POINT } from "../constant.js";
import { FaLeftLong } from "react-icons/fa6";
import EmployeeSideBar from "./EmployeeSideBar";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useDispatch, useSelector } from "react-redux";
import { updateEmployee } from "../Redux/EmployeeSlice";

const EditeEmpProfile = () => {
  const user=useSelector(store=>store.employee.employee)
  console.log("ser",user)
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [focusedInput, setFocusedInput] = useState(null);
  const [name, setName] = useState(user?.name || "");
  const [lastName, setLastName] = useState(user?.lastName||"");
  const [address, setAddress] = useState( user?.address||"");
  const [bio, setBio] = useState( user?.Bio||"");
  const [phone, setPhone] = useState(user?.phone || "");



  const SaveChangesHandler = async () => {
    try {
      const res = await axios.patch(
        `${API_END_POINT}/update-myProfile`,
        { name, lastName, address, Bio: bio, phone },
        {
          withCredentials: true,
        },
      );
      console.log("res ", res);
      if (res.data.success) {
        dispatch(updateEmployee(res.data.updateMyProfile));
        navigate("/my-profile");
        toast.success(res.data.message);
      }
    } catch (error) {
      console.log("res of edite emp", error);
    }
  };
  return (
    <>
      <motion.main 
       style={{
        backgroundImage: `url('/editProfile1.webp')`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
      className="flex w-screen h-screen overflow-hidden">
        <EmployeeSideBar />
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
            duration: 0.4,
          }}
          className="w-full  rounded-xl bg-white/5 border border-slate-600 m-1 text-white"
        >
          <button
            className="flex items-center gap-3 font-bold px-4 cursor-pointer hover:text-cyan-400"
            onClick={() => navigate("/my-profile")}
          >
            <FaLeftLong />
            Back{" "}
          </button>
          <motion.main className="w-full h-full  flex items-center justify-center">
            <motion.div
              whileInView={{
                boxShadow: "0px 0px 15px rgba(238, 226, 226, 0.5)",
              }}
              className="w-[70%] h-[75%] rounded-xl p-2 bg-white/5"
            >
              <h1 className="text-center text-2xl text-cyan-400 font-bold">
                Edite your profile
              </h1>
              <motion.div className="flex flex-col gap-6 mt-6 w-[80%] items-center justify-center font-bold">
                <motion.input
                  animate={{
                    scale: focusedInput == "name" ? 1.01 : 1,
                    boxShadow:
                      focusedInput == "name"
                        ? "0px 0px 15px rgba(55, 162, 233, 0.6)"
                        : "",
                  }}
                  transition={{
                    duration: 0.3,
                  }}
                  value={name}
                  onFocus={() => setFocusedInput("name")}
                  onBlur={() => setFocusedInput(null)}
                  onChange={(e) => setName(e.target.value)}
                  type="text"
                  placeholder="Enter FirstName"
                  className="w-[70%] ml-50 border-slate-600 outline-none backdrop-blur-lg border hover:border-cyan-400 px-2 py-3 rounded-xl"
                />
                <motion.input
                  animate={{
                    scale: focusedInput == "lastName" ? 1.01 : 1,
                    boxShadow:
                      focusedInput == "lastName"
                        ? "0px 0px 15px rgba(55, 162, 233, 0.6)"
                        : "",
                  }}
                  transition={{
                    duration: 0.3,
                  }}
                  onFocus={() => setFocusedInput("lastName")}
                  onBlur={() => setFocusedInput(null)}
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  type="text"
                  placeholder="Enter lastName"
                  className="w-[70%] ml-50 border-slate-600 backdrop-blur-lg outline-none border hover:border-cyan-400 px-2 py-3 rounded-xl"
                />

                <motion.input
                  animate={{
                    scale: focusedInput == "phone" ? 1.01 : 1,
                    boxShadow:
                      focusedInput == "phone"
                        ? "0px 0px 15px rgba(55, 162, 233, 0.6)"
                        : "",
                  }}
                  transition={{
                    duration: 0.3,
                  }}
                  onFocus={() => setFocusedInput("phone")}
                  onBlur={() => setFocusedInput(null)}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  type="Number"
                  placeholder="Enter Phone Number"
                  className="w-[70%] ml-50 hover:border-cyan-400 backdrop-blur-lg border-slate-600 outline-none border px-2 py-3 rounded-xl"
                />
                <motion.input
                  animate={{
                    scale: focusedInput == "address" ? 1.01 : 1,
                    boxShadow:
                      focusedInput == "address"
                        ? "0px 0px 15px rgba(55, 162, 233, 0.6)"
                        : "",
                  }}
                  transition={{
                    duration: 0.3,
                  }}
                  onFocus={() => setFocusedInput("address")}
                  onBlur={() => setFocusedInput(null)}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                 
                  type="text"
                  placeholder="Enter Address"
                  className="w-[70%] ml-50 hover:border-cyan-400 backdrop-blur-lg border-slate-600 outline-none border px-2 py-3 rounded-xl"
                />
                <motion.textarea
                maxLength={350}
                 animate={{
                    scale: focusedInput == "bio" ? 1.01 : 1,
                    boxShadow:
                      focusedInput == "bio"
                        ? "0px 0px 15px rgba(55, 162, 233, 0.6)"
                        : "",
                  }}
                  transition={{
                    duration: 0.3,
                  }}
                  onFocus={() => setFocusedInput("bio")}
                  onBlur={() => setFocusedInput(null)}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                
                  type="text"
                  placeholder="Enter Bio"
                  className="w-[70%] custom-scrollbar backdrop-blur-lg  hover:border-cyan-400 ml-50 border-slate-600 outline-none border px-2 py-3 rounded-xl"
                />
               
              </motion.div>
               <h1 className="text-sm text-center ml-57  w-full">{bio.length}/350</h1>
              <motion.div className="w-full items-center flex justify-center">
                <motion.button
                disabled={!name || !lastName || !bio || !phone || !address}
                  onClick={SaveChangesHandler}
                  whileTap={{
                    scale: 1.03,
                    boxShadow: "0px 0px 10px rgba(31, 234, 234, 0.5)",
                  }}
                  className="bg-green-800 cursor-pointer disabled:cursor-not-allowed disabled:bg-gray-600 rounded-xl font-bold w-fit py-1.5 px-2 "
                >
                  Save Changes
                </motion.button>
              </motion.div>
            </motion.div>
          </motion.main>
        </motion.div>
      </motion.main>
    </>
  );
};
export default EditeEmpProfile;
