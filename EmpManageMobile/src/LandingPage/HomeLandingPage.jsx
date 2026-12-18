import { ScreenScrollView } from '../Components/ScreenScroll';

import React, { useEffect, useRef, useState } from "react";

import {
  View,
  Text,
  TouchableOpacity,
  ImageBackground,
  StyleSheet,
} from "react-native";

import {
  useNavigation,
  useRoute,
} from "@react-navigation/native";

import { FontAwesome6 } from "@react-native-vector-icons/fontawesome6";

import PublicNavbar from "../Home/PublicNavbar.jsx";
import FeaturesLandingPage from "./FeaturesPage.jsx";
import AboutUs from "./AboutUs.jsx";

import GlassView from "../Components/GlassView.jsx";


const rightHighlights = [
  {
    title: "Structure Your Organization",
    desc: "Create departments, define reporting hierarchies, and assign clear responsibilities across your entire workforce.",
  },
  {
    title: "Automate Daily Operations",
    desc: "Handle shift timings, IST working hour calculations, and leave approvals without manual follow-ups.",
  },
  {
    title: "Track & Optimize Performance",
    desc: "Review department-wise attendance trends, active tasks, and team productivity in one workspace.",
  },
];


const benefits = [
  {
    icon: "circle-check",
    color: "#22c55e",
    title: "Easy to use",
    description: "clean and modern UI",
  },
  {
    icon: "shield-halved",
    color: "#a855f7",
    title: "Secure",
    description: "Your data is safe",
  },
  {
    icon: "bolt",
    color: "#facc15",
    title: "For Every Team",
    description: "Admin, Manager, Employee",
  },
];


