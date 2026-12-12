import axios from "axios";
import { useEffect, useState } from "react";

const useFetchTeamAttendence=()=>{
     const [teamAttendence, setTeamAttendence] = useState([]);

  useEffect(() => {
    const empAttendenceHandler = async () => {
      try {
        const res = await axios.get("http://localhost:5200/get-Empattendence", {
          withCredentials: true,
        });
        console.log("res", res);
        if (res.data.success) {
          setTeamAttendence(res.data.empAttendence);
        }
      } catch (error) {
        console.log("error", error);
      }
    };
    empAttendenceHandler();
  }, []);
  return teamAttendence
}
export default useFetchTeamAttendence