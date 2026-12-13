import axios from "axios";
import { useState } from "react";
import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { setLeave } from "../redux/LeaveSlice.js";
import { API_END_POINT } from "../Utils/constant.js";

const useFetchManagersLeave = (flag) => {
  const [requests, setRequets] = useState([]);
  const dispatch = useDispatch();

  useEffect(() => {
    const fetchManagerHandler = async () => {
      try {
        console.log("kapil")
        const res = await axios.get(
          `${API_END_POINT}/get-managerleave`,
          {
            withCredentials: true,
          }
        );

        console.log("res----", res);

        if (res.data.success) {
          setRequets(res.data.allLeave);
          dispatch(setLeave(res.data.allLeave));
        }
      } catch (error) {
        console.log("error", error);
      }
    };

    fetchManagerHandler();
  }, [flag]);

  console.log("resquest ", requests);

  return requests;
};

export default useFetchManagersLeave;