const HomeLandingPage = () => {

  const navigation = useNavigation();
  const route = useRoute();

  const scrollRef = useRef(null);

  const sectionPositions = useRef({
  home: 0,
});
  const pendingSection = useRef(null);

  const [activeSection, setActiveSection] =
    useState("home");


  /* Scroll To Section */

  const handleNav = (id) => {

    setActiveSection(id);

    const position = sectionPositions.current[id];

    if (position === undefined) {

      pendingSection.current = id;

      return;

    }

    pendingSection.current = null;

    scrollRef.current?.scrollTo({
      y: Math.max(0, position),
      animated: true,
    });

  };


  /* Store Section Positions */

  const handleSectionLayout = (id, event) => {

    const { y } = event.nativeEvent.layout;

    sectionPositions.current[id] = y;

    if (pendingSection.current === id) {

      handleNav(id);

    }

  };


  /* Navigation From Other Pages */

  useEffect(() => {

    const id = route.params?.scrollTo;

    if (id) {

      handleNav(id);

    }

  }, [route.params?.scrollTo]);


  /* Active Section On Scroll */

  const handleScroll = (event) => {

    const scrollPosition =
      event.nativeEvent.contentOffset.y + 116;

    const sections = [
      "AboutUs",
      "Feature",
      "home",
    ];

    for (const id of sections) {

      const position =
        sectionPositions.current[id];

      if (
        position !== undefined &&
        position <= scrollPosition
      ) {

        setActiveSection(id);

        break;

      }

    }

  };


  return (
    <ImageBackground source={require("../assets/publicMobile.jpg")}
            resizeMode="cover"
            style={styles.mainBackground}
            >

    <View className="flex-1 w-full">


      {/* Fixed Public Navbar */}

      <PublicNavbar
        activeSection={activeSection}
        onSectionPress={handleNav}
      />


      <ScreenScrollView
        ref={scrollRef}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        style={styles.scrollView}
      >


        {/* Home Section */}

        <View
          onLayout={(event) =>
            handleSectionLayout("home", event)
          }
        >

          

            <View className="w-full px-4 py-6 gap-6">


              {/* Employee Management System Badge */}

              <GlassView
                blur="lg"
                className="self-center flex-row items-center gap-2 border border-slate-600 px-3 py-2 rounded-xl bg-white/5"
              >

                <FontAwesome6
                  name="circle"
                  size={12}
                  color="#e5e7eb"
                  iconStyle="solid"
                />

                <Text className="text-gray-200 font-bold">

                  Employee Management System

                </Text>

              </GlassView>


              {/* Main Heading */}

              <GlassView
                blur="lg"
                className="w-full border border-white/5 rounded-lg p-3 gap-2"
              >

                <Text className="text-4xl font-black text-white">

                  Manage Your Team.

                </Text>

                <Text className="text-4xl font-black text-cyan-400">

                  Simplify Your Work.

                </Text>

              </GlassView>


              {/* Description */}

              <GlassView
                blur="lg"
                className="w-full px-2 rounded-xl"
              >

                <Text className="text-xl font-bold text-gray-100 leading-7">

                  One platform to manage employees,
                  attendance, tasks, leaves and
                  departments efficiently

                </Text>

              </GlassView>


              {/* Get Started And Login Buttons */}

              <View className="flex-row items-center justify-center gap-4">


                <TouchableOpacity
                  onPress={() => handleNav("Home")}
                  className="flex-row items-center justify-center gap-2 px-4 py-3 bg-blue-600 rounded-xl"
                >

                  <Text className="font-bold text-white">

                    Get Started

                  </Text>

                  <FontAwesome6
                    name="arrow-right"
                    size={18}
                    color="#ffffff"
                    iconStyle="solid"
                  />

                </TouchableOpacity>


                <TouchableOpacity
                  onPress={() =>
                    navigation.navigate("login")
                  }
                  className="border-2 border-blue-600 rounded-xl px-6 py-3"
                >

                  <Text className="font-bold text-white">

                    Login

                  </Text>

                </TouchableOpacity>

              </View>


              {/* Benefits */}

              <View className="w-full gap-4 px-2 flex ">

                {benefits.map((item) => (

                  <View
                    key={item.title}
                    className="flex-row  items-center gap-3"
                  >

                    <FontAwesome6
                      name={item.icon}
                      size={38}
                      color={item.color}
                      iconStyle="solid"
                    />

                    <View className="flex-1">

                      <Text className="text-xl text-white">

                        {item.title}

                      </Text>

                      <Text className="text-gray-400">

                        {item.description}

                      </Text>

                    </View>

                  </View>

                ))}

              </View>


              {/* Organization Highlights */}

              <View className="w-full gap-6 mt-2">

                {rightHighlights.map((item) => (

                  <GlassView
                    key={item.title}
                    blur="md"
                    className="w-full bg-white/5 border border-white/10 p-2 rounded-xl"
                  >

                    <View className="flex-row items-center gap-3 mb-2">

                      <View style={styles.checkIcon}>

                        <FontAwesome6
                          name="circle-check"
                          size={20}
                          color="#38bdf8"
                          iconStyle="regular"
                        />

                      </View>

                      <Text className="flex-1 text-xl font-bold text-white">

                        {item.title}

                      </Text>

                    </View>

                    <Text className="ml-9 text-gray-200 leading-6">

                      {item.desc}

                    </Text>

                  </GlassView>

                ))}

              </View>

            </View>

          

        </View>


        {/* Features Section */}

        <View
          className="w-full"
          onLayout={(event) =>
            handleSectionLayout("Feature", event)
          }
        >

          <FeaturesLandingPage />

        </View>


        {/* About Us Section */}

        <View
          className="w-full"
          onLayout={(event) =>
            handleSectionLayout("AboutUs", event)
          }
        >

          <AboutUs />

        </View>

      </ScreenScrollView>

    </View>
    </ImageBackground>

  );

};


const styles = StyleSheet.create({

  scrollView: {
    flex: 1,
  },

  background: {
    width: "100%",
  },
  mainBackground:{
    flex:1
  },

  checkIcon: {
    borderRadius: 50,
    padding: 4,
    backgroundColor: "rgba(255,255,255,0.08)",
  },

});

export default HomeLandingPage;
