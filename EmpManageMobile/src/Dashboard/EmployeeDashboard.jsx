import { ScreenScrollView } from '../Components/ScreenScroll';

import React from "react";

import {
  View,
  Text,
  ImageBackground,
  StyleSheet,
} from "react-native";

import { FontAwesome6 } from "@react-native-vector-icons/fontawesome6";

import EmployeeSideBar from "../Employee/EmployeeSideBar.jsx";
import GlassView from "../Components/GlassView.jsx";

import { useSelector } from "react-redux";
import useFetchMyAttendence from "../Hooks/useFetchMyAttendence.js";
import useWorkResource from "../Hooks/useWorkResource";


const SummaryCard = ({
  icon,
  iconColor,
  iconBackground,
  title,
  count,
  description,
  cardBackground
}) => {
  return (
    <View style={styles.summaryWrapper}>

      <GlassView
        blur="xl"
        className="bg-white/5 border border-white/15 rounded-xl p-3"
        style={[styles.summaryCard,{backgroundColor:cardBackground}]}
      >

        <View
          style={[
            styles.iconBox,
            { backgroundColor: iconBackground },
          ]}
        >
          <FontAwesome6
            name={icon}
            size={28}
            color={iconColor}
            iconStyle="solid"
          />
        </View>

        <Text className="text-white text-base font-bold mt-3">
          {title}
        </Text>

        <Text className="text-white text-3xl font-bold mt-1">
          {count}
        </Text>

        <Text className="text-gray-300 text-xs mt-1">
          {description}
        </Text>

      </GlassView>

    </View>
  );
};


const SectionHeader = ({ icon, title }) => {
  return (
    <View className="flex-row items-center gap-3">

      <FontAwesome6
        name={icon}
        size={23}
        color="#2563eb"
        iconStyle="solid"
      />

      <Text className="text-white text-xl font-bold flex-1">
        {title}
      </Text>

    </View>
  );
};


const DetailRow = ({ title, value, color }) => {
  return (
    <View className="flex-row items-center justify-between py-2 gap-3">

      <View className="flex-row items-center gap-3 flex-1">

        <FontAwesome6
          name="circle"
          size={13}
          color={color}
          iconStyle="solid"
        />

        <Text className="text-white font-semibold flex-1">
          {title}
        </Text>

      </View>

      <Text className="text-white font-bold">
        {value}
      </Text>

    </View>
  );
};


