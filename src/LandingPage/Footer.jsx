
import React from "react";

import {
  View,
  Text,
  Image,
  TouchableOpacity,
  Linking,
  StyleSheet,
} from "react-native";

import { FontAwesome6 } from "@react-native-vector-icons/fontawesome6";
import { useNavigation } from "@react-navigation/native";


const Footer = () => {

  const navigation = useNavigation();


  /* Quick Links */

  const quickLinks = [
    {
      label: "Home",
      section: "Home",
    },
    {
      label: "Feature",
      section: "Feature",
    },
    {
      label: "About",
      section: "AboutUs",
    },
  ];


  /* Support Links */

  const supportLinks = [
    "Help Center",
    "Contact Us",
    "Privacy Policy",
  ];


  /* Social Media Links */

  const socialLinks = [
    {
      icon: "github",
      url: "https://github.com/kapil407",
      iconStyle: "brand",
    },
    {
      icon: "linkedin-in",
      url: "https://www.linkedin.com/feed/",
      iconStyle: "brand",
    },
    {
      icon: "briefcase",
      url: "https://kapil-portfolio-mxaw.onrender.com/",
      iconStyle: "solid",
    },
    {
      icon: "instagram",
      url: "https://www.instagram.com/?hl=en",
      iconStyle: "brand",
    },
  ];


  /* Open External Links */

  const openLink = async (url) => {

    try {

      await Linking.openURL(url);

    } catch (error) {

      console.log("Link error:", error.message);

    }

  };


  /* Navigate To Landing Page Section */

  const handleNav = (section) => {

    navigation.navigate("HomeLanding", {
      scrollTo: section,
    });

  };


  return (

    <View
      className="w-full border-t border-cyan-950 px-4 py-5"
      style={styles.footer}
    >


      {/* Logo And Description */}

      <View className="w-full items-center gap-2 mb-6">

        <Image
          source={require("../assets/HomeLogo.png")}
          resizeMode="contain"
          style={styles.logo}
        />

        <Text className="text-white text-xl  font-bold text-center leading-6">

          A modern employee management system{"\n"}
          for growing teams.

        </Text>

      </View>


      {/* Quick Links And Support */}

      <View className="w-full flex-row justify-evenly mb-6">


        {/* Quick Links */}

        <View className="flex-1 gap-2">

          <Text className="text-gray-400 font-bold">

            Quick Links

          </Text>

          {quickLinks.map((item) => (

            <TouchableOpacity
              key={item.label}
              onPress={() =>
                handleNav(item.section)
              }
            >

              <Text className="text-gray-400">

                {item.label}

              </Text>

            </TouchableOpacity>

          ))}

        </View>


        {/* Support */}

        <View className="flex-1 gap-2">

          <Text className="text-gray-400 font-bold">

            Support

          </Text>

          {supportLinks.map((item) => (

            <Text
              key={item}
              className="text-gray-400"
            >

              {item}

            </Text>

          ))}

        </View>

      </View>


      {/* Social Media */}

      <View className="w-full items-center mb-6">

        <Text className="text-gray-400 font-bold text-lg">

          Connect with us

        </Text>

        <View className="flex-row items-center gap-6 mt-3">

          {socialLinks.map((item) => (

            <TouchableOpacity
              key={item.icon}
              onPress={() => openLink(item.url)}
              className="p-2 "
            >

              <FontAwesome6
                name={item.icon}
                size={22}
                color="#2563eb"
                iconStyle={item.iconStyle}
              />

            </TouchableOpacity>

          ))}

        </View>

      </View>


      {/* Copyright */}

      <View className="w-full items-center">

        <Text className="text-gray-400 text-center">

          @ 2026 All rights reserved

        </Text>

      </View>

    </View>

  );

};


const styles = StyleSheet.create({

  footer: {
    width: "100%",
  },

  logo: {
    width: 500,
    height: 65,
  },

});


export default Footer;
