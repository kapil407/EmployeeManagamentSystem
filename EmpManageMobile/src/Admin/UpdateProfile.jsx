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

import axios from "axios";

import { FontAwesome6 } from "@react-native-vector-icons/fontawesome6";

import { useDispatch, useSelector } from "react-redux";
import { useNavigation } from "@react-navigation/native";

import Toast from "react-native-toast-message";

import { updateUser } from "../redux/UserSlice.js";

import GlassView from "../Components/GlassView.jsx";


/* Reusable Input Field */

const ProfileInput = ({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = "default",
  autoCapitalize = "sentences",
}) => {

  return (

    <View className="w-full mt-4">

      <Text className="text-white ml-2 mb-1">
        {label}
      </Text>

      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#9ca3af"
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        className="w-full px-3 py-3 border rounded-xl border-slate-500 text-white"
      />

    </View>

  );

};


/* Update Admin Profile */

const UpdateAdminProfile = () => {

  const user = useSelector(
    (store) => store.user.user
  );

  const dispatch = useDispatch();

  const navigation = useNavigation();


  /* Profile States */

  const [name, setName] = useState(
    user?.name || ""
  );

  const [lastName, setLastName] = useState(
    user?.lastName || ""
  );

  const [address, setAddress] = useState(
    user?.address || ""
  );

  const [phone, setPhone] = useState(
    String(user?.phone ?? "")
  );

  const [email, setEmail] = useState(
    user?.email || ""
  );

  const [bio, setBio] = useState(
    user?.Bio || ""
  );


  /* Update Profile Handler */

  const UpdateHandler = async () => {

    try {

      const res = await axios.patch(
        API_END_POINT + "/update-myProfile",
        {
          name,
          lastName,
          address,
          phone,
          email,
          Bio: bio,
        },
        {
          withCredentials: true,
        }
      );

      if (res.data.success) {

        dispatch(
          updateUser(res.data.updateMyProfile)
        );

        Toast.show({
          type: "success",
          text1: res.data.message,
        });

        navigation.navigate("admin-profile");

      }

    } catch (error) {

      console.error(
        "Update profile error:",
        error.message
      );

    }

  };


  return (

    <ImageBackground
      source={require("../assets/updateProfile2.png")}
      resizeMode="cover"
      style={styles.background}
    >

      <KeyboardAvoidingView
        behavior={
          Platform.OS === "ios"
            ? "padding"
            : undefined
        }
        style={styles.keyboardContainer}
      >

        <ScreenScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContainer}
        >

          <GlassView
            blur="lg"
            className="w-full border border-slate-500 rounded-xl p-3"
            style={styles.profileCard}
          >


            {/* Back Button */}

            <TouchableOpacity
              onPress={() =>
                navigation.navigate("admin-profile")
              }
              className="flex-row items-center gap-3 px-2 py-2"
            >

              <FontAwesome6
                name="arrow-left"
                size={18}
                color="#ffffff"
                iconStyle="solid"
              />

              <Text className="font-bold text-white">
                Back
              </Text>

            </TouchableOpacity>


            {/* Page Heading */}

            <Text className="text-center text-3xl font-bold text-cyan-400 mt-2 mb-3">

              Update Your Profile

            </Text>


            {/* Profile Form */}

            <View className="w-full px-2">


              {/* First Name */}

              <ProfileInput
                label="firstName"
                value={name}
                onChangeText={setName}
                placeholder="Enter firstName"
              />


              {/* Last Name */}

              <ProfileInput
                label="lastName"
                value={lastName}
                onChangeText={setLastName}
                placeholder="Enter FirstName"
              />


              {/* Email */}

              <ProfileInput
                label="email"
                value={email}
                onChangeText={setEmail}
                placeholder="Enter Email"
                keyboardType="email-address"
                autoCapitalize="none"
              />


              {/* Phone Number */}

              <ProfileInput
                label="phoneNumber"
                value={phone}
                onChangeText={setPhone}
                placeholder="Enter Phone Number"
                keyboardType="phone-pad"
              />


              {/* Address */}

              <ProfileInput
                label="address"
                value={address}
                onChangeText={setAddress}
                placeholder="Enter Address"
              />


              {/* Bio */}

              <View className="w-full mt-4">

                <Text className="text-white ml-2 mb-1">
                  bio
                </Text>

                <TextInput
                  value={bio}
                  onChangeText={setBio}
                  maxLength={350}
                  placeholder="Enter Bio"
                  placeholderTextColor="#9ca3af"
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                  className="w-full px-3 py-3 border border-slate-500 rounded-xl text-white"
                  style={styles.bioInput}
                />

              </View>


              {/* Character Counter and Save Button */}

              <View className="w-full flex-row items-center justify-between mt-5 mb-3 gap-3">

                <Text className="text-sm text-white ml-2">

                  {bio.length}/350

                </Text>

                <TouchableOpacity
                  onPress={UpdateHandler}
                  className="border border-green-900 bg-green-600 rounded-xl px-4 py-3"
                >

                  <Text className="font-bold text-white">

                    Save Changes

                  </Text>

                </TouchableOpacity>

              </View>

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
  },

  profileCard: {
    backgroundColor: "rgba(255,255,255,0.07)",
    paddingVertical: 16,
  },

  bioInput: {
    minHeight: 110,
  },

});

export default UpdateAdminProfile;
