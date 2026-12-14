import { API_END_POINT } from "../../constant.js";
import NavBarHandler from "../../Home/PrivateNavbar";
import { easeOut, motion } from "motion/react";
import { useNavigate } from "react-router-dom";
import Footer from "../../LandingPages/Footer";
import { FaCircle, FaEye, FaSearch, FaTrash } from "react-icons/fa";
import { employeesData } from "../../data";

import { useDispatch, useSelector } from "react-redux";
import { FaCircleUser } from "react-icons/fa6";
import useFetchAllEmployee from "../../Hooks/useFetchEmployee";
import axios from "axios";
import { EmpProfile } from "../../Redux/EmployeeSlice";
import { useState } from "react";
import { useEffect } from "react";

const AllEmployee = () => {
  useFetchAllEmployee();
  const [searchText, setSearchText] = useState("");
  const employee = useSelector((store) => store.employee.employee);
 
  let cnt = 0;
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const SHowEmloyeeHandler = async (id) => {
    try {
      navigate(`/employee-profile/${id}`);
    } catch (error) {
      console.error("show emp error", error);
    }
  };
  const [searchedEmp, setSearchedEmp] = useState([]);
  console.log("searchEmp",searchedEmp);
  useEffect(() => {
  if (!searchText.trim()) {
    setSearchedEmp([]);
    return;
  }

  const timer = setTimeout(async () => {
    try {
      const res = await axios.post(
        `${API_END_POINT}/search-employee`,
        { Searchedtext: searchText.trim() },
        { withCredentials: true }
      );

      setSearchedEmp(res.data.searchedEmp || []);
      console.log("Search result:", res.data);

    } catch (error) {
      console.log("Search error:", error);
      setSearchedEmp([]);
    }
  }, 500);

  return () => clearTimeout(timer);

}, [searchText]);

  return (
    <div 
    style={{
    backgroundImage: "url('/dashboard9.avif')",
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
  }}
    className="w-screen h-screen overflow-hidden text-white ">
      <NavBarHandler />
      
        <div className="flex justify-between h-[10%] w-screen items-center text-center mt-2 mx-2 pb-2">
          <motion.button
            onClick={() => navigate("/add-employee")}
            whileHover={{
              scale: 1.02,
              boxShadow: "0px 0px 15px rgba(58, 152, 223, 0.7)",
            }}
            className="mb-2 border font-bold  border-slate-600 px-2 py-1 rounded-lg cursor-pointer"
          >
            <span className="text-xl">+</span> Add new employee
          </motion.button>
          <h1 className="mt-1 text-2xl font-bold w-[33%]">All Employees</h1>
          <motion.div
            whileHover={{
              scale: 1.02,
              boxShadow: "0px 0px 15px rgba(241, 116, 104, 0.4)",
            }}
            className="px-4 py-2 flex items-center gap-4 mr-4 font-bold rounded-lg border-slate-700 bg-white/5 border outline-none min-w-[33%]"
          >
            <FaSearch size={20} />
            <input
              type="text"
              value={searchText}
              onChange={(e)=>setSearchText(e.target.value)}
              placeholder="Search employee..."
              className=" font-bold rounded-lg  outline-none w-full px-2"
            />
          </motion.div>
         
        </div>
       
        <motion.div className="flex   p-2  flex-wrap gap-8 w-full h-[80%] overflow-y-auto custom-scrollbar">
          {/* {employee profile card} */}
          {Array.isArray(employee) &&
            (searchedEmp?.length?searchedEmp:employee)?.map((emp) => {
              cnt++;
              return (
                <>
                  <motion.div
                    initial={cnt > 8 ? { opacity: 0, y: 50 } : undefined}
                    whileInView={cnt > 8 ? { opacity: 1, y: 0 } : undefined}
                    transition={
                      cnt > 8
                        ? {
                            duration: 0.8,
                          }
                        : undefined
                    }
                    key={emp?.empId}
                    whileHover={{
                      scale: 1.02,
                      boxShadow: "0px 0px 15px rgba(58, 152, 223, 0.7)",
                    }}
                    className="rounded-lg border-l backdrop-blur-xs border-r border-slate-600 px-3 py-4  min-w-[15%]  h-auto"
                  >
                    <div className="flex items-center  justify-between ">
                      <div></div>
                      
                        <motion.img
                          whileInView={{
                            boxShadow: "0px 0px 19px rgba(249, 153, 153, 0.7)",
                          }}
                          src={emp?.profilePicture || `${emp.gender==='MALE'?'/Male.png':'/Female.png'}`}
                          className="h-32 w-32 object-cover bg-center border rounded-full ml-12"
                          alt=""
                        />
                      
                      <motion.button
                        onClick={() => SHowEmloyeeHandler(emp?._id)}
                        whileHover={{
                          scale: 1.08,
                          boxShadow: "0px 0px 20px rgba(35, 191, 226, 0.7)",
                        }}
                        className="px-2 py-1 flex items-center gap-1 rounded-xl cursor-pointer"
                      >
                        <FaEye />
                        View
                      </motion.button>
                    </div>
                    <div className="text-center space-y-1">
                      <h1 className="font-bold text-3xl mt-2 text-cyan-400">
                        {emp?.name} {emp?.lastName}
                      </h1>

                      {/* <motion.div className="font-semibold bg-red-900 flex flex-col gap-2 min-w-0"> */}
                      <h1>
                        <span className="text-gray-400 font-bold"> EmpId:</span>{" "}
                        <span className=" font-bold text-lg">
                          EMP-{emp?.employeeId?.split("-")[1]}
                        </span>
                      </h1>
                      <h1>
                        <span className="text-gray-400 font-bold">
                          Designation:{" "}
                        </span>{" "}
                        <span className=" font-bold text-lg">
                          {emp?.designation}
                        </span>
                      </h1>
                      <h1>
                        <span className="text-gray-400 font-bold">
                          Department:
                        </span>{" "}
                        <span className=" font-bold text-lg">
                          {emp?.departmentName}
                        </span>
                      </h1>
                    </div>
                   
                  </motion.div>
                </>
              );
            })}
        
      </motion.div>
     
    </div>
  );
};
export default AllEmployee;
