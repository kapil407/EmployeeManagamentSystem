import { ScreenScrollView } from '../Components/ScreenScroll';
import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ImageBackground,
  StyleSheet,
} from "react-native";

import { FontAwesome6 } from "@react-native-vector-icons/fontawesome6";
import EmployeeSideBar from "./EmployeeSideBar";
import useFetchMyAttendence from "../Hooks/useFetchMyAttendence";

const EmpAttendence = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);

  const rawAttendance = useFetchMyAttendence() || [];

  const formatTime = (isoString) => {
    if (!isoString) return "-";

    return new Date(isoString).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
      timeZone: "Asia/Kolkata",
    });
  };

  const calculateHours = (checkIn, checkOut) => {
    if (!checkIn || !checkOut) return "-";

    const diffMs = new Date(checkOut) - new Date(checkIn);

    if (!Number.isFinite(diffMs) || diffMs <= 0) return "-";

    const totalMinutes = Math.floor(diffMs / 60000);

    const hrs = String(
      Math.floor(totalMinutes / 60)
    ).padStart(2, "0");

    const mins = String(
      totalMinutes % 60
    ).padStart(2, "0");

    return `${hrs}h ${mins}m`;
  };

  const attendanceData = Array.isArray(rawAttendance)
    ? rawAttendance.reduce((acc, item) => {
        if (!item?.date) return acc;

        const key = item.date.split("T")[0];

        acc[key] = {
          status: item.status,
          checkIn: formatTime(item.checkIn),
          checkOut: formatTime(item.checkOut),
          hours: calculateHours(item.checkIn, item.checkOut),
        };

        return acc;
      }, {})
    : rawAttendance;

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthName = currentDate.toLocaleString("en-US", {
    month: "long",
  });

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();
  const today = new Date();

  const dateKey = (day) =>
    `${year}-${String(month + 1).padStart(2, "0")}-${String(
      day
    ).padStart(2, "0")}`;

  const previousMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
    setSelectedDate(null);
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
    setSelectedDate(null);
  };

  const records = Object.entries(attendanceData)
    .filter(([date]) =>
      date.startsWith(
        `${year}-${String(month + 1).padStart(2, "0")}`
      )
    )
    .sort((a, b) => b[0].localeCompare(a[0]));

  const presentDays = records.filter(
    ([, data]) => data.status === "Present"
  ).length;

  const absentDays = records.filter(
    ([, data]) => data.status === "Absent"
  ).length;

  const halfDays = records.filter(
    ([, data]) =>
      data.status === "Half-Day" ||
      data.status === "Half Day"
  ).length;

  const totalDays = presentDays + absentDays + halfDays;

  const percentage = totalDays
    ? Math.round(
        ((presentDays + halfDays * 0.5) / totalDays) * 100
      )
    : 0;

  const getStatus = (day) =>
    attendanceData[dateKey(day)]?.status;

  const getColor = (status) => {
    switch (status) {
      case "Present":
        return "#16a34a";

      case "Absent":
        return "#dc2626";

      case "Half-Day":
      case "Half Day":
        return "#eab308";

      default:
        return "#334155";
    }
  };

  const selectedRecord = selectedDate
    ? attendanceData[dateKey(selectedDate)]
    : null;

  const calendarDays = [
    ...Array(firstDay).fill(null),
    ...Array.from(
      { length: daysInMonth },
      (_, index) => index + 1
    ),
  ];

  return (
    <ImageBackground
      source={require("../assets/empProfile1.png")}
      resizeMode="cover"
      style={styles.background}
    >
      <EmployeeSideBar />

      <ScreenScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View className="border border-slate-700 bg-white/5 rounded-xl p-2">

          {/* Page Heading */}

          <View className="mb-4">
            <Text className="text-3xl font-bold text-cyan-400">
              My Attendance
            </Text>

            <Text className="text-gray-400 text-sm mt-1">
              Track your attendance and working hours.
            </Text>
          </View>

          {/* Summary Cards */}

          <View style={styles.summaryGrid}>

            <SummaryCard
              icon="circle-check"
              iconColor="#4ade80"
              iconBackground="rgba(34,197,94,0.15)"
              title="Present Days"
              count={presentDays}
            />

            <SummaryCard
              icon="clock"
              iconColor="#f87171"
              iconBackground="rgba(239,68,68,0.15)"
              title="Absent Days"
              count={absentDays}
            />

            <SummaryCard
              icon="mug-saucer"
              iconColor="#facc15"
              iconBackground="rgba(234,179,8,0.15)"
              title="Half Days"
              count={halfDays}
            />

            <SummaryCard
              icon="calendar-days"
              iconColor="#60a5fa"
              iconBackground="rgba(59,130,246,0.15)"
              title="Total Marked Days"
              count={totalDays}
            />

          </View>

          {/* Attendance Calendar */}

          <View className="bg-white/5 rounded-xl p-3 mt-3">

            <View className="flex-row justify-between items-center border-b border-slate-600 pb-2">

              <Text className="text-lg font-bold text-white flex-1">
                Attendance Calendar
              </Text>

              <Text className="text-xs text-gray-400">
                Monthly View
              </Text>

            </View>

            {/* Month Navigation */}

            <View className="flex-row justify-between items-center my-3">

              <TouchableOpacity
                onPress={previousMonth}
                className="p-3 rounded-lg bg-white/5"
              >
                <FontAwesome6
                  name="chevron-left"
                  iconStyle="solid"
                  size={16}
                  color="white"
                />
              </TouchableOpacity>

              <Text className="text-lg font-bold text-white">
                {monthName} {year}
              </Text>

              <TouchableOpacity
                onPress={nextMonth}
                className="p-3 rounded-lg bg-white/5"
              >
                <FontAwesome6
                  name="chevron-right"
                  iconStyle="solid"
                  size={16}
                  color="white"
                />
              </TouchableOpacity>

            </View>

            {/* Week Days */}

            <View className="flex-row mb-2">

              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
                .map((day) => (
                  <View key={day} style={styles.weekDay}>

                    <Text className="text-gray-400 text-xs font-semibold text-center">
                      {day}
                    </Text>

                  </View>
                ))}

            </View>

            {/* Calendar Dates */}

            <View style={styles.calendarGrid}>

              {calendarDays.map((day, index) => {
                if (!day) {
                  return (
                    <View
                      key={`empty-${index}`}
                      style={styles.dateWrapper}
                    />
                  );
                }

                const status = getStatus(day);

                const isToday =
                  today.getDate() === day &&
                  today.getMonth() === month &&
                  today.getFullYear() === year;

                const isSelected = selectedDate === day;

                const isHalfDay =
                  status === "Half-Day" ||
                  status === "Half Day";

                return (
                  <View
                    key={day}
                    style={styles.dateWrapper}
                  >
                    <TouchableOpacity
                      onPress={() => setSelectedDate(day)}
                      style={[
                        styles.dateButton,
                        {
                          backgroundColor: getColor(status),
                          borderColor: isSelected
                            ? "#ffffff"
                            : isToday
                            ? "#60a5fa"
                            : "transparent",
                        },
                      ]}
                    >
                      <Text
                        style={{
                          color: isHalfDay ? "#000" : "#fff",
                          fontWeight: "600",
                        }}
                      >
                        {day}
                      </Text>
                    </TouchableOpacity>
                  </View>
                );
              })}

            </View>

            {/* Calendar Legend */}

            <View className="flex-row flex-wrap justify-center gap-3 mt-3 border-t border-slate-600 pt-3">

              <Legend color="#22c55e" label="Present" />

              <Legend color="#ef4444" label="Absent" />

              <Legend color="#eab308" label="Half Day" />

              <Legend color="#3b82f6" label="Today" />

            </View>

            {/* Selected Date Details */}

            {selectedDate !== null && (
              <View className="mt-4 bg-white/5 rounded-lg p-3">

                <Text className="font-bold text-white mb-3">
                  {selectedDate} {monthName} {year}
                </Text>

                {selectedRecord ? (
                  <View style={styles.detailsGrid}>

                    <DetailItem
                      label="Status"
                      value={selectedRecord.status}
                    />

                    <DetailItem
                      label="Check In"
                      value={selectedRecord.checkIn}
                    />

                    <DetailItem
                      label="Check Out"
                      value={selectedRecord.checkOut}
                    />

                    <DetailItem
                      label="Work Hours"
                      value={selectedRecord.hours}
                    />

                  </View>
                ) : (
                  <Text className="text-gray-400 text-sm">
                    No attendance record found for this date.
                  </Text>
                )}

              </View>
            )}

          </View>

          {/* Monthly Summary */}

          <View className="bg-white/5 rounded-xl p-3 mt-3">

            <Text className="text-xl font-bold text-white mb-5">
              This Month Summary
            </Text>

            <View className="items-center mb-5">

              <CircularProgress percentage={percentage} />

            </View>

            <SummaryRow
              color="#22c55e"
              label="Present"
              count={presentDays}
            />

            <SummaryRow
              color="#eab308"
              label="Half Day"
              count={halfDays}
            />

            <SummaryRow
              color="#ef4444"
              label="Absent"
              count={absentDays}
            />

            <SummaryRow
              color="#3b82f6"
              label="Total Days"
              count={totalDays}
            />

          </View>

          {/* Attendance History */}

          <View className="bg-white/5 rounded-xl p-3 mt-3">

            <View className="flex-row justify-between items-center mb-4">

              <Text className="text-lg font-bold text-white">
                Attendance History
              </Text>

              <View className="flex-row items-center gap-2">

                <Text className="text-cyan-400 text-sm">
                  View All
                </Text>

                <FontAwesome6
                  name="arrow-right"
                  iconStyle="solid"
                  size={13}
                  color="#22d3ee"
                />

              </View>

            </View>

            {/* Table Header */}

            <View className="flex-row bg-white/5 py-3 px-2">

              <Text style={styles.dateColumn} className="text-white font-bold">
                Date
              </Text>

              <Text style={styles.statusColumn} className="text-white font-bold">
                Status
              </Text>

              <Text style={styles.hoursColumn} className="text-white font-bold">
                Work Hours
              </Text>

            </View>

            {/* Table Rows */}

            {records.slice(0, 6).map(([date, data]) => (
              <View
                key={date}
                className="flex-row items-center border-b border-slate-600 bg-white/5 py-3 px-2"
              >
                <Text
                  style={styles.dateColumn}
                  className="text-white text-xs"
                >
                  {new Date(
                    date + "T00:00:00"
                  ).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </Text>

                <View style={styles.statusColumn}>

                  <View
                    style={{
                      backgroundColor: getColor(data.status),
                      alignSelf: "flex-start",
                      paddingHorizontal: 8,
                      paddingVertical: 5,
                      borderRadius: 20,
                    }}
                  >
                    <Text
                      style={{
                        color:
                          data.status === "Half-Day" ||
                          data.status === "Half Day"
                            ? "#000"
                            : "#fff",
                        fontSize: 11,
                        fontWeight: "600",
                      }}
                    >
                      {data.status}
                    </Text>
                  </View>

                </View>

                <Text
                  style={styles.hoursColumn}
                  className="text-gray-300 text-xs"
                >
                  {data.hours}
                </Text>

              </View>
            ))}

            {records.length === 0 && (
              <Text className="text-gray-400 text-center py-5">
                No attendance records found.
              </Text>
            )}

          </View>

        </View>
      </ScreenScrollView>
    </ImageBackground>
  );
};

