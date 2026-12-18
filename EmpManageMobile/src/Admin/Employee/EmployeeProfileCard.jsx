import { ScreenFlatList } from '../../Components/ScreenScroll';
import { API_END_POINT } from "../../constants";
import GlassView from "../../Components/GlassView.jsx";

import React, { useState, useEffect } from "react";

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

import NavBarHandler from "../../Home/PrivateNavbar.jsx";

import useFetchAllEmployee from "../../Hooks/useFetchAllEmployee";


const AllEmployee = () => {

  useFetchAllEmployee();

  const navigation = useNavigation();

  const employee = useSelector(
    (store) => store.employee.employee
  );

  const [searchText, setSearchText] = useState("");

  const [searchedEmp, setSearchedEmp] = useState([]);

  const [isLoading, setIsLoading] = useState(false);


  /* Show Employee Profile */

  const SHowEmloyeeHandler = (id) => {

    navigation.navigate("employee-profile", {
      id,
    });

  };


  /* Search Employee */

  useEffect(() => {

    let active = true;

    if (!searchText.trim()) {

      setSearchedEmp([]);

      setIsLoading(false);

      return;

    }

    setIsLoading(true);

    setSearchedEmp([]);

    const timer = setTimeout(async () => {

      try {

        const res = await axios.post(
          API_END_POINT + "/search-employee",
          {
            Searchedtext: searchText.trim(),
          },
          {
            withCredentials: true,
          }
        );

        if (active) {

          setSearchedEmp(
            res.data.searchedEmp || []
          );

        }

      } catch (error) {

        console.log(
          "Search error:",
          error.message
        );

        if (active) {

          setSearchedEmp([]);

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


  /* Employee Data */

  const employeeData = searchText.trim()
    ? searchedEmp
    : Array.isArray(employee)
      ? employee
      : [];


  /* Employee Profile Card */

  const renderEmployee = ({ item: emp }) => {

    return (

      <GlassView blur="xs" className="w-full rounded-lg border bg-white/5 border-slate-600 px-1 py-4 mb-5">


        {/* Profile Picture and View Button */}

        <View style={styles.cardHeader}>

          <Image
            source={
              emp?.profilePicture
                ? {
                    uri: emp.profilePicture,
                  }
                : emp?.gender === "MALE"
                  ? require("../../assets/Male.png")
                  : require("../../assets/Female.png")
            }
            resizeMode="cover"
            style={styles.profilePicture}
          />


          {/* View Employee Button */}

          <TouchableOpacity
            onPress={() =>
              SHowEmloyeeHandler(emp?._id)
            }
            style={styles.viewButton}
          >

            <FontAwesome6
              name="eye"
              size={16}
              color="#ffffff"
              iconStyle="solid"
            />

            <Text className="text-white font-semibold">

              View

            </Text>

          </TouchableOpacity>

        </View>


        {/* Employee Information */}

        <View className="items-center gap-1 mt-2">


          {/* Employee Name */}

          <Text className="font-bold text-3xl text-cyan-400 text-center">

            {emp?.name} {emp?.lastName}

          </Text>


          {/* Employee ID */}

          <Text className="text-center">

            <Text className="text-gray-400 font-bold">

              EmpId:{" "}

            </Text>

            <Text className="font-bold text-lg text-white">

              EMP-{emp?.employeeId?.split("-")[1]}

            </Text>

          </Text>


          {/* Employee Designation */}

          <Text className="text-center">

            <Text className="text-gray-400 font-bold">

              Designation:{" "}

            </Text>

            <Text className="font-bold text-lg text-white">

              {emp?.designation}

            </Text>

          </Text>


          {/* Employee Department */}

          <Text className="text-center">

            <Text className="text-gray-400 font-bold">

              Department:{" "}

            </Text>

            <Text className="font-bold text-lg text-white">

              {emp?.departmentName}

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


      {/* Employee Page Header */}

      <View className="w-full px-3 pt-3 pb-2 gap-4">

        <View className="flex-row flex-wrap items-center justify-between gap-2">


          {/* Add New Employee Button */}

          <TouchableOpacity
            onPress={() =>
              navigation.navigate("add-employee")
            }
            className="border border-slate-600 px-2 py-2 rounded-lg flex-row items-center gap-1"
          >

            <Text className="text-xl font-bold text-white">

              +

            </Text>

            <Text className="font-bold text-white">

              Add new employee

            </Text>

          </TouchableOpacity>


          {/* Page Heading */}

          <Text className="text-xl font-bold text-white">

            All Employees

          </Text>

        </View>


        {/* Search Employee */}

        <View className="w-full flex-row items-center gap-3 px-4 py-2 rounded-lg border border-slate-700 bg-white/5">

          <FontAwesome6
            name="magnifying-glass"
            size={20}
            color="#ffffff"
            iconStyle="solid"
          />

          <TextInput
            value={searchText}
            onChangeText={setSearchText}
            placeholder="Search employee..."
            placeholderTextColor="#9ca3af"
            className="flex-1 font-bold text-white"
            style={styles.searchInput}
          />

        </View>

      </View>


      {/* Employee Profile Cards */}

      <ScreenFlatList
        data={employeeData}
        renderItem={renderEmployee}
        keyExtractor={(item, index) =>
          String(
            item?._id ||
            item?.employeeId ||
            index
          )
        }
        contentContainerStyle={styles.listContainer}
        className=""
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
    paddingBottom: 28,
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
    width: 128,
    height: 128,
    borderRadius: 64,
    borderWidth: 1,
    borderColor: "#ffffff",
  },

  viewButton: {
    position: "absolute",
    right: 0,
    top: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 12,
  },

});

export default AllEmployee;
