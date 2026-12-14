import { API_END_POINT } from "../../constant.js";
import NavBarHandler from "../../Home/PrivateNavbar.jsx";
import { easeOut, motion, time } from "motion/react";
import { useNavigate } from "react-router-dom";
import Footer from "../../LandingPages/Footer.jsx";
import { FaEye, FaSearch, FaTrash } from "react-icons/fa";

import { useDispatch, useSelector } from "react-redux";
import { removeInvalidDepartments } from "../../Redux/DepartmentSlice.js";
import { useState } from "react";
import { useEffect } from "react";
import axios from "axios";

const AllDepartment = () => {
  const [isLoading ,setLoading]=useState(false);
  
  const navigate = useNavigate();
  const deptData = useSelector((store) => store.department.department);
  const [searchText, setSearchText] = useState("");
  const [searchedDept, setSearchedDept] = useState([]);

  let cnt = 0;
  useEffect(() => {
    if (!searchText.length) {
      setSearchedDept([]);
      return;
    }
    setLoading(prev=>!prev)
    const timer = setTimeout(async () => {
     try {
       const res = await axios.post(
         `${API_END_POINT}/search-department`,
         { searchText: searchText.trim() },
         { withCredentials: true },
       );
       console.log("search dept", res);
       setSearchedDept(res.data.searchedDepartment || []);
     } catch (error) {
        console.error("error ",error);
     }finally{
      setLoading(prev=>!prev);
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
    className="w-screen text-white h-screen overflow-hidden">
      <NavBarHandler />
      {/* <motion.div
       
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
        className="text-white  w-screen p-2 flex flex-col h-[90%] gap-2 items-center bg-slate-950"
      > */}
        <div className="flex justify-between mt-2 h-[10%]  mx-1 pb-2 w-screen items-center text-center">
           <motion.button
            onClick={() => navigate("/add-department")}
            whileHover={{
              scale: 1.02,
              boxShadow: "0px 0px 15px rgba(58, 152, 223, 0.7)",
            }}
            className="mb-2 border font-bold  border-slate-600 px-2 py-1 rounded-lg cursor-pointer"
          >
            <span className="text-xl ">+</span> Add New Department
          </motion.button>
          
          <h1 className="mt-1 text-2xl font-bold w-[33%]">All Department</h1>
          <motion.div
            whileHover={{
              scale: 1.02,
              boxShadow: "0px 0px 15px rgba(134, 213, 232, 0.4)",
            }}
            className="px-4 py-2 flex items-center gap-2 mr-4 font-bold rounded-lg border-slate-700  border outline-none min-w-[33%]"
          >
            <FaSearch size={20} />
            <input
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              type="text"
              placeholder="Search Department... "
              className=" font-black rounded-lg  outline-none w-full px-2"
            />
          </motion.div>
       
        {/* <motion.div className="flex w-full"> */}
         
        {/* </motion.div> */}
         </div>
        <motion.div className="flex   p-2  flex-wrap gap-8 w-full h-[80%] overflow-y-auto custom-scrollbar">
          {/* {employee profile card} */}

          {searchText.length && !searchedDept.length ? (
            <h1 className="w-full h-full  flex mt-25 font-bold justify-center">
             {
              isLoading ?"Searching...":
              (searchText.length>0 && searchedDept.length===0)?" Not Found":null}
            </h1>
          ) : (
            (searchedDept?.length ? searchedDept : deptData)?.map((dept) => {
              cnt++;
              return (
                <>
                  <motion.div
                    key={dept.departmentCode}
                    whileInView={
                      cnt > 6
                        ? {
                            opacity: 1,
                            y: 0,
                          }
                        : undefined
                    }
                    initial={
                      cnt > 6
                        ? {
                            opacity: 0,
                            y: 40,
                          }
                        : undefined
                    }
                    transition={
                      cnt > 6
                        ? {
                            duration: 1,
                          }
                        : undefined
                    }
                    whileHover={{
                      scale: 1.02,
                      boxShadow: "0px 0px 15px rgba(58, 152, 223, 0.7)",
                    }}
                    className="rounded-lg border-l-2 backdrop-blur-xl  border-r-2 border-slate-500 p-4  w-[30%] h-auto"
                  >
                    <div className="flex items-center justify-between">
                      <h1 className="font-black text-2xl text-cyan-600 mb-2">
                        {dept?.departmentName}
                      </h1>
                      <motion.button
                        onClick={() => navigate(`/dept-details/${dept._id}`)}
                        whileHover={{
                          scale: 1.03,
                          boxShadow: "0px 0px 20px rgba(140, 225, 240, 0.7)",
                        }}
                        className="flex items-center gap-3 px-2 py-1 rounded-xl cursor-pointer"
                      >
                        <FaEye />
                        <span>View</span>
                      </motion.button>
                    </div>

                    <motion.div className="font-semibold flex flex-col gap-2">
                      <h1>
                        <span className="text-gray-400"> DeparmentCode:</span>{" "}
                        <span>{dept?.departmentCode}</span>
                      </h1>
                      {dept?.manager ? (
                        <h1>
                          <span className="text-gray-400">MANAGER :</span>{" "}
                          <span className="text-xl font-black">
                            {dept?.managerName}
                          </span>{" "}
                        </h1>
                      ) : (
                        <h1>
                          <span className="text-gray-400">MANAGER :</span>{" "}
                          <span className="text-xl font-black">
                            Not Assigned
                          </span>{" "}
                        </h1>
                      )}
                      <h1 className="text-gray-400">{dept?.description}</h1>
                    </motion.div>
                  </motion.div>
                </>
              );
            })
          )}
        </motion.div>
      {/* </motion.div> */}
      {/* <Footer /> */}
    </div>
  );
};
export default AllDepartment;
