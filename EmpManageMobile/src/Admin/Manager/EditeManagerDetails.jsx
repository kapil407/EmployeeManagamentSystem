import { ScreenScrollView } from '../../Components/ScreenScroll';
import { API_END_POINT } from "../../constants";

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
import { useNavigation, useRoute } from "@react-navigation/native";
import { useDispatch, useSelector } from "react-redux";

import axios from "axios";
import Toast from "react-native-toast-message";

import GlassView from "../../Components/GlassView.jsx";
import { updateManager } from "../../redux/ManagerSlice.js";


/* Input Field */

const InputField = ({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = "default",
}) => {
  return (
    <View className="w-full">

      <Text className="font-bold text-white">
        {label}
      </Text>

      <TextInput
        value={String(value ?? "")}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#9ca3af"
        keyboardType={keyboardType}
        className="py-4 mt-1 border rounded-xl px-4 font-bold border-slate-600 text-white"
      />

    </View>
  );
};


const EditeManagerDetails = () => {

  const dispatch = useDispatch();
  const navigation = useNavigation();
  const route = useRoute();

  const { id } = route.params || {};

  const Users = useSelector(
    (store) => store.manager.manager
  );

  const manager = Array.isArray(Users)
    ? Users.find((m) => m._id === id)
    : undefined;


  /* Form States */

  const [designation, setDesignation] = useState(
    manager?.designation || ""
  );

  const [department, setDepartment] = useState(
    manager?.departmentName || ""
  );

  const [salary, setSalary] = useState(
    String(manager?.salary ?? "")
  );

  const [role, setRole] = useState(
    manager?.role || ""
  );


  /* Update Manager Handler */

  const EditeHandler = async () => {

    try {

      const res = await axios.patch(
        `${API_END_POINT}/update-manager/${id}`,
        {
          designation,
          department,
          salary,
          role,
        },
        {
          withCredentials: true,
        }
      );

      if (res.data.success) {

        Toast.show({
          type: "success",
          text1: res.data.message,
        });

        dispatch(updateManager(res.data.manager));

      }

    } catch (error) {

      console.log("Update manager error", error.message);

    }

  };


  const isDisabled =
    !designation ||
    !department ||
    !salary ||
    !role;


  return (

    <ImageBackground
      source={require("../../assets/updateProfile2.png")}
      resizeMode="cover"
      style={styles.background}
    >

      <KeyboardAvoidingView
        behavior={
          Platform.OS === "ios" ? "padding" : undefined
        }
        style={styles.background}
      >

        <ScreenScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContainer}
        >

          <GlassView
            blur="sm"
            className="w-full border border-slate-600 p-4 rounded-xl"
            style={styles.glassCard}
          >

            {/* Back Button */}

            <TouchableOpacity
              onPress={() =>
                navigation.navigate("manager-profile", {
                  id,
                })
              }
              className="flex-row items-center gap-2 pb-8"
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


            {/* Manager Details */}

            <View className="w-full gap-4">


              {/* Designation */}

              <InputField
                label="Update Designation"
                value={designation}
                onChangeText={setDesignation}
                placeholder="Update Designation"
              />


              {/* Department */}

              <InputField
                label="Update Department"
                value={department}
                onChangeText={setDepartment}
                placeholder="Update Department"
              />


              {/* Salary */}

              <InputField
                label="Update Salary"
                value={salary}
                onChangeText={setSalary}
                placeholder="Update Salary"
                keyboardType="numeric"
              />


              {/* Role */}

              <InputField
                label="Role"
                value={role}
                onChangeText={setRole}
                placeholder="Update role"
              />

            </View>


            {/* Save Changes Button */}

            <View className="w-full items-center mt-4">

              <TouchableOpacity
                disabled={isDisabled}
                onPress={EditeHandler}
                className={`px-4 py-2 rounded-xl ${
                  isDisabled
                    ? "bg-gray-600"
                    : "bg-blue-600"
                }`}
              >

                <Text className="font-bold text-white">
                  Save Changes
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

  scrollContainer: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 12,
  },

  glassCard: {
    backgroundColor: "rgba(255, 255, 255, 0.07)",
  },

});

export default EditeManagerDetails;
