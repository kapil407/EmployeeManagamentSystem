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
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from "react-native";

import { FontAwesome6 } from "@react-native-vector-icons/fontawesome6";
import { launchImageLibrary } from "react-native-image-picker";
import { useNavigation } from "@react-navigation/native";
import { useDispatch, useSelector } from "react-redux";

import EmployeeSideBar from "./EmployeeSideBar";
import axios from "axios";
import Toast from "react-native-toast-message";

import {
  updateEmployee,
  updateEmployeeProfileImage,
} from "../redux/EmployeeSlice";


const BASE_URL = API_END_POINT;

const EmpProfile = () => {
  const dispatch = useDispatch();
  const navigate = useNavigation();

  const emp = useSelector((store) => store.employee.employee);

  const [imageLoading, setImageLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [selectEmail, setSelectEmail] = useState(false);
  const [password, setPassword] = useState("");
  const [selectPassword, setSelectPassword] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Update Profile Picture

  const ProfileHandler = async () => {
    try {
      const result = await launchImageLibrary({
        mediaType: "photo",
        selectionLimit: 1,
      });

      if (result.didCancel) return;

      if (result.errorCode) {
        throw new Error(result.errorMessage || result.errorCode);
      }

      const file = result.assets?.[0];

      if (!file?.uri) return;

      setImageLoading(true);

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
        dispatch(
          updateEmployeeProfileImage(
            res.data.user?.profilePicture
          )
        );

        Toast.show({
          type: "success",
          text1: res.data.message,
        });
      }
    } catch (error) {
      console.log("Profile image error", error.message);

      Toast.show({
        type: "error",
        text1: "Unable to update profile picture",
      });
    } finally {
      setImageLoading(false);
    }
  };

  // Logout

  const LogOutHandler = async () => {
    try {
      const res = await axios.post(
        `${BASE_URL}/logout`,
        {},
        { withCredentials: true }
      );

      if (res.data.success) {
        await signOutLocally();

        Toast.show({
          type: "success",
          text1: res.data.message,
        });
      }
    } catch (error) {
      console.log("Logout error", error.message);
    }
  };

  // Change Email

  const ChangeEmailHandler = async () => {
    try {
      const res = await axios.patch(
        `${BASE_URL}/change-email`,
        { email },
        { withCredentials: true }
      );

      if (res.data.success) {
        dispatch(updateEmployee(res.data.user));

        setSelectEmail(false);
        setEmail("");

        Toast.show({
          type: "success",
          text1: res.data.message,
        });
      }
    } catch (error) {
      Toast.show({
        type: "error",
        text1:
          error.response?.data?.message ||
          "Unable to change email",
      });
    }
  };

  // Change Password

  const ChangePasswordHandler = async () => {
    try {
      const res = await axios.patch(
        `${BASE_URL}/change-password`,
        { password },
        { withCredentials: true }
      );

      if (res.data.success) {
        dispatch(updateEmployee(res.data.user));

        setSelectPassword(false);
        setPassword("");
        setShowPassword(false);

        Toast.show({
          type: "success",
          text1: res.data.message,
        });
      }
    } catch (error) {
      Toast.show({
        type: "error",
        text1:
          error.response?.data?.message ||
          "Unable to change password",
      });
    }
  };

  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "N/A";

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  return (
    <ImageBackground
      source={require("../assets/empProfile1.png")}
      resizeMode="cover"
      style={styles.background}
    >
      <EmployeeSideBar />

      <ScreenScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContainer}
      >
        <View className="bg-white/5 rounded-xl border border-slate-700 p-3">

          {/* Header */}

          <View className="flex-row justify-between items-start gap-2">

            <View className="flex-1">
              <Text className="text-white text-3xl font-bold">
                My Profile
              </Text>

              <Text className="text-slate-400 text-sm mt-1">
                Manage your personal information and account security
              </Text>
            </View>

            <TouchableOpacity
              onPress={() => navigate.navigate("edite-profile")}
              className="bg-blue-600 border border-slate-600 rounded-xl px-4 py-2 flex-row items-center gap-2"
            >
              <FontAwesome6
                name="pen-to-square"
                iconStyle="solid"
                size={15}
                color="#ffffff"
              />

              <Text className="text-white font-bold">
                Edite
              </Text>
            </TouchableOpacity>

          </View>

          {/* Profile Card */}

          <View className="bg-slate-900/30 border border-slate-700 rounded-xl p-4 mt-4 items-center">

            <View style={styles.profileImageContainer}>

              {imageLoading ? (
                <View style={styles.imageLoader}>
                  <ActivityIndicator
                    size="large"
                    color="#22d3ee"
                  />
                </View>
              ) : (
                <Image
                  source={
                    emp?.profilePicture
                      ? { uri: emp.profilePicture }
                      : require("../assets/User.png")
                  }
                  style={styles.profileImage}
                  resizeMode="cover"
                />
              )}

              <TouchableOpacity
                onPress={ProfileHandler}
                disabled={imageLoading}
                style={styles.cameraButton}
              >
                <FontAwesome6
                  name="camera"
                  iconStyle="solid"
                  size={22}
                  color="#cbd5e1"
                />
              </TouchableOpacity>

            </View>

            <Text className="text-3xl font-bold text-cyan-400 text-center mt-4">
              {emp?.name} {emp?.lastName}
            </Text>

            <View className="bg-green-200 border border-green-800 rounded-xl px-3 py-1 mt-2">
              <Text className="text-green-800 font-bold">
                {emp?.role}
              </Text>
            </View>

            <Text className="text-white font-bold mt-2">
              {emp?.designation}
            </Text>

            <Text className="text-white font-bold mt-2">
              <Text className="text-cyan-400">EMP</Text>
              {" - "}
              {emp?.employeeId?.split("-")[1]}
            </Text>

            <Text className="text-white font-bold mt-3 text-center">
              <Text className="text-cyan-400">Bio</Text>
              {": "}
              {emp?.Bio || "N/A"}
            </Text>

          </View>

          {/* Personal Information */}

          <View className="bg-slate-900/30 rounded-xl p-3 mt-4">

            <SectionHeading
              icon="user"
              title="Personal Information"
            />

            <InformationRow
              icon="user"
              color="#60a5fa"
              label="Full Name"
              value={`${emp?.name || ""} ${emp?.lastName || ""}`.trim()}
            />

            <InformationRow
              icon="venus-mars"
              color="#f472b6"
              label="Gender"
              value={emp?.gender}
            />

            <InformationRow
              icon="cake-candles"
              color="#c084fc"
              label="Date Of Birth"
              value={formatDate(emp?.dateOfBirth)}
            />

            <InformationRow
              icon="phone"
              color="#4ade80"
              label="Phone Number"
              value={emp?.phone ? `+91 ${emp.phone}` : "N/A"}
            />

            <InformationRow
              icon="envelope"
              color="#22d3ee"
              label="Email"
              value={emp?.email}
            />

            <InformationRow
              icon="location-dot"
              color="#fb923c"
              label="Address"
              value={emp?.address}
            />

          </View>

          {/* Professional Information */}

          <View className="bg-slate-900/30 rounded-xl p-3 mt-4">

            <SectionHeading
              icon="briefcase"
              title="Professional Information"
            />

            <InformationRow
              icon="id-badge"
              color="#60a5fa"
              label="EmployeeId"
              value={
                emp?.employeeId
                  ? `EMP-${emp.employeeId.split("-")[1]}`
                  : "N/A"
              }
            />

            <InformationRow
              icon="building"
              color="#c084fc"
              label="Department"
              value={emp?.departmentName}
            />

            <InformationRow
              icon="briefcase"
              color="#22d3ee"
              label="Designation"
              value={emp?.designation}
            />

            <InformationRow
              icon="calendar-days"
              color="#4ade80"
              label="Joining date"
              value={formatDate(emp?.joiningDate)}
            />

            <InformationRow
              icon="user-tie"
              color="#facc15"
              label="Manager Name"
              value={emp?.managerName}
            />

            <InformationRow
              icon="clock"
              color="#fb923c"
              label="Work Type"
              value={emp?.employmentType}
            />

          </View>

          {/* Account & Security */}

          <View className="bg-slate-900/30 rounded-xl p-3 mt-4">

            <View className="flex-row items-center gap-3 mb-4">

              <View className="bg-red-300 p-3 rounded-xl">
                <FontAwesome6
                  name="shield-halved"
                  iconStyle="solid"
                  size={22}
                  color="#dc2626"
                />
              </View>

              <Text className="text-xl font-bold text-blue-400">
                Account & Security
              </Text>

            </View>

            <SecurityCard
              icon="envelope"
              title="Change Email"
              description="Update your email address"
              color="#60a5fa"
              backgroundColor="rgba(59,130,246,0.15)"
              onPress={() => setSelectEmail(true)}
            />

            <SecurityCard
              icon="lock"
              title="Change Password"
              description="Update your password"
              color="#60a5fa"
              backgroundColor="rgba(59,130,246,0.15)"
              onPress={() => setSelectPassword(true)}
            />

            <ManageDevices>
              {open => (
                <SecurityCard
                  icon="desktop"
                  title="Manage devices"
                  description="Review active sessions"
                  color="#60a5fa"
                  backgroundColor="rgba(59,130,246,0.15)"
                  onPress={open}
                />
              )}
            </ManageDevices>

            <SecurityCard
              icon="right-from-bracket"
              title="Logout"
              description="Sign Out from this device"
              color="#f87171"
              backgroundColor="rgba(239,68,68,0.19)"
              onPress={LogOutHandler}
            />

          </View>

        </View>
      </ScreenScrollView>

      {/* Change Email Modal */}

      <Modal
        visible={selectEmail}
        transparent
        animationType="none"
        onRequestClose={() => setSelectEmail(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.modalOverlay}
        >
          <View style={styles.modalCard}>

            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setSelectEmail(false)}
            >
              <FontAwesome6
                name="xmark"
                iconStyle="solid"
                size={24}
                color="#94a3b8"
              />
            </TouchableOpacity>

            <Text className="text-xl font-bold text-center text-white mt-4">
              Update Email Address
            </Text>

            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="Enter your new email"
              placeholderTextColor="#94a3b8"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              style={styles.modalInput}
            />

            <TouchableOpacity
              onPress={ChangeEmailHandler}
              className="bg-green-600 rounded-xl px-5 py-3 self-center"
            >
              <Text className="text-white font-bold">
                Save Changes
              </Text>
            </TouchableOpacity>

          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Change Password Modal */}

      <Modal
        visible={selectPassword}
        transparent
        animationType="none"
        onRequestClose={() => {
          setSelectPassword(false);
          setShowPassword(false);
        }}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.modalOverlay}
        >
          <View style={styles.modalCard}>

            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => {
                setSelectPassword(false);
                setShowPassword(false);
              }}
            >
              <FontAwesome6
                name="xmark"
                iconStyle="solid"
                size={24}
                color="#94a3b8"
              />
            </TouchableOpacity>

            <Text className="text-xl font-bold text-white text-center mt-4">
              Update Password
            </Text>

            <View style={styles.passwordInputContainer}>

              <TextInput
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                placeholder="Enter your new password"
                placeholderTextColor="#94a3b8"
                autoCapitalize="none"
                autoCorrect={false}
                style={styles.passwordInput}
              />

              <TouchableOpacity
                onPress={() => setShowPassword((prev) => !prev)}
                className="p-3"
              >
                <FontAwesome6
                  name={showPassword ? "eye-slash" : "eye"}
                  iconStyle="solid"
                  size={20}
                  color="#94a3b8"
                />
              </TouchableOpacity>

            </View>

            <TouchableOpacity
              onPress={ChangePasswordHandler}
              className="bg-green-600 rounded-xl px-5 py-3 self-center"
            >
              <Text className="text-white font-bold">
                Save Changes
              </Text>
            </TouchableOpacity>

          </View>
        </KeyboardAvoidingView>
      </Modal>

    </ImageBackground>
  );
};

