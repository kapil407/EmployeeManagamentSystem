import { ScreenScrollView } from '../../Components/ScreenScroll';
import { API_END_POINT } from "../../constants";
import GlassView, { GlassTouchable } from "../../Components/GlassView.jsx";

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

import NavBarHandler from "../../Home/PrivateNavbar.jsx";

import { addEmployee } from "../../redux/EmployeeSlice.js";


/* Input Component */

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
    <GlassView blur="lg" className="border border-white/5 rounded-xl flex-row items-center gap-4 px-3 py-3 w-full">

      <FontAwesome6
        name={icon}
        size={22}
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


/* Dropdown Component */

const DropdownField = ({
  icon,
  label,
  value,
  placeholder,
  isOpen,
  onToggle,
  options,
  onSelect,
}) => {

  return (
    <View className="w-full gap-2">

      {label && (
        <Text className="font-bold text-white">
          {label}
        </Text>
      )}

      <GlassTouchable blur="lg"
        onPress={onToggle}
        className="border border-white/5 rounded-xl flex-row items-center gap-4 px-3 py-4"
      >

        <FontAwesome6
          name={icon}
          size={22}
          color="#ffffff"
          iconStyle="solid"
        />

        <Text className="flex-1 font-bold text-gray-300">
          {value || placeholder}
        </Text>

        <FontAwesome6
          name={isOpen ? "chevron-up" : "chevron-down"}
          size={14}
          color="#d1d5db"
          iconStyle="solid"
        />

      </GlassTouchable>

      {isOpen && (

        <GlassView blur="2xl" style={styles.dropdownOptions}>

          <ScrollView
            nestedScrollEnabled
            keyboardShouldPersistTaps="handled"
            style={styles.dropdownScroll}
          >

            {options.map((option) => (

              <TouchableOpacity
                key={option.id}
                onPress={() => onSelect(option.value)}
                style={styles.dropdownOption}
              >

                <Text className="text-gray-300 font-semibold">
                  {option.label}
                </Text>

              </TouchableOpacity>

            ))}

          </ScrollView>

        </GlassView>

      )}

    </View>
  );
};


/* Add Employee */

