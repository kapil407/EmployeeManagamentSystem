
import axios from "axios";
import { useState } from "react";
import { toast } from "react-toastify";

const BASE_URL = "http://localhost:5200";

const useUpdateLeaveStatus = () => {
  
  const updateLeaveStatus = async (data, role) => {
    try {
     
      const endpoint =
        role === "ADMIN"
          ? "/admin/Update-Leavestatus"
          : "/manager/Update-Leavestatus";

      const res = await axios.patch(
        `${BASE_URL}${endpoint}`,
        data,
        { withCredentials: true }
      );
        console.log("res in status",res);
      if (res.data.success) {
        toast.success(res.data.LeaveData.status);
        return res.data;
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to update leave"
      );
      return null; 
    } 
  };

  return  updateLeaveStatus ;
};

export default useUpdateLeaveStatus;