// Section Heading

const SectionHeading = ({ icon, title }) => (
  <View className="flex-row items-center gap-2 mb-4">

    <FontAwesome6
      name={icon}
      iconStyle="solid"
      size={20}
      color="#60a5fa"
    />

    <Text className="text-xl font-bold text-blue-400 flex-1">
      {title}
    </Text>

  </View>
);

// Information Row

const InformationRow = ({ icon, color, label, value }) => (
  <View style={styles.informationRow}>

    <View style={styles.informationLabel}>

      <FontAwesome6
        name={icon}
        iconStyle="solid"
        size={16}
        color={color}
      />

      <Text className="text-slate-300 font-bold flex-1 text-sm">
        {label}
      </Text>

    </View>

    <Text style={styles.informationValue}>
      {value || "N/A"}
    </Text>

  </View>
);

// Account Security Card

const SecurityCard = ({
  icon,
  title,
  description,
  color,
  backgroundColor,
  onPress,
}) => (
  <TouchableOpacity
    onPress={onPress}
    className="flex-row items-center gap-3 border border-slate-700 bg-white/5 rounded-xl p-3 mb-3"
  >

    <View
      style={[
        styles.securityIcon,
        { backgroundColor },
      ]}
    >
      <FontAwesome6
        name={icon}
        iconStyle="solid"
        size={25}
        color={color}
      />
    </View>

    <View className="flex-1">

      <Text className="text-white font-bold text-lg">
        {title}
      </Text>

      <Text className="text-slate-300 text-xs mt-1">
        {description}
      </Text>

    </View>

  </TouchableOpacity>
);

