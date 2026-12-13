
import React from "react";

import {
  View,
  Text,
  ImageBackground,
  StyleSheet,
} from "react-native";

import GlassView from "../Components/GlassView.jsx";

import Footer from "./Footer.jsx";


const pillars = [
  {
    title: "Simple",
    desc: "Manage employees, tasks, attendance, and leaves from one easy-to-use platform.",
  },
  {
    title: "Secure",
    desc: "Role-based access and secure authentication help protect organizational data.",
  },
  {
    title: "Organized",
    desc: "Keep employee information, attendance, tasks, and leave management organized in one place.",
  },
];


const AboutUs = () => {

  return (

    <ImageBackground
      source={require("../assets/publicMobile.jpg")}
      resizeMode="cover"
      style={styles.background}
    >

      <View className="flex w-full px-6 py-16 justify-center ">

        {/* About Us Heading */}

        <Text className="text-4xl font-bold text-white text-center mb-5">

          About EmpManage

        </Text>


        {/* About Us Description */}

        <Text className="text-slate-300 text-center font-semibold text-lg leading-7">

          EmpManage is a modern employee management
          system designed to simplify how organizations
          manage their employees and daily operations.

        </Text>


        {/* Simple, Secure and Organized Cards */}

        <View className="w-full gap-8 mt-12">

          {pillars.map((item) => (

            <GlassView
              key={item.title}
              blur="md"
              className="w-full bg-white/5 p-6 rounded-xl border border-slate-600/80"
              style={styles.pillarCard}
            >

              <Text className="text-xl font-bold text-cyan-400 mb-3">

                {item.title}

              </Text>

              <Text className="text-slate-200 leading-6">

                {item.desc}

              </Text>

            </GlassView>

          ))}

        </View>

      </View>


      {/* Footer */}

      <Footer />

    </ImageBackground>

  );

};


const styles = StyleSheet.create({

  background: {
    width: "100%",
    justifyContent: "space-between",
  },

  pillarCard: {
    shadowColor: "#1dc3e9",

    shadowOffset: {
      width: 0,
      height: 0,
    },

    shadowOpacity: 0.35,
    shadowRadius: 15,
  },

});


export default AboutUs;
