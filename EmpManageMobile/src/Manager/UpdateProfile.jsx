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
import { useNavigation } from "@react-navigation/native";
import axios from "axios";
import Toast from "react-native-toast-message";
import { useDispatch, useSelector } from "react-redux";
import { updateUser } from "../redux/UserSlice.js";

const UpdateProfile = () => {
  const dispatch = useDispatch();
  const navigation = useNavigation();

  const user = useSelector((store) => store.user.user);

  const [name, setName] = useState(user?.name || "");
  const [lastName, setLastName] = useState(user?.lastName || "");
  const [address, setAddress] = useState(user?.address || "");
  const [phone, setPhone] = useState(String(user?.phone || ""));
  const [bio, setBio] = useState(user?.Bio || "");

  const cnt = bio.length;

  const isDisabled =
    !name || !lastName || !bio || !phone || !address;

  const EditeProfileHandler = async () => {
    try {
      const res = await axios.patch(
        API_END_POINT + "/update-myProfile",
        {
          name,
          lastName,
          address,
          phone,
          Bio: bio,
        },
        {
          withCredentials: true,
        }
      );

      if (res.data.success) {
        dispatch(updateUser(res.data.updateMyProfile));

        Toast.show({
          type: "success",
          text1: res.data.message,
        });

        navigation.navigate("my-profile");
      }
    } catch (error) {
      console.error(
        "Error in profile update",
        error.message
      );
    }
  };

  return (
    <ImageBackground
      source={require("../assets/ManagerMobile.jpg")}
      resizeMode="cover"
      style={styles.background}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScreenScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="w-full border border-slate-600 rounded-xl p-4 bg-white/5">

            {/* Back Button */}

            <TouchableOpacity
              onPress={() => navigation.navigate("my-profile")}
              className="flex-row items-center gap-3 self-start"
            >
              <FontAwesome6
                name="arrow-left"
                size={18}
                color="white"
                iconStyle="solid"
              />

              <Text className="text-white font-bold">
                Back
              </Text>
            </TouchableOpacity>

            {/* Heading */}

            <Text className="text-center text-2xl font-bold text-cyan-500 mt-4">
              Edite Your Profile
            </Text>

            {/* Form */}

            <View className="mt-8 gap-5">

              {/* First Name */}

              <View className="gap-1">
                <Text className="font-bold text-gray-400">
                  firstName
                </Text>

                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="Enter FirstName"
                  placeholderTextColor="#9ca3af"
                  className="w-full border px-3 py-3 font-bold text-white border-slate-600 rounded-xl"
                />
              </View>

              {/* Last Name */}

              <View className="gap-1">
                <Text className="font-bold text-gray-400">
                  lastName
                </Text>

                <TextInput
                  value={lastName}
                  onChangeText={setLastName}
                  placeholder="Enter lastName"
                  placeholderTextColor="#9ca3af"
                  className="w-full border px-3 py-3 font-bold text-white border-slate-600 rounded-xl"
                />
              </View>

              {/* Phone Number */}

              <View className="gap-1">
                <Text className="font-bold text-gray-400">
                  phoneNumber
                </Text>

                <TextInput
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="Enter Phone Number"
                  placeholderTextColor="#9ca3af"
                  keyboardType="phone-pad"
                  className="w-full border px-3 py-3 font-bold text-white border-slate-600 rounded-xl"
                />
              </View>

              {/* Address */}

              <View className="gap-1">
                <Text className="font-bold text-gray-400">
                  address
                </Text>

                <TextInput
                  value={address}
                  onChangeText={setAddress}
                  placeholder="Enter Address"
                  placeholderTextColor="#9ca3af"
                  className="w-full border px-3 py-3 font-bold text-white border-slate-600 rounded-xl"
                />
              </View>

              {/* Bio */}

              <View className="gap-1">
                <Text className="font-bold text-gray-400">
                  bio
                </Text>

                <TextInput
                  value={bio}
                  onChangeText={setBio}
                  placeholder="Enter Bio"
                  placeholderTextColor="#9ca3af"
                  multiline
                  maxLength={350}
                  textAlignVertical="top"
                  style={styles.bioInput}
                  className="w-full border px-3 py-3 font-bold text-white border-slate-600 rounded-xl"
                />

                <Text className="text-gray-300 text-sm">
                  {cnt}/350
                </Text>
              </View>

            </View>

            {/* Save Changes */}

            <View className="items-center mt-5 mb-2">
              <TouchableOpacity
                disabled={isDisabled}
                onPress={EditeProfileHandler}
                className={`border border-green-900 px-6 py-3 rounded-xl ${
                  isDisabled
                    ? "bg-gray-200"
                    : "bg-green-600"
                }`}
              >
                <Text
                  className={`font-bold ${
                    isDisabled
                      ? "text-gray-400"
                      : "text-white"
                  }`}
                >
                  Save Changes
                </Text>
              </TouchableOpacity>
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
    backgroundColor: "#0f172a",
  },

  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 10,
    paddingBottom: 24,
  },

  bioInput: {
    minHeight: 110,
  },
});

export default UpdateProfile;
