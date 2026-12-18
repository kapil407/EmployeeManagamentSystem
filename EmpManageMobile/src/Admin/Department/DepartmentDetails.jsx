import { ScreenScrollView } from '../../Components/ScreenScroll';
import { API_END_POINT } from "../../constants";
import GlassView from "../../Components/GlassView.jsx";

import React, { useEffect, useState } from "react";

import {
  View,
  Text,
  Image,
  ImageBackground,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

import { FontAwesome6 } from "@react-native-vector-icons/fontawesome6";

import {
  useNavigation,
  useRoute,
} from "@react-navigation/native";

import axios from "axios";

const DepartmentDetails = () => {
  const [department, setDepartment] = useState("");
  const [manager, setManager] = useState("");

  const navigation = useNavigation();
  const route = useRoute();

  const { id } = route.params || {};

  console.log(id);

  useEffect(() => {
    if (!id) return;

    const fetchDepartment = async () => {
      try {
        const res = await axios.get(
          `${API_END_POINT}/get-deptById/${id}`,
          {
            withCredentials: true,
          }
        );

        console.log("res fetch dept by id ", res);

        if (res.data.success) {
          setDepartment(res?.data?.departmentData);
          setManager(res?.data?.managerData);
        }
      } catch (error) {
        console.log("erro in fetch dept by Id ", error);
      }
    };

    fetchDepartment();
  }, [id]);

  return (
    <ImageBackground
      source={require("../../assets/AdminMobile.jpg")}
      resizeMode="cover"
      style={styles.background}
      className=""
    >
      <ScreenScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContainer}
        className="mt-10"
      >
        {/* Department Header */}

        <View
          
          imageStyle={styles.headerImage}
          style={styles.header}
           className="border border-white/15 px-2 m-2 bg-white/5"
        >
          {/* Back Button */}

          <TouchableOpacity
            onPress={() =>
              navigation.navigate("all-department")
            }
            className="flex-row items-center gap-3"
          >
            <FontAwesome6
              name="left-long"
              size={20}
              color="#ffffff"
              iconStyle="solid"
            />

            <Text className="text-lg font-bold text-white">
              Back
            </Text>
          </TouchableOpacity>

          {/* Heading */}

          <View className="flex-row items-center gap-4">

            <View className="bg-blue-400 p-3 rounded-xl">
              <FontAwesome6
                name="sitemap"
                size={48}
                color="#ffffff"
                iconStyle="solid"
              />
            </View>

            <View className="flex-1">
              <Text className="text-3xl font-bold text-cyan-400">
                Department Details
              </Text>

              <Text className="font-semibold text-gray-400">
                View complete information about this department
              </Text>
            </View>

          </View>

          {/* Department Name and Status */}

          <View className="flex-row justify-between items-start gap-3 px-2">

            <View className="flex-1 gap-3">

              <Text className="text-4xl font-bold text-cyan-600">
                {department?.departmentName}
              </Text>

              <Text className="font-semibold text-gray-200">
                {department?.description}
              </Text>

            </View>

            <View className="border border-slate-600 px-4 py-1 rounded-xl bg-green-700">

              <Text className="font-semibold text-white">
                Active
              </Text>

            </View>

          </View>
        </View>

        {/* Department Information */}

        <View className="w-[96%] gap-4 m-3">

          {/* Department ID */}

          <GlassView blur="xl" className="flex-row items-center border border-white/15 gap-4 bg-white/5 py-2 rounded-xl">

            <View style={styles.iconBox}>
              <FontAwesome6
                name="hashtag"
                size={30}
                color="#ffffff"
                iconStyle="solid"
              />
            </View>

            <View className="flex-1">

              <Text className="text-lg font-semibold text-slate-400">
                DepartmentID
              </Text>

              <Text className="text-xl font-black text-white">
                {department?.departmentCode}-{department?._id}
              </Text>

            </View>
          </GlassView>

          {/* Department Name */}

          <GlassView blur="xl" className="flex-row items-center border border-white/15 gap-4 bg-white/5 py-2 rounded-xl">

            <View style={styles.iconBox}>
              <FontAwesome6
                name="building"
                size={30}
                color="#ffffff"
                iconStyle="solid"
              />
            </View>

            <View className="flex-1">

              <Text className="text-lg font-semibold text-slate-400">
                DepartmentName
              </Text>

              <Text className="text-xl font-black text-white">
                {department?.departmentName}
              </Text>

            </View>
          </GlassView>

          {/* Assigned Manager */}

          <GlassView blur="xl" className="flex-row border border-white/15 items-center gap-4 bg-white/5 py-2 rounded-xl">

            <View style={styles.iconBox}>
              <FontAwesome6
                name="user-tie"
                size={30}
                color="#ffffff"
                iconStyle="solid"
              />
            </View>

            <View className="flex-1 flex-row items-center gap-3">

              {manager?.profilePicture ? (

                <TouchableOpacity
                  onPress={() =>
                    navigation.navigate("manager-profile", {
                      id: manager?._id,
                    })
                  }
                >
                  <Image
                    source={{
                      uri: manager?.profilePicture,
                    }}
                    style={styles.profilePicture}
                    resizeMode="cover"
                  />
                </TouchableOpacity>

              ) : (

                <FontAwesome6
                  name="circle-user"
                  size={48}
                  color="#ffffff"
                  iconStyle="solid"
                />

              )}

              <View className="flex-1">

                <Text className="font-semibold text-gray-300">
                  Assigned Manager
                </Text>

                <Text className="text-xl font-bold text-white">
                  {department?.managerName}
                </Text>

                <Text className="font-semibold text-gray-300">
                  MNG-{manager?.employeeId?.split("-")[1]}
                </Text>

              </View>
            </View>
          </GlassView>

          {/* Date Created */}

          <GlassView blur="xl" className="flex-row border border-white/15 items-center gap-4 bg-white/5 py-2 rounded-xl">

            <View style={styles.iconBox}>
              <FontAwesome6
                name="calendar-days"
                size={30}
                color="#ffffff"
                iconStyle="solid"
              />
            </View>

            <View className="flex-1">

              <Text className="text-lg font-semibold text-slate-400">
                Date Created
              </Text>

              <Text className="text-xl font-black text-white">
                15 Mar 2026, 10:30 AM
              </Text>

            </View>
          </GlassView>

          {/* Department Code */}

          <GlassView blur="xl" className="flex-row border border-white/15 items-center gap-4 bg-white/5 py-2 rounded-xl">

            <View style={styles.iconBox}>
              <FontAwesome6
                name="tag"
                size={30}
                color="#ffffff"
                iconStyle="solid"
              />
            </View>

            <View className="flex-1">

              <Text className="text-lg font-semibold text-slate-400">
                DepartmentCode
              </Text>

              <Text className="text-xl font-black text-white">
                {department?.departmentCode}
              </Text>

            </View>
          </GlassView>

          {/* Description */}

          <GlassView blur="xl" className="flex-row border border-white/15 items-center gap-4 bg-white/5 py-2 rounded-xl">

            <View style={styles.iconBox}>
              <FontAwesome6
                name="file-lines"
                size={30}
                color="#ffffff"
                iconStyle="solid"
              />
            </View>

            <View className="flex-1">

              <Text className="text-lg font-semibold text-slate-400">
                Description
              </Text>

              <Text className="text-lg font-bold text-white">
                {department?.description}
              </Text>

            </View>
          </GlassView>

          {/* Total Employees */}

          <GlassView blur="xl" className="flex-row border border-white/15 items-center gap-4 bg-white/5 py-2 rounded-xl">

            <View style={styles.iconBox}>
              <FontAwesome6
                name="users"
                size={30}
                color="#ffffff"
                iconStyle="solid"
              />
            </View>

            <View className="flex-1">

              <Text className="font-bold text-slate-400">
                Total Employees
              </Text>

              <Text className="text-xl font-bold text-white">
                25
              </Text>

            </View>
          </GlassView>

          {/* Last Updated */}

          <GlassView blur="xl" className="flex-row border border-white/15 items-center gap-4 bg-white/5 py-2 rounded-xl">

            <View style={styles.iconBox}>
              <FontAwesome6
                name="clock"
                size={30}
                color="#ffffff"
                iconStyle="solid"
              />
            </View>

            <View className="flex-1">

              <Text className="text-lg font-semibold text-slate-400">
                Last Updated
              </Text>

              <Text className="text-xl font-black text-white">
                15 Mar 2026, 10:30 AM
              </Text>

            </View>
          </GlassView>

          {/* Update Department Button */}

          <View className="flex-row justify-end mt-2 mb-4">

            <TouchableOpacity
              onPress={() =>
                navigation.navigate("update-dept", {
                  id: id,
                })
              }
              className="border border-blue-600 bg-blue-600 flex-row gap-2 items-center px-4 py-3 rounded-xl"
            >
              <FontAwesome6
                name="pen-to-square"
                size={18}
                color="#ffffff"
                iconStyle="solid"
              />

              <Text className="font-bold text-white">
                Update Department
              </Text>

            </TouchableOpacity>
          </View>

        </View>
      </ScreenScrollView>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  background: {
    flex: 1,

  },

  scrollContainer: {
    padding: 8,
    paddingBottom: 20,
  },

  header: {
    padding: 12,
    borderRadius: 12,

    gap: 20,
    marginTop: 4,
    overflow: "hidden",
  },

  headerImage: {
    borderRadius: 12,
  },

  iconBox: {
    width: 50,
    height: 50,
    backgroundColor: "#1f2937",
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  profilePicture: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
});

export default DepartmentDetails;
