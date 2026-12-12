import axios from "axios";
import { useState } from "react";
import { useEffect } from "react";

const useFetchMyAttendence = () => {
    const [attendence,setAttendence]=useState([]);
  try {
    useEffect(() => {
      const fetchMyAttendence = async () => {
      
        const res = await axios.get("http://localhost:5200/get-myattendence", {
          withCredentials: true,
        });
        console.log("res in my attendemce ", res);
        if(res.data.success){
            setAttendence(res.data.myAttendence)
        }
      };
      fetchMyAttendence();
    }, []);
    return attendence;
  } catch (error) {
    console.log("error",error);
  }
};
export default useFetchMyAttendence;