const AddEmployee = () => {

  const Manager = useSelector(
    (store) => store.manager.manager
  );

  const Department = useSelector(
    (store) => store.department.department
  );

  const [openManagerDropdown, setOpenManagerDropdown] =
    useState(false);

  const [openDeptDropdown, setOpenDeptDropdown] =
    useState(false);

  const [openGenderDropDown, setOpenGenderDropDown] =
    useState(false);

  const [manager, setManager] = useState("");
  const [name, setName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [joiningDate, setJoiningDate] = useState("");
  const [salary, setSalary] = useState("");
  const [department, setDepartment] = useState("");
  const [designation, setdesignation] = useState("");
  const [gender, setGender] = useState("");

  const [showDatePicker, setShowDatePicker] =
    useState(false);

  const navigation = useNavigation();

  const dispatch = useDispatch();


  /* Joining Date Handler */

  const handleDateChange = (event, selectedDate) => {

    setShowDatePicker(false);

    if (event.type === "set" && selectedDate) {

      const year = selectedDate.getFullYear();

      const month = String(
        selectedDate.getMonth() + 1
      ).padStart(2, "0");

      const day = String(
        selectedDate.getDate()
      ).padStart(2, "0");

      setJoiningDate(`${year}-${month}-${day}`);

    }
  };


  /* Create Employee Handler */

  const CreateEmployeeHandler = async () => {

    try {

      const res = await axios.post(
        API_END_POINT + "/create-employee",
        {
          name,
          lastName,
          email,
          password,
          phone,
          department,
          designation,
          joiningDate,
          salary,
          manager,
          gender,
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

        dispatch(
          addEmployee(res.data.newUser)
        );

        navigation.navigate("all-employee");

      }

    } catch (error) {

      console.log(
        "error in create employee",
        error.response?.status || error.message
      );

    }
  };


  return (

    <ImageBackground
      source={require("../../assets/AdminMobile.jpg")}
      resizeMode="cover"
      style={styles.background}
    >

      {/* Private Navbar */}

      <NavBarHandler />

      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >

        <ScreenScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContainer}
        >

          {/* Back Button */}

          <TouchableOpacity
            onPress={() =>
              navigation.navigate("all-employee")
            }
            className="flex-row items-center gap-2 px-2 mb-4"
          >

            <FontAwesome6
              name="arrow-left"
              size={20}
              color="#ffffff"
              iconStyle="solid"
            />

            <Text className="font-bold text-white">
              Back
            </Text>

          </TouchableOpacity>


          {/* Add Employee Heading */}

          <View className="flex-row items-center gap-3 px-2 mb-4">

            <View className="bg-blue-300 rounded-xl p-3">

              <FontAwesome6
                name="user-plus"
                size={25}
                color="#2563eb"
                iconStyle="solid"
              />

            </View>

            <View className="flex-1">

              <Text className="text-2xl font-bold text-white">
                Add employee
              </Text>

              <Text className="text-white">
                Create a new employee account and assign their details
              </Text>

            </View>

          </View>


          {/* Main Form */}

          <View className="rounded-lg bg-white/5 border-2 border-slate-700 px-2 py-3">


            {/* Personal Information */}

            <View>

              <View className="flex-row items-center gap-3 px-2 py-1">

                <View className="bg-blue-300 rounded-xl p-3">

                  <FontAwesome6
                    name="user"
                    size={25}
                    color="#2563eb"
                    iconStyle="solid"
                  />

                </View>

                <View className="flex-1">

                  <Text className="font-bold text-white">
                    Personal Information
                  </Text>

                  <Text className="text-white">
                    Basic details about the employee.
                  </Text>

                </View>

              </View>


              <View className="p-3 gap-4 mt-2">

                {/* First Name */}

                <InputField
                  icon="user"
                  value={name}
                  onChangeText={setName}
                  placeholder="Enter firstName of employee"
                />


                {/* Last Name */}

                <InputField
                  icon="user"
                  value={lastName}
                  onChangeText={setLastName}
                  placeholder="Enter lastName of employee"
                />


                {/* Email */}

                <InputField
                  icon="envelope"
                  value={email}
                  onChangeText={setEmail}
                  placeholder="Enter employee email"
                  keyboardType="email-address"
                  autoCapitalize="none"
                />


                {/* Phone Number */}

                <InputField
                  icon="phone"
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="Enter Phone Number of employee"
                  keyboardType="phone-pad"
                />


                {/* Password */}

                <InputField
                  icon="key"
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Enter Password of employee"
                  secureTextEntry
                  autoCapitalize="none"
                />


                {/* Gender Dropdown */}

                <DropdownField
                  icon="user"
                  value={gender}
                  placeholder="Select Gender"
                  isOpen={openGenderDropDown}
                  onToggle={() => {

                    setOpenGenderDropDown(
                      !openGenderDropDown
                    );

                    setOpenDeptDropdown(false);
                    setOpenManagerDropdown(false);

                  }}
                  options={[
                    {
                      id: "MALE",
                      label: "MALE",
                      value: "MALE",
                    },
                    {
                      id: "FEMALE",
                      label: "FEMALE",
                      value: "FEMALE",
                    },
                    {
                      id: "OTHER",
                      label: "OTHER",
                      value: "OTHER",
                    },
                  ]}
                  onSelect={(value) => {

                    setGender(value);
                    setOpenGenderDropDown(false);

                  }}
                />

              </View>

            </View>


            {/* Work Information */}

            <View className="mt-2 border-t border-white/5 pt-3">

              <View className="flex-row items-center gap-3 px-2 py-1">

                <View className="bg-blue-300 rounded-xl p-3">

                  <FontAwesome6
                    name="briefcase"
                    size={25}
                    color="#2563eb"
                    iconStyle="solid"
                  />

                </View>

                <View className="flex-1">

                  <Text className="font-bold text-white">
                    Work Information
                  </Text>

                  <Text className="text-white">
                    Assign department, role and other work related details.
                  </Text>

                </View>

              </View>


              <View className="p-3 gap-4">


                {/* Department Dropdown */}

                <DropdownField
                  icon="user"
                  label="Select Department"
                  value={department}
                  placeholder="Select Department"
                  isOpen={openDeptDropdown}
                  onToggle={() => {

                    setOpenDeptDropdown(
                      !openDeptDropdown
                    );

                    setOpenGenderDropDown(false);
                    setOpenManagerDropdown(false);

                  }}
                  options={(Department || []).map((dept) => ({
                    id: dept._id,
                    label: dept.departmentName,
                    value: dept.departmentName,
                  }))}
                  onSelect={(value) => {

                    setDepartment(value);
                    setOpenDeptDropdown(false);

                  }}
                />


                {/* Manager Dropdown */}

                <DropdownField
                  icon="user-tie"
                  label="Select Manager"
                  value={manager}
                  placeholder="Select manager"
                  isOpen={openManagerDropdown}
                  onToggle={() => {

                    setOpenManagerDropdown(
                      !openManagerDropdown
                    );

                    setOpenGenderDropDown(false);
                    setOpenDeptDropdown(false);

                  }}
                  options={(Manager || []).map((m) => ({
                    id: m._id,
                    label: `${m?.name} ${m?.lastName}`,
                    value: `${m?.name} ${m?.lastName}`,
                  }))}
                  onSelect={(value) => {

                    setManager(value);
                    setOpenManagerDropdown(false);

                  }}
                />


                {/* Joining Date */}

                <View className="gap-2">

                  <Text className="font-bold text-white">
                    Select Joining date
                  </Text>

                  <GlassTouchable blur="lg"
                    onPress={() => setShowDatePicker(true)}
                    className="border border-white/5 rounded-xl flex-row items-center gap-4 px-3 py-4"
                  >

                    <FontAwesome6
                      name="envelope"
                      size={22}
                      color="#ffffff"
                      iconStyle="solid"
                    />

                    <Text className="flex-1 font-bold text-gray-300">

                      {joiningDate || "Joining date"}

                    </Text>

                    <FontAwesome6
                      name="calendar-days"
                      size={20}
                      color="#ffffff"
                      iconStyle="solid"
                    />

                  </GlassTouchable>

                  {showDatePicker && (

                    <DateTimePicker
                      value={
                        joiningDate
                          ? new Date(`${joiningDate}T00:00:00`)
                          : new Date()
                      }
                      mode="date"
                      display="default"
                      onChange={handleDateChange}
                    />

                  )}

                </View>


                {/* Employee Designation */}

                <View className="gap-2">

                  <Text className="font-bold text-white">
                    Employee Designation
                  </Text>

                  <InputField
                    icon="user"
                    value={designation}
                    onChangeText={setdesignation}
                    placeholder="Enter employee designation"
                  />

                </View>


                {/* Employee Salary */}

                <View className="gap-2">

                  <Text className="font-bold text-white">
                    Employee Salary
                  </Text>

                  <InputField
                    icon="indian-rupee-sign"
                    value={salary}
                    onChangeText={setSalary}
                    placeholder="Enter employee salary"
                    keyboardType="numeric"
                  />

                </View>


                {/* Action Buttons */}

                <View className="flex-row flex-wrap justify-end gap-4 mt-4">

                  {/* Cancel */}

                  <GlassTouchable blur="lg"
                    onPress={() =>
                      navigation.navigate("all-employee")
                    }
                    className="border border-white/5 px-4 py-3 rounded-xl"
                  >

                    <Text className="font-bold text-white">
                      Cancel
                    </Text>

                  </GlassTouchable>


                  {/* Create Employee */}

                  <GlassTouchable blur="lg"
                    onPress={CreateEmployeeHandler}
                    className="flex-row items-center gap-2 border border-white/5 px-4 py-3 rounded-xl bg-blue-600"
                  >

                    <FontAwesome6
                      name="circle-plus"
                      size={22}
                      color="#ffffff"
                      iconStyle="solid"
                    />

                    <Text className="font-bold text-white">
                      Create Employee
                    </Text>

                  </GlassTouchable>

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

  dropdownOptions: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",

    overflow: "hidden",
  },

  dropdownScroll: {
    maxHeight: 192,
  },

  dropdownOption: {
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.05)",
  },

});

export default AddEmployee;
