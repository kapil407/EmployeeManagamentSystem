
import React, { useState } from "react";

import {
  View,
  Text,
  Image,
  ImageBackground,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

import {
  useNavigation,
  useRoute,
} from "@react-navigation/native";

import GlassView from "../Components/GlassView.jsx";


const NAV_ITEMS = [
  { id: "home", label: "Home" },
  { id: "Feature", label: "Feature" },
  { id: "AboutUs", label: "About" },
];


const PublicNavbar = ({
  activeSection,
  onSectionPress,
}) => {

  const navigation = useNavigation();
  const route = useRoute();

  const [selectedSection, setSelectedSection] =
    useState("home");

  const currentSection =
    activeSection ?? selectedSection;


  /* Navigation Handler */
const handleNav = (id) => {
  setSelectedSection(id);

  if (route.name !== "home") {
    navigation.navigate("home", {
      scrollTo: id,
    });
    return;
  }

  if (onSectionPress) {
    onSectionPress(id);
  } else {
    navigation.setParams({
      scrollTo: id,
    });
  }
};
// import {} from '../assets/public'

  return (

    // <ImageBackground
    //   source={require("../assets/public.png")}
    //   resizeMode="cover"
    //   style={styles.background}
    // >

      <GlassView
        blur="md"
        className="w-full border-b mt-8 border-white/10"
      >

        <View style={styles.navbar}>


          {/* home Logo */}

          {/* <TouchableOpacity
            onPress={() => handleNav("home")}
          >

            <Image
              source={require("../assets/HomeLogo.png")}
              resizeMode="contain"
              style={styles.logo}
            />

          </TouchableOpacity> */}


          {/* Navigation Items */}

          <View style={styles.navItems}>

            {NAV_ITEMS.map(({ id, label }) => {

              const isActive =
                currentSection === id;

              return (

                <TouchableOpacity
                  key={id}
                  onPress={() => handleNav(id)}
                  style={styles.navButton}
                >

                  <Text
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    className={`font-bold ${
                      isActive
                        ? "text-cyan-400"
                        : "text-white"
                    }`}
                    style={styles.navText}
                  >

                    {label}

                  </Text>


                  {/* Active Underline */}

                  {isActive && (

                    <View style={styles.underline} />

                  )}

                </TouchableOpacity>

              );

            })}

          </View>


          {/* Login Button */}

          <TouchableOpacity
            onPress={() =>
              navigation.navigate("login")
            }
            className="bg-white/5 border-2 border-blue-600 rounded-lg px-3 py-1.5"
          >

            <Text className="text-white font-bold">

              Login

            </Text>

          </TouchableOpacity>

        </View>

      </GlassView>

    // </ImageBackground>

  );

};


const styles = StyleSheet.create({

  background: {
    width: "100%",
    zIndex: 50,
  },

  navbar: {
    width: "100%",
    minHeight: 64,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 8,
    gap: 8,
  },

  logo: {
    width: 82,
    height: 60,
    
  },

  navItems: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-evenly",
    gap: 4,
  },

  navButton: {
    position: "relative",
    paddingVertical: 6,
    paddingHorizontal: 2,
  },

  navText: {
    fontSize: 13,
  },

  underline: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 2.5,
    borderRadius: 10,
    backgroundColor: "#22d3ee",
  },

});

export default PublicNavbar;
