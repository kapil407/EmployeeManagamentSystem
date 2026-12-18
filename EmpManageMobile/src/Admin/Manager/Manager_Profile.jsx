import { ScreenScrollView } from '../../Components/ScreenScroll';
import { API_END_POINT } from "../../constants";

import React, { useEffect, useState } from "react";

import {
  View,
  Text,
  Image,
  ImageBackground,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

import { FontAwesome6 } from "@react-native-vector-icons/fontawesome6";
import { useNavigation, useRoute } from "@react-navigation/native";

import axios from "axios";

import GlassView from "../../Components/GlassView.jsx";
import useWorkResource from "../../Hooks/useWorkResource";
import DeleteWarning from "./DeleteWarning.jsx";



/* Profile Picture */

const getProfilePicture = (user) => {
  return user?.profilePicture
    ? { uri: user.profilePicture }
    : user?.gender === "MALE"
      ? require("../../assets/Male.png")
      : require("../../assets/Female.png");
};


/* Contact Information */

const ContactRow = ({ icon, value }) => {
  return (
    <View className="flex-row items-center gap-3">

      <FontAwesome6
        name={icon}
        size={15}
        color="#e2e8f0"
        iconStyle="solid"
      />

      <Text className="flex-1 font-semibold text-slate-200">
        {value}
      </Text>

    </View>
  );
};


/* Statistics Card */

const StatCard = ({ title, value, subtitle, icon }) => {
  return (
    <View style={styles.statWrapper}>

      <GlassView
        blur="xl"
        className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-4"
      >

        <View className="flex-row items-center gap-3">

          <FontAwesome6
            name={icon}
            size={32}
            color="#ffffff"
            iconStyle="solid"
          />

          <View className="flex-1">

            <Text className="text-sm font-bold text-white">
              {title}
            </Text>

            <Text className="text-2xl font-bold text-white">
              {value}
            </Text>

            <Text className="text-xs font-semibold text-white">
              {subtitle}
            </Text>

          </View>

        </View>

      </GlassView>

    </View>
  );
};


/* Task Progress */

const TaskProgress = ({ title, progress }) => {
  return (
    <View className="gap-3">

      <View className="flex-row items-start justify-between gap-3">

        <Text className="flex-1 font-semibold text-white">
          {title}
        </Text>

        <Text className="font-bold text-blue-400">
          {progress}%
        </Text>

      </View>

      <View className="h-3 w-full overflow-hidden rounded-full bg-slate-600">

        <View
          className="h-full rounded-full bg-blue-500"
          style={{ width: `${progress}%` }}
        />

      </View>

      <Text className="text-xs text-slate-400">
        Project progress
      </Text>

    </View>
  );
};


/* Task Summary Card */

const TaskSummaryCard = ({ value, title }) => {
  return (
    <GlassView
      blur="lg"
      className="flex-1 rounded-lg bg-white/5 border border-slate-600 p-3 items-center"
    >

      <Text className="text-xl font-bold text-white">
        {value}
      </Text>

      <Text className="text-xs text-slate-100">
        {title}
      </Text>

    </GlassView>
  );
};


/* Manager Profile */

const ManagerProfile = () => {

  const navigation = useNavigation();
  const route = useRoute();

  const { id } = route.params || {};
  const taskResource = useWorkResource(id ? `/api/tasks/get-all-tasks?assignedTo=${encodeURIComponent(id)}` : null);
  const tasks = taskResource.data?.tasks ?? [];
  const pendingTasks = tasks.filter(({ status }) => status === "Pending").length;
  const completedTasks = tasks.filter(({ status }) => status === "Completed").length;

  const [manager, setManager] = useState(null);

  const [showAllteamMember, setShowAllteamMember] =
    useState(false);

  const [openWarning, setOpenWarning] =
    useState(false);

  const [managerTeams, setManagersTeams] =
    useState([]);


  /* Fetch Manager */

  useEffect(() => {

    if (!id) return;

    const fetchManager = async () => {

      try {

        const res = await axios.get(
          `${API_END_POINT}/get-managerById/${id}`,
          {
            withCredentials: true,
          }
        );

        if (res.data.success) {
          setManager(res.data.manager);
        }

      } catch (error) {

        console.log(
          "Fetch manager error:",
          error.message
        );

      }

    };

    fetchManager();

  }, [id]);


  /* Fetch Manager Team */

  useEffect(() => {

    if (!id) return;

    const fetchTeam = async () => {

      try {

        const res = await axios.get(
          `${API_END_POINT}/get-manager-team/${id}`,
          {
            withCredentials: true,
          }
        );

        if (res.data.success) {

          setManagersTeams(
            Array.isArray(res.data.teams)
              ? res.data.teams
              : []
          );

        }

      } catch (error) {

        console.log(
          "Fetch manager team error:",
          error.message
        );

      }

    };

    fetchTeam();

  }, [id]);


  /* Visible Team Members */

  const visibleTeamMembers = showAllteamMember
    ? managerTeams
    : managerTeams.slice(0, 6);


  /* Statistics */

  const stats = [
    {
      title: "Team Members",
      value: managerTeams.length,
      subtitle: "Under Management",
      icon: "users",
    },
    {
      title: "Assigned Tasks",
      value: taskResource.data ? tasks.length : "—",
      subtitle: taskResource.error || (taskResource.data ? `${pendingTasks} pending` : "Loading tasks…"),
      icon: "list-check",
    },
    {
      title: "Attendance",
      value: "92%",
      subtitle: "This Month",
      icon: "calendar-check",
    },
    {
      title: "Leave",
      value: 3,
      subtitle: "This Year",
      icon: "calendar-minus",
    },
  ];


  return (

    <ImageBackground
      source={require("../../assets/AdminMobile.jpg")}
      resizeMode="cover"
      style={styles.background}
      
    >

      <GlassView
        blur="xl"
        className="flex-1 bg-white/5 border border-slate-600 mt-10"
      >

        {/* Fixed Back Button */}

        <GlassView
          blur="xl"
          className="bg-white/5 border-b border-slate-600 px-4 py-3"
        >

          <TouchableOpacity
            onPress={() =>
              navigation.navigate("all-manager")
            }
            className="flex-row items-center gap-2"
          >

            <FontAwesome6
              name="arrow-left"
              size={20}
              color="#ffffff"
              iconStyle="solid"
            />

            <Text className="font-bold text-white">
              Back to all managers
            </Text>

          </TouchableOpacity>

        </GlassView>


        <ScreenScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContainer}
        >

          {/* Manager Profile Card */}

          {/* <ImageBackground
            source={require("../../assets/adminBackground.png")}
            resizeMode="cover"
            style={styles.profileCard}
            imageStyle={styles.profileBackground}
          > */}

            {/* Profile Picture */}

            <View className="items-center gap-3">

              <Image
                source={getProfilePicture(manager)}
                resizeMode="cover"
                style={styles.profilePicture}
              />

              <Text className="text-3xl font-bold text-cyan-400 text-center">

                {manager?.name} {manager?.lastName}

              </Text>

              <Text className="font-semibold text-slate-300">

                {manager?.designation}

              </Text>


              {/* Manager Badges */}

              <View className="flex-row flex-wrap justify-center gap-2">

                <View className="rounded-lg bg-blue-400 px-2 py-1">

                  <Text className="font-semibold text-blue-950">
                    {manager?.employeeId}
                  </Text>

                </View>

                <View className="rounded-lg border border-slate-600 bg-slate-700 px-2 py-1">

                  <Text className="font-semibold text-white">
                    {manager?.role}
                  </Text>

                </View>

                <View className="flex-row items-center gap-1 rounded-lg bg-green-400 px-2 py-1">

                  <FontAwesome6
                    name="circle"
                    size={10}
                    color="#052e16"
                    iconStyle="solid"
                  />

                  <Text className="font-semibold text-green-950">
                    {manager?.status}
                  </Text>

                </View>

              </View>


              {/* Description */}

              <Text className="text-sm text-slate-300 text-center">

                Passionate developer with a strong interest
                in building scalable web applications and
                solving real-world problems.

              </Text>

            </View>


            {/* Edit and Delete Buttons */}

            <View className="flex-row flex-wrap justify-center gap-3 mt-4">

              <TouchableOpacity
                onPress={() =>
                  navigation.navigate("edite-manager", {
                    id,
                  })
                }
                className="flex-row items-center gap-2 rounded-xl border border-blue-800 bg-blue-600 px-3 py-2"
              >

                <FontAwesome6
                  name="pen-to-square"
                  size={16}
                  color="#ffffff"
                  iconStyle="solid"
                />

                <Text className="font-semibold text-white">
                  Edit Manager
                </Text>

              </TouchableOpacity>


              <TouchableOpacity
                onPress={() => setOpenWarning(true)}
                className="flex-row items-center gap-2 rounded-xl border border-red-800 bg-red-600 px-3 py-2"
              >

                <FontAwesome6
                  name="trash"
                  size={16}
                  color="#ffffff"
                  iconStyle="solid"
                />

                <Text className="font-semibold text-white">
                  Delete Manager
                </Text>

              </TouchableOpacity>

            </View>


            {/* Contact Details */}

            <View className="gap-3 mt-5">

              <ContactRow
                icon="envelope"
                value={manager?.email}
              />

              <ContactRow
                icon="phone"
                value={manager?.phone}
              />

              <ContactRow
                icon="location-dot"
                value="Hapur, Uttar Pradesh"
              />

              <ContactRow
                icon="calendar-days"
                value="Joined on 02 Oct 2026"
              />

            </View>

          {/* </ImageBackground> */}


          {/* Statistics Cards */}

          <View style={styles.statsGrid}>

            {stats.map((stat) => (

              <StatCard
                key={stat.title}
                {...stat}
              />

            ))}

          </View>


          {/* Team Members Panel */}

          <GlassView
            blur="xl"
            className="rounded-xl border border-slate-700 bg-white/5"
          >

            {/* Team Members Header */}

            <View className="flex-row items-center justify-between gap-2 border-b border-slate-700 px-3 py-3">

              <View className="flex-row items-center gap-2 flex-1">

                <FontAwesome6
                  name="users"
                  size={24}
                  color="#60a5fa"
                  iconStyle="solid"
                />

                <Text className="text-lg font-bold text-white">
                  Team Members
                </Text>

                <View className="rounded-full bg-white/10 px-2">

                  <Text className="font-bold text-white">
                    {managerTeams.length}
                  </Text>

                </View>

              </View>

              <TouchableOpacity
                onPress={() =>
                  setShowAllteamMember((prev) => !prev)
                }
                className="rounded-lg border border-slate-400 px-3 py-2"
              >

                <Text className="text-sm font-bold text-gray-400">

                  {showAllteamMember
                    ? "Show Less"
                    : "View All"}

                </Text>

              </TouchableOpacity>

            </View>


            {/* Team Members List */}

            {visibleTeamMembers.map((member, index) => (

              <View
                key={String(
                  member?._id ||
                  member?.EMPId ||
                  index
                )}
                className="flex-row items-center justify-between gap-3 border-b border-slate-700/70 px-3 py-3"
              >

                <View className="flex-row items-center gap-3 flex-1">

                  <Image
                    source={getProfilePicture(member)}
                    resizeMode="cover"
                    style={styles.memberPicture}
                  />

                  <View className="flex-1">

                    <Text
                      numberOfLines={1}
                      className="font-bold text-cyan-400"
                    >
                      {member?.name}
                    </Text>

                    <Text
                      numberOfLines={1}
                      className="text-sm text-slate-400"
                    >
                      {member?.designation}
                    </Text>

                    <Text className="text-xs text-slate-500">

                      {member?.EMPId ||
                        member?.employeeId}

                    </Text>

                  </View>

                </View>


                {/* Member Status */}

                <View className="flex-row items-center gap-2">

                  <FontAwesome6
                    name="circle"
                    size={8}
                    color={
                      member?.status === "Active"
                        ? "#4ade80"
                        : "#facc15"
                    }
                    iconStyle="solid"
                  />

                  <Text
                    className={`text-sm font-semibold ${
                      member?.status === "Active"
                        ? "text-green-400"
                        : "text-yellow-400"
                    }`}
                  >
                    {member?.status}
                  </Text>

                </View>

              </View>

            ))}


            {managerTeams.length === 0 && (

              <Text className="p-6 text-center text-slate-400">
                No team members found.
              </Text>

            )}

          </GlassView>


          {/* Tasks Overview Panel */}

          <GlassView
            blur="xl"
            className="rounded-xl border border-slate-700 bg-white/5"
          >

            {/* Tasks Header */}

            <View className="flex-row items-center justify-between gap-2 border-b border-slate-700 px-3 py-3">

              <View className="flex-row items-center gap-2 flex-1">

                <FontAwesome6
                  name="list-check"
                  size={24}
                  color="#60a5fa"
                  iconStyle="solid"
                />

                <Text className="text-lg font-bold text-white">
                  Tasks Overview
                </Text>

              </View>


              <TouchableOpacity
                className="flex-row items-center gap-2 rounded-lg border border-slate-600 px-3 py-2"
                onPress={() => navigation.navigate("admin-notification/tasks", { assignedTo: id })}
              >

                <FontAwesome6
                  name="pen-to-square"
                  size={14}
                  color="#60a5fa"
                  iconStyle="solid"
                />

                <Text className="text-sm font-semibold text-blue-400">
                  View Tasks
                </Text>

              </TouchableOpacity>

            </View>


            {/* Tasks Progress */}

            <View className="p-4 gap-6">

              {tasks.slice(0, 3).map((task) => (

                <TaskProgress
                  key={task._id}
                  title={task.title}
                  progress={task.progress}
                />

              ))}


              {/* Task Summary */}

              <View
                className="rounded-lg border border-slate-700 p-4"
                style={styles.taskSummary}
              >

                <Text className="font-bold text-white">
                  Task Summary
                </Text>

                <View className="flex-row gap-2 mt-3">

                  <TaskSummaryCard
                    value={taskResource.data ? tasks.length : "—"}
                    title="Total"
                  />

                  <TaskSummaryCard
                    value={taskResource.data ? pendingTasks : "—"}
                    title="Pending"
                  />

                  <TaskSummaryCard
                    value={taskResource.data ? completedTasks : "—"}
                    title="Completed"
                  />

                </View>

              </View>

            </View>

          </GlassView>

        </ScreenScrollView>

      </GlassView>


      {/* Delete Warning Overlay */}

      {openWarning && (

        <DeleteWarning
          setOpenWarning={setOpenWarning}
          id={id}
        />

      )}

    </ImageBackground>

  );

};


const styles = StyleSheet.create({

  background: {
    flex: 1,
  },

  scrollContainer: {
    padding: 12,
    paddingBottom: 24,
    gap: 12,
  },

  profileCard: {
    borderWidth: 1,
    borderColor: "#334155",
    borderRadius: 12,
    padding: 16,
    overflow: "hidden",
  },

  profileBackground: {
    borderRadius: 12,
  },

  profilePicture: {
    width: 208,
    height: 208,
    borderRadius: 104,
    borderWidth: 4,
    borderColor: "#4b5563",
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

  memberPicture: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
  },

  taskSummary: {
    backgroundColor: "rgba(255,255,255,0.15)",
  },

});

export default ManagerProfile;
