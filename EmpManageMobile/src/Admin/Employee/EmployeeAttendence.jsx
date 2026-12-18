import { ScreenScrollView } from '../../Components/ScreenScroll';
import GlassView from "../../Components/GlassView.jsx";

import React, { useState } from "react";

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

import { FontAwesome6 } from "@react-native-vector-icons/fontawesome6";


/* Attendance Summary Card */

const AttendanceCard = ({
  icon,
  iconColor,
  iconBackground,
  title,
  count,
}) => {

  return (
    <View style={styles.cardWrapper}>

      <GlassView blur="xl" className="flex-row items-center bg-white/5 border border-slate-600 rounded-xl p-3 gap-3">

        <View
          style={[
            styles.iconBox,
            {
              backgroundColor: iconBackground,
            },
          ]}
        >

          <FontAwesome6
            name={icon}
            size={28}
            color={iconColor}
            iconStyle="solid"
          />

        </View>

        <View className="flex-1 gap-1">

          <Text className="text-2xl font-bold text-white">
            {count}
          </Text>

          <Text className="font-bold text-white">
            {title}
          </Text>

          <Text className="font-bold text-gray-500 text-xs">
            This Month
          </Text>

        </View>

      </GlassView>

    </View>
  );
};


/* Employee Attendance */

const EmployeeAttendence = () => {

  const [currentDate, setCurrentDate] = useState(
    new Date()
  );


  /* Previous Month */

  const previousMonth = () => {

    setCurrentDate((prev) =>
      new Date(
        prev.getFullYear(),
        prev.getMonth() - 1,
        1
      )
    );

  };


  /* Next Month */

  const nextMonth = () => {

    setCurrentDate((prev) =>
      new Date(
        prev.getFullYear(),
        prev.getMonth() + 1,
        1
      )
    );

  };


  const year = currentDate.getFullYear();

  const month = currentDate.getMonth();

  const firstDay = new Date(
    year,
    month,
    1
  ).getDay();

  const daysInMonth = new Date(
    year,
    month + 1,
    0
  ).getDate();


  const weekDays = [
    "Sun",
    "Mon",
    "Tue",
    "Wed",
    "Thu",
    "Fri",
    "Sat",
  ];


  /* Calendar Dates */

  const calendarDays = [

    ...Array.from(
      { length: firstDay },
      () => null
    ),

    ...Array.from(
      { length: daysInMonth },
      (_, index) => index + 1
    ),

  ];


  return (

    <ScreenScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContainer}
      showsVerticalScrollIndicator={false}
    >

      {/* Attendance Summary Cards */}

      <View style={styles.cardsContainer}>

        {/* Present */}

        <AttendanceCard
          icon="calendar-check"
          iconColor="#4ade80"
          iconBackground="rgba(34,197,94,0.15)"
          title="Present"
          count={22}
        />


        {/* Absent */}

        <AttendanceCard
          icon="calendar-xmark"
          iconColor="#f87171"
          iconBackground="rgba(239,68,68,0.15)"
          title="Absent"
          count={22}
        />


        {/* Leave */}

        <AttendanceCard
          icon="plane"
          iconColor="#facc15"
          iconBackground="rgba(234,179,8,0.15)"
          title="Leave"
          count={22}
        />


        {/* Half Day */}

        <AttendanceCard
          icon="clock"
          iconColor="#c084fc"
          iconBackground="rgba(168,85,247,0.15)"
          title="Half day"
          count={22}
        />

      </View>


      {/* Attendance Calendar */}

      <View className="w-full bg-slate-600 p-1 rounded-xl mt-3">

        <Text className="px-2 text-xl py-2 font-bold text-white">

          Attendence Calendar

        </Text>


        <View className="bg-slate-900 border border-slate-800 rounded-2xl px-2 py-3">


          {/* Calendar Header */}

          <View className="flex-row items-center justify-between mb-3">


            {/* Previous Month Button */}

            <TouchableOpacity
              onPress={previousMonth}
              className="w-9 h-9 rounded-lg bg-white/5 border border-slate-600 items-center justify-center"
            >

              <Text className="text-white text-xl">
                ←
              </Text>

            </TouchableOpacity>


            {/* Current Month */}

            <Text className="text-xl font-semibold text-white">

              {currentDate.toLocaleString("default", {
                month: "long",
                year: "numeric",
              })}

            </Text>


            {/* Next Month Button */}

            <TouchableOpacity
              onPress={nextMonth}
              className="w-9 h-9 rounded-lg bg-white/5 border border-slate-600 items-center justify-center"
            >

              <Text className="text-white text-xl">
                →
              </Text>

            </TouchableOpacity>

          </View>


          {/* Week Days */}

          <View className="flex-row w-full">

            {weekDays.map((day) => (

              <View
                key={day}
                style={styles.weekDay}
              >

                <Text className="text-center text-sm text-slate-400 py-2">

                  {day}

                </Text>

              </View>

            ))}

          </View>


          {/* Calendar Dates */}

          <View style={styles.calendarGrid}>

            {calendarDays.map((day, index) => (

              <View
                key={
                  day === null
                    ? `empty-${index}`
                    : `day-${day}`
                }
                style={styles.dateWrapper}
              >

                {day !== null && (

                  <View className="h-9 items-center justify-center rounded-lg border border-slate-600">

                    <Text className="text-slate-300">

                      {day}

                    </Text>

                  </View>

                )}

              </View>

            ))}

          </View>

        </View>

      </View>

    </ScreenScrollView>

  );
};


const styles = StyleSheet.create({

  container: {
    flex: 1,
  },

  scrollContainer: {
    padding: 8,
    paddingBottom: 20,
  },

  cardsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    width: "100%",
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
    width: "100%",
  },

  dateWrapper: {
    width: `${100 / 7}%`,
    padding: 2,
  },

});

export default EmployeeAttendence;