const EmployeeDashboard = () => {

  const attendence = useFetchMyAttendence();
  const taskResource = useWorkResource("/api/tasks/get-my-tasks");
  const tasks = taskResource.data?.tasks ?? [];
  const completedTasks = tasks.filter(({ status }) => status === "Completed").length;

  const presentAttendence = (
    Array.isArray(attendence) ? attendence : []
  ).filter(
    (att) =>
      att.status === "Present" ||
      att.status === "Half-Day"
  );

  const emp = useSelector(
    (store) => store.employee.employee
  );


  /* Salary Calculations */

  const monthlyGross = Math.round(
    (emp?.salary || 0) / 12
  );

  const basicSalary = Math.round(
    monthlyGross * 0.50
  );

  const allowances = monthlyGross - basicSalary;

  const pf = Math.round(basicSalary * 0.12);

  const professionalTax =
    monthlyGross > 15000 ? 200 : 0;

  const otherDeductions = 0;

  const totalDeductions =
    pf + professionalTax + otherDeductions;

  const netSalary =
    monthlyGross - totalDeductions;


  /* Summary Data */

  const summaryData = [
    {
      icon: "list-check",
      iconColor: "#2563eb",
      iconBackground: "rgba(59,130,246,0.15)",
      title: "My Tasks",
      count: taskResource.data ? tasks.length : "—",
      description: taskResource.error || (taskResource.data ? `${completedTasks} completed · ${tasks.length - completedTasks} open` : "Loading tasks…"),
      cardBackground:'rgba(2, 4, 8, 0.3)'
    },
    {
      icon: "calendar-days",
      iconColor: "#16a34a",
      iconBackground: "rgba(34,197,94,0.15)",
      title: "Present Days",
      count: presentAttendence.length,
      description: "Out of 22 working days",
      cardBackground:'rgba(2, 4, 8, 0.3 )'
    },
    {
      icon: "plane",
      iconColor: "#ca8a04",
      iconBackground: "rgba(234,179,8,0.15)",
      title: "Leave Remaining",
      count: "06",
      description: "Out of 12 days",
      cardBackground:'rgba(2, 4, 8, 0.3)'
    },
    {
      icon: "wallet",
      iconColor: "#9333ea",
      iconBackground: "rgba(168,85,247,0.15)",
      title: "Monthly Salary",
      count: `₹${Math.floor((emp?.salary || 0) / 12)}`,
      description: "Credited on 1st Oct.",
      cardBackground:'rgba(2, 4, 8, 0.3)'
    },
  ];


  /* Task Overview Data */

  const taskColors = [
    {
      name: "Completed",
      color: "#22c55e",
    },
    {
      name: "In Progress",
      color: "#3b82f6",
    },
    {
      name: "Pending",
      color: "#eab308",
    },
    {
      name: "Overdue",
      color: "#ef4444",
    },
    { name: "Under Review", color: "#a78bfa" },
    { name: "Revision Required", color: "#fb923c" },
  ];
  const taskData = taskColors.map((item) => ({
    ...item,
    count: tasks.filter((task) => item.name === "Overdue" ? task.isOverdue || task.status === item.name : task.status === item.name).length,
  }));


  /* Recent Tasks */

  const recentTasks = tasks.slice(0, 3).map((task) => ({
    id: task._id, name: task.title, status: task.status,
    color: taskColors.find(({ name }) => name === task.status)?.color ?? "#cbd5e1",
  }));


  /* Leave Balance */

  const leaveData = [
    {
      name: "Casual Leave",
      value: "3/6",
      color: "#16a34a",
    },
    {
      name: "Sick Leave",
      value: "2/4",
      color: "#2563eb",
    },
    {
      name: "Earned Leave",
      value: "1/2",
      color: "#facc15",
    },
  ];


  return (

    <ImageBackground
      source={require("../assets/empProfile1.png")}
      resizeMode="cover"
      style={styles.background}
      className=""
    >

      <EmployeeSideBar />

      <ScreenScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContainer}
        className=""
      >

        <View className="border border-slate-700 rounded-xl bg-white/5 p-2">

          {/* Dashboard Header */}

          <View className="p-1 mb-3">

            <Text className="text-3xl font-bold text-cyan-500">
              Welcome Back, {emp?.name} {emp?.lastName}
            </Text>

            <Text className="text-slate-400 mt-2">
              Here's what's happening with your work today
            </Text>

          </View>


          {/* Summary Cards */}

          <View style={styles.summaryContainer}>

            {summaryData.map((item) => (

              <SummaryCard
                key={item.title}
                icon={item.icon}
                iconColor={item.iconColor}
                iconBackground={item.iconBackground}
                title={item.title}
                count={item.count}
                description={item.description}
                cardBackground={item.cardBackground}
                
              />

            ))}

          </View>


          {/* Dashboard Main Content */}

          <View className="gap-3 mt-3 ">


            {/* Task Overview */}

            <GlassView
              blur="xl"
              className=" border bg-slate-900/30 border-white/15 px-4 py-4 rounded-xl"
            >

              <SectionHeader
                icon="user"
                title="Task Overview"
              />

              <View className="mt-4">

                {taskData.map((task) => (

                  <DetailRow
                    key={task.name}
                    title={task.name}
                    value={task.count}
                    color={task.color}
                  />

                ))}

              </View>

            </GlassView>


            {/* Recent Tasks */}

            <GlassView
              blur="xl"
              className="bg-slate-900/30 border border-white/15 px-4 py-4 rounded-xl"
            >

              <SectionHeader
                icon="calendar-check"
                title="Recent Tasks"
              />

              <View className="mt-4 gap-4">

                {recentTasks.map((task) => (

                  <View
                    key={task.id}
                    className="border-b border-slate-600 pb-2"
                  >

                    <Text className="text-white font-semibold">
                      {task.name}
                    </Text>

                    <Text
                      className="text-sm mt-1"
                      style={{ color: task.color }}
                    >
                      {task.status}
                    </Text>

                  </View>

                ))}

              </View>

            </GlassView>


            {/* Leave Balance */}

            <GlassView
              blur="xl"
              className="bg-slate-900/30 border border-white/15 px-4 py-4 rounded-xl"
            >

              <SectionHeader
                icon="user"
                title="Leave Balance"
              />

              <View className="mt-4">

                {leaveData.map((leave) => (

                  <DetailRow
                    key={leave.name}
                    title={leave.name}
                    value={leave.value}
                    color={leave.color}
                  />

                ))}

              </View>

            </GlassView>


            {/* Salary Overview */}

            <GlassView
              blur="xl"
              className="bg-slate-900/30 border border-white/15 px-3 py-4 rounded-xl"
            >

              <SectionHeader
                icon="wallet"
                title="Salary Overview"
              />

              <Text className="text-white text-2xl mt-3 mb-3 px-2">
                ₹ {monthlyGross}
              </Text>

              <GlassView
                blur="xl"
                className="bg-white/5 rounded-xl overflow-hidden"
              >

                <View className="px-3 py-2">

                  <DetailRow
                    title="Basic Salary"
                    value={`₹ ${basicSalary}`}
                    color="#16a34a"
                  />

                  <DetailRow
                    title="Allowances"
                    value={`₹ ${allowances}`}
                    color="#facc15"
                  />

                  <DetailRow
                    title="Deduction"
                    value={`₹ ${totalDeductions}`}
                    color="#facc15"
                  />

                </View>

                {/* Net Salary */}

                <View className="flex-row items-center justify-between bg-blue-200 px-4 py-3 rounded-b-xl gap-2">

                  <Text className="text-blue-800 font-bold text-base flex-1">
                    Net Salary
                  </Text>

                  <Text className="text-blue-800 font-bold text-base">
                    ₹ {netSalary}
                  </Text>

                </View>

              </GlassView>

            </GlassView>

          </View>

        </View>

      </ScreenScrollView>

    </ImageBackground>

  );

};


const styles = StyleSheet.create({

  background: {
    flex: 1,
    
  },

  scrollView: {
    flex: 1,
  },

  scrollContainer: {
    padding: 8,
    paddingBottom: 24,
  },

  summaryContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
  },

  summaryWrapper: {
    width: "50%",
    padding: 4,
  },

  summaryCard: {
    minHeight: 175,
  },

  iconBox: {
    width: 50,
    height: 50,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },

});


export default EmployeeDashboard;
