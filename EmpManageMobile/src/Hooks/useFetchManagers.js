import axios from "axios";
import { useState, useEffect } from "react";
import { setManager } from "../redux/ManagerSlice";
import { useDispatch } from "react-redux";
import { API_END_POINT } from "../Utils/constant";

export const useFetchAllManager = () => {
  const dispatch = useDispatch();
  const [managers, setManagers] = useState();

  useEffect(() => {
    const fetchManager = async () => {
      const res = await axios.get(
        `${API_END_POINT}/get-all-manager`,
        {
          withCredentials: true,
        }
      );

      if (res.data.success) {
        setManagers(res.data.AllProfile);
        dispatch(setManager(res.data.AllProfile));
      }
    };

    fetchManager();
  }, []);

  return managers;
};