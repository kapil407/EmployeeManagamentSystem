import { API_END_POINT } from "../constants";
import React, { useEffect, useState } from "react";
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  View,
  Text,
  Image,
  ImageBackground,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  StatusBar,
} from "react-native";

import { FontAwesome6 } from "@react-native-vector-icons/fontawesome6";
import { useSelector } from "react-redux";

import SideBar from "./SideBar";
import GlassView from "../Components/GlassView.jsx";

import useFetchTeamLeave from "../Hooks/useFetchTeamLeave.js";
import useUpdateLeaveStatus from "../Hooks/useUpdateLeaveStatus";

import axios from "axios";

const TeamLeaveComponent = () => {
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(false);
  const [flag, setFlag] = useState(false);

  const leaveRequests = useFetchTeamLeave(flag) || [];
  const user = useSelector((store) => store.user.user);

  const [activeTab, setActiveTab] = useState("Pending");

  const [searchLeave, setSearchLeave] = useState([]);
  const [searchText, setSearchText] = useState("");

  const updateLeaveStatus = useUpdateLeaveStatus();

  const tabs = ["Pending", "Approved", "Rejected", "All"];

  const leaveDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
      timeZone: "Asia/Kolkata",
    });
  };

  const filteredLeaves =
    activeTab === "All"
      ? leaveRequests
      : leaveRequests.filter(
          (leave) => leave.status === activeTab
        );

  const LeaveStatusChangedHandler = async (id, status) => {
    try {
      const result = await updateLeaveStatus(
        {
          id,
          status,
        },
        user.role
      );

      if (result) {
        setFlag((prev) => !prev);

        setSearchLeave((prev) =>
          prev.map((leave) =>
            leave._id === id
              ? { ...leave, status }
              : leave
          )
        );
      }
    } catch (error) {
      console.log("Leave status error:", error.message);
    }
  };

  // Search Leave Requests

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
          API_END_POINT + "/Emp-leave/search-leave",
          {
            value: searchText.trim(),
          },
          {
            withCredentials: true,
          }
        );

        if (active) {
          setSearchLeave(res.data.FilterLeave || []);
        }
      } catch (error) {
        if (active) {
          console.log("Search error:", error.message);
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
  }, [searchText]);

  const displayedLeaves = searchText.trim()
    ? searchLeave
    : filteredLeaves;

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setFlag((prev) => !prev);
    setSearchText("");
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Approved":
        return "#16a34a";

      case "Rejected":
        return "#dc2626";

      default:
        return "#ca8a04";
    }
  };

  // Leave Request Card

  const renderLeaveCard = ({ item: leave, index }) => {
    return (
      <GlassView
        blur="lg"
        className="bg-white/5 border border-slate-700  rounded-xl p-3 mb-3"
      >

        {/* Employee Details */}

        <View className="flex-row items-center gap-3">

          <Text className="text-gray-400 font-bold">
            {index + 1}.
          </Text>

          <Image
            source={
              leave.profilePicture
                ? { uri: leave.profilePicture }
                : require("../assets/User.png")
            }
            style={styles.profilePicture}
          />

          <View className="flex-1">

            <Text className="text-xl font-bold text-cyan-400">
              {leave.name}
            </Text>

            <Text className="text-gray-300 mt-1">
              {leave.leaveType} Leave
            </Text>

          </View>

          <View
            style={{
              backgroundColor: getStatusColor(leave.status),
            }}
            className="px-3 py-1.5 rounded-xl"
          >
            <Text className="text-white text-xs font-bold">
              {leave.status}
            </Text>
          </View>

        </View>

        {/* Divider */}

        <View className="border-b border-slate-700 my-3" />

        {/* Leave Dates */}

        <View className="flex-row gap-3">

          <View className="flex-1">

            <Text className="text-gray-400 font-semibold">
              From
            </Text>

            <Text className="text-white mt-1 leading-5">
              {leaveDate(leave.startDate)}
            </Text>

          </View>

          <View className="flex-1">

            <Text className="text-gray-400 font-semibold">
              To
            </Text>

            <Text className="text-white mt-1 leading-5">
              {leaveDate(leave.endDate)}
            </Text>

          </View>

        </View>

        {/* Total Days */}

        <View className="flex-row items-center gap-2 mt-3">

          <Text className="text-gray-400 font-semibold">
            Total Days:
          </Text>

          <Text className="text-white font-bold">
            {leave.totalDays}
          </Text>

        </View>

        {/* Leave Reason */}

        <View className="mt-3">

          <Text className="text-gray-400 font-semibold">
            Reason
          </Text>

          <Text className="text-white mt-1 leading-5">
            {leave.reason || "N/A"}
          </Text>

        </View>

        {/* Approve / Reject */}

        {leave.status === "Pending" && (
          <View className="flex-row gap-3 mt-4">

            <TouchableOpacity
              onPress={() =>
                LeaveStatusChangedHandler(
                  leave._id,
                  "Approved"
                )
              }
              className="flex-1 bg-green-600 border border-green-800 rounded-xl py-2.5 items-center"
            >
              <Text className="text-white font-bold">
                Approve
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() =>
                LeaveStatusChangedHandler(
                  leave._id,
                  "Rejected"
                )
              }
              className="flex-1 bg-red-600 border border-red-900 rounded-xl py-2.5 items-center"
            >
              <Text className="text-white font-bold">
                Reject
              </Text>
            </TouchableOpacity>

          </View>
        )}

      </GlassView>
    );
  };

  return (
    <ImageBackground
      source={require("../assets/ManagerMobile.jpg")}
      resizeMode="cover"
      style={[
    styles.background,
    {
      paddingTop: insets.top,
      paddingBottom: insets.bottom,
    },
  ]}
      className="mt-"
       
    >

      <SideBar />
       <StatusBar barStyle="light-content" hidden={false} />

      <View className="flex-1 m-2 px-1">

        {/* Header */}

        <View className="mb-4">

          <Text className="text-4xl font-bold text-cyan-300">
            Leave Requests
          </Text>

          <Text className="text-white mt-1">
            Review and manage leave requests for your team
          </Text>

        </View>

        {/* Search Bar */}

        <View className="flex-row items-center gap-3 border border-slate-700 bg-white/5 px-3 rounded-xl mb-4">

          <FontAwesome6
            name="magnifying-glass"
            size={18}
            color="#ffffff"
            iconStyle="solid"
          />

          <TextInput
            value={searchText}
            onChangeText={setSearchText}
            placeholder="Search team member..."
            placeholderTextColor="#9ca3af"
            className="flex-1 text-white py-3"
          />

        </View>

        {/* Tabs */}

        <View className="flex-row gap-1 mb-1">

          {tabs.map((tab) => (
            <TouchableOpacity
              key={tab}
              onPress={() => handleTabChange(tab)}
              className={`flex-1 items-center border rounded-t-xl py-3 ${
                activeTab === tab
                  ? "bg-cyan-500/15 border-cyan-400"
                  : "bg-white/5 border-slate-700"
              }`}
            >

              <Text
                className={`text-xs font-bold ${
                  activeTab === tab
                    ? "text-cyan-400"
                    : "text-white"
                }`}
              >
                {tab}
              </Text>

            </TouchableOpacity>
          ))}

        </View>

        {/* Leave Requests List */}

        <View className="flex-1 border border-slate-700 rounded-b-xl">

          <FlatList
            data={displayedLeaves}
            renderItem={renderLeaveCard}
            keyExtractor={(item) => String(item._id)}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContainer}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={
              <View className="items-center justify-center py-20">

                <Text className="text-white font-bold">

                  {searchText.trim()
                    ? loading
                      ? "Searching.."
                      : "No Leave"
                    : activeTab === "All"
                      ? "No Leave Requests"
                      : `No ${activeTab} Leave`}

                </Text>

              </View>
            }
          />

        </View>

      </View>

    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  background: {
    flex: 1,
    backgroundColor: "#020617",
    
  },

  profilePicture: {
    width: 48,
    height: 48,
    borderRadius: 24,
    resizeMode: "cover",
  },

  listContainer: {
    padding: 8,
    paddingBottom: 20,
    flexGrow: 1,
  },
});

export default TeamLeaveComponent;
