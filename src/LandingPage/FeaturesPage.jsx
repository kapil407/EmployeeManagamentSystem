
import React from "react";

import {
  View,
  Text,
  ImageBackground,
  StyleSheet,
} from "react-native";

import GlassView from "../Components/GlassView.jsx";


const features = [
  {
    title: "Employee",
    description:
      "Manage employee profiles, departments, and roles",
  },
  {
    title: "Attendance",
    description:
      "Track daily attendance and working hours efficiently.",
  },
  {
    title: "Leave",
    description:
      "Apply, approve and manage employee leaves.",
  },
  {
    title: "Task",
    description:
      "Assign and track tasks with deadlines and priorities.",
  },
];


const roles = [
  {
    title: "Admin",
    items: [
      "Manage your organization",
      "Manage employees",
      "Create departments",
      "View reports",
      "System settings",
    ],
  },
  {
    title: "Manager",
    items: [
      "Manage your team",
      "View team members",
      "Assign tasks",
      "Approve leave requests",
      "Track attendence",
    ],
  },
  {
    title: "Employee",
    items: [
      "View Profile",
      "Track Attendance",
      "Manage Your Tasks",
      "Apply for Leave",
      "View Leave Status",
    ],
  },
];


const FeaturesLandingPage = () => {

  return (

    <ImageBackground
      source={require("../assets/publicMobile.jpg")}
      resizeMode="cover"
      style={styles.background}
    >

      <View className="w-full px-4 pt-8 pb-12 gap-8">


        {/* Features Heading */}

        <View className="w-full items-center gap-3">

          <View
            className="border border-cyan-400 px-3 py-1 rounded-lg"
            style={styles.headingGlow}
          >

            <Text className="text-cyan-400 font-semibold">

              Features

            </Text>

          </View>


          <Text className="text-3xl font-bold text-white text-center">

            Everything{" "}

            <Text className="text-cyan-400">

              You Need

            </Text>

          </Text>


          <Text className="text-gray-400 text-center">

            A complete solution to manage your
            organization efficiently.

          </Text>

        </View>


        {/* Feature Cards */}

        <View style={styles.featuresContainer}>

          {features.map((item) => (

            <View
              key={item.title}
              style={styles.featureWrapper}
            >

              <GlassView
                blur="sm"
                className="flex-1 border border-slate-600 bg-white/5 rounded-lg px-3 py-4 justify-center items-center"
                style={styles.featureCard}
              >

                <Text className="text-xl text-cyan-400 font-bold text-center">

                  {item.title}

                </Text>

                <Text className="text-gray-100 text-center mt-2 leading-6">

                  {item.description}

                </Text>

              </GlassView>

            </View>

          ))}

        </View>


        {/* Responsibilities Heading */}

        <GlassView
          blur="lg"
          className="self-center border border-slate-600 px-3 py-2 rounded-xl"
          style={styles.headingGlow}
        >

          <Text className="text-gray-200 font-bold text-center">

            Different dashboards for different
            responsibilities

          </Text>

        </GlassView>


        {/* Role Cards */}

        <View className="w-full gap-5 ">

          {roles.map((role) => (

            <GlassView
              key={role.title}
              blur="sm"
              className="w-full border  border-slate-600 px-4 py-4 rounded-xl"
              style={styles.roleCard}
            >

              <Text className="font-bold text-center text-2xl text-cyan-400 mb-2">

                {role.title}

              </Text>

              <View className="gap-1">

                {role.items.map((item) => (

                  <Text
                    key={item}
                    className="text-white text-center text-lg leading-6"
                  >

                    {item}

                  </Text>

                ))}

              </View>

            </GlassView>

          ))}

        </View>

      </View>

    </ImageBackground>

  );

};


const styles = StyleSheet.create({

  background: {
    width: "100%",
  },

  featuresContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: -6,
  },

  featureWrapper: {
    width: "50%",
    padding: 6,
  },

  featureCard: {
    minHeight: 150,

    shadowColor: "#1dc3e9",

    shadowOffset: {
      width: 0,
      height: 0,
    },

    shadowOpacity: 0.5,
    shadowRadius: 15,
  },

  roleCard: {
    shadowColor: "#1dc3e9",
   
    shadowOffset: {
      width: 0,
      height: 0,
    },

    shadowOpacity: 0.5,
    shadowRadius: 15,
  },

  headingGlow: {
    shadowColor: "#2295c7",

    shadowOffset: {
      width: 0,
      height: 0,
    },

    shadowOpacity: 0.7,
    shadowRadius: 15,
  },

});


export default FeaturesLandingPage;
