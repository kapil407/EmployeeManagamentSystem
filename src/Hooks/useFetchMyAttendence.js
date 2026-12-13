import axios from "axios";
import { useState } from "react";
import { useEffect } from "react";
import { API_END_POINT } from "../Utils/constant";

const useFetchMyAttendence = () => {
  const [attendence, setAttendence] = useState([]);

  useEffect(() => {
    const fetchMyAttendence = async () => {
      try {
        const res = await axios.get(
          `${API_END_POINT}/get-myattendence`,
          {
            withCredentials: true,
          }
        );

        console.log("res in my attendemce ", res);

        if (res.data.success) {
          setAttendence(res.data.myAttendence);
        }
      } catch (error) {
        console.log("error", error);
      }
    };

    fetchMyAttendence();
  }, []);

  return attendence;
};

export default useFetchMyAttendence;