// Summary Card

const SummaryCard = ({
  icon,
  iconColor,
  iconBackground,
  title,
  count,
}) => (
  <View style={styles.cardWrapper}>

    <View className="bg-slate-500/15 border border-slate-600 rounded-xl p-3 flex-1">

      <View
        style={[
          styles.iconBox,
          { backgroundColor: iconBackground },
        ]}
      >
        <FontAwesome6
          name={icon}
          iconStyle="solid"
          size={28}
          color={iconColor}
        />
      </View>

      <Text className="text-slate-100 font-bold text-sm mt-2">
        {title}
      </Text>

      <Text className="text-slate-100 text-2xl font-bold mt-1">
        {count}
      </Text>

    </View>

  </View>
);

// Calendar Legend

const Legend = ({ color, label }) => (
  <View className="flex-row items-center gap-1">

    <View
      style={[
        styles.legendDot,
        { backgroundColor: color },
      ]}
    />

    <Text className="text-gray-300 text-xs">
      {label}
    </Text>

  </View>
);

// Selected Date Detail

const DetailItem = ({ label, value }) => (
  <View style={styles.detailItem}>

    <Text className="text-gray-400 text-sm">
      {label}
    </Text>

    <Text className="text-white font-semibold mt-1">
      {value}
    </Text>

  </View>
);

