
import React, { useState } from "react";

import {
  View,
  Text,
  Image,
  ImageBackground,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from "react-native";

import { FontAwesome6 } from "@react-native-vector-icons/fontawesome6";
import { launchImageLibrary } from "react-native-image-picker";

import { useNavigation } from "@react-navigation/native";
import { useDispatch, useSelector } from "react-redux";

import axios from "axios";
import Toast from "react-native-toast-message";

import NavBarHandler from "../Home/PrivateNavbar.jsx";
import GlassView from "../Components/GlassView.jsx";

import {
  clearUser,
  updateUserProfileImage,
} from "../redux/UserSlice.js";

import { clearManager } from "../redux/ManagerSlice.js";
import { clearDepartment } from "../redux/DepartmentSlice.js";


/* Information Row */

const InformationRow = ({
  icon,
  iconColor,
  label,
  value,
  labelColor = "#94a3b8",
}) => {

  return (

    <View className="flex-row items-start justify-between gap-3 py-2">

      <View style={styles.infoLabel}>

        <FontAwesome6
          name={icon}
          size={16}
          color={iconColor}
          iconStyle="solid"
        />

        <Text
          className="font-semibold flex-1"
          style={{ color: labelColor }}
        >
          {label}
        </Text>

      </View>

      <Text className="flex-1 text-white font-semibold text-right">

        {value ?? ""}

      </Text>

    </View>

  );

};


/* Section Heading */

const SectionHeading = ({
  title,
  icon,
  iconBackground,
}) => {

  return (

    <View className="flex-row items-center gap-3 flex-1">

      <View
        style={[
          styles.headingIcon,
          { backgroundColor: iconBackground },
        ]}
      >

        <FontAwesome6
          name={icon}
          size={20}
          color="#ffffff"
          iconStyle="solid"
        />

      </View>

      <Text className="text-xl font-bold text-white flex-1">

        {title}

      </Text>

    </View>

  );

};


/* Admin Profile */

const AdminProfile = () => {

  const dispatch = useDispatch();
  const navigation = useNavigation();

  const [showPass, setShowPass] = useState(false);
  const [selected, setSelected] = useState(false);

  const [imageLoading, setImageLoading] =
    useState(false);

  const { user } = useSelector(
    (store) => store.user
  );


  /* Change Profile Image */

 const ProfileImageHandler = async () => {
  if (imageLoading) return;

  try {
    const result = await launchImageLibrary({
      mediaType: "photo",
      selectionLimit: 1,
      quality: 0.8,
    });

    if (result.didCancel) return;

    if (result.errorCode) {
      throw new Error(
        result.errorMessage || "Image selection failed"
      );
    }

    const file = result.assets?.[0];

    console.log("Selected Image:", file);

    if (!file?.uri) {
      throw new Error("Image URI not found");
    }

    setImageLoading(true);

    const formData = new FormData();

    formData.append("image", {
      uri: file.uri,
      name: file.fileName || "profile.jpg",
      type: file.type || "image/jpeg",
    });

    const res = await axios.patch(
      "http://10.0.2.2:5200/change-profileImage",
      formData,
      {
        withCredentials: true,
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    console.log("Upload Response:", res.data);

    if (res.data.success) {
      const profilePicture =
        res.data?.user?.profilePicture;

      console.log("New Profile Image:", profilePicture);

      if (!profilePicture) {
        throw new Error(
          "Profile picture URL missing in backend response"
        );
      }

      dispatch(
        updateUserProfileImage(profilePicture)
      );

      Toast.show({
        type: "success",
        text1: res.data.message || "Profile image updated",
      });
    } else {
      throw new Error(
        res.data.message || "Image upload failed"
      );
    }

  } catch (error) {

    console.log("Error Message:", error.message);

    console.log("Status Code:", error.response?.status);

    console.log("Backend Error:", error.response?.data);

    Toast.show({
      type: "error",
      text1:
        error.response?.data?.message ||
        error.message ||
        "Unable to update profile image",
    });

  } finally {
    setImageLoading(false);
  }
};

  /* Logout Handler */

  const LogoutHandler = async () => {

    try {

      const res = await axios.post(
        "http://10.0.2.2:5200/logout",
        {},
        {
          withCredentials: true,
        }
      );

      if (res.data.success) {

        dispatch(clearUser());
        dispatch(clearManager());
        dispatch(clearDepartment());

        Toast.show({
          type: "success",
          text1: res.data.message,
        });

        navigation.reset({
          index: 0,
          routes: [{ name: "Home" }],
        });

      }

    } catch (error) {

      console.log(
        "Logout error:",
        error.message
      );

      Toast.show({
        type: "error",
        text1:
          error.response?.data?.error ||
          "Something went wrong",
      });

    }

  };


  return (

    <ImageBackground
      source={require("../assets/AdminMobile.jpg")}
      resizeMode="cover"
      style={styles.background}
    >

      {/* Private Navbar */}

      <NavBarHandler />


      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContainer}
      >

        {/* Page Header */}

        <View className="gap-2 px-2 mb-2">

          <Text className="text-2xl font-bold text-cyan-500">

            Admin Profile

          </Text>

          <Text className="text-gray-400">

            Manage your account information

          </Text>


          {/* Breadcrumb */}

          <View className="flex-row items-center gap-2 self-end">

            <FontAwesome6
              name="house"
              size={14}
              color="#ffffff"
              iconStyle="solid"
            />

            <Text className="text-white">
              Dashboard
            </Text>

            <FontAwesome6
              name="chevron-right"
              size={12}
              color="#ffffff"
              iconStyle="solid"
            />

            <Text className="text-white">
              Admin Profile
            </Text>

          </View>

        </View>


        {/* Admin Profile Card */}

        <GlassView
          blur="xs"
          className="w-full bg-white/5 rounded-lg px-4 py-7"
        >

          <View className="items-center gap-3">


            {/* Profile Image */}

            <View style={styles.imageContainer}>

              <Image className=""
                source={
                  user?.profilePicture
                    ? {
                        uri: user.profilePicture,
                      }
                    : require("../assets/User.png")
                }
                resizeMode="cover"
                style={[
                  styles.profilePicture,
                  {
                    opacity: imageLoading ? 0 : 1,
                  },
                ]}
              />


              {/* Image Loading */}

              {imageLoading && (

                <View style={styles.imageLoader}>

                  <ActivityIndicator
                    size="large"
                    color="#38bdf8"
                  />

                </View>

              )}


              {/* Change Profile Picture */}

              <TouchableOpacity
                onPress={ProfileImageHandler}
                disabled={imageLoading}
                style={styles.cameraButton}
              >

                <FontAwesome6
                  name="camera"
                  size={35}
                  color="#475569"
                  iconStyle="solid"
                />

              </TouchableOpacity>

            </View>


            {/* Admin Role */}

            <View className="flex-row items-center gap-2">

              <FontAwesome6
                name="user-shield"
                size={20}
                color="#ffffff"
                iconStyle="solid"
              />

              <Text className="font-bold text-white">

                Admin

              </Text>

            </View>


            {/* Admin Name */}

            <Text className="text-3xl font-bold text-cyan-400 text-center">

              {user?.name} {user?.lastName}

            </Text>


            <Text className="text-lg font-bold text-gray-400">

              System Administrator

            </Text>


            {/* Bio */}

            <Text className="font-bold text-white text-center">

              {user?.Bio}

            </Text>


            {/* Edit Profile */}

            <TouchableOpacity
              onPress={() =>
                navigation.navigate("edite-profile")
              }
              className="flex-row items-center gap-2 border border-slate-600 px-4 py-2 rounded-xl bg-blue-800 mt-2"
            >

              <FontAwesome6
                name="pen-to-square"
                size={16}
                color="#ffffff"
                iconStyle="solid"
              />

              <Text className="font-semibold text-white">

                Edit Profile

              </Text>

            </TouchableOpacity>

          </View>

        </GlassView>


        {/* Personal Information */}

        <GlassView
          blur="xl"
          className="w-full bg-white/5 rounded-lg px-4 py-3"
        >

          <SectionHeading
            title="Personal information"
            icon="user"
            iconBackground="#60a5fa"
          />

          <View className="mt-3 gap-2">

            <InformationRow
              icon="user"
              iconColor="#60a5fa"
              label="Full Name"
              value={`${user?.name || ""} ${user?.lastName || ""}`}
            />

            <InformationRow
              icon="envelope"
              iconColor="#22d3ee"
              label="Email"
              value={user?.email}
            />

            <InformationRow
              icon="venus-mars"
              iconColor="#c084fc"
              label="Gender"
              value={user?.gender}
            />

            <InformationRow
              icon="phone"
              iconColor="#34d399"
              label="Phone Number"
              value={
                user?.phone
                  ? `+91 ${user.phone}`
                  : ""
              }
            />

            <InformationRow
              icon="address-book"
              iconColor="#fbbf24"
              label="Address"
              value={user?.address}
            />

          </View>

        </GlassView>


        {/* Account Status */}

        <GlassView
          blur="xl"
          className="w-full bg-white/5 rounded-lg px-4 py-3"
        >

          <View className="flex-row items-center justify-between gap-2">

            <SectionHeading
              title="Account Status"
              icon="shield-halved"
              iconBackground="#34d399"
            />


            {/* Active Status */}

            <View className="flex-row items-center gap-1 border border-slate-800 px-3 py-1 rounded-xl bg-green-500">

              <FontAwesome6
                name="circle"
                size={10}
                color="#14532d"
                iconStyle="solid"
              />

              <Text className="font-bold text-green-900">

                Active

              </Text>

            </View>

          </View>


          {/* Account Information */}

          <View className="mt-3 gap-2">

            <InformationRow
              icon="id-card"
              iconColor="#60a5fa"
              label="EmployeeId"
              labelColor="#cbd5e1"
              value={
                user?.employeeId
                  ? `ADM-${user.employeeId.split("-")[1]}`
                  : ""
              }
            />

            <InformationRow
              icon="building"
              iconColor="#c084fc"
              label="Role"
              labelColor="#cbd5e1"
              value={user?.role}
            />

            <InformationRow
              icon="calendar-days"
              iconColor="#22d3ee"
              label="Joining Date"
              labelColor="#cbd5e1"
              value="15 Sep 2026"
            />

            <InformationRow
              icon="envelope"
              iconColor="#34d399"
              label="Account created"
              labelColor="#cbd5e1"
              value="02 Oct 2026"
            />

            <InformationRow
              icon="right-to-bracket"
              iconColor="#fbbf24"
              label="Last login"
              labelColor="#fcd34d"
              value="03 Oct 2026"
            />

          </View>


          {/* Account Actions */}

          <View className="gap-3 mt-4">


            {/* Change Password */}

            <TouchableOpacity
              onPress={() => setSelected(true)}
              className="flex-row items-center justify-center gap-2 border border-slate-600 bg-blue-400 rounded-xl px-3 py-3"
            >

              <FontAwesome6
                name="lock"
                size={16}
                color="#2563eb"
                iconStyle="solid"
              />

              <Text className="font-bold text-blue-600">

                Change password

              </Text>

            </TouchableOpacity>


            {/* Logout */}

            <TouchableOpacity
              onPress={LogoutHandler}
              className="flex-row items-center justify-center gap-2 border border-slate-600 bg-red-400 rounded-xl px-3 py-3"
            >

              <FontAwesome6
                name="right-from-bracket"
                size={16}
                color="#dc2626"
                iconStyle="solid"
              />

              <Text className="font-bold text-red-600">

                Logout

              </Text>

            </TouchableOpacity>


            {/* Logout From All Devices */}

            <TouchableOpacity
              className="flex-row items-center justify-center gap-2 border border-slate-600 bg-red-400 rounded-xl px-3 py-3"
            >

              <FontAwesome6
                name="right-from-bracket"
                size={16}
                color="#dc2626"
                iconStyle="solid"
              />

              <Text className="font-bold text-red-600">

                Logout from all devices

              </Text>

            </TouchableOpacity>

          </View>

        </GlassView>

      </ScrollView>


      {/* Change Password Popup */}

      {selected && (

        <GlassView
          blur="sm"
          style={styles.overlay}
        >

          <KeyboardAvoidingView
            behavior={
              Platform.OS === "ios"
                ? "padding"
                : undefined
            }
            className="w-full"
          >

            <View
              className="w-full rounded-xl px-4 py-8 items-center gap-4"
              style={styles.passwordCard}
            >


              {/* Close Button */}

              <TouchableOpacity
                onPress={() => setSelected(false)}
                style={styles.closeButton}
              >

                <FontAwesome6
                  name="xmark"
                  size={28}
                  color="rgba(255,255,255,0.35)"
                  iconStyle="solid"
                />

              </TouchableOpacity>


              {/* Password Input */}

              <View className="w-full flex-row items-center gap-3 border border-white/50 rounded-xl px-3 mt-5">

                <TextInput
                  secureTextEntry={!showPass}
                  placeholder="Enter new password"
                  placeholderTextColor="#9ca3af"
                  autoCapitalize="none"
                  className="flex-1 text-white font-bold py-3"
                />

                <TouchableOpacity
                  onPress={() =>
                    setShowPass((prev) => !prev)
                  }
                >

                  <FontAwesome6
                    name={
                      showPass
                        ? "eye-slash"
                        : "eye"
                    }
                    size={18}
                    color="#ffffff"
                    iconStyle="solid"
                  />

                </TouchableOpacity>

              </View>


              {/* Update Password Button */}

              <TouchableOpacity
                className="border border-blue-400 bg-blue-500 rounded-xl px-4 py-2 mt-4"
              >

                <Text className="font-bold text-white">

                  Update Password

                </Text>

              </TouchableOpacity>

            </View>

          </KeyboardAvoidingView>

        </GlassView>

      )}

    </ImageBackground>

  );

};


const styles = StyleSheet.create({

  background: {
    flex: 1,
  },

  scrollContainer: {
    padding: 12,
    paddingBottom: 24,
    gap: 12,
  },

  imageContainer: {
    width: 160,
    height: 176,
    position: "relative",
  },

  profilePicture: {
    width: 176,
    height: 176,
    borderRadius: 88,
    borderWidth: 4,
    borderColor: "#9ca3af",
  },

  imageLoader: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 88,
    backgroundColor: "#1e293b",
    alignItems: "center",
    justifyContent: "center",
  },

  cameraButton: {
    position: "absolute",
    bottom: 0,
    right: 0,
    zIndex: 5,
  },

  headingIcon: {
    width: 35,
    height: 35,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  infoLabel: {
    width: "44%",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 50,
    elevation: 50,
    justifyContent: "center",
    alignItems: "center",
    padding: 12,
  },

  passwordCard: {
    backgroundColor: "rgba(255,255,255,0.15)",
  },

  closeButton: {
    position: "absolute",
    right: 12,
    top: 12,
  },

});

export default AdminProfile;
