import { ScreenScrollView } from '../Components/ScreenScroll';
import { API_END_POINT } from "../constants";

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

import {
  useNavigation,
  useRoute,
} from "@react-navigation/native";

import axios from "axios";

import SideBar from "./SideBar";
import GlassView from "../Components/GlassView.jsx";


/* Information Row */

const InfoRow = ({ label, value, color }) => {
  return (

    <View style={styles.infoRow}>

      <Text
        style={styles.infoLabel}
        className="text-gray-300 text-base"
      >
        {label}
      </Text>

      <Text
        style={[
          styles.infoValue,
          { color: color || "#9ca3af" },
        ]}
        className="text-base"
      >
        {value || "N/A"}
      </Text>

    </View>

  );
};


const TeamEmployeeProfile = () => {

  const navigation = useNavigation();

  const route = useRoute();

  const { id } = route.params || {};

  const [empProfileData, setEmpProfileData] =
    useState({});


  /* Fetch Employee Profile */

  useEffect(() => {

    if (!id) return;

    const fetchData = async () => {

      try {

        const res = await axios.get(
          `${API_END_POINT}/get-team-empprofile/${id}`,
          {
            withCredentials: true,
          }
        );

        if (res.data.success) {

          setEmpProfileData(
            res.data.profileData || {}
          );

        }

      } catch (error) {

        console.log(
          "Employee profile error:",
          error.message
        );

      }

    };

    fetchData();

  }, [id]);


  /* Joining Date */

  const formattedDate = empProfileData?.joiningDate
    ? new Date(
        empProfileData.joiningDate
      ).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "N/A";


  const employeeId = empProfileData?.employeeId
    ? `EMP-${empProfileData.employeeId.split("-")[1]}`
    : "N/A";


  const fullName =
    `${empProfileData?.name || ""} ${empProfileData?.lastName || ""}`.trim();


  return (

    <ImageBackground
      source={require("../assets/ManagerMobile.jpg")}
      resizeMode="cover"
      style={styles.background}
    >

      <SideBar />

      <ScreenScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContainer}
      >


        {/* Back Button */}

        <TouchableOpacity
          onPress={() =>
            navigation.navigate("team-member")
          }
          className="flex-row items-center gap-3 mb-3"
        >

          <FontAwesome6
            name="left-long"
            size={20}
            color="#ffffff"
            iconStyle="solid"
          />

          <Text className="text-white font-semibold">
            Back
          </Text>

        </TouchableOpacity>


        {/* Page Header */}

        <View className="mb-4">

          <Text className="text-3xl font-bold text-cyan-500">
            Employee Profile
          </Text>

          <Text className="text-white mt-1">
            View and manage your personal information.
          </Text>

        </View>


        {/* Employee Profile Card */}

        <GlassView
          blur="xl"
          className="bg-white/5 rounded-xl px-4 py-5"
        >

          <View className="items-center">


            {/* Profile Picture */}

            <Image
              source={
                empProfileData?.profilePicture
                  ? {
                      uri: empProfileData.profilePicture,
                    }
                  : empProfileData?.gender === "MALE"
                    ? require("../assets/Male.png")
                    : require("../assets/Female.png")
              }
              resizeMode="cover"
              style={styles.profilePicture}
            />


            {/* Employee Name */}

            <Text className="text-3xl font-bold text-cyan-500 text-center mt-3">

              {fullName}

            </Text>


            {/* Employee Role */}

            <View className="bg-green-600 px-3 py-1 rounded-xl mt-2">

              <Text className="text-white font-semibold">

                EMPLOYEE

              </Text>

            </View>


            {/* Employee ID */}

            <Text className="text-gray-300 font-bold mt-3">

              <Text className="text-cyan-400">
                EMP
              </Text>

              {" - "}

              {empProfileData?.employeeId?.split("-")[1] || "N/A"}

            </Text>

          </View>


          {/* Employee Bio */}

          <View className="mt-4">

            <Text className="text-white font-bold leading-6">

              <Text className="text-cyan-400">
                Bio
              </Text>

              {" : "}

              {empProfileData?.Bio || "N/A"}

            </Text>

          </View>

        </GlassView>


        {/* Personal Information */}

        <GlassView
          blur="lg"
          className="bg-white/5 rounded-xl px-3 py-4 mt-5"
        >

          <View className="flex-row items-center gap-2 mb-5">

            <FontAwesome6
              name="user"
              size={23}
              color="#06b6d4"
              iconStyle="solid"
            />

            <Text className="flex-1 text-2xl font-bold text-cyan-500">

              Personal Information

            </Text>

          </View>


          <View style={styles.informationContainer}>

            <InfoRow
              label="Full Name"
              value={fullName}
            />

            <InfoRow
              label="Gender"
              value={
                empProfileData?.gender
                  ? empProfileData.gender
                      .charAt(0)
                      .toUpperCase() +
                    empProfileData.gender
                      .slice(1)
                      .toLowerCase()
                  : "N/A"
              }
            />

            <InfoRow
              label="Address"
              value={empProfileData?.address}
            />

            <InfoRow
              label="Phone Number"
              value={empProfileData?.phone}
            />

            <InfoRow
              label="Email"
              value={empProfileData?.email}
            />

            <InfoRow
              label="Date of birth"
              value="15 Jun. 1999"
            />

          </View>

        </GlassView>


        {/* Professional Information */}

        <GlassView
          blur="lg"
          className="bg-white/5 rounded-xl px-3 py-4 mt-5"
        >

          <View className="flex-row items-center gap-2 mb-5">

            <FontAwesome6
              name="briefcase"
              size={23}
              color="#06b6d4"
              iconStyle="solid"
            />

            <Text className="flex-1 text-2xl font-bold text-cyan-500">

              Professional Information

            </Text>

          </View>


          <View style={styles.informationContainer}>

            <InfoRow
              label="EmployeeId"
              value={employeeId}
            />

            <InfoRow
              label="Joining Date"
              value={formattedDate}
            />

            <InfoRow
              label="Department"
              value={empProfileData?.departmentName}
            />

            <InfoRow
              label="Designation"
              value={empProfileData?.designation}
            />

            <InfoRow
              label="Reporting To"
              value="Manager"
              color="#2563eb"
            />

          </View>

        </GlassView>

      </ScreenScrollView>

    </ImageBackground>

  );

};


const styles = StyleSheet.create({

  background: {
    flex: 1,
    backgroundColor: "#020617",
  },

  scrollContainer: {
    padding: 10,
    paddingBottom: 25,
  },

  profilePicture: {
    width: 150,
    height: 150,
    borderRadius: 75,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },

  informationContainer: {
    gap: 18,
  },

  infoRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },

  infoLabel: {
    width: "38%",
  },

  infoValue: {
    flex: 1,
    flexShrink: 1,
    textAlign: "right",
  },

});

export default TeamEmployeeProfile;
