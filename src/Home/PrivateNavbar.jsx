
import React, { useState } from "react";

import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Pressable,
} from "react-native";

import { FontAwesome6 } from "@react-native-vector-icons/fontawesome6";

import {
  useNavigation,
  useRoute,
} from "@react-navigation/native";

import GlassView from "../Components/GlassView.jsx";


const NavBarHandler = () => {

  const navigation = useNavigation();
  const route = useRoute();

  const [isNotifOpen, setIsNotifOpen] =
    useState(false);


  const notificationItems = [
    {
      label: "Leave",
      path: "admin-notification/leave",
    },
    {
      label: "Tasks",
      path: "admin-notification/tasks",
    },
    {
      label: "Attendance",
      path: "admin-notification/attendance",
    },
    {
      label: "Announcements",
      path: "announcements",
    },
  ];


  const navItems = [
    {
      label: "Dashboard",
      path: "Admin-dashboard",
    },
    {
      label: "Employees",
      path: "all-employee",
    },
    {
      label: "Manager",
      path: "all-manager",
    },
    {
      label: "Department",
      path: "all-department",
    },
    {
      label: "Report",
      path: "report",
    },
  ];


  return (

    <View className="w-full bg-white/5 mt-10">

      {/* Logo, Notification and Profile */}

      <View className="flex-row items-center justify-between px-3 py-2">

        {/* Logo */}

        <TouchableOpacity
          onPress={() =>
            navigation.navigate("Admin-dashboard")
          }
        >

          <Image
            source={require("../assets/Logo.png")}
            resizeMode="cover"
            style={styles.logo}
          />

        </TouchableOpacity>


        {/* Notification and Profile */}

        <View className="flex-row items-center gap-6">


          {/* Notification Icon */}

          <TouchableOpacity
            onPress={() => setIsNotifOpen(true)}
            className="relative py-3 px-1"
          >

            <FontAwesome6
              name="bell"
              size={25}
              color="#ef4444"
              iconStyle="solid"
            />

            {(route.name.startsWith("admin-notification") || route.name === "announcements") && (

              <View
                style={[
                  styles.underline,
                  {
                    backgroundColor: "#dc2626",
                  },
                ]}
              />

            )}

          </TouchableOpacity>


          {/* Profile Icon */}

          <TouchableOpacity
            onPress={() =>
              navigation.navigate("admin-profile")
            }
            className="relative py-3 px-1"
          >

            <FontAwesome6
              name="user"
              size={24}
              color="#3b82f6"
              iconStyle="solid"
            />

            {route.name === "admin-profile" && (

              <View
                style={[
                  styles.underline,
                  {
                    backgroundColor: "#2563eb",
                  },
                ]}
              />

            )}

          </TouchableOpacity>

        </View>

      </View>


      {/* Navigation Links */}

      <View className="w-full flex-row items-center justify-between px-1">

        {navItems.map((item) => (

          <TouchableOpacity
            key={item.path}
            onPress={() =>
              navigation.navigate(item.path)
            }
            style={styles.navButton}
          >

            <Text
              className="text-white font-semibold text-center"
              style={styles.navText}
              numberOfLines={1}
              adjustsFontSizeToFit
            >

              {item.label}

            </Text>


            {/* Active Page Underline */}

            {route.name === item.path && (

              <View style={styles.underline} />

            )}

          </TouchableOpacity>

        ))}

      </View>


      {/* Notification Dropdown */}

      <Modal
        visible={isNotifOpen}
        transparent
        animationType="none"
        onRequestClose={() =>
          setIsNotifOpen(false)
        }
      >

        <View style={styles.modalContainer}>

          {/* Close Dropdown on Outside Press */}

          <Pressable
            style={StyleSheet.absoluteFillObject}
            onPress={() => setIsNotifOpen(false)}
          />


          <GlassView
            blur="md"
            className="rounded-xl border border-white/10 py-2"
            style={styles.dropdown}
          >

            {notificationItems.map((item) => (

              <TouchableOpacity
                key={item.label}
                onPress={() => {

                  setIsNotifOpen(false);

                  navigation.navigate(item.path);

                }}
                className="w-full px-4 py-3"
              >

                <Text className="text-sm text-gray-200">

                  {item.label}

                </Text>

              </TouchableOpacity>

            ))}

          </GlassView>

        </View>

      </Modal>

    </View>

  );

};


const styles = StyleSheet.create({

  logo: {
    width: 80,
    height: 62,
    borderRadius: 8,
    objectFit:'cover'
  },

  navButton: {
    flex: 1,
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 2,
    paddingVertical: 12,
  },

  navText: {
    fontSize: 12,
  },

  underline: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 2,
    backgroundColor: "#ffffff",
  },

  modalContainer: {
    flex: 1,
  },

  dropdown: {
    position: "absolute",
    top: 75,
    right: 45,
    width: 192,
    backgroundColor: "rgba(23,23,23,0.95)",
    elevation: 10,
  },

});

export default NavBarHandler;
