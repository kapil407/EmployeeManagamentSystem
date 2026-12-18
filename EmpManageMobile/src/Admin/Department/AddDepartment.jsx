import { ScreenScrollView } from '../../Components/ScreenScroll';
import { API_END_POINT } from "../../constants";
import GlassView from "../../Components/GlassView.jsx";

import React, { useState } from "react";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from "react-native";

import { FontAwesome6 } from "@react-native-vector-icons/fontawesome6";
import { useNavigation } from "@react-navigation/native";
import axios from "axios";
import { useDispatch } from "react-redux";
import Toast from "react-native-toast-message";

import {
  addDepartment,
} from "../../redux/DepartmentSlice.js";

const AddNewDepartment = () => {
  const dispatch = useDispatch();
  const navigation = useNavigation();

  const [departmentName, setDepartmentName] = useState("");
  const [description, setDescription] = useState("");
  const [DepartmentCode, setDepartmentCode] = useState("");

  const createDepartmentHandler = async () => {
    try {
      const res = await axios.post(
        API_END_POINT + "/create-department",
        {
          departmentName,
          DepartmentCode,
          description,
        },
        {
          withCredentials: true,
        },
      );

      console.log(res);

      if (res.data.success) {
        dispatch(addDepartment(res.data.newDepartment));

        Toast.show({
          type: "success",
          text1: res.data.message,
        });

        navigation.navigate("all-department");
      }
    } catch (error) {
      console.log("error", error);
    }
  };

  const isDisabled =
    !departmentName || !DepartmentCode || !description;

  return (
    <ImageBackground
      source={require("../../assets/AdminMobile.jpg")}
      resizeMode="cover"
      className="flex-1"
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        className="flex-1"
      >
        <ScreenScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContainer}
        >
          <GlassView blur="xl"
            className="w-full p-4 border border-slate-600 rounded-xl bg-white/5"
            style={styles.card}
          >
            {/* Back Button */}

            <TouchableOpacity
              onPress={() =>
                navigation.navigate("all-department")
              }
              className="flex-row items-center gap-4 pb-3"
            >
              <FontAwesome6
                name="left-long"
                size={20}
                color="#ffffff"
                iconStyle="solid"
              />

              <Text className="text-white text-base">
                Back
              </Text>
            </TouchableOpacity>

            <View className="w-full gap-8 px-2">

              {/* Heading */}

              <View className="flex-row items-center gap-4 px-2 rounded-xl">
                <FontAwesome6
                  name="user"
                  size={45}
                  color="#ffffff"
                  iconStyle="solid"
                />

                <View className="flex-1">
                  <Text className="text-3xl font-bold text-cyan-400">
                    Add Department
                  </Text>

                  <Text className="font-bold text-gray-400">
                    Create new department in your organization .
                  </Text>
                </View>
              </View>

              {/* Department Name */}

              <View>
                <Text className="font-semibold text-lg text-white px-1">
                  Department Name{" "}
                  <Text className="text-red-600 text-xl">
                    *
                  </Text>
                </Text>

                <TextInput
                  value={departmentName}
                  onChangeText={setDepartmentName}
                  placeholder="Enter Department Name "
                  placeholderTextColor="#9ca3af"
                  className="rounded-xl font-bold mt-1 p-3 border border-slate-600 text-white"
                />
              </View>

              {/* Department Code */}

              <View>
                <Text className="font-semibold text-lg text-white px-1">
                  DepartmentCode{" "}
                  <Text className="text-red-600 text-xl">
                    *
                  </Text>
                </Text>

                <TextInput
                  value={DepartmentCode}
                  onChangeText={setDepartmentCode}
                  placeholder="Enter DepartmentCode"
                  placeholderTextColor="#9ca3af"
                  className="rounded-xl font-bold mt-1 p-3 border border-slate-600 text-white"
                />
              </View>

              {/* Description */}

              <View>
                <Text className="font-semibold text-lg text-white px-1">
                  Description{" "}
                  <Text className="text-red-600 text-xl">
                    *
                  </Text>
                </Text>

                <TextInput
                  value={description}
                  onChangeText={setDescription}
                  placeholder="Enter a brief description about this department"
                  placeholderTextColor="#9ca3af"
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                  className="font-bold mt-2 p-3 border border-slate-600 rounded-xl text-white"
                  style={styles.description}
                />
              </View>
            </View>

            {/* Buttons */}

            <View className="flex-row gap-4 justify-end mt-8 items-center">

              <TouchableOpacity
                onPress={() => {
                  setDepartmentName("");
                  setDescription("");
                  setDepartmentCode("");

                  navigation.navigate("all-department");
                }}
                className="border border-slate-600 px-4 py-2 rounded-xl"
              >
                <Text className="text-gray-400 font-bold">
                  Cancel
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                disabled={isDisabled}
                onPress={createDepartmentHandler}
                className={`border border-slate-600 px-4 py-2 rounded-xl bg-blue-600 ${
                  isDisabled ? "opacity-50" : ""
                }`}
              >
                <Text className="text-gray-400 font-bold">
                  <Text className="text-xl">+</Text>
                  {" "}Create Department
                </Text>
              </TouchableOpacity>

            </View>
          </GlassView>
        </ScreenScrollView>
      </KeyboardAvoidingView>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 12,
  },

  card: {
    paddingVertical: 24,
  },

  description: {
    minHeight: 100,
  },
});

export default AddNewDepartment;
