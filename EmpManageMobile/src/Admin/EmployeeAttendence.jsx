import { ScreenScrollView } from '../Components/ScreenScroll';
import { API_END_POINT } from "../constants";
import React, { useEffect, useState } from "react";

import {
  View,
  Text,
  Image,
  ImageBackground,
  TextInput,
  ScrollView,
  StyleSheet,
} from "react-native";

import { FontAwesome6 } from "@react-native-vector-icons/fontawesome6";

import axios from "axios";

import GlassView from "../Components/GlassView.jsx";

import NavBarHandler from "../Home/PrivateNavbar.jsx";

import useFetchManagersLeave from "../Hooks/useFetchManagersLeave.js";


/* Attendance Statistics Card */

const AttendanceCard = ({
  title,
  count,
  percentage,
  icon,
  iconColor,
}) => {
  return (
    <View style={styles.statWrapper}>

      <GlassView
        blur="xl"
        className="flex bg-white/5 border border-slate-600 rounded-xl px-3 py-1"
      >

        <View className="flex-row items-center gap-3">

          <View
            style={[
              styles.iconBox,
              { backgroundColor: iconColor },
            ]}
          >

            <FontAwesome6
              name={icon}
              size={28}
              color="#ffffff"
              iconStyle="solid"
            />

          </View>

          <View className="flex-1">

            <Text className="text-3xl font-bold text-white">
              {count}
            </Text>

            <Text className="font-semibold text-white">
              {title}
            </Text>

          </View>

        </View>


        {/* Progress Bar */}

        <View className="flex-row items-center gap-2 mt-3">

          <View className="flex-1 h-1 bg-red-600 rounded-xl overflow-hidden">

            <View
              className="h-full bg-green-600 rounded-xl"
              style={{
                width: `${percentage}%`,
              }}
            />

          </View>

          <Text className="text-sm text-white">
            {percentage}%
          </Text>

        </View>

      </GlassView>

    </View>
  );
};


/* Attendance Status */

const AttendanceStatus = ({ status }) => {

  const statusConfig = {

    Present: {
      label: "Present",
      color: "#4ade80",
      background: "rgba(34,197,94,0.15)",
    },

    "In-Progress": {
      label: "Present",
      color: "#4ade80",
      background: "rgba(34,197,94,0.15)",
    },

    Absent: {
      label: "Absent",
      color: "#f87171",
      background: "rgba(239,68,68,0.15)",
    },

    "Half-Day": {
      label: "Half-Day",
      color: "#facc15",
      background: "rgba(234,179,8,0.15)",
    },

    "On Leave": {
      label: "On Leave",
      color: "#60a5fa",
      background: "rgba(59,130,246,0.15)",
    },

  };

  const config = statusConfig[status];

  if (!config) return null;

  return (

    <View
      className="self-start px-2 py-1 rounded-xl"
      style={{
        backgroundColor: config.background,
      }}
    >

      <Text
        className="font-bold"
        style={{ color: config.color }}
      >
        {config.label}
      </Text>

    </View>

  );
};


/* Table Column Widths */

const columns = [
  { title: "Sr. No.", width: 65 },
  { title: "Name", width: 220 },
  { title: "Date", width: 190 },
  { title: "Department", width: 150 },
  { title: "Designation", width: 160 },
  { title: "Status", width: 120 },
];

const TABLE_WIDTH = columns.reduce(
  (total, column) => total + column.width,
  0
);


/* Admin Attendance Page */

