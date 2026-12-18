import { ScreenScrollView } from '../Components/ScreenScroll';
import { API_END_POINT } from "../constants";
import React, { useEffect, useState } from "react";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ImageBackground,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Alert,
} from "react-native";

import { FontAwesome6 } from "@react-native-vector-icons/fontawesome6";
import DateTimePicker from "../Components/CompatibleDateTimePicker";

import axios from "axios";
import { useDispatch } from "react-redux";
import Toast from "react-native-toast-message";

import SideBar from "./SideBar";
import GlassView from "../Components/GlassView.jsx";
import { addLeave, setLeave } from "../redux/LeaveSlice";

const getLocalDate = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const LeaveBalanceCard = ({
  title,
  value,
  icon,
  color,
  bg,
}) => {
  return (
    <View style={styles.balanceCardWrapper}>
      <GlassView
        blur="lg"
        className="bg-white/5 border border-slate-600 rounded-xl p-3"
      >
        <View className="items-center gap-2">
          <View
            style={[
              styles.balanceIcon,
              { backgroundColor: bg },
            ]}
          >
            <FontAwesome6
              name={icon}
              size={30}
              color={color}
              iconStyle="solid"
            />
          </View>

          <Text className="text-white font-bold text-base text-center">
            {title}
          </Text>

          <Text className="text-white text-2xl font-bold">
            {value}
          </Text>
        </View>
      </GlassView>
    </View>
  );
};

