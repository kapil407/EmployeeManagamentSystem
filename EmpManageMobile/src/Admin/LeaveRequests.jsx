import { ScreenScrollView } from '../Components/ScreenScroll';
import React, { useEffect, useState } from "react";

import {
  View,
  Text,
  Image,
  ImageBackground,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Modal,
  Pressable,
} from "react-native";

import { FontAwesome6 } from "@react-native-vector-icons/fontawesome6";
import { useSelector } from "react-redux";
import axios from "axios";

import GlassView from "../Components/GlassView.jsx";
import NavBarHandler from "../Home/PrivateNavbar.jsx";

import useFetchManagersLeave from "../Hooks/useFetchManagersLeave.js";
import useUpdateLeaveStatus from "../Hooks/useUpdateLeaveStatus.js";

import { API_END_POINT } from "../constants.js";

const ManagerLeaveComponent = () => {
  const [loading, setLoading] = useState(false);
  const [flag, setFlag] = useState(false);

  const leaveRequests = useFetchManagersLeave(flag);

  const [searchLeave, setSearchLeave] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [activeTab, setActiveTab] = useState("Pending");

  const [selectedLeave, setSelectedLeave] = useState(null);
  const [updating, setUpdating] = useState(false);

  const user = useSelector((store) => store.user.user);

  const updateLeaveStatus = useUpdateLeaveStatus();

  /* Date Formatter */

  const leaveDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "N/A";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    });
  };

  /* Status Color */

  const getStatusColor = (status) => {
    switch (status) {
      case "Pending":
        return "bg-yellow-600";

      case "Approved":
        return "bg-green-600";

      case "Rejected":
        return "bg-red-600";

      default:
        return "bg-slate-600";
    }
  };

  /* Filter Leave Requests */

  const allLeaves = Array.isArray(leaveRequests)
    ? leaveRequests
    : [];

  const filteredLeaves =
    activeTab === "All"
      ? allLeaves
      : allLeaves.filter(
          (leave) => leave.status === activeTab
        );

  /* Update Leave Status */

  const LeaveStatusChangedHandler = async (id, status) => {
    if (updating || !id) return;

    try {
      setUpdating(true);

      const result = await updateLeaveStatus(
        { id, status },
        user?.role
      );

      if (result) {
        setSelectedLeave(null);
        setFlag((prev) => !prev);
      }
    } catch (error) {
      console.log(
        "Update leave error:",
        error.response?.data || error.message
      );
    } finally {
      setUpdating(false);
    }
  };

  /* Search Leave Requests */

  useEffect(() => {
    let active = true;

    if (!searchText.trim()) {
      setSearchLeave([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setSearchLeave([]);

    const timer = setTimeout(async () => {
      try {
        const res = await axios.post(
          `${API_END_POINT}/manager-leave/search-leave`,
          {
            value: searchText.trim(),
          },
          {
            withCredentials: true,
          }
        );

        if (active) {
          setSearchLeave(
            Array.isArray(res.data.FilterLeave)
              ? res.data.FilterLeave
              : []
          );
        }
      } catch (error) {
        console.log(
          "Search error:",
          error.response?.data || error.message
        );

        if (active) {
          setSearchLeave([]);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }, 500);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [searchText, flag]);

  /* Visible Leaves */

  const visibleLeaves = searchText.trim()
    ? searchLeave
    : filteredLeaves;

  /* Change Tab */

  const changeTab = (tab) => {
    setActiveTab(tab);
    setFlag((prev) => !prev);
    setSearchText("");
  };

  /* Empty Message */

  const emptyMessage = searchText.trim()
    ? loading
      ? "Searching..."
      : "No Leave"
    : activeTab === "All"
      ? "No Leave"
      : `No ${activeTab} Leave`;

  /* Close Modal */

  const closeModal = () => {
    if (!updating) {
      setSelectedLeave(null);
    }
  };

  return (
    <ImageBackground
      source={require("../assets/AdminMobile.jpg")}
      resizeMode="cover"
      style={styles.background}
    >
      <NavBarHandler />

      <View className="flex-1 w-full px-2 bg-white/5">

        {/* Page Heading */}

        <View className="mt-2 gap-1">
          <Text className="text-4xl font-bold text-cyan-300">
            Leave Requests
          </Text>

          <Text className="text-white">
            Review and manage leave requests for your team
          </Text>
        </View>

        {/* Search Bar */}

        <View className="flex-row items-center gap-3 border border-slate-700 rounded-xl px-3 py-2 mt-4">
          <FontAwesome6
            name="magnifying-glass"
            size={20}
            color="#ffffff"
            iconStyle="solid"
          />

          <TextInput
            value={searchText}
            onChangeText={setSearchText}
            placeholder="Search team member..."
            placeholderTextColor="#9ca3af"
            className="flex-1 text-white"
            style={styles.searchInput}
          />
        </View>

        {/* Leave Status Tabs */}

        <View className="flex-row gap-2 mt-4">
          {["Pending", "Approved", "Rejected", "All"].map(
            (tab) => (
              <TouchableOpacity
                key={tab}
                onPress={() => changeTab(tab)}
                className={`flex-1 items-center justify-center border rounded-t-xl py-3 ${
                  activeTab === tab
                    ? "border-cyan-400"
                    : "border-slate-700"
                }`}
                style={
                  activeTab === tab
                    ? styles.activeTab
                    : undefined
                }
              >
                <Text
                  className={`font-bold text-sm ${
                    activeTab === tab
                      ? "text-cyan-400"
                      : "text-white"
                  }`}
                >
                  {tab}
                </Text>
              </TouchableOpacity>
            )
          )}
        </View>

        {/* Leave Requests Table */}

        <View className="flex-1 border border-slate-700 rounded-xl mt-1 mb-3 overflow-hidden">

          {/* Table Header */}

          <GlassView
            blur="xl"
            className="border-b border-slate-600 rounded-t-xl px-2 py-4"
          >
            <View style={styles.tableRow}>
              <Text
                className="text-white font-bold"
                style={styles.serialColumn}
              >
                Sr. No.
              </Text>

              <Text
                className="text-white font-bold"
                style={styles.nameColumn}
              >
                Name
              </Text>

              <Text
                className="text-white font-bold"
                style={styles.typeColumn}
              >
                Leave Type
              </Text>
            </View>
          </GlassView>

          {/* Leave Request Rows */}

          <ScreenScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.tableContainer}
          >
            {visibleLeaves.map((leave, index) => (
              <TouchableOpacity
                key={String(leave?._id || index)}
                activeOpacity={0.7}
                onPress={() => setSelectedLeave(leave)}
              >
                <GlassView
                  blur="xl"
                  className="border border-slate-600 bg-white/5 rounded-xl mt-1 px-2 py-3"
                >
                  <View style={styles.tableRow}>

                    {/* Serial Number */}

                    <Text
                      className="text-white"
                      style={styles.serialColumn}
                    >
                      {index + 1}
                    </Text>

                    {/* Employee Profile */}

                    <View
                      style={styles.nameColumn}
                      className="flex-row items-center gap-2"
                    >
                      {leave?.employee?.profilePicture ? (
                        <Image
                          source={{
                            uri: leave.employee.profilePicture,
                          }}
                          resizeMode="cover"
                          style={styles.profilePicture}
                        />
                      ) : (
                        <FontAwesome6
                          name="circle-user"
                          size={38}
                          color="#ffffff"
                          iconStyle="solid"
                        />
                      )}

                      <Text
                        numberOfLines={2}
                        className="flex-1 text-base font-bold text-cyan-400"
                      >
                        {leave?.name || "N/A"}
                      </Text>
                    </View>

                    {/* Leave Type */}

                    <Text
                      className="text-white"
                      style={styles.typeColumn}
                    >
                      {leave?.leaveType || "N/A"}
                    </Text>

                  </View>
                </GlassView>
              </TouchableOpacity>
            ))}
          </ScreenScrollView>

          {/* Empty Leave Requests */}

          {visibleLeaves.length === 0 && (
            <View
              pointerEvents="none"
              style={styles.emptyContainer}
            >
              <GlassView
                blur="xl"
                className="rounded-xl p-3"
              >
                <Text className="font-bold text-white">
                  {emptyMessage}
                </Text>
              </GlassView>
            </View>
          )}

        </View>
      </View>

      {/* Leave Details Modal */}

      <Modal
        visible={selectedLeave !== null}
        transparent={true}
        animationType="none"
        onRequestClose={closeModal}
        statusBarTranslucent={true}
      >
        <View style={styles.modalOverlay}>

          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={closeModal}
          />

          {selectedLeave && (
            <ImageBackground source={require("../assets/AdminMobile.jpg")}
    resizeMode="cover"
    style={styles.modalContainer}
    imageStyle={{ borderRadius: 16 }}>
              <GlassView
                blur="xl"
                className="border border-slate-500 rounded-2xl p-4"
              >
                <ScrollView
                  bounces={false}
                  showsVerticalScrollIndicator={false}
                >

                  {/* Modal Heading */}

                  <View className="flex-row items-center justify-between mb-5">
                    <Text className="text-2xl font-bold text-cyan-300">
                      Leave Details
                    </Text>

                    <TouchableOpacity
                      onPress={closeModal}
                      disabled={updating}
                      className="p-2"
                    >
                      <FontAwesome6
                        name="xmark"
                        size={24}
                        color="#ffffff"
                        iconStyle="solid"
                      />
                    </TouchableOpacity>
                  </View>

                  {/* Employee Profile */}

                  <View className="items-center gap-2 mb-5">
                    {selectedLeave?.employee?.profilePicture ? (
                      <Image
                        source={{
                          uri: selectedLeave.employee.profilePicture,
                        }}
                        resizeMode="cover"
                        style={styles.modalProfilePicture}
                      />
                    ) : (
                      <FontAwesome6
                        name="circle-user"
                        size={80}
                        color="#ffffff"
                        iconStyle="solid"
                      />
                    )}

                    <Text className="text-2xl font-bold text-cyan-400 text-center">
                      {selectedLeave?.name || "N/A"}
                    </Text>

                    {/* Leave Status */}

                    <View
                      className={`px-4 py-1 rounded-xl ${getStatusColor(
                        selectedLeave?.status
                      )}`}
                    >
                      <Text className="font-bold text-white">
                        {selectedLeave?.status || "N/A"}
                      </Text>
                    </View>
                  </View>

                  {/* Leave Information */}

                  <View className="border border-slate-600 rounded-xl bg-white/5 px-3">

                    {[
                      {
                        label: "Leave Type",
                        value: selectedLeave?.leaveType,
                        icon: "calendar-days",
                      },
                      {
                        label: "From Date",
                        value: leaveDate(selectedLeave?.startDate),
                        icon: "calendar",
                      },
                      {
                        label: "To Date",
                        value: leaveDate(selectedLeave?.endDate),
                        icon: "calendar-check",
                      },
                      {
                        label: "Total Days",
                        value: selectedLeave?.totalDays,
                        icon: "clock",
                      },
                    ].map((item, index) => (
                      <View
                        key={item.label}
                        className={`flex-row items-center justify-between gap-2 py-4 ${
                          index !== 3
                            ? "border-b border-slate-600"
                            : ""
                        }`}
                      >
                        <View className="flex-row items-center gap-2">
                          <FontAwesome6
                            name={item.icon}
                            size={16}
                            color="#67e8f9"
                            iconStyle="solid"
                          />

                          <Text className="text-gray-300">
                            {item.label}
                          </Text>
                        </View>

                        <Text className="text-white font-semibold">
                          {item.value ?? "N/A"}
                        </Text>
                      </View>
                    ))}

                  </View>

                  {/* Leave Reason */}

                  <View className="mt-4 border border-slate-600 bg-white/5 rounded-xl p-3">
                    <Text className="text-cyan-300 font-bold text-lg mb-2">
                      Leave Reason
                    </Text>

                    <Text className="text-white leading-6">
                      {selectedLeave?.reason || "No reason provided"}
                    </Text>
                  </View>

                  {/* Approve / Reject Buttons */}

                  {selectedLeave?.status === "Pending" ? (
                    <View className="flex-row gap-3 mt-5">

                      <TouchableOpacity
                        disabled={updating}
                        onPress={() =>
                          LeaveStatusChangedHandler(
                            selectedLeave?._id,
                            "Approved"
                          )
                        }
                        className="flex-1 flex-row items-center justify-center gap-2 bg-green-700 border border-green-500 rounded-xl py-3"
                        style={{ opacity: updating ? 0.5 : 1 }}
                      >
                        <FontAwesome6
                          name="check"
                          size={16}
                          color="#ffffff"
                          iconStyle="solid"
                        />

                        <Text className="font-bold text-white">
                          Approve
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        disabled={updating}
                        onPress={() =>
                          LeaveStatusChangedHandler(
                            selectedLeave?._id,
                            "Rejected"
                          )
                        }
                        className="flex-1 flex-row items-center justify-center gap-2 bg-red-700 border border-red-500 rounded-xl py-3"
                        style={{ opacity: updating ? 0.5 : 1 }}
                      >
                        <FontAwesome6
                          name="xmark"
                          size={16}
                          color="#ffffff"
                          iconStyle="solid"
                        />

                        <Text className="font-bold text-white">
                          Reject
                        </Text>
                      </TouchableOpacity>

                    </View>
                  ) : (
                    <TouchableOpacity
                      onPress={closeModal}
                      className="mt-5 bg-white/10 border border-slate-500 rounded-xl py-3 items-center"
                    >
                      <Text className="font-bold text-white">
                        Close
                      </Text>
                    </TouchableOpacity>
                  )}

                  {updating && (
                    <Text className="text-cyan-300 text-center mt-3">
                      Updating...
                    </Text>
                  )}

                </ScrollView>
              </GlassView>
            </ImageBackground>
          )}

        </View>
      </Modal>

    </ImageBackground>
  );
};

/* Styles */

const styles = StyleSheet.create({
  background: {
    flex: 1,
    width: "100%",
    height: "100%",
  },

  searchInput: {
    paddingVertical: 4,
    minWidth: 0,
  },

  activeTab: {
    backgroundColor: "rgba(6,182,212,0.15)",
  },

  tableContainer: {
    paddingBottom: 16,
  },

  tableRow: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
  },

  serialColumn: {
    width: "17%",
  },

  nameColumn: {
    width: "55%",
    paddingRight: 6,
  },

  typeColumn: {
    width: "28%",
  },

  profilePicture: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: "#475569",
  },

  emptyContainer: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: "center",
    justifyContent: "center",
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.65)",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },

  modalContainer: {
    width: "100%",
    maxWidth: 420,
    maxHeight: "85%",
    backgroundColor: "#17232f",
    borderRadius: 16,
    overflow: "hidden",
  },

  modalProfilePicture: {
    width: 110,
    height: 110,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: "#22d3ee",
    objectFit:'cover'
  },
});

export default ManagerLeaveComponent;
