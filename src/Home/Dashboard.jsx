
import React from "react";

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

import { useNavigation } from "@react-navigation/native";

import { FontAwesome6 } from "@react-native-vector-icons/fontawesome6";

import GlassView from "../Components/GlassView.jsx";


const Dashboard = ({ setShowDashoboard }) => {

  const navigation = useNavigation();

  const dashboardItems = [
    {
      title: "ADMIN",
      description: "Manage employees, departments & system",
      path: "admin-dashboard",
    },
    {
      title: "MANAGER",
      description: "Manage team, tasks, leave & attendance",
      path: "manager-dashboard",
    },
    {
      title: "EMPLOYEE",
      description: "View profile, tasks, attendance & leave",
      path: "employee-dashboard",
    },
  ];


  const openDashboard = (path) => {

    setShowDashoboard(false);

    navigation.navigate(path);

  };


  return (

    <GlassView
      blur="sm"
      className="rounded-lg"
      style={styles.container}
    >

      <View className="w-full justify-evenly py-2">

        {dashboardItems.map((item) => (

          <View
            key={item.title}
            className="mx-3 my-2 p-3 border border-gray-700 rounded-lg"
          >

            {/* Dashboard Heading */}

            <Text className="font-black text-lg text-[#60A5FA]">

              {item.title}

            </Text>


            {/* Dashboard Description */}

            <Text className="text-[#CBD5E1] text-base">

              {item.description}

            </Text>


            {/* Open Dashboard Button */}

            <TouchableOpacity
              onPress={() => openDashboard(item.path)}
              className="flex-row justify-end items-center gap-2 mt-2"
            >

              <Text className="text-[#38BDF8]">

                Open Dashboard

              </Text>

              <FontAwesome6
                name="arrow-right"
                size={20}
                color="#38BDF8"
                iconStyle="solid"
              />

            </TouchableOpacity>

          </View>

        ))}

      </View>

    </GlassView>

  );

};


const styles = StyleSheet.create({

  container: {
    width: "90%",
    maxWidth: 400,
    backgroundColor: "#1E1E28",
    borderRadius: 8,
  },

});

export default Dashboard;
