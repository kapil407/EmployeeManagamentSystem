import { ScreenScrollView } from '../Components/ScreenScroll';
import { API_END_POINT } from "../constants";
import ManageDevices from "../Auth/ManageDevices";
import { signOutLocally } from "../Auth/mobileSession";
import React, { useState } from "react";

import {
  View,
  Text,
  Image,
  ImageBackground,
  TouchableOpacity,
  TextInput,
  Modal,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from "react-native";

import { FontAwesome6 } from "@react-native-vector-icons/fontawesome6";
import { launchImageLibrary } from "react-native-image-picker";
import { useNavigation } from "@react-navigation/native";
import { useDispatch, useSelector } from "react-redux";

import Toast from "react-native-toast-message";
import axios from "axios";

import SideBar from "./SideBar";
import GlassView from "../Components/GlassView.jsx";

import {
  updateUser,
  updateUserProfileImage,
} from "../redux/UserSlice.js";


const BASE_URL = API_END_POINT;


/* Information Row */

const InformationRow = ({ label, value, color }) => {
  return (
    <GlassView
      blur="xs"
      className="flex-row justify-between items-center gap-3 px-3 py-3 rounded-xl"
    >
      <Text className="text-gray-300 font-semibold flex-1">
        {label}
      </Text>

      <Text
        className="font-semibold text-right flex-1"
        style={{ color: color || "#e2e8f0" }}
      >
        {value || "N/A"}
      </Text>
    </GlassView>
  );
};


/* Section Heading */

const SectionHeading = ({ icon, title }) => {
  return (
    <View className="flex-row items-center gap-2 flex-1">
      <FontAwesome6
        name={icon}
        size={21}
        color="#06b6d4"
        iconStyle="solid"
      />

      <Text className="text-xl font-bold text-cyan-500 flex-1">
        {title}
      </Text>
    </View>
  );
};


/* Main Component */

const MyProfileComponent = () => {

  const navigation = useNavigation();
  const dispatch = useDispatch();

  const user = useSelector(
    (store) => store.user.user
  );

  const [image, setImage] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPass, setShowPass] = useState(false);

  const [selectedEmail, setSelectedEmail] =
    useState(false);

  const [selectedPassword, setSelectedPassword] =
    useState(false);


  /* Update Profile Image */

  const ImageHandler = async () => {
    try {
      const result = await launchImageLibrary({
        mediaType: "photo",
        selectionLimit: 1,
        quality: 0.8,
      });

      if (result.didCancel) return;

      if (result.errorCode) {
        throw new Error(result.errorMessage);
      }

      const file = result.assets?.[0];

      if (!file?.uri) return;

      const formData = new FormData();

      formData.append("image", {
        uri: file.uri,
        type: file.type || "image/jpeg",
        name: file.fileName || "profile.jpg",
      });

      const res = await axios.patch(
        `${BASE_URL}/change-profileImage`,
        formData,
        {
          withCredentials: true,
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (res.data.success) {
        const profilePicture =
          res.data.user.profilePicture;

        setImage(profilePicture);

        dispatch(
          updateUserProfileImage(profilePicture)
        );

        Toast.show({
          type: "success",
          text1: res.data.message,
        });
      }
    } catch (error) {
      console.log("Image upload error:", error.message);

      Toast.show({
        type: "error",
        text1:
          error.response?.data?.message ||
          "Image upload failed",
      });
    }
  };


  /* Logout Handler */

  const logoutHandler = async () => {
    try {
      const res = await axios.post(
        `${BASE_URL}/logout`,
        {},
        {
          withCredentials: true,
        }
      );

      if (res.data.success) {
        await signOutLocally();

        Toast.show({
          type: "success",
          text1: res.data.message,
        });

      }
    } catch (error) {
      console.log("Logout error:", error.message);
    }
  };


  /* Change Password */

  const ChangePasswordHandler = async () => {
    try {
      const res = await axios.patch(
        `${BASE_URL}/change-password`,
        { password },
        {
          withCredentials: true,
        }
      );

      if (res.data.success) {
        dispatch(updateUser(res.data.user));

        Toast.show({
          type: "success",
          text1: res.data.message,
        });

        setSelectedPassword(false);
        setPassword("");
        setShowPass(false);
      }
    } catch (error) {
      Toast.show({
        type: "error",
        text1:
          error.response?.data?.message ||
          "Password update failed",
      });
    }
  };


  /* Change Email */

  const ChangeEmailHandler = async () => {
    try {
      const res = await axios.patch(
        `${BASE_URL}/change-email`,
        { email },
        {
          withCredentials: true,
        }
      );

      if (res.data.success) {
        dispatch(updateUser(res.data.user));

        Toast.show({
          type: "success",
          text1: res.data.message,
        });

        setSelectedEmail(false);
        setEmail("");
      }
    } catch (error) {
      Toast.show({
        type: "error",
        text1:
          error.response?.data?.message ||
          "Email update failed",
      });
    }
  };


  /* User Information */

  const employeeId = user?.employeeId
    ? `MGR-${user.employeeId.split("-")[1]}`
    : "N/A";

  const date = new Date(user?.joiningDate);

  const joiningDate = Number.isNaN(date.getTime())
    ? "N/A"
    : date.toLocaleDateString("en-GB");


  return (
    <ImageBackground
      source={require("../assets/ManagerMobile.jpg")}
      resizeMode="cover"
      style={styles.background}
    >
<View className="mt-14 flex-1">
  
      <SideBar  />

      <ScreenScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContainer}
        style={{flex:1}}
      >

        {/* Page Header */}

        <View className="mb-4">

          <Text className="text-4xl font-bold text-cyan-500">
            My Profile
          </Text>

          <Text className="text-white mt-1">
            View and manage your personal information.
          </Text>

        </View>


        {/* Profile Card */}

        <GlassView
          blur="lg"
          className="rounded-xl bg-white/5 border border-slate-600 p-4 mb-4"
        >

          <View className="items-center">

            <View style={styles.imageContainer}>

              <Image
                source={
                  image || user?.profilePicture
                    ? {
                        uri: image || user.profilePicture,
                      }
                    : require("../assets/User.png")
                }
                resizeMode="cover"
                style={styles.profileImage}
              />

              <TouchableOpacity
                onPress={ImageHandler}
                style={styles.cameraButton}
              >
                <FontAwesome6
                  name="camera"
                  size={22}
                  color="#ffffff"
                  iconStyle="solid"
                />
              </TouchableOpacity>

            </View>


            <Text className="text-3xl font-bold text-cyan-500 text-center mt-3">
              {user?.name} {user?.lastName}
            </Text>

            <View className="bg-green-600 px-3 py-1 rounded-xl mt-2">

              <Text className="font-semibold text-white">
                Manager
              </Text>

            </View>

            <Text className="text-gray-300 font-bold mt-3">
              {employeeId}
            </Text>

            <Text className="text-white font-semibold text-center mt-3">
              {user?.Bio}
            </Text>

          </View>

        </GlassView>


        {/* Personal Information */}

        <GlassView
          blur="lg"
          className="border bg-white/5 border-slate-600 rounded-xl p-3 mb-4"
        >

          <View className="flex-row items-center gap-2 mb-4">

            <SectionHeading
              icon="user"
              title="Personal Information"
            />

            <TouchableOpacity
              onPress={() =>
                navigation.navigate("edite-profile")
              }
              className="bg-green-800 rounded-lg px-2 py-2 flex-row items-center gap-1"
            >

              <FontAwesome6
                name="pen-to-square"
                size={14}
                color="#ffffff"
                iconStyle="solid"
              />

              <Text className="text-white font-semibold text-xs">
                Edit Profile
              </Text>

            </TouchableOpacity>

          </View>


          <View className="gap-3">

            <InformationRow
              label="Full Name"
              value={`${user?.name || ""} ${user?.lastName || ""}`}
            />

            <InformationRow
              label="Gender"
              value={user?.gender || "Male"}
            />

            <InformationRow
              label="Address"
              value={user?.address}
            />

            <InformationRow
              label="Phone Number"
              value={user?.phone}
            />

            <InformationRow
              label="Email"
              value={user?.email}
            />

            <InformationRow
              label="Date of birth"
              value="15 Jun. 1999"
            />

          </View>

        </GlassView>


        {/* Professional Information */}

        <GlassView
          blur="lg"
          className="border bg-white/5 border-slate-600 rounded-xl p-3 mb-4"
        >

          <View className="mb-4">

            <SectionHeading
              icon="briefcase"
              title="Professional Information"
            />

          </View>

          <View className="gap-3">

            <InformationRow
              label="EmployeeId"
              value={employeeId}
            />

            <InformationRow
              label="Joining Date"
              value={joiningDate}
            />

            <InformationRow
              label="Department"
              value="IT"
            />

            <InformationRow
              label="Designation"
              value={user?.designation}
            />

            <InformationRow
              label="Reporting To"
              value="Admin"
              color="#2563eb"
            />

          </View>

        </GlassView>


        {/* Account and Security */}

        <GlassView
          blur="lg"
          className="border bg-white/5 border-slate-600 rounded-xl p-4 mb-8"
        >

          <SectionHeading
            icon="shield-halved"
            title="Account & Security"
          />

          <View className="gap-4 mt-5 ">

            <TouchableOpacity
              onPress={() => setSelectedPassword(true)}
              className="bg-blue-600 rounded-xl py-3 flex-row items-center justify-center gap-2"
            >

              <FontAwesome6
                name="lock"
                size={17}
                color="#ffffff"
                iconStyle="solid"
              />

              <Text className="text-white font-bold">
                Change Password
              </Text>

            </TouchableOpacity>


            <TouchableOpacity
              onPress={() => setSelectedEmail(true)}
              className="bg-teal-600 rounded-xl py-3 flex-row items-center justify-center gap-2"
            >

              <FontAwesome6
                name="envelope"
                size={18}
                color="#ffffff"
                iconStyle="solid"
              />

              <Text className="text-white font-bold">
                Change Email
              </Text>

            </TouchableOpacity>


            <ManageDevices />

            <TouchableOpacity
              onPress={logoutHandler}
              className="bg-violet-600 rounded-xl py-3 flex-row items-center justify-center gap-2 "
            >

              <FontAwesome6
                name="right-from-bracket"
                size={18}
                color="#ffffff"
                iconStyle="solid"
              />

              <Text className="text-white font-bold">
                Logout
              </Text>

            </TouchableOpacity>

          </View>

        </GlassView>

      </ScreenScrollView>
</View>


      {/* Change Password Modal */}

      <Modal
        visible={selectedPassword}
        transparent
        animationType="none"
        onRequestClose={() =>
          setSelectedPassword(false)
        }
      >

        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.modalOverlay}
        >

          <View className="w-full bg-slate-800 border border-slate-600 rounded-xl p-5 gap-5">

            <View className="border border-slate-500 rounded-xl flex-row items-center px-3">

              <TextInput
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPass}
                autoCapitalize="none"
                placeholder="Enter new password"
                placeholderTextColor="#9ca3af"
                className="flex-1 text-white font-bold py-3"
              />

              <TouchableOpacity
                onPress={() => setShowPass((prev) => !prev)}
              >

                <FontAwesome6
                  name={showPass ? "eye-slash" : "eye"}
                  size={19}
                  color="#ffffff"
                  iconStyle="solid"
                />

              </TouchableOpacity>

            </View>


            <View className="flex-row gap-3">

              <TouchableOpacity
                onPress={() => setSelectedPassword(false)}
                className="flex-1 bg-slate-700 border border-gray-500 rounded-xl py-3 items-center"
              >

                <Text className="text-gray-200 font-semibold text-center">
                  Cancel Changes
                </Text>

              </TouchableOpacity>

              <TouchableOpacity
                onPress={ChangePasswordHandler}
                className="flex-1 bg-blue-500 border border-blue-400 rounded-xl py-3 items-center"
              >

                <Text className="text-white font-semibold text-center">
                  Update Password
                </Text>

              </TouchableOpacity>

            </View>

          </View>

        </KeyboardAvoidingView>

      </Modal>


      {/* Change Email Modal */}

      <Modal
        visible={selectedEmail}
        transparent
        animationType="none"
        onRequestClose={() => setSelectedEmail(false)}
      >

        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.modalOverlay}
        >

          <View className="w-full bg-slate-800 border border-slate-600 rounded-xl p-5 gap-5">

            <TextInput
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholder="Enter new email address"
              placeholderTextColor="#9ca3af"
              className="border border-slate-500 rounded-xl px-3 py-3 font-bold text-white"
            />

            <View className="flex-row gap-3">

              <TouchableOpacity
                onPress={() => setSelectedEmail(false)}
                className="flex-1 bg-slate-700 border border-gray-500 rounded-xl py-3 items-center"
              >

                <Text className="text-gray-200 font-semibold text-center">
                  Cancel Changes
                </Text>

              </TouchableOpacity>

              <TouchableOpacity
                onPress={ChangeEmailHandler}
                className="flex-1 bg-blue-500 border border-blue-400 rounded-xl py-3 items-center"
              >

                <Text className="text-white font-semibold text-center">
                  Update Email
                </Text>

              </TouchableOpacity>

            </View>

          </View>

        </KeyboardAvoidingView>

      </Modal>

    </ImageBackground>
  );
};


const styles = StyleSheet.create({

  background: {
    flex: 1,
    backgroundColor: "#020617",
  },

  scrollContainer: {
    padding: 12,
    paddingBottom: 24,
  },

  imageContainer: {
    position: "relative",
    width: 140,
    height: 140,
  },

  profileImage: {
    width: 140,
    height: 140,
    borderRadius: 70,
  },

  cameraButton: {
    position: "absolute",
    bottom: 4,
    right: 0,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#334155",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#64748b",
  },

  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    padding: 16,
    backgroundColor: "rgba(0,0,0,0.65)",
  },

});

export default MyProfileComponent;
