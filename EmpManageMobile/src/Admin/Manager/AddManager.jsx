import { ScreenScrollView } from '../../Components/ScreenScroll';
import { API_END_POINT } from "../../constants";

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

import DateTimePicker from "../../Components/CompatibleDateTimePicker";

import { useNavigation } from "@react-navigation/native";

import { useDispatch, useSelector } from "react-redux";

import Toast from "react-native-toast-message";

import axios from "axios";

import GlassView from "../../Components/GlassView.jsx";

import NavBarHandler from "../../Home/PrivateNavbar.jsx";

import { addManager } from "../../redux/ManagerSlice.js";


/* Glass Input Field */

const InputField = ({
  icon,
  value,
  onChangeText,
  placeholder,
  keyboardType = "default",
  secureTextEntry = false,
  autoCapitalize = "sentences",
}) => {
  return (
    <GlassView
      blur="lg"
      className="w-full border border-slate-600 rounded-xl px-3 py-3 flex-row items-center gap-4"
    >
      <FontAwesome6
        name={icon}
        size={25}
        color="#ffffff"
        iconStyle="solid"
      />

      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#9ca3af"
        keyboardType={keyboardType}
        secureTextEntry={secureTextEntry}
        autoCapitalize={autoCapitalize}
        className="flex-1 font-bold text-white"
        style={styles.input}
      />

    </GlassView>
  );
};


/* Glass Dropdown */

const DropdownField = ({
  icon,
  value,
  placeholder,
  options,
  isOpen,
  onToggle,
  onSelect,
}) => {

  const selectedOption = options.find(
    (option) => option.value === value
  );

  return (
    <GlassView
      blur="lg"
      className="w-full border border-slate-600 rounded-xl"
    >

      <TouchableOpacity
        onPress={onToggle}
        className="flex-row items-center gap-4 px-3 py-4"
      >

        {icon && (
          <FontAwesome6
            name={icon}
            size={25}
            color="#ffffff"
            iconStyle="solid"
          />
        )}

        <Text className="flex-1 font-bold text-white">
          {selectedOption?.label || placeholder}
        </Text>

        <FontAwesome6
          name={isOpen ? "chevron-up" : "chevron-down"}
          size={14}
          color="#ffffff"
          iconStyle="solid"
        />

      </TouchableOpacity>

      {isOpen && (
        <ScrollView
          nestedScrollEnabled
          keyboardShouldPersistTaps="handled"
          style={styles.dropdownList}
        >

          {options.map((option, index) => (

            <TouchableOpacity
              key={String(option.id || index)}
              onPress={() => onSelect(option.value)}
              className="border-t border-slate-600 px-3 py-3"
            >

              <Text className="text-white font-bold">
                {option.label}
              </Text>

            </TouchableOpacity>

          ))}

        </ScrollView>
      )}

    </GlassView>
  );
};


/* Section Header */

const SectionHeader = ({ icon, title, subtitle }) => {
  return (
    <View className="flex-row items-center gap-3 px-2 py-1">

      <View className="w-12 h-12 bg-blue-300 rounded-xl items-center justify-center">

        <FontAwesome6
          name={icon}
          size={25}
          color="#2563eb"
          iconStyle="solid"
        />

      </View>

      <View className="flex-1">

        <Text className="font-bold text-white">
          {title}
        </Text>

        <Text className="text-white">
          {subtitle}
        </Text>

      </View>

    </View>
  );
};


/* Add Manager */

