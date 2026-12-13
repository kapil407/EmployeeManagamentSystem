import axios from "axios";
import { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { setEmployee } from "../redux/EmployeeSlice";
import { API_END_POINT } from "../Utils/constant";

const useFetchAllEmployee = () => {
  const dispatch = useDispatch();
  const [empData, setEmpData] = useState([]);

  useEffect(() => {
    const fetchDept = async () => {
      const res = await axios.get(
        `${API_END_POINT}/get-all-employee`,
        {
          withCredentials: true,
        }
      );

      if (res.data.success) {
        setEmpData(res?.data?.AllProfile);
        dispatch(setEmployee(res.data.AllProfile));
      }
    };

    fetchDept();
  }, []);

  return empData;
};

export default useFetchAllEmployee;