const styles = StyleSheet.create({
  background: {
    flex: 1,
    backgroundColor: "#020617",
  },

  scrollContainer: {
    padding: 8,
    paddingBottom: 30,
  },

  profileImageContainer: {
    width: 150,
    height: 150,
    position: "relative",
  },

  profileImage: {
    width: 150,
    height: 150,
    borderRadius: 75,
    borderWidth: 1,
    borderColor: "#cbd5e1",
  },

  imageLoader: {
    width: 150,
    height: 150,
    borderRadius: 75,
    borderWidth: 2,
    borderColor: "#64748b",
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },

  cameraButton: {
    position: "absolute",
    right: 0,
    bottom: 5,
    backgroundColor: "#334155",
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#64748b",
  },

  informationRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: 11,
    gap: 12,
  },

  informationLabel: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  informationValue: {
    flex: 1,
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "600",
    textAlign: "right",
  },

  securityIcon: {
    width: 50,
    height: 50,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.65)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  modalCard: {
    width: "100%",
    backgroundColor: "#1e293b",
    borderWidth: 1,
    borderColor: "#64748b",
    borderRadius: 12,
    padding: 20,
    position: "relative",
  },

  closeButton: {
    position: "absolute",
    right: 12,
    top: 10,
    padding: 4,
  },

  modalInput: {
    borderWidth: 1,
    borderColor: "#64748b",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 14,
    color: "#ffffff",
    fontWeight: "bold",
    marginVertical: 25,
  },

  passwordInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#64748b",
    borderRadius: 12,
    marginVertical: 25,
  },

  passwordInput: {
    flex: 1,
    color: "#ffffff",
    paddingHorizontal: 12,
    paddingVertical: 14,
    fontWeight: "bold",
  },
});

export default EmpProfile;