const AddManager = () => {

  const Departments = useSelector(
    (store) => store.department.department
  );

  const dispatch = useDispatch();

  const navigation = useNavigation();


  /* Form States */

  const [department, setDepartmentName] = useState("");

  const [employmentType, setEmploymentType] = useState("");

  const [firstName, setFirstName] = useState("");

  const [lastName, setLastName] = useState("");

  const [phoneNumber, setPhoneNumber] = useState("");

  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");

  const [joiningDate, setJoiningDate] = useState("");

  const [designation, setDesignation] = useState("");

  const [salary, setSalary] = useState("");

  const [role, setRole] = useState("");

  const [gender, setGender] = useState("");


  /* Dropdown States */

  const [openDropdown, setOpenDropdown] = useState("");

  const [showDatePicker, setShowDatePicker] = useState(false);


  const toggleDropdown = (name) => {

    setOpenDropdown((prev) =>
      prev === name ? "" : name
    );

  };


  /* Department Options */

  const departmentOptions = (
    Array.isArray(Departments) ? Departments : []
  ).map((dept) => ({
    id: dept?._id,
    label: dept?.departmentName,
    value: dept?.departmentName,
  }));


  /* Gender Options */

  const genderOptions = [
    { label: "Male", value: "Male" },
    { label: "Female", value: "Female" },
    { label: "Other", value: "Other" },
  ];


  /* Employment Type Options */

  const employmentOptions = [
    { label: "Full-time", value: "FULL_TIME" },
    { label: "Part-time", value: "PART_TIME" },
    { label: "Intern", value: "INTERN" },
    { label: "Contract", value: "CONTRACT" },
  ];


  /* Joining Date Handler */

  const handleDateChange = (event, selectedDate) => {

    setShowDatePicker(false);

    if (event.type !== "set" || !selectedDate) {
      return;
    }

    const year = selectedDate.getFullYear();

    const month = String(
      selectedDate.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
      selectedDate.getDate()
    ).padStart(2, "0");

    setJoiningDate(`${year}-${month}-${day}`);

  };


  /* Create Manager Handler */

  const CreateManagerHandler = async () => {

    try {

      const res = await axios.post(
        API_END_POINT + "/create-manager",
        {
          name: firstName,
          lastName,
          email,
          password,
          phone: phoneNumber,
          department,
          designation,
          joiningDate,
          salary,
          role,
          gender,
        },
        {
          withCredentials: true,
        }
      );

      if (res.data.success) {

        dispatch(addManager(res.data.managers));

        Toast.show({
          type: "success",
          text1: res.data.message,
        });

        navigation.navigate("all-manager");

      }

    } catch (error) {

      console.log(
        "Create manager error:",
        error.message
      );

      Toast.show({
        type: "error",
        text1:
          error.response?.data?.message ||
          "Email already exist",
      });

    }

  };


  /* Reset Form */

  const resetForm = () => {

    setDepartmentName("");
    setEmploymentType("");
    setRole("");
    setFirstName("");
    setDesignation("");
    setEmail("");
    setJoiningDate("");
    setSalary("");
    setLastName("");
    setPassword("");
    setPhoneNumber("");
    setGender("");
    setOpenDropdown("");

  };


  /* Button Validation */

  const isDisabled =
    !firstName ||
    !lastName ||
    !email ||
    !phoneNumber ||
    !password ||
    !gender ||
    !department ||
    !joiningDate ||
    !designation ||
    !salary ||
    !employmentType ||
    !role;


  return (

    <ImageBackground
      source={require("../../assets/AdminMobile.jpg")}
      resizeMode="cover"
      style={styles.background}
    >

      {/* Private Navbar */}

      <NavBarHandler />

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


          {/* Back Button */}

          <TouchableOpacity
            onPress={() =>
              navigation.navigate("all-manager")
            }
            className="flex-row items-center gap-2 px-2 pb-3"
          >

            <FontAwesome6
              name="arrow-left"
              size={15}
              color="#ffffff"
              iconStyle="solid"
            />

            <Text className="font-bold text-white">
              Back
            </Text>

          </TouchableOpacity>


          {/* Page Heading */}

          <View className="flex-row items-center gap-3 px-2 pb-4">

            <View className="w-12 h-12 border border-white bg-blue-300 rounded-xl items-center justify-center">

              <FontAwesome6
                name="user-plus"
                size={25}
                color="#2563eb"
                iconStyle="solid"
              />

            </View>

            <View className="flex-1">

              <Text className="text-3xl text-cyan-400 font-bold">
                Create manager
              </Text>

              <Text className="text-white">
                Create a new manager account and assign their details
              </Text>

            </View>

          </View>


          {/* Main Form */}

          <View className="w-full rounded-lg bg-white/5 border-2 border-slate-700 px-2 py-3">


            {/* Personal Information */}

            <SectionHeader
              icon="user"
              title="Personal Information"
              subtitle="Basic details about the manager."
            />


            <View className="gap-4 px-2 py-3">


              {/* First Name */}

              <InputField
                icon="user"
                value={firstName}
                onChangeText={setFirstName}
                placeholder="Enter firstName of manager"
              />


              {/* Last Name */}

              <InputField
                icon="user"
                value={lastName}
                onChangeText={setLastName}
                placeholder="Enter lastName of manager"
              />


              {/* Email */}

              <InputField
                icon="envelope"
                value={email}
                onChangeText={setEmail}
                placeholder="Enter manager email"
                keyboardType="email-address"
                autoCapitalize="none"
              />


              {/* Phone Number */}

              <InputField
                icon="phone"
                value={phoneNumber}
                onChangeText={setPhoneNumber}
                placeholder="Enter Phone Number of manager"
                keyboardType="phone-pad"
              />


              {/* Password */}

              <InputField
                icon="key"
                value={password}
                onChangeText={setPassword}
                placeholder="Enter Password of manager"
                secureTextEntry={true}
                autoCapitalize="none"
              />


              {/* Gender */}

              <DropdownField
                icon="venus-mars"
                value={gender}
                placeholder="Select gender"
                options={genderOptions}
                isOpen={openDropdown === "gender"}
                onToggle={() =>
                  toggleDropdown("gender")
                }
                onSelect={(value) => {

                  setGender(value);

                  setOpenDropdown("");

                }}
              />

            </View>


            {/* Work Information */}

            <View className="mt-2 border-t border-slate-600 pt-3">

              <SectionHeader
                icon="briefcase"
                title="Work Information"
                subtitle="Assign department, role and other work related details."
              />


              <View className="gap-4 px-2 py-3">


                {/* Department */}

                <View className="gap-1">

                  <Text className="text-white font-bold">
                    Select Department
                  </Text>

                  <DropdownField
                    value={department}
                    placeholder="Select Department"
                    options={departmentOptions}
                    isOpen={
                      openDropdown === "department"
                    }
                    onToggle={() =>
                      toggleDropdown("department")
                    }
                    onSelect={(value) => {

                      setDepartmentName(value);

                      setOpenDropdown("");

                    }}
                  />

                </View>


                {/* Joining Date */}

                <View className="gap-1">

                  <Text className="text-white font-bold">
                    Select Joining date
                  </Text>

                  <GlassView
                    blur="lg"
                    className="border border-slate-600 rounded-xl"
                  >

                    <TouchableOpacity
                      onPress={() => {

                        setOpenDropdown("");

                        setShowDatePicker(true);

                      }}
                      className="flex-row items-center gap-4 px-3 py-4"
                    >

                      <FontAwesome6
                        name="envelope"
                        size={25}
                        color="#ffffff"
                        iconStyle="solid"
                      />

                      <Text className="flex-1 font-bold text-white">
                        {joiningDate || "Joining date"}
                      </Text>

                      <FontAwesome6
                        name="calendar-days"
                        size={18}
                        color="#ffffff"
                        iconStyle="solid"
                      />

                    </TouchableOpacity>

                  </GlassView>

                  {showDatePicker && (

                    <DateTimePicker
                      value={
                        joiningDate
                          ? new Date(
                              `${joiningDate}T00:00:00`
                            )
                          : new Date()
                      }
                      mode="date"
                      display="default"
                      onChange={handleDateChange}
                    />

                  )}

                </View>


                {/* Manager Designation */}

                <View className="gap-1">

                  <Text className="text-white font-bold">
                    Manager Designation
                  </Text>

                  <InputField
                    icon="briefcase"
                    value={designation}
                    onChangeText={setDesignation}
                    placeholder="Enter Manager Designation"
                  />

                </View>


                {/* Manager Salary */}

                <View className="gap-1">

                  <Text className="text-white font-bold">
                    Manager Salary
                  </Text>

                  <InputField
                    icon="indian-rupee-sign"
                    value={salary}
                    onChangeText={setSalary}
                    placeholder="Enter manager salary"
                    keyboardType="numeric"
                  />

                </View>


                {/* Employment Type */}

                <View className="gap-1">

                  <Text className="text-white font-bold">
                    Select Employment Type
                  </Text>

                  <DropdownField
                    value={employmentType}
                    placeholder="Select Employment Type"
                    options={employmentOptions}
                    isOpen={
                      openDropdown === "employmentType"
                    }
                    onToggle={() =>
                      toggleDropdown("employmentType")
                    }
                    onSelect={(value) => {

                      setEmploymentType(value);

                      setOpenDropdown("");

                    }}
                  />

                </View>


                {/* Role */}

                <View className="gap-1">

                  <Text className="text-white font-bold">
                    Role
                  </Text>

                  <InputField
                    icon="user"
                    value={role}
                    onChangeText={setRole}
                    placeholder="Enter Role"
                  />

                </View>


                {/* Buttons */}

                <View className="flex-row items-center justify-end gap-4 mt-3">


                  {/* Cancel Button */}

                  <TouchableOpacity
                    onPress={resetForm}
                    className="border border-slate-600 px-4 py-2 rounded-xl"
                  >

                    <Text className="text-white font-bold">
                      Cancel
                    </Text>

                  </TouchableOpacity>


                  {/* Create Manager Button */}

                  <TouchableOpacity
                    disabled={isDisabled}
                    onPress={CreateManagerHandler}
                    className={`flex-row items-center gap-2 border border-slate-600 px-4 py-2 rounded-xl ${
                      isDisabled
                        ? "bg-gray-600"
                        : "bg-blue-600"
                    }`}
                  >

                    <FontAwesome6
                      name="circle-plus"
                      size={25}
                      color="#ffffff"
                      iconStyle="solid"
                    />

                    <Text className="font-bold text-white">
                      Create Manager
                    </Text>

                  </TouchableOpacity>

                </View>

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
  },

  keyboardContainer: {
    flex: 1,
  },

  scrollContainer: {
    padding: 8,
    paddingBottom: 24,
  },

  input: {
    paddingVertical: 4,
    minWidth: 0,
  },

  dropdownList: {
    maxHeight: 180,
  },

});

export default AddManager;
