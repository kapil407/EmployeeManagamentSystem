import { ScreenScrollView } from '../Components/ScreenScroll';
import { API_END_POINT } from "../constants";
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
import EmployeeSideBar from "./EmployeeSideBar";
import { useNavigation } from "@react-navigation/native";
import axios from "axios";
import Toast from "react-native-toast-message";
import { useDispatch, useSelector } from "react-redux";
import { updateEmployee } from "../redux/EmployeeSlice";

const EditeEmpProfile = () => {
  const user = useSelector(
    (store) => store.employee.employee
  );

  const navigation = useNavigation();
  const dispatch = useDispatch();

  const [focusedInput, setFocusedInput] = useState(null);

  const [name, setName] = useState(user?.name || "");
  const [lastName, setLastName] = useState(user?.lastName || "");
  const [address, setAddress] = useState(user?.address || "");
  const [bio, setBio] = useState(user?.Bio || "");
  const [phone, setPhone] = useState(String(user?.phone || ""));

  const isDisabled =
    !name || !lastName || !bio || !phone || !address;

  const SaveChangesHandler = async () => {
    try {
      const res = await axios.patch(
        API_END_POINT + "/update-myProfile",
        {
          name,
          lastName,
          address,
          Bio: bio,
          phone,
        },
        {
          withCredentials: true,
        }
      );

      if (res.data.success) {
        dispatch(
          updateEmployee(res.data.updateMyProfile)
        );

        navigation.navigate("my-profile");

        Toast.show({
          type: "success",
          text1: res.data.message,
        });
      }
    } catch (error) {
      console.log(
        "Error in edit employee profile",
        error.message
      );
    }
  };

  const getInputStyle = (inputName) => [
    styles.input,
    focusedInput === inputName && styles.focusedInput,
  ];

  return (
    <ImageBackground
      source={require("../assets/editProfile1.webp")}
      resizeMode="cover"
      style={styles.background}
    >
      <EmployeeSideBar />

      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScreenScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}
        >
          <View className="rounded-xl bg-white/5 border border-slate-600 p-3">

            {/* Back Button */}

            <TouchableOpacity
              onPress={() => navigation.navigate("my-profile")}
              className="flex-row items-center gap-3 py-2"
            >
              <FontAwesome6
                name="left-long"
                iconStyle="solid"
                size={18}
                color="#ffffff"
              />

              <Text className="text-white font-bold">
                Back
              </Text>
            </TouchableOpacity>

            {/* Profile Form */}

            <View className="bg-white/5 rounded-xl p-4 mt-5">

              <Text className="text-center text-2xl text-cyan-400 font-bold">
                Edite your profile
              </Text>

              <View className="mt-6 gap-5">

                {/* First Name */}

                <TextInput
                  value={name}
                  onChangeText={setName}
                  onFocus={() => setFocusedInput("name")}
                  onBlur={() => setFocusedInput(null)}
                  placeholder="Enter FirstName"
                  placeholderTextColor="#9ca3af"
                  style={getInputStyle("name")}
                />

                {/* Last Name */}

                <TextInput
                  value={lastName}
                  onChangeText={setLastName}
                  onFocus={() => setFocusedInput("lastName")}
                  onBlur={() => setFocusedInput(null)}
                  placeholder="Enter lastName"
                  placeholderTextColor="#9ca3af"
                  style={getInputStyle("lastName")}
                />

                {/* Phone Number */}

                <TextInput
                  value={phone}
                  onChangeText={setPhone}
                  onFocus={() => setFocusedInput("phone")}
                  onBlur={() => setFocusedInput(null)}
                  placeholder="Enter Phone Number"
                  placeholderTextColor="#9ca3af"
                  keyboardType="phone-pad"
                  style={getInputStyle("phone")}
                />

                {/* Address */}

                <TextInput
                  value={address}
                  onChangeText={setAddress}
                  onFocus={() => setFocusedInput("address")}
                  onBlur={() => setFocusedInput(null)}
                  placeholder="Enter Address"
                  placeholderTextColor="#9ca3af"
                  style={getInputStyle("address")}
                />

                {/* Bio */}

                <View>
                  <TextInput
                    value={bio}
                    onChangeText={setBio}
                    onFocus={() => setFocusedInput("bio")}
                    onBlur={() => setFocusedInput(null)}
                    placeholder="Enter Bio"
                    placeholderTextColor="#9ca3af"
                    maxLength={350}
                    multiline
                    textAlignVertical="top"
                    style={[
                      ...getInputStyle("bio"),
                      styles.bioInput,
                    ]}
                  />

                  {/* Character Counter */}

                  <Text className="text-sm text-gray-300 text-right mt-1">
                    {bio.length}/350
                  </Text>
                </View>

              </View>

              {/* Save Changes */}

              <View className="items-center mt-5">

                <TouchableOpacity
                  disabled={isDisabled}
                  onPress={SaveChangesHandler}
                  className={`rounded-xl px-6 py-3 ${
                    isDisabled
                      ? "bg-gray-600"
                      : "bg-green-800"
                  }`}
                >
                  <Text className="text-white font-bold text-base">
                    Save Changes
                  </Text>
                </TouchableOpacity>

              </View>

            </View>

          </View>
        </ScreenScrollView>
      </KeyboardAvoidingView>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  background: {
    flex: 1,
    backgroundColor: "#020617",
  },

  keyboardContainer: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    padding: 8,
    paddingBottom: 24,
  },

  input: {
    width: "100%",
    minHeight: 52,
    borderWidth: 1,
    borderColor: "#475569",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "600",
    backgroundColor: "rgba(255,255,255,0.03)",
  },

  focusedInput: {
    borderColor: "#22d3ee",
    backgroundColor: "rgba(55,162,233,0.05)",
  },

  bioInput: {
    minHeight: 120,
  },
});

export default EditeEmpProfile;