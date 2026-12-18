import { ScreenFlatList } from '../../Components/ScreenScroll';
import { API_END_POINT } from "../../constants";
import GlassView from "../../Components/GlassView.jsx";

import React, { useState, useEffect } from "react";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ImageBackground,
  StyleSheet,
} from "react-native";

import { FontAwesome6 } from "@react-native-vector-icons/fontawesome6";
import { useNavigation } from "@react-navigation/native";
import { useSelector } from "react-redux";

import axios from "axios";

import NavBarHandler from "../../Home/PrivateNavbar.jsx";

const AllDepartment = () => {
  const [isLoading, setLoading] = useState(false);

  const navigation = useNavigation();

  const deptData = useSelector(
    (store) => store.department.department
  );

  const [searchText, setSearchText] = useState("");
  const [searchedDept, setSearchedDept] = useState([]);

  useEffect(() => {
    let active = true;

    if (!searchText.length) {
      setSearchedDept([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setSearchedDept([]);

    const timer = setTimeout(async () => {
      try {
        const res = await axios.post(
          API_END_POINT + "/search-department",
          {
            searchText: searchText.trim(),
          },
          {
            withCredentials: true,
          }
        );

        console.log("search dept", res);

        if (active) {
          setSearchedDept(
            res.data.searchedDepartment || []
          );
        }
      } catch (error) {
        console.error("error ", error);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }, 500);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [searchText]);

  const departments = searchText.length
    ? searchedDept
    : deptData || [];

  const renderDepartment = ({ item: dept }) => {
    return (
      <GlassView blur="xs"
        className="rounded-lg border bg-white/5 border-slate-500 p-4 w-full mb-6"
      >
        {/* Department Heading */}

        <View className="flex-row items-center justify-between gap-2">

          <Text className="flex-1 font-black text-2xl text-cyan-600 mb-2">
            {dept?.departmentName}
          </Text>

          <TouchableOpacity
            onPress={() =>
              navigation.navigate("dept-details", {
                id: dept._id,
              })
            }
            className="flex-row items-center gap-3 px-2 py-1 rounded-xl"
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

        {/* Department Details */}

        <View className="gap-2">

          <Text className="font-semibold text-white">
            <Text className="text-gray-400">
              DeparmentCode:{" "}
            </Text>

            {dept?.departmentCode}
          </Text>

          <Text className="font-semibold text-white">

            <Text className="text-gray-400">
              MANAGER :{" "}
            </Text>

            <Text className="text-xl font-black text-white">
              {dept?.manager
                ? dept?.managerName
                : "Not Assigned"}
            </Text>

          </Text>

          <Text className="text-gray-400 font-semibold">
            {dept?.description}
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

      {/* Heading and Add Department Button */}

      <View className="px-3 mt-2 pb-3 gap-4">

        <View className="flex-row items-center justify-between gap-2">

          <Text className="text-xl font-bold text-white flex-1">
            All Department
          </Text>

          <TouchableOpacity
            onPress={() =>
              navigation.navigate("add-department")
            }
            className="border border-slate-600 px-2 py-1 rounded-lg"
          >
            <Text className="font-bold text-white">
              <Text className="text-xl">+</Text>
              {" "}Add New Department
            </Text>
          </TouchableOpacity>

        </View>

        {/* Search Department */}

        <View className="px-4 py-2 flex-row items-center gap-2 rounded-lg border-slate-700 border">

          <FontAwesome6
            name="magnifying-glass"
            size={20}
            color="#ffffff"
            iconStyle="solid"
          />

          <TextInput
            value={searchText}
            onChangeText={setSearchText}
            placeholder="Search Department..."
            placeholderTextColor="#9ca3af"
            className="flex-1 font-black text-white px-2"
            style={styles.searchInput}
          />

        </View>
      </View>

      {/* Department List */}

      {searchText.length > 0 &&
      searchedDept.length === 0 ? (

        <View className="flex-1 items-center pt-24">

          <Text className="font-bold text-white">
            {isLoading ? "Searching..." : "Not Found"}
          </Text>

        </View>

      ) : (

        <ScreenFlatList
          data={departments}
          renderItem={renderDepartment}
          keyExtractor={(dept) =>
            String(dept._id || dept.departmentCode)
          }
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        />

      )}
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  background: {
    flex: 1,

  },

  listContainer: {
    padding: 12,
  },

  searchInput: {
    paddingVertical: 4,
  },
});

export default AllDepartment;
