import axios from "axios";
import { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { setDepartment } from "../redux/DepartmentSlice.js";
import { API_END_POINT } from "../Utils/constant";

const useFetchAllDepartment = () => {
  const dispatch = useDispatch();
  const [deptData, setDeptData] = useState([]);

  useEffect(() => {
    console.log("kapil kumar")
    const fetchDept = async () => {
      try {
        const res = await axios.get(
          `http://10.0.2.2:5200/get-all-department`,
          {
            withCredentials: true,
          }
        );
  
        if (res.data.success) {
          setDeptData(res?.data?.getAllDepartment);
          dispatch(setDepartment(res.data.getAllDepartment));
        }
      } catch (error) {
  console.log("Department API URL:", error.config?.url);
  console.log("Status:", error.response?.status);
  console.log("Backend Response:", error.response?.data);
}
    };

    fetchDept();
  }, []);

  return deptData;
};

export default useFetchAllDepartment;