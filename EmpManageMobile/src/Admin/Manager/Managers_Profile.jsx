import { ScreenFlatList } from '../../Components/ScreenScroll';
import { API_END_POINT } from "../../constants";

import React, { useEffect, useState } from "react";

import {
  View,
  Text,
  Image,
  ImageBackground,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

import { FontAwesome6 } from "@react-native-vector-icons/fontawesome6";

import { useNavigation } from "@react-navigation/native";

import { useSelector } from "react-redux";

import axios from "axios";

import GlassView from "../../Components/GlassView.jsx";

import NavBarHandler from "../../Home/PrivateNavbar.jsx";


const AllManagersProfile = () => {

  const navigation = useNavigation();

  const managersData = useSelector(
    (store) => store.manager.manager
  );

  const [searchText, setSearchText] = useState("");

  const [searchedManager, setSearchedManager] =
    useState([]);

  const [isLoading, setIsLoading] = useState(false);


  /* Search Manager */

  useEffect(() => {

    let active = true;

    if (!searchText.trim()) {

      setSearchedManager([]);
      setIsLoading(false);

      return;

    }

    setIsLoading(true);
    setSearchedManager([]);

    const timer = setTimeout(async () => {

      try {

        const res = await axios.post(
          API_END_POINT + "/search-manager",
          {
            Searchedtext: searchText.trim(),
          },
          {
            withCredentials: true,
          }
        );

        if (active) {

          setSearchedManager(
            res.data.searchedManager || []
          );

        }

      } catch (error) {

        console.log(
          "Search error:",
          error.message
        );

        if (active) {
          setSearchedManager([]);
        }

      } finally {

        if (active) {
          setIsLoading(false);
        }

      }

    }, 500);

    return () => {

      active = false;
      clearTimeout(timer);

    };

  }, [searchText]);


  /* Manager Data */

  const managerData = searchText.trim()
    ? searchedManager
    : Array.isArray(managersData)
      ? managersData
      : [];


  /* Manager Profile Card */

  const renderManager = ({ item: m }) => {

    return (

      <GlassView
        blur="xs"
        className="w-full rounded-lg border bg-white/5 border-slate-500 p-3 mb-6"
      >

        <View className="items-center gap-3 mb-2">


          {/* Profile Picture and View Button */}

          <View style={styles.cardHeader}>

            <Image
              source={
                m?.profilePicture
                  ? {
                      uri: m.profilePicture,
                    }
                  : m?.gender === "MALE"
                    ? require("../../assets/Male.png")
                    : require("../../assets/Female.png")
              }
              resizeMode="cover"
              style={styles.profilePicture}
            />


            <TouchableOpacity
              onPress={() =>
                navigation.navigate(
                  "manager-profile",
                  {
                    id: m?._id,
                  }
                )
              }
              style={styles.viewButton}
            >

              <FontAwesome6
                name="eye"
                size={16}
                color="#ffffff"
                iconStyle="solid"
              />

              <Text className="text-white">
                View
              </Text>

            </TouchableOpacity>

          </View>


          {/* Manager Name */}

          <Text className="font-black text-3xl mb-2 text-cyan-600 text-center">

            {m?.name} {m?.lastName}

          </Text>


          {/* Manager ID */}

          <Text className="font-bold text-white">

            <Text className="text-gray-400">
              EmpId:{" "}
            </Text>

            <Text className="text-white">
              MGR-{m?.employeeId?.split("-")[1]}
            </Text>

          </Text>

        </View>


        {/* Manager Details */}

        <View className="gap-3 mb-2">


          {/* Designation */}

          <Text className="text-white">

            <Text className="text-gray-400 font-bold">
              Designation:{" "}
            </Text>

            <Text className="text-lg font-black text-white">
              {m?.designation}
            </Text>

          </Text>


          {/* Department */}

          <Text className="text-white">

            <Text className="text-gray-400 font-bold">
              Department:{" "}
            </Text>

            <Text className="text-lg font-black text-white">
              {m?.departmentName}
            </Text>

          </Text>

        </View>

      </GlassView>

    );

  };


  return (

    <ImageBackground
      source={require("../../assets/AdminMobile.jpg")}
      resizeMode="cover"
      style={styles.background}
    >


      {/* Private Navbar */}

      <NavBarHandler />


      {/* Page Header */}

      <View className="w-full px-3 pt-3 pb-2 gap-4">

        <View className="flex-row flex-wrap items-center justify-between gap-2">


          {/* Add New Manager */}

          <TouchableOpacity
            onPress={() =>
              navigation.navigate("add-manager")
            }
            className="border border-slate-600 px-2 py-2 rounded-lg flex-row items-center gap-1"
          >

            <Text className="text-xl font-bold text-white">
              +
            </Text>

            <Text className="font-bold text-white">
              Add new manager
            </Text>

          </TouchableOpacity>


          {/* Page Heading */}

          <Text className="text-xl font-bold text-white">
            All Managers
          </Text>

        </View>


        {/* Search Manager */}

        <View className="w-full flex-row items-center gap-2 px-4 py-2 rounded-lg border border-slate-700 bg-white/5">

          <FontAwesome6
            name="magnifying-glass"
            size={20}
            color="#ffffff"
            iconStyle="solid"
          />

          <TextInput
            value={searchText}
            onChangeText={setSearchText}
            placeholder="Search manager..."
            placeholderTextColor="#9ca3af"
            className="flex-1 font-black text-white px-2"
            style={styles.searchInput}
          />

        </View>

      </View>


      {/* Manager Profile Cards */}

      <ScreenFlatList
        data={managerData}
        renderItem={renderManager}
        keyExtractor={(item, index) =>
          String(
            item?._id ||
            item?.employeeId ||
            index
          )
        }
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={() => (

          searchText.trim() ? (

            <View className="items-center justify-center py-10">

              <Text className="text-gray-400 font-bold text-lg">

                {isLoading
                  ? "Searching..."
                  : "Not Found"}

              </Text>

            </View>

          ) : null

        )}
      />

    </ImageBackground>

  );

};


const styles = StyleSheet.create({

  background: {
    flex: 1,
  },

  listContainer: {
    padding: 29,
    paddingBottom: 24,
  },

  searchInput: {
    paddingVertical: 4,
    minWidth: 0,
  },

  cardHeader: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    paddingHorizontal: 65,
  },

  profilePicture: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 1,
    borderColor: "#ffffff",
  },

  viewButton: {
    position: "absolute",
    right: 0,
    top: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },

});

export default AllManagersProfile;
