import { ScreenScrollView } from '../../Components/ScreenScroll';
import GlassView from "../../Components/GlassView.jsx";

import React from "react";

import {
  View,
  Text,
  ScrollView,
  StyleSheet,
} from "react-native";

import { FontAwesome6 } from "@react-native-vector-icons/fontawesome6";


/* Summary Card */

const SummaryCard = ({ icon, title, count }) => {

  return (
    <View style={styles.cardWrapper}>

      <GlassView blur="xl" className="flex-row items-center justify-center gap-3 bg-white/5 border border-slate-600 rounded-xl p-3">

        <FontAwesome6
          name={icon}
          size={32}
          color="#ffffff"
          iconStyle="solid"
        />

        <View className="flex-1">

          <Text className="text-3xl font-bold text-white">
            {count}
          </Text>

          <Text className="font-semibold text-white">
            {title}
          </Text>

          <Text className="font-semibold text-white text-xs">
            This Month
          </Text>

        </View>

      </GlassView>

    </View>
  );
};


/* Leave Balance Row */

const LeaveBalanceRow = ({
  title,
  used,
  total,
  color,
}) => {

  const percentage = (used / total) * 100;

  return (

    <View className="w-full gap-2 py-2">

      <View className="flex-row items-center justify-between gap-2">

        <Text className="text-white font-semibold flex-1">
          {title}
        </Text>

        <Text
          style={{
            color: "#ffffff",
            borderBottomWidth: 2,
            borderBottomColor: color,
          }}
        >
          {used}/{total} used
        </Text>

        <Text className="text-white ml-2">
          {total - used} left
        </Text>

      </View>

      {/* Progress Bar */}

      <View className="h-2 bg-slate-600 w-full rounded-full overflow-hidden">

        <View
          style={{
            width: `${percentage}%`,
            height: "100%",
            backgroundColor: color,
            borderRadius: 20,
          }}
        />

      </View>

    </View>

  );
};


/* Employee Leave History */

const EmployeeLeaveHistory = () => {

  let Casual_leave_used = 6;

  let total_casual_leave = 12;

  let Sick_leave_used = 2;

  let total_sick_leave = 10;

  let Earned_leave_used = 4;

  let total_earned_leave = 15;


  /* Leave History Table Columns */

  const columns = [
    { title: "Sr. No.", width: 65 },
    { title: "Leave Type", width: 120 },
    { title: "From", width: 110 },
    { title: "To", width: 110 },
    { title: "No. of Days", width: 100 },
    { title: "Reason", width: 100 },
    { title: "Status", width: 100 },
    { title: "Applied On", width: 120 },
  ];


  /* Existing Dummy Leave Data */

  const leaveHistory = Array.from(
    { length: 6 },
    (_, index) => ({
      id: index + 1,
      leaveType: "Casual Leave",
      from: "02 Oct 2026",
      to: "05 Oct 2026",
      totalDays: 2,
      reason: "Fever",
      status: "Approved",
      appliedOn: "28 Sept 2026",
    })
  );


  return (

    <ScreenScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContainer}
      showsVerticalScrollIndicator={false}
    >

      {/* Summary Cards */}

      <View style={styles.cardsContainer}>

        <SummaryCard
          icon="file-lines"
          title="Present"
          count={22}
        />

        <SummaryCard
          icon="circle-check"
          title="Absent"
          count={22}
        />

        <SummaryCard
          icon="clock"
          title="Leave"
          count={22}
        />

        <SummaryCard
          icon="circle-xmark"
          title="Half day"
          count={22}
        />

      </View>


      {/* Leave Balance */}

      <GlassView blur="xl" className="w-full bg-white/5 border border-slate-600 rounded-xl px-3 py-3 mt-2">

        <Text className="font-bold text-xl text-cyan-400 mb-2">
          Leave Balance
        </Text>


        {/* Casual Leave */}

        <LeaveBalanceRow
          title="Casual leave(CL)"
          used={Casual_leave_used}
          total={total_casual_leave}
          color="#2563eb"
        />


        {/* Sick Leave */}

        <LeaveBalanceRow
          title="Sick Leave"
          used={Sick_leave_used}
          total={total_sick_leave}
          color="#16a34a"
        />


        {/* Earned Leave */}

        <LeaveBalanceRow
          title="Earned Leave"
          used={Earned_leave_used}
          total={total_earned_leave}
          color="#9333ea"
        />

      </GlassView>


      {/* Leave History */}

      <GlassView blur="xl" className="w-full bg-white/5 border border-slate-600 rounded-xl mt-3 overflow-hidden">

        <Text className="text-xl font-bold text-cyan-400 px-3 py-3">
          Leave History
        </Text>


        {/* Horizontally Scrollable Table */}

        <ScrollView
          horizontal
          nestedScrollEnabled
          showsHorizontalScrollIndicator={true}
        >

          <View>


            {/* Table Header */}

            <View className="flex-row bg-white/10 py-3">

              {columns.map((column) => (

                <View
                  key={column.title}
                  style={{
                    width: column.width,
                    paddingHorizontal: 8,
                  }}
                >

                  <Text className="text-sm font-semibold text-white">

                    {column.title}

                  </Text>

                </View>

              ))}

            </View>


            {/* Table Body */}

            <View className="gap-1 mt-1">

              {leaveHistory.map((leave) => {

                const rowData = [
                  `${leave.id}.`,
                  leave.leaveType,
                  leave.from,
                  leave.to,
                  leave.totalDays,
                  leave.reason,
                  leave.status,
                  leave.appliedOn,
                ];

                return (

                  <View
                    key={leave.id}
                    className="flex-row bg-white/5 py-3"
                  >

                    {rowData.map((value, index) => (

                      <View
                        key={index}
                        style={{
                          width: columns[index].width,
                          paddingHorizontal: 8,
                          justifyContent: "center",
                        }}
                      >

                        <Text className="text-xs text-white">

                          {value}

                        </Text>

                      </View>

                    ))}

                  </View>

                );

              })}

            </View>

          </View>

        </ScrollView>

      </GlassView>

    </ScreenScrollView>

  );
};


const styles = StyleSheet.create({

  container: {
    flex: 1,
  },

  scrollContainer: {
    paddingHorizontal: 8,
    paddingVertical: 6,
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

});

export default EmployeeLeaveHistory;
