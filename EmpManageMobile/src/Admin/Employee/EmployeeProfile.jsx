import { API_END_POINT } from "../../constants";

import React, { useEffect, useState } from "react";

import {
  View,
  Text,
  Image,
  ImageBackground,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from "react-native";

import { FontAwesome6 } from "@react-native-vector-icons/fontawesome6";

import {
  useNavigation,
  useRoute,
} from "@react-navigation/native";

import { useDispatch } from "react-redux";

import axios from "axios";

import EmployeeOver from "./Overview.jsx";

import EmployeeAttendence from "./EmployeeAttendence.jsx";

import EmployeeLeaveHistory from "./EmployeeLeaveHistory.jsx";

import EmployeeTasks from "./EmployeeTasks.jsx";

import { clearEmployee } from "../../redux/EmployeeSlice.js";


/* Employee Profile */

const EmployeeProfile = () => {

  const navigation = useNavigation();

  const route = useRoute();

  const { id } = route.params || {};

  const dispatch = useDispatch();

  const [empProfile, setEmpProfile] = useState("");

  const [updateProfile, setUpdateprofile] =
    useState(false);


  /* Navbar States */

  const [path_1, setPath_1] = useState("overview");

  const [path_2, setPath_2] = useState("");

  const [path_3, setPath_3] = useState("");

  const [path_4, setPath_4] = useState("");


  /* Fetch Employee Profile */

  useEffect(() => {

    if (!id) return;

    const FetchEmpProfile = async () => {

      try {

        const res = await axios.get(
          `${API_END_POINT}/get-empById/${id}`,
          {
            withCredentials: true,
          }
        );

        if (res.data.success) {

          dispatch(clearEmployee());

          setEmpProfile(res.data.emp);

        }

      } catch (error) {

        console.error(
          "show emp error",
          error.message
        );

      }
    };

    FetchEmpProfile();

  }, [id, updateProfile, dispatch]);


  return (

    <ImageBackground
      source={require("../../assets/AdminMobile.jpg")}
      resizeMode="cover"
      style={styles.background}
    >

      {/* Employee Profile Header */}

      <View className="w-full px-2 mt-12">


        {/* Back Button */}

        <TouchableOpacity
          onPress={() =>
            navigation.navigate("all-employee")
          }
          className="flex-row items-center gap-2 px-2 py-3"
        >

          <FontAwesome6
            name="arrow-left"
            size={20}
            color="#ffffff"
            iconStyle="solid"
          />

          <Text className="font-bold text-white">

            Back to all employee

          </Text>

        </TouchableOpacity>


        {/* Profile Card */}

        <View className="bg-white/5"
         
          style={styles.profileHeader}
        >

          <View className="flex-row items-center gap-4  mt-2">


            {/* Employee Profile Picture */}

            <Image
              source={
                empProfile?.profilePicture
                  ? {
                      uri: empProfile.profilePicture,
                    }
                  : empProfile?.gender === "MALE"
                    ? require("../../assets/Male.png")
                    : require("../../assets/Female.png")
              }
              resizeMode="cover"
              style={styles.profilePicture}
            />


            {/* Employee Details */}

            <View className="flex-1 gap-2">

              <Text className="font-bold text-2xl text-cyan-500">

                {empProfile?.name} {empProfile?.lastName}

              </Text>

              <Text className="font-bold text-white">

                {empProfile?.designation}

              </Text>


              {/* Role and Status */}

              <View className="flex-row flex-wrap gap-2">


                {/* Employee Role */}

                <View className="border border-gray-800 px-2 py-1 rounded-lg bg-gray-600">

                  <Text className="font-semibold text-white">

                    {empProfile?.role}

                  </Text>

                </View>


                {/* Active Status */}

                <View className="flex-row items-center gap-1 border border-green-500 px-2 py-1 rounded-lg bg-green-400">

                  <FontAwesome6
                    name="circle"
                    size={10}
                    color="#166534"
                    iconStyle="solid"
                  />

                  <Text className="font-semibold text-green-800">

                    Active

                  </Text>

                </View>

              </View>

            </View>

          </View>


          {/* Employee Bio */}
                 <Text className="text-black text-lg"> Bio: </Text>
          <Text className="font-semibold text-white ml-8 ">

          {empProfile?.Bio}

          </Text>


          {/* Delete Employee Button */}

          <View className="flex-row justify-end mt-3">

            <TouchableOpacity
              className="flex-row items-center gap-2 border border-red-800 bg-red-600 px-3 py-2 rounded-xl"
            >

              <FontAwesome6
                name="trash"
                size={16}
                color="#ffffff"
                iconStyle="solid"
              />

              <Text className="font-bold text-white">

                Delete Employee

              </Text>

            </TouchableOpacity>

          </View>

        </View>


        {/* Employee Navigation Tabs */}

        <View className="w-full my-2">

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.navbar}
          >


            {/* Overview Tab */}

            <TouchableOpacity
              onPress={() => {

                setPath_1("overview");

                setPath_2("");

                setPath_3("");

                setPath_4("");

              }}
              style={[
                styles.navButton,
                path_1 === "overview" &&
                  styles.activeNavButton,
              ]}
            >

              <FontAwesome6
                name="wave-square"
                size={20}
                color="#d1d5db"
                iconStyle="solid"
              />

              <Text className="font-bold text-gray-300">

                Overview

              </Text>

            </TouchableOpacity>


            {/* Attendance Tab */}

            <TouchableOpacity
              onPress={() => {

                setPath_1("");

                setPath_2("attendence");

                setPath_3("");

                setPath_4("");

              }}
              style={[
                styles.navButton,
                path_2 === "attendence" &&
                  styles.activeNavButton,
              ]}
            >

              <FontAwesome6
                name="calendar-days"
                size={20}
                color="#d1d5db"
                iconStyle="solid"
              />

              <Text className="font-bold text-gray-300">

                Attendence

              </Text>

            </TouchableOpacity>


            {/* Leave History Tab */}

            <TouchableOpacity
              onPress={() => {

                setPath_1("");

                setPath_2("");

                setPath_3("leave-history");

                setPath_4("");

              }}
              style={[
                styles.navButton,
                path_3 === "leave-history" &&
                  styles.activeNavButton,
              ]}
            >

              <FontAwesome6
                name="clipboard-check"
                size={20}
                color="#d1d5db"
                iconStyle="solid"
              />

              <Text className="font-bold text-gray-300">

                Leave History

              </Text>

            </TouchableOpacity>


            {/* Tasks Tab */}

            <TouchableOpacity
              onPress={() => {

                setPath_1("");

                setPath_2("");

                setPath_3("");

                setPath_4("tasks");

              }}
              style={[
                styles.navButton,
                path_4 === "tasks" &&
                  styles.activeNavButton,
              ]}
            >

              <FontAwesome6
                name="list-check"
                size={20}
                color="#d1d5db"
                iconStyle="solid"
              />

              <Text className="font-bold text-gray-300">

                Tasks

              </Text>

            </TouchableOpacity>

          </ScrollView>

        </View>

      </View>


      {/* Active Tab Content */}

      <View style={styles.contentContainer}>

        {path_1 === "overview" && (

          <EmployeeOver
            empProfile={empProfile}
            setUpdateprofile={setUpdateprofile}
          />

        )}


        {path_2 === "attendence" && (

          <EmployeeAttendence />

        )}


        {path_3 === "leave-history" && (

          <EmployeeLeaveHistory />

        )}


        {path_4 === "tasks" && (

          <EmployeeTasks employeeId={id} />

        )}

      </View>

    </ImageBackground>

  );
};


const styles = StyleSheet.create({

  background: {
    flex: 1,

  },

  profileHeader: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#1e293b",
    borderRadius: 12,
    padding: 12,
    marginTop: 4,
    overflow: "hidden",
  },

  headerImage: {
    borderRadius: 12,
  },

  profilePicture: {
    width: 105,
    height: 105,
    borderRadius: 52.5,
    borderWidth: 4,
    borderColor: "#9ca3af",
  },

  navbar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 18,
    paddingHorizontal: 8,
  },

  navButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },

  activeNavButton: {
    borderBottomColor: "#4b5563",
  },

  contentContainer: {
    flex: 1,
    minHeight: 0,
  },

});

export default EmployeeProfile;