const ManagersAttendenceComponent = () => {

  const [attendence, setAttendence] = useState([]);

  const [searchText, setSearchText] = useState("");

  const leaveRequests = useFetchManagersLeave();


  /* Fetch Attendance */

  useEffect(() => {

    const fetchAttendence = async () => {

      try {

        const res = await axios.get(
          API_END_POINT + "/get-Allemployee-attendence",
          {
            withCredentials: true,
          }
        );

        if (res.data.success) {

          setAttendence(
            Array.isArray(res.data.managersAttendence)
              ? res.data.managersAttendence
              : []
          );

        }

      } catch (error) {

        console.log(
          "Attendance error:",
          error.message
        );

      }

    };

    fetchAttendence();

  }, []);


  /* Today's Date */

  const todayStr = new Date().toLocaleDateString(
    "en-IN",
    {
      timeZone: "Asia/Kolkata",
    }
  );


  /* Today's Attendance */

  const todayAttendence = attendence.filter((att) => {

    const attDateStr = att?.date
      ? new Date(att.date).toLocaleDateString(
          "en-IN",
          {
            timeZone: "Asia/Kolkata",
          }
        )
      : "";

    return attDateStr === todayStr;

  });


  /* Present */

  const todayPresentAttendence =
    todayAttendence.filter(
      (att) =>
        att.status === "Present" ||
        att.status === "In-Progress"
    );


  /* Absent */

  const todayAbsentAttendence =
    todayAttendence.filter(
      (att) => att.status === "Absent"
    );


  /* On Leave */

  const todayOnLeave =
    todayAttendence.filter(
      (att) => att.status === "On Leave"
    );


  /* Half Day */

  const todayHalf_DayAttendence =
    todayAttendence.filter(
      (att) => att.status === "Half-Day"
    );


  /* Calculate Percentage */

  const calculatePercentage = (count) => {

    return todayAttendence.length
      ? Math.floor(
          (count / todayAttendence.length) * 100
        )
      : 0;

  };


  /* Search Employee */

  const filteredAttendence = attendence.filter(
    (emp) => {

      const query = searchText.trim().toLowerCase();

      const name = `${emp?.employee?.name || ""} ${
        emp?.employee?.lastName || ""
      }`.toLowerCase();

      return (
        name.includes(query) ||
        (emp?.employee?.departmentName || "")
          .toLowerCase()
          .includes(query) ||
        (emp?.employee?.designation || "")
          .toLowerCase()
          .includes(query)
      );

    }
  );


  /* Attendance Date Formatter */

  const formatDate = (date) => {

    if (!date) return "-";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "-";
    }

    return parsedDate.toLocaleString("en-IN", {

      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
      timeZone: "Asia/Kolkata",

    });

  };


  return (

    <ImageBackground
      source={require("../assets/AdminMobile.jpg")}
      resizeMode="cover"
      style={styles.background}
    >

      {/* Private Navbar */}

      <NavBarHandler />


      {/* Fixed Main Container */}

      <View style={styles.mainContainer}>


        {/* Page Heading */}

        <View className="gap-1 mb-4">

          <Text className="text-4xl font-black text-cyan-400">

            Attendence

          </Text>

          <Text className="text-lg font-semibold text-white">

            View your team's attendence.

          </Text>

          <Text className="text-base font-semibold text-white self-end">

            {new Date().toLocaleDateString(
              "en-IN",
              {
                day: "2-digit",
                month: "long",
                year: "numeric",
                timeZone: "Asia/Kolkata",
              }
            )}

          </Text>

        </View>


        {/* Fixed Attendance Statistics */}

        <View style={styles.statsGrid} className="">

          <AttendanceCard
            title="Present"
            count={todayPresentAttendence.length}
            percentage={calculatePercentage(
              todayPresentAttendence.length
            )}
            icon="users"
            iconColor="#2563eb"
            
          />


          <AttendanceCard
            title="Absent"
            count={todayAbsentAttendence.length}
            percentage={calculatePercentage(
              todayAbsentAttendence.length
            )}
            icon="calendar-check"
            iconColor="#16a34a"
          />


          <AttendanceCard
            title="On Leave"
            count={todayOnLeave.length}
            percentage={calculatePercentage(
              todayOnLeave.length
            )}
            icon="calendar-days"
            iconColor="#ca8a04"
          />


          <AttendanceCard
            title="Half Day"
            count={todayHalf_DayAttendence.length}
            percentage={calculatePercentage(
              todayHalf_DayAttendence.length
            )}
            icon="list-check"
            iconColor="#9333ea"
          />

        </View>


        {/* Attendance Table Section */}

        <View
          className="w-full mt-3 bg-white/5 border border-slate-600 rounded-xl py-2"
          style={styles.tableSection}
        >


          {/* Fixed Table Heading */}

          <GlassView
            blur="xl"
            className="self-start px-2 py-2 rounded-r-xl"
          >

            <Text className="text-2xl font-bold text-cyan-300">

              Marks Attendence

            </Text>

          </GlassView>


          {/* Fixed Search Bar */}

          <View className="flex-row items-center gap-3 border border-slate-600 rounded-xl px-3 py-2 mx-2 mt-2 mb-3">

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
              className="flex-1 font-bold text-white"
              style={styles.searchInput}
            />

          </View>


          {/* Horizontal Scrollable Table */}

          <ScrollView
            horizontal={true}
            nestedScrollEnabled={true}
            showsHorizontalScrollIndicator={true}
            keyboardShouldPersistTaps="handled"
            style={styles.horizontalScroll}
            contentContainerStyle={
              styles.horizontalContent
            }
          >

            <View
              style={[
                styles.tableContainer,
                {
                  width: TABLE_WIDTH + 16,
                },
              ]}
            >


              {/* Fixed Table Header */}

              <GlassView
                blur="xl"
                className="flex-row items-center bg-white/5 py-3 px-2"
              >

                {columns.map((column) => (

                  <Text
                    key={column.title}
                    className="font-bold text-white"
                    style={{
                      width: column.width,
                      flexShrink: 0,
                    }}
                  >

                    {column.title}

                  </Text>

                ))}

              </GlassView>


              {/* Vertical Scroll Only For Records */}

              <ScreenScrollView
                style={styles.recordsScroll}
                nestedScrollEnabled={true}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={
                  styles.recordsContent
                }
              >

                {filteredAttendence.map(
                  (emp, index) => (

                    <GlassView
                      key={String(
                        emp?._id ||
                        emp?.empId ||
                        index
                      )}
                      blur="lg"
                      className="flex-row items-center bg-white/5 mt-2 px-2 py-2 rounded-xl"
                    >


                      {/* Serial Number */}

                      <Text
                        className="text-white"
                        style={{
                          width: columns[0].width,
                          flexShrink: 0,
                        }}
                      >

                        {index + 1}

                      </Text>


                      {/* Employee Name */}

                      <View
                        className="flex-row items-center gap-3"
                        style={{
                          width: columns[1].width,
                          flexShrink: 0,
                        }}
                      >

                        <Image
                          source={
                            emp?.employee?.profilePicture
                              ? {
                                  uri: emp.employee.profilePicture,
                                }
                              : require("../assets/User.png")
                          }
                          resizeMode="cover"
                          style={styles.profilePicture}
                        />

                        <Text className="flex-1 pr-2 text-lg font-bold text-cyan-400">

                          {emp?.employee?.name}{" "}
                          {emp?.employee?.lastName}

                        </Text>

                      </View>


                      {/* Date */}

                      <Text
                        className="text-white pr-2"
                        style={{
                          width: columns[2].width,
                          flexShrink: 0,
                        }}
                      >

                        {formatDate(emp?.checkIn)}

                      </Text>


                      {/* Department */}

                      <Text
                        className="text-white pr-2"
                        style={{
                          width: columns[3].width,
                          flexShrink: 0,
                        }}
                      >

                        {emp?.employee?.departmentName}

                      </Text>


                      {/* Designation */}

                      <Text
                        className="text-white pr-2"
                        style={{
                          width: columns[4].width,
                          flexShrink: 0,
                        }}
                      >

                        {emp?.employee?.designation}

                      </Text>


                      {/* Attendance Status */}

                      <View
                        style={{
                          width: columns[5].width,
                          flexShrink: 0,
                        }}
                      >

                        <AttendanceStatus
                          status={emp?.status}
                        />

                      </View>

                    </GlassView>

                  )
                )}

              </ScreenScrollView>

            </View>

          </ScrollView>


          {/* Empty Attendance */}

          {filteredAttendence.length === 0 && (

            <View
              pointerEvents="none"
              style={styles.emptyContainer}
            >

              <Text className="font-bold text-gray-400 text-center">

                No attendance records found.

              </Text>

            </View>

          )}

        </View>

      </View>

    </ImageBackground>

  );

};


/* Styles */

const styles = StyleSheet.create({

  background: {
    flex: 1,
  },

  mainContainer: {
    flex: 1,
    padding: 8,
    paddingBottom: 24,
    minHeight: 0,
  },

  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: -4,
    
  },

  statWrapper: {
    width: "50%",
    padding: 4,
  },

  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  searchInput: {
    paddingVertical: 4,
    minWidth: 0,
  },

  tableSection: {
    flex: 1,
    minHeight: 0,
    overflow: "hidden",
  },

  horizontalScroll: {
    flex: 1,
    minHeight: 0,
  },

  horizontalContent: {
    alignItems: "stretch",
  },

  tableContainer: {
    height: "100%",
    minHeight: 0,
  },

  recordsScroll: {
    flex: 1,
    minHeight: 0,
  },

  recordsContent: {
    paddingBottom: 16,
  },

  profilePicture: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 1,
    borderColor: "#ffffff",
  },

  emptyContainer: {
    position: "absolute",
    bottom: 152,
    left: 0,
    right: 0,
    alignItems: "center",
    text:'white'  
  },

});

export default ManagersAttendenceComponent;