// Monthly Summary Row

const SummaryRow = ({ color, label, count }) => (
  <View className="flex-row justify-between items-center border-b border-slate-600 pb-3 mb-3">

    <View className="flex-row items-center gap-2">

      <View
        style={[
          styles.legendDot,
          { backgroundColor: color },
        ]}
      />

      <Text className="text-gray-200 text-sm">
        {label}
      </Text>

    </View>

    <Text className="font-bold text-white">
      {count}
    </Text>

  </View>
);

// Circular Progress Without Additional Package

const CircularProgress = ({ percentage }) => {
  const segments = 100;

  return (
    <View style={styles.progressContainer}>

      {Array.from({ length: segments }, (_, index) => {
        const angle =
          (index / segments) * 2 * Math.PI - Math.PI / 2;

        const radius = 71;

        return (
          <View
            key={index}
            style={{
              position: "absolute",
              width: 5,
              height: 15,
              borderRadius: 1,
              backgroundColor:
                index < percentage
                  ? "#22c55e"
                  : "#cfe0f8",
              left: 80 + radius * Math.cos(angle) - 2.5,
              top: 80 + radius * Math.sin(angle) - 7.5,
              transform: [
                {
                  rotate: `${(index / segments) * 360}deg`,
                },
              ],
            }}
          />
        );
      })}

      <View style={styles.progressInner}>

        <Text className="text-3xl font-bold text-white">
          {percentage}%
        </Text>

        <Text className="text-gray-400 text-xs">
          Attendance
        </Text>

      </View>

    </View>
  );
};

const styles = StyleSheet.create({
  background: {
    flex: 1,
    backgroundColor: "#020617",
  },

  scrollContent: {
    padding: 8,
    paddingBottom: 24,
  },

  summaryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: -4,
  },

  cardWrapper: {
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

  weekDay: {
    width: `${100 / 7}%`,
  },

  calendarGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },

  dateWrapper: {
    width: `${100 / 7}%`,
    padding: 2,
  },

  dateButton: {
    aspectRatio: 1,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },

  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },

  detailsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },

  detailItem: {
    width: "50%",
    paddingVertical: 6,
  },

  progressContainer: {
    width: 160,
    height: 160,
    alignItems: "center",
    justifyContent: "center",
  },

  progressInner: {
    width: 126,
    height: 126,
    borderRadius: 63,
    backgroundColor: "#0f172a",
    alignItems: "center",
    justifyContent: "center",
  },

  dateColumn: {
    width: "36%",
    paddingRight: 4,
  },

  statusColumn: {
    width: "34%",
    paddingRight: 4,
  },

  hoursColumn: {
    width: "30%",
  },
});

export default EmpAttendence;