const ApplyLeaveComponent = () => {
  const dispatch = useDispatch();

  const [flage, setFlage] = useState(false);

  const [leaveType, setLeaveType] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reason, setReason] = useState("");

  const [requests, setRequests] = useState([]);
  const [leaveUsed, setLeaveUsed] = useState([]);

  const [leaveLimits] = useState({
    Casual: 12,
    Sick: 8,
    Earned: 15,
  });

  const [isLeaveTypeOpen, setIsLeaveTypeOpen] =
    useState(false);

  const [datePicker, setDatePicker] = useState(null);

  const totalDays =
    startDate && endDate && endDate >= startDate
      ? Math.floor(
          (new Date(endDate + "T00:00:00.000Z") -
            new Date(startDate + "T00:00:00.000Z")) /
            (1000 * 60 * 60 * 24)
        ) + 1
      : 0;

  const ApprovedCasualLeave = leaveUsed.reduce(
    (cnt, leave) => {
      if (
        leave.status === "Approved" &&
        leave.leaveType === "Casual"
      ) {
        return cnt + (Number(leave.totalDays) || 0);
      }

      return cnt;
    },
    0
  );

  const ApprovedSickLeave = leaveUsed.reduce(
    (cnt, leave) => {
      if (
        leave.status === "Approved" &&
        leave.leaveType === "Sick"
      ) {
        return cnt + (Number(leave.totalDays) || 0);
      }

      return cnt;
    },
    0
  );

  const ApprovedEarnedLeave = leaveUsed.reduce(
    (cnt, leave) => {
      if (
        leave.status === "Approved" &&
        leave.leaveType === "Earned"
      ) {
        return cnt + (Number(leave.totalDays) || 0);
      }

      return cnt;
    },
    0
  );

  const balance = {
    Casual: ApprovedCasualLeave,
    Sick: ApprovedSickLeave,
    Earned: ApprovedEarnedLeave,
  };

  const totalUsed =
    balance.Casual + balance.Sick + balance.Earned;

  const totalRemaining = Object.values(leaveLimits).reduce(
    (sum, value) => sum + value,
    0
  );

  const availableBalance = leaveType
    ? Math.max(0, leaveLimits[leaveType] - balance[leaveType])
    : 0;

  const clearForm = () => {
    setLeaveType("");
    setStartDate("");
    setEndDate("");
    setReason("");
    setIsLeaveTypeOpen(false);
    setDatePicker(null);
  };

  /* Apply Leave */

  const ApplyLeaveHandler = async () => {
    if (
      !leaveType ||
      !startDate ||
      !endDate ||
      !reason.trim()
    ) {
      Alert.alert("Please fill all required fields.");
      return;
    }

    if (endDate < startDate) {
      Alert.alert(
        "To Date cannot be earlier than From Date."
      );
      return;
    }

    if (startDate < getLocalDate()) {
      Alert.alert("Past dates cannot be selected.");
      return;
    }

    if (totalDays > availableBalance) {
      Alert.alert("Insufficient leave balance.");
      return;
    }

    try {
      const res = await axios.post(
        API_END_POINT + "/apply-my-leave",
        {
          leaveType,
          startDate,
          endDate,
          reason,
          totalDays,
        },
        {
          withCredentials: true,
        }
      );

      if (res.data.success) {
        dispatch(addLeave(res.data.newApply));

        setFlage((prev) => !prev);

        Toast.show({
          type: "success",
          text1: res.data.message,
        });

        clearForm();
      }
    } catch (error) {
      console.log("API ERROR:", error.response?.data);

      Toast.show({
        type: "error",
        text1:
          error.response?.data?.message ||
          "Something went wrong",
      });
    }
  };

  /* Fetch Leave History */

  useEffect(() => {
    const LeaveHistory = async () => {
      try {
        const res = await axios.get(
          API_END_POINT + "/get-my-leavehistory",
          {
            withCredentials: true,
          }
        );

        if (res.data.success) {
          const allLeave = Array.isArray(res.data.AllLeave)
            ? res.data.AllLeave
            : [];

          dispatch(setLeave(allLeave));
          setLeaveUsed(allLeave);
          setRequests(allLeave);
        }
      } catch (error) {
        console.log(
          "Error in leave history:",
          error.message
        );
      }
    };

    LeaveHistory();
  }, [flage, dispatch]);

  /* Date Picker */

  const handleDateChange = (event, selectedDate) => {
    const field = datePicker;

    setDatePicker(null);

    if (
      event.type === "dismissed" ||
      !selectedDate
    ) {
      return;
    }

    const formattedDate = getLocalDate(selectedDate);

    if (field === "start") {
      setStartDate(formattedDate);

      if (endDate && formattedDate > endDate) {
        setEndDate("");
      }
    } else {
      setEndDate(formattedDate);
    }
  };

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "Approved":
        return {
          container:
            "bg-green-600/20 border border-green-600/30",
          text: "text-green-400",
        };

      case "Pending":
        return {
          container:
            "bg-yellow-600/20 border border-yellow-600/30",
          text: "text-yellow-400",
        };

      case "Rejected":
        return {
          container:
            "bg-red-600/20 border border-red-600/30",
          text: "text-red-400",
        };

      default:
        return {
          container: "bg-slate-600",
          text: "text-white",
        };
    }
  };

  const isDisabled =
    !leaveType ||
    !startDate ||
    !endDate ||
    !reason.trim() ||
    totalDays <= 0 ||
    totalDays > availableBalance;

  return (
    <ImageBackground
      source={require("../assets/ManagerMobile.jpg")}
      resizeMode="cover"
      style={styles.background}
      className="mt-14"
    >
      <SideBar />

      <KeyboardAvoidingView
        behavior={
          Platform.OS === "ios" ? "padding" : undefined
        }
        style={{ flex: 1 }}
      >
        <ScreenScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContainer}
        >
          <View className="border border-slate-700 rounded-xl p-2 bg-white/5">

            {/* Page Header */}

            <View className="mb-4">
              <Text className="text-3xl font-bold text-cyan-400">
                Apply Leave
              </Text>

              <Text className="text-gray-400 text-sm mt-1">
                Submit a leave request and track its status.
              </Text>
            </View>

            {/* Leave Balance */}

            <Text className="text-xl font-bold text-white mb-2">
              Leave Balance{" "}
              <Text className="text-gray-400 text-sm font-normal">
                (This Year)
              </Text>
            </Text>

            <View style={styles.balanceGrid}>
              <LeaveBalanceCard
                title="Casual Leave"
                value={`${12 - balance.Casual}/12`}
                icon="umbrella-beach"
                color="#4ade80"
                bg="rgba(34,197,94,0.15)"
              />

              <LeaveBalanceCard
                title="Sick Leave"
                value={`${8 - balance.Sick}/8`}
                icon="briefcase-medical"
                color="#c084fc"
                bg="rgba(168,85,247,0.15)"
              />

              <LeaveBalanceCard
                title="Earned Leave"
                value={`${15 - balance.Earned}/15`}
                icon="layer-group"
                color="#60a5fa"
                bg="rgba(59,130,246,0.15)"
              />

              <LeaveBalanceCard
                title="Total Remaining"
                value={`${totalRemaining - totalUsed}/35`}
                icon="calendar-check"
                color="#facc15"
                bg="rgba(234,179,8,0.15)"
              />
            </View>

            {/* Apply New Leave */}

            <View className="bg-white/5 border border-slate-600 rounded-xl mt-3 p-3">

              <GlassView blur="lg" className="mb-4">
                <Text className="text-xl font-bold text-white">
                  Apply New Leave
                </Text>
              </GlassView>

              <View className="gap-4">

                {/* Leave Type */}

                <View>
                  <GlassView
                    blur="lg"
                    className="self-start rounded-xl px-2 mb-1"
                  >
                    <Text className="text-white font-semibold">
                      Leave Type{" "}
                      <Text className="text-red-400">*</Text>
                    </Text>
                  </GlassView>

                  <GlassView
                    blur="sm"
                    className="bg-white/5 border border-slate-600 rounded-lg"
                  >
                    <TouchableOpacity
                      onPress={() =>
                        setIsLeaveTypeOpen((prev) => !prev)
                      }
                      className="flex-row justify-between items-center px-3 py-3"
                    >
                      <Text className="text-gray-100">
                        {leaveType
                          ? `${leaveType} Leave`
                          : "Select Leave Type"}
                      </Text>

                      <FontAwesome6
                        name={
                          isLeaveTypeOpen
                            ? "chevron-up"
                            : "chevron-down"
                        }
                        size={14}
                        color="#ffffff"
                        iconStyle="solid"
                      />
                    </TouchableOpacity>

                    {isLeaveTypeOpen &&
                      ["Casual", "Sick", "Earned"].map(
                        (type) => (
                          <TouchableOpacity
                            key={type}
                            onPress={() => {
                              setLeaveType(type);
                              setIsLeaveTypeOpen(false);
                            }}
                            className="border-t border-slate-600 px-3 py-3"
                          >
                            <Text className="text-white">
                              {type} Leave
                            </Text>
                          </TouchableOpacity>
                        )
                      )}
                  </GlassView>
                </View>

                {/* Dates */}

                <View className="flex-row gap-2">

                  <View className="flex-1">
                    <GlassView
                      blur="lg"
                      className="self-start rounded-xl px-2 mb-1"
                    >
                      <Text className="text-white font-semibold">
                        From Date{" "}
                        <Text className="text-red-400">*</Text>
                      </Text>
                    </GlassView>

                    <GlassView
                      blur="sm"
                      className="bg-white/5 border border-slate-600 rounded-lg"
                    >
                      <TouchableOpacity
                        onPress={() => setDatePicker("start")}
                        className="flex-row items-center justify-between px-2 py-3"
                      >
                        <Text className="text-white text-sm">
                          {startDate || "Select Date"}
                        </Text>

                        <FontAwesome6
                          name="calendar-days"
                          size={15}
                          color="#ffffff"
                          iconStyle="solid"
                        />
                      </TouchableOpacity>
                    </GlassView>
                  </View>

                  <View className="flex-1">
                    <Text className="text-white font-semibold mb-1">
                      To Date{" "}
                      <Text className="text-red-400">*</Text>
                    </Text>

                    <GlassView
                      blur="sm"
                      className={`bg-white/5 border border-slate-600 rounded-lg ${
                        !startDate ? "opacity-50" : ""
                      }`}
                    >
                      <TouchableOpacity
                        disabled={!startDate}
                        onPress={() => setDatePicker("end")}
                        className="flex-row items-center justify-between px-2 py-3"
                      >
                        <Text className="text-white text-sm">
                          {endDate || "Select Date"}
                        </Text>

                        <FontAwesome6
                          name="calendar-days"
                          size={15}
                          color="#ffffff"
                          iconStyle="solid"
                        />
                      </TouchableOpacity>
                    </GlassView>
                  </View>

                </View>

                {datePicker && (
                  <DateTimePicker
                    mode="date"
                    display="default"
                    value={
                      datePicker === "start"
                        ? startDate
                          ? new Date(startDate + "T00:00:00")
                          : new Date()
                        : new Date(
                            (endDate || startDate) +
                              "T00:00:00"
                          )
                    }
                    minimumDate={
                      datePicker === "end" && startDate
                        ? new Date(startDate + "T00:00:00")
                        : new Date(getLocalDate() + "T00:00:00")
                    }
                    onChange={handleDateChange}
                  />
                )}

                {/* Total Requested Days */}

                <GlassView
                  blur="sm"
                  className="bg-white/5 rounded-lg px-3 py-3"
                >
                  <View className="flex-row justify-between items-center">
                    <Text className="text-gray-300 text-sm">
                      Total Requested Days
                    </Text>

                    <Text className="text-xl font-bold text-cyan-400">
                      {totalDays} Days
                    </Text>
                  </View>
                </GlassView>

                {/* Reason */}

                <View>
                  <GlassView
                    blur="xl"
                    className="self-start px-2 rounded-xl mb-1"
                  >
                    <Text className="text-white font-semibold">
                      Reason{" "}
                      <Text className="text-red-400">*</Text>
                    </Text>
                  </GlassView>

                  <GlassView
                    blur="sm"
                    className="bg-white/5 border border-slate-600 rounded-lg"
                  >
                    <TextInput
                      value={reason}
                      onChangeText={setReason}
                      maxLength={300}
                      multiline
                      numberOfLines={4}
                      textAlignVertical="top"
                      placeholder="Enter reason for leave..."
                      placeholderTextColor="#e5e7eb"
                      className="text-white px-3 py-2"
                      style={styles.reasonInput}
                    />
                  </GlassView>

                  <Text className="text-gray-400 text-xs text-right mt-1">
                    {reason.length}/300
                  </Text>
                </View>

                {/* Available Balance */}

                <View className="bg-white/5 rounded-lg px-3 py-3 flex-row justify-between items-center">
                  <Text className="text-gray-300 text-sm">
                    Available Balance
                  </Text>

                  <Text className="text-green-400 font-bold">
                    {leaveType
                      ? `${availableBalance} Days`
                      : "--"}
                  </Text>
                </View>

                {leaveType &&
                  totalDays > availableBalance && (
                    <View className="flex-row items-center gap-2">
                      <FontAwesome6
                        name="circle-exclamation"
                        size={16}
                        color="#f87171"
                        iconStyle="solid"
                      />

                      <Text className="text-red-400 text-sm">
                        Insufficient leave balance.
                      </Text>
                    </View>
                  )}

                {/* Buttons */}

                <View className="flex-row gap-3">

                  <TouchableOpacity
                    onPress={clearForm}
                    className="flex-1 bg-slate-600 rounded-lg py-3 flex-row justify-center items-center gap-2"
                  >
                    <FontAwesome6
                      name="xmark"
                      size={16}
                      color="#ffffff"
                      iconStyle="solid"
                    />

                    <Text className="text-white font-semibold">
                      Cancel
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    disabled={isDisabled}
                    onPress={ApplyLeaveHandler}
                    className={`flex-1 bg-cyan-500 rounded-lg py-3 flex-row justify-center items-center gap-2 ${
                      isDisabled ? "opacity-40" : ""
                    }`}
                  >
                    <FontAwesome6
                      name="paper-plane"
                      size={14}
                      color="#0f172a"
                      iconStyle="solid"
                    />

                    <Text className="text-slate-900 font-bold">
                      Submit Request
                    </Text>
                  </TouchableOpacity>

                </View>
              </View>
            </View>

            {/* Leave Summary */}

            <View className="bg-white/5 border border-slate-600 rounded-xl mt-3 p-3">

              <GlassView blur="lg" className="mb-3">
                <View className="flex-row items-center gap-3">
                  <View className="bg-green-500/15 rounded-full p-3">
                    <FontAwesome6
                      name="calendar-check"
                      size={24}
                      color="#4ade80"
                      iconStyle="solid"
                    />
                  </View>

                  <Text className="text-xl font-bold text-white">
                    Leave Summary
                  </Text>
                </View>
              </GlassView>

              <View className="gap-4">

                <View className="flex-row justify-between border-b border-slate-600 pb-3">
                  <Text className="text-gray-300">
                    Requested Days
                  </Text>

                  <Text className="text-white font-bold">
                    {totalDays || "--"}
                  </Text>
                </View>

                <View className="flex-row justify-between border-b border-slate-600 pb-3">
                  <Text className="text-gray-300">
                    Available Balance
                  </Text>

                  <Text className="text-green-400 font-bold">
                    {leaveType
                      ? availableBalance
                      : totalRemaining - totalUsed}{" "}
                    Days
                  </Text>
                </View>

                <View className="flex-row justify-between">
                  <Text className="text-gray-300">
                    Request Status
                  </Text>

                  <Text className="text-yellow-400 font-bold">
                    Pending
                  </Text>
                </View>

              </View>
            </View>

            {/* Recent Leave Requests */}

            <View className="bg-white/5 border border-slate-600 rounded-xl mt-3 overflow-hidden">

              <GlassView blur="lg" className="px-3 py-3">
                <Text className="text-xl font-bold text-white">
                  Recent Leave Requests
                </Text>
              </GlassView>

              <ScrollView
                horizontal
                nestedScrollEnabled
                showsHorizontalScrollIndicator
              >
                <View style={styles.table}>

                  {/* Table Header */}

                  <GlassView
                    blur="lg"
                    className="bg-white/5"
                  >
                    <View style={styles.tableRow}>
                      {[
                        ["Leave Type", 100],
                        ["Duration", 155],
                        ["Days", 55],
                        ["Status", 100],
                      ].map(([label, width]) => (
                        <Text
                          key={label}
                          style={{ width }}
                          className="text-gray-200 font-semibold px-2"
                        >
                          {label}
                        </Text>
                      ))}
                    </View>
                  </GlassView>

                  {/* Table Body */}

                  {requests.map((request, index) => {
                    const statusStyle = getStatusStyle(
                      request.status
                    );

                    return (
                      <GlassView
                        key={request._id || index}
                        blur="xl"
                        className="bg-white/5 border-b border-slate-600 mt-1"
                      >
                        <View style={styles.tableRow}>

                          <Text
                            style={{ width: 100 }}
                            className="text-gray-100 px-2"
                          >
                            {request.leaveType}
                          </Text>

                          <View
                            style={{ width: 155 }}
                            className="px-2"
                          >
                            <Text className="text-gray-300 text-sm">
                              {formatDate(request.startDate)}
                            </Text>

                            <Text className="text-gray-500 text-xs">
                              To {formatDate(request.endDate)}
                            </Text>
                          </View>

                          <Text
                            style={{ width: 55 }}
                            className="text-gray-100 px-2"
                          >
                            {request.totalDays}
                          </Text>

                          <View
                            style={{ width: 100 }}
                            className="items-start px-1"
                          >
                            <View
                              className={`rounded-full px-2 py-1 ${statusStyle.container}`}
                            >
                              <Text
                                className={`text-xs font-semibold ${statusStyle.text}`}
                              >
                                {request.status}
                              </Text>
                            </View>
                          </View>

                        </View>
                      </GlassView>
                    );
                  })}

                  {requests.length === 0 && (
                    <Text className="text-gray-400 text-center p-5">
                      No leave requests found.
                    </Text>
                  )}

                </View>
              </ScrollView>
            </View>

          </View>
        </ScreenScrollView>
      </KeyboardAvoidingView>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },

  scrollContainer: {
    padding: 8,
    paddingBottom: 24,
  },

  balanceGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },

  balanceCardWrapper: {
    width: "50%",
    padding: 4,
  },

  balanceIcon: {
    width: 50,
    height: 50,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  reasonInput: {
    minHeight: 100,
  },

  table: {
    width: 410,
  },

  tableRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
  },
});

export default ApplyLeaveComponent;
