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
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from "react-native";

import { FontAwesome6 } from "@react-native-vector-icons/fontawesome6";

import {
  useNavigation,
  useRoute,
} from "@react-navigation/native";

import { useDispatch, useSelector } from "react-redux";

import Toast from "react-native-toast-message";

import axios from "axios";

import {
  updateDepartment,
} from "../../redux/DepartmentSlice.js";

const UpdateDepartment = () => {

  const departmentData = useSelector(
    (store) => store.department.department
  );

  const ManagerData = useSelector(
    (store) => store.manager.manager
  );

  const dispatch = useDispatch();

  const navigation = useNavigation();
  const route = useRoute();

  const { id } = route.params || {};

  const [departmentName, setDepartmentName] = useState("");
  const [description, setDescription] = useState("");
  const [departmentCode, setDepartmentCode] = useState("");
  const [manager, setManager] = useState("");

  const [isManagerOpen, setIsManagerOpen] = useState(false);

  const [isDepartmentOpen, setIsDepartmentOpen] = useState(false);

  const [isDepartmentNameOpen, setIsDepartmentNameOpen] =
    useState(false);

  const isDisabled =
    !manager ||
    !departmentCode ||
    !departmentName ||
    !description;

  console.log(
    departmentName,
    departmentCode,
    manager,
    description
  );

  const updateDepartmentHandler = async () => {
    try {
      const res = await axios.patch(
        `${API_END_POINT}/update-department/${id}`,
        {
          departmentName,
          departmentCode,
          description,
          manager,
        },
        {
          withCredentials: true,
        }
      );

      console.log("in update dept", res);

      if (res.data.success) {

        dispatch(
          updateDepartment(res.data.department)
        );

        Toast.show({
          type: "success",
          text1: res.data.message,
        });

        navigation.navigate("all-department");
      }

    } catch (error) {
      console.log(error);
    }
  };

  return (
    <ImageBackground
      source={require("../../assets/updateProfile2.png")}
      resizeMode="cover"
      style={styles.background}
    >

      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >

        <ScreenScrollView
          contentContainerStyle={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >

          <GlassView blur="xl" className="w-full p-3 bg-white/5 border border-slate-600 rounded-xl">

            {/* Back Button */}

            <TouchableOpacity
              onPress={() =>
                navigation.navigate("dept-details", {
                  id,
                })
              }
              className="flex-row items-center gap-4 pb-8"
            >

              <FontAwesome6
                name="left-long"
                size={20}
                color="#ffffff"
                iconStyle="solid"
              />

              <Text className="text-white font-semibold">
                Back
              </Text>

            </TouchableOpacity>

            <View className="w-full gap-8 px-2">

              {/* Heading */}

              <View className="flex-row items-center gap-4">

                <FontAwesome6
                  name="user"
                  size={45}
                  color="#ffffff"
                  iconStyle="solid"
                />

                <View className="flex-1">

                  <Text className="text-xl font-bold text-white">
                    Add Manager
                  </Text>

                  <Text className="font-bold text-gray-400">
                    Add manage in your department .
                  </Text>

                </View>
              </View>

              {/* Department Name Dropdown */}

              <View>

                <Text className="font-semibold text-lg text-white mb-2">
                  Department Name
                </Text>

                <TouchableOpacity
                  onPress={() => {
                    setIsDepartmentNameOpen(
                      !isDepartmentNameOpen
                    );

                    setIsDepartmentOpen(false);
                    setIsManagerOpen(false);
                  }}
                  className="w-full py-3 rounded-xl flex-row items-center px-3 justify-between bg-white/5"
                >

                  <Text className="text-white flex-1">
                    {departmentName ||
                      "Select department Name"}
                  </Text>

                  <FontAwesome6
                    name={
                      isDepartmentNameOpen
                        ? "chevron-up"
                        : "chevron-down"
                    }
                    size={14}
                    color="#ffffff"
                    iconStyle="solid"
                  />

                </TouchableOpacity>

                {isDepartmentNameOpen && (

                  <View style={styles.dropdownOptions}>

                    <ScrollView
                      nestedScrollEnabled
                      keyboardShouldPersistTaps="handled"
                      style={styles.dropdownScroll}
                    >

                      {departmentData?.map((dept) => (

                        <TouchableOpacity
                          key={dept?._id}
                          style={styles.dropdownOption}
                          onPress={() => {

                            setDepartmentName(
                              dept?.departmentName
                            );

                            setIsDepartmentNameOpen(false);
                          }}
                        >

                          <Text className="text-white font-semibold">
                            {dept?.departmentName}
                          </Text>

                        </TouchableOpacity>

                      ))}

                    </ScrollView>

                  </View>

                )}

              </View>

              {/* Department Code Dropdown */}

              <View>

                <Text className="font-semibold text-lg text-white mb-2">
                  Department Code
                </Text>

                <TouchableOpacity
                  onPress={() => {

                    setIsDepartmentOpen(
                      !isDepartmentOpen
                    );

                    setIsDepartmentNameOpen(false);
                    setIsManagerOpen(false);
                  }}
                  className="w-full py-3 rounded-xl flex-row items-center px-3 justify-between bg-white/5"
                >

                  <Text className="text-white flex-1">
                    {departmentCode ||
                      "Select department code"}
                  </Text>

                  <FontAwesome6
                    name={
                      isDepartmentOpen
                        ? "chevron-up"
                        : "chevron-down"
                    }
                    size={14}
                    color="#ffffff"
                    iconStyle="solid"
                  />

                </TouchableOpacity>

                {isDepartmentOpen && (

                  <View style={styles.dropdownOptions}>

                    <ScrollView
                      nestedScrollEnabled
                      keyboardShouldPersistTaps="handled"
                      style={styles.dropdownScroll}
                    >

                      {departmentData?.map((dept) => (

                        <TouchableOpacity
                          key={dept?._id}
                          style={styles.dropdownOption}
                          onPress={() => {

                            setDepartmentCode(
                              dept?.departmentCode
                            );

                            setIsDepartmentOpen(false);
                          }}
                        >

                          <Text className="text-white font-semibold">
                            {dept?.departmentCode}
                          </Text>

                        </TouchableOpacity>

                      ))}

                    </ScrollView>

                  </View>

                )}

              </View>

              {/* Manager Dropdown */}

              <View>

                <Text className="font-semibold text-lg text-white mb-2">
                  Department Manager Name
                </Text>

                <TouchableOpacity
                  onPress={() => {

                    setIsManagerOpen(!isManagerOpen);

                    setIsDepartmentNameOpen(false);
                    setIsDepartmentOpen(false);
                  }}
                  className="w-full py-3 rounded-xl flex-row items-center px-3 justify-between bg-white/5"
                >

                  <Text className="text-white flex-1">
                    {manager || "Select Manager"}
                  </Text>

                  <FontAwesome6
                    name={
                      isManagerOpen
                        ? "chevron-up"
                        : "chevron-down"
                    }
                    size={14}
                    color="#ffffff"
                    iconStyle="solid"
                  />

                </TouchableOpacity>

                {isManagerOpen && (

                  <View style={styles.dropdownOptions}>

                    <ScrollView
                      nestedScrollEnabled
                      keyboardShouldPersistTaps="handled"
                      style={styles.dropdownScroll}
                    >

                      {ManagerData?.map((manag) => (

                        <TouchableOpacity
                          key={manag?._id}
                          style={styles.dropdownOption}
                          onPress={() => {

                            setManager(
                              `${manag?.name} ${manag?.lastName}`
                            );

                            setIsManagerOpen(false);
                          }}
                        >

                          <Text className="text-white font-semibold">
                            {manag?.name} {manag?.lastName}
                          </Text>

                        </TouchableOpacity>

                      ))}

                    </ScrollView>

                  </View>

                )}

              </View>

              {/* Description */}

              <View>

                <Text className="font-semibold text-lg text-white">
                  Description
                </Text>

                <TextInput
                  value={description}
                  onChangeText={setDescription}
                  placeholder="Enter a brief description about this department"
                  placeholderTextColor="#9ca3af"
                  multiline
                  textAlignVertical="top"
                  className="font-bold mt-2 p-2 border border-slate-600 rounded-xl text-white"
                  style={styles.descriptionInput}
                />

              </View>

            </View>

            {/* Action Buttons */}

            <View className="flex-row flex-wrap gap-4 justify-end mt-8 mb-6 items-center">

              {/* Cancel Button */}

              <TouchableOpacity
                onPress={() => {

                  setDepartmentName("");
                  setDescription("");
                  setDepartmentCode("");
                  setManager("");

                  navigation.navigate("all-department");
                }}
                className="border border-slate-600 px-4 py-2 rounded-xl"
              >

                <Text className="text-gray-400 font-bold">
                  Cancel
                </Text>

              </TouchableOpacity>

              {/* Create Department Button */}

              <TouchableOpacity
                disabled={isDisabled}
                onPress={updateDepartmentHandler}
                className={`border border-slate-600 px-4 py-2 rounded-xl ${
                  isDisabled ? "bg-gray-600" : ""
                }`}
              >

                <Text
                  className={`font-bold ${
                    isDisabled
                      ? "text-gray-800"
                      : "text-gray-200"
                  }`}
                >

                  <Text className="text-xl">
                    +
                  </Text>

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

  background: {
    flex: 1,

  },

  keyboardContainer: {
    flex: 1,
  },

  scrollContainer: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 12,
    paddingVertical: 20,
  },

  dropdownOptions: {
    marginTop: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#475569",

    overflow: "hidden",
  },

  dropdownScroll: {
    maxHeight: 180,
  },

  dropdownOption: {
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: "#334155",
  },

  descriptionInput: {
    minHeight: 100,
  },

});

export default UpdateDepartment;
