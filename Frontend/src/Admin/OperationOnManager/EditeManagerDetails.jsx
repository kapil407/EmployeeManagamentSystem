import { API_END_POINT } from "../../constant.js";
import { FaLeftLong } from "react-icons/fa6";
import { motion } from "motion/react";
import { FaSave } from "react-icons/fa";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { useState } from "react";
import { updateManager } from "../../Redux/ManagerSlice";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";

const EditeManagerDetails = () => {
  const dispatch = useDispatch();
    const { id } = useParams();
  const Users=useSelector(store=>store.manager.manager);
 

  const manager=Users?.find((m)=>m._id===id);
   console.log(Users);

  console.log("manager",manager)
  const navigate = useNavigate();
  const [designation, setDesignation] = useState(""|| manager?.designation);
  const [department, setDepartment] = useState("" || manager?.departmentName);
  const [salary, setSalary] = useState(""|| manager?.salary);
  const [role, setRole] = useState(""|| manager?.role);
  


  const EditeHandler = async () => {
    try {
      const res = await axios.patch(
        `${API_END_POINT}/update-manager/${id}`,
        {
          designation,
          department,
          salary,
          role,
          
        },
        {
          withCredentials: true,
        },
      );
      console.log("res in edite Handler ", res);
      if (res.data.success) {
        toast.success(res.data.message)
        dispatch(updateManager(res.data.manager));
      }
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <>
      <motion.div
       style={{
    backgroundImage: `url('/dashboard9.avif')`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
  }}
        initial={{
          opacity: 0,
          y: 0,
        }}
        whileInView={{
          opacity: 1,
          y: 0,
        }}
        transition={{
          duration: 0.6,
        }}
        className="text-white w-screen h-screen  flex items-center justify-center"
      >
        <div className="w-[60%] h-[76%] bg-white/7 backdrop-blur-sm border border-slate-600 p-4 rounded-xl">
          <div className="flex gap-4 items-center pb-8">
            <button
              onClick={() => navigate(`/manager-profile/${id}`)}
              className="flex items-center gap-2  cursor-pointer font-semibold"
            >
              {" "}
              <FaLeftLong size={20} /> Back
            </button>
          </div>
          <div className="flex flex-col w-full  gap-4">
            <div className="flex flex-col">
              <label htmlFor="Designation" className="font-bold">
                Update Designation
              </label>
              <motion.input
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                whileHover={{
                  scale: 1.015,
                  boxShadow: "0px 0px 15px rgba(87, 190, 237, 0.5)",
                }}
                transition={{
                  duration: 0.4,
                }}
                type="text"
                id=""
                Designation
                placeholder="Update Designation"
                className="py-4 mt-1 border rounded-xl px-4 outline-none font-bold  border-slate-600"
              />
            </div>
            <div className="flex flex-col">
              <label htmlFor="Department" className="font-bold">
                Update Department{" "}
              </label>
              <motion.input
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                whileHover={{
                  scale: 1.015,
                  boxShadow: "0px 0px 15px rgba(87, 190, 237, 0.5)",
                }}
                transition={{
                  duration: 0.4,
                }}
                type="text"
                id="Department"
                placeholder="Update Department "
                className="py-4 border mt-1 rounded-xl px-4 outline-none font-bold  border-slate-600"
              />
            </div>
            <div className="flex flex-col">
              <label htmlFor="Salary" className="font-bold">
                Update Salary
              </label>
              <motion.input
                value={salary}
                onChange={(e) => setSalary(e.target.value)}
                whileHover={{
                  scale: 1.015,
                  boxShadow: "0px 0px 15px rgba(87, 190, 237, 0.5)",
                }}
                transition={{
                  duration: 0.4,
                }}
                type="text"
                id="Salary"
                placeholder="Update Salary"
                className="py-4 border mt-1 rounded-xl px-4 outline-none font-bold  border-slate-600"
              />
            </div>
            <div className="flex flex-col">
              <label htmlFor="Address" className="font-bold">
                Role
              </label>
              <motion.input
                value={role}
                onChange={(e) => setRole(e.target.value)}
                whileHover={{
                  scale: 1.015,
                  boxShadow: "0px 0px 15px rgba(87, 190, 237, 0.5)",
                }}
                transition={{
                  duration: 0.4,
                  ease: "easeInOut",
                }}
                type="text"
                id="Addrees"
                placeholder="Update role"
                className="py-4 mt-1 border rounded-xl px-4 outline-none font-bold  border-slate-600"
              />
            </div>
          </div>
          <div className="flex mt-4 text-center  justify-center w-full">
            <motion.button
            disabled={!designation || !department || !salary || !role}
              onClick={EditeHandler}
              whileTap={{
                scale: 1.03,
                boxShadow: "0px 0px 25px rgba(237, 228, 228, 0.7)",
              }}
              className="bg-blue-600 font-bold disabled:cursor-not-allowed px-4 py-2 rounded-xl cursor-pointer disabled:bg-gray-600 "
            >
              {" "}
              Save Changes
            </motion.button>
          </div>
        </div>
      </motion.div>
    </>
  );
};
export default EditeManagerDetails;
