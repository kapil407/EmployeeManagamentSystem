import axios from "axios";
import Toast from "react-native-toast-message";
import { API_END_POINT } from "../Utils/constant";

const useUpdateLeaveStatus = () => {
  const updateLeaveStatus = async (data, role) => {
    try {
      const endpoint =
        role === "ADMIN"
          ? "/admin/Update-Leavestatus"
          : "/manager/Update-Leavestatus";

      const res = await axios.patch(
        `${API_END_POINT}${endpoint}`,
        data,
        { withCredentials: true }
      );

      console.log("res in status", res);

      if (res.data.success) {
        Toast.show({
          type: "success",
          text1: res.data.LeaveData.status,
        });

        return res.data;
      }
    } catch (error) {
      Toast.show({
        type: "error",
        text1:
          error.response?.data?.message ||
          "Failed to update leave",
      });

      return null;
    }
  };

  return updateLeaveStatus;
};

export default useUpdateLeaveStatus;