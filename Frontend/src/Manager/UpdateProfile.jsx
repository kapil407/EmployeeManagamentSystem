import { API_END_POINT } from "../constant.js";
import {  FaArrowLeft } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useDispatch, useSelector } from "react-redux";
import { updateUser } from "../Redux/UserSlice.js";
const UpdateProfile = () => {
  const dispatch = useDispatch();
  const user=useSelector(store=>store.user.user);
  const [name, setName] = useState(user.name||"");
  const [lastName, setLastName] = useState(user.lastName||"");
  const [address, setAddress] = useState(user.address||"");
  const [phone, setPhone] = useState(user.phone||"");
  const [bio, setBio] = useState(user.Bio||"");
  const [cnt,setCountCharacter]=useState(0);

  // console.log(name,lastName,phone,address)
  const navigate = useNavigate();

  const EditeProfileHandler = async () => {
    try {
      console.log("kapi");
      const res = await axios.patch(
        `${API_END_POINT}/update-myProfile`,
        {
          name,
          lastName,
          address,
          phone,
          Bio: bio,
        },
        {
          withCredentials: true,
        },
      );
      console.log("re in edite profile ", res);
      if (res.data.success) {
        dispatch(updateUser(res?.data?.updateMyProfile));
        toast.success(res.data.message);
        navigate('/my-profile')
      }
    } catch (error) {
      console.error("error in profile update ", error);
    }
  };
  return (
    <>
      <motion.div
    style={{
    backgroundImage: `url('/employeeSide2.webp')`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
  }}
        initial={{
          opacity: 0,
          y: 0,
        }}
        animate={{
          opacity: 1,
          y: 0,
        }}
        transition={{
          ease: "easeInOut",
        }}
        className="text-white w-screen h-screen bg-slate-900 p-2 flex items-center justify-center flex-col overflow-hidden"
      >
        
        <motion.div 
      whileInView={{boxShadow:'0px 0px 15px rgba(92, 203, 236, 0.6)'}}
        className="w-[60%] h-[98%] backdrop-blur-lg border border-slate-600 rounded-xl p-2 overflow-hidden">
          <h1
            className="flex items-center gap-3 cursor-pointer"
            onClick={() => navigate("/my-profile")}
          >
            <FaArrowLeft />
            Back
          </h1>

          <h1 className="text-center text-2xl font-bold text-cyan-500">
            Edite Your Profile
          </h1>

          <div className=" mt-8  flex items-center justify-center flex-col gap-6">
            <div className="flex  flex-col w-[60%] gap-1">
              <label htmlFor="firstName" className="font-bold text-gray-400">
                firstName
              </label>
              <input
                type="text"
                placeholder="Enter FirstName"
                id="firstName"
                className="w-full outline-none border px-2 py-3 font-bold border-slate-600 rounded-xl"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="flex  flex-col w-[60%] gap-1">
              <label htmlFor="firstName" className="font-bold text-gray-400">
                lastName
              </label>
              <input
                type="text"
                placeholder="Enter lastName"
                id="firstName"
                className="w-full outline-none border px-2 py-3 font-bold border-slate-600 rounded-xl"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
              />
            </div>
            <div className="flex  flex-col w-[60%] gap-1">
              <label htmlFor="firstName" className="font-bold text-gray-400">
                phoneNumber
              </label>
              <input
                type="Number"
                placeholder="Enter Phone Number"
                id="firstName"
                className="w-full outline-none border px-2 py-3 font-bold border-slate-600 rounded-xl"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
            <div className="flex  flex-col w-[60%] gap-1">
              <label htmlFor="firstName" className="font-bold text-gray-400">
                address
              </label>
              <input
                type="text"
                placeholder="Enter Address"
                id="firstName"
                className="w-full outline-none border px-2 py-3 font-bold border-slate-600 rounded-xl"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>
            <div className="flex  flex-col w-[60%] gap-1">
              <label htmlFor="firstName" className="font-bold text-gray-400">
                bio
              </label>
              <textarea
                type="text"
               
                maxLength={350}
                placeholder="Enter Bio"
                id="firstName"
                className="w-full outline-none border px-2 py-2 custom-scrollbar font-bold border-slate-600 rounded-xl "
                value={bio}
                onChange={(e) => {setBio(e.target.value),setCountCharacter(e.target.value.length)}}
              />
              <span>{cnt}/350 </span>
            </div>
          </div>
          <div className="mt-1 text-center font-bold">
            <button
            disabled={!name ||!lastName || !bio || !phone || !address}
              className="border border-green-900 cursor-pointer px-2 py-1 mr-4 disabled:cursor-not-allowed disabled:text-gray-400 disabled:bg-gray-200 rounded-xl bg-green-600"
              onClick={EditeProfileHandler}
            >
              Save Changes
            </button>
          </div>
        </motion.div>
      </motion.div>
    </>
  );
};
export default UpdateProfile;
