import { ScreenScrollView } from '../../Components/ScreenScroll';
import { API_END_POINT } from "../../constants";

import React, { useState } from "react";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from "react-native";

import { FontAwesome6 } from "@react-native-vector-icons/fontawesome6";

import { useNavigation, useRoute } from "@react-navigation/native";

import { useDispatch, useSelector } from "react-redux";

import Toast from "react-native-toast-message";

import axios from "axios";

import GlassView from "../../Components/GlassView.jsx";

import { updateEmployee } from "../../redux/EmployeeSlice.js";


/* Information Row */

const InfoRow = ({ label, value, valueColor = "#e5e7eb" }) => {
  return (
    <View className="flex-row justify-between items-center bg-white/5 px-2 py-2 gap-3">

      <Text className="text-gray-200 font-semibold flex-1">
        {label}
      </Text>

      <Text
        style={{ color: valueColor }}
        className="flex-1 text-right font-semibold"
      >
        {value}
      </Text>

    </View>
  );
};


/* Section Heading */

const SectionHeading = ({
  icon,
  title,
  onEdit,
  color = "#06b6d4",
}) => {
  return (
    <View className="flex-row justify-between items-center gap-2 mb-3">

      <View className="flex-row items-center gap-2 flex-1">

        <FontAwesome6
          name={icon}
          size={20}
          color="#1e40af"
          iconStyle="solid"
        />

        <Text
          style={{ color }}
          className="font-bold text-xl flex-1"
        >
          {title}
        </Text>

      </View>

      {onEdit && (
        <TouchableOpacity
          onPress={onEdit}
          className="flex-row items-center gap-2 border border-slate-600 px-3 py-1 rounded-xl"
        >
          <FontAwesome6
            name="pen-to-square"
            size={15}
            color="#2563eb"
            iconStyle="solid"
          />

          <Text className="text-blue-600 font-bold">
            Edite
          </Text>
        </TouchableOpacity>
      )}

    </View>
  );
};


/* Glass TextInput */

const GlassInput = ({
  value,
  onChangeText,
  placeholder,
  keyboardType = "default",
}) => {
  return (
    <GlassView
      blur="xs"
      className="w-full border border-white/20 rounded-xl"
    >
      <TextInput
        value={String(value ?? "")}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#d1d5db"
        keyboardType={keyboardType}
        className="w-full px-4 py-3 font-bold text-white"
      />
    </GlassView>
  );
};


/* Glass Dropdown */

const GlassDropdown = ({
  value,
  placeholder,
  options,
  isOpen,
  onToggle,
  onSelect,
}) => {
  return (
    <GlassView
      blur="xs"
      className="w-full border border-gray-500 rounded-xl"
    >

      <TouchableOpacity
        onPress={onToggle}
        className="flex-row items-center justify-between px-3 py-3"
      >
        <Text className="text-gray-200 font-bold flex-1">
          {value || placeholder}
        </Text>

        <FontAwesome6
          name={isOpen ? "chevron-up" : "chevron-down"}
          size={14}
          color="#d1d5db"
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
              className="bg-white/5 border-t border-slate-600 px-3 py-3"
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


/* Employee Overview */

const EmployeeOver = ({ empProfile, setUpdateprofile }) => {

  const deptData = useSelector(
    (store) => store.department.department
  );

  const managerData = useSelector(
    (store) => store.manager.manager
  );

  const navigation = useNavigation();
  const route = useRoute();
  const dispatch = useDispatch();

  const id = route.params?.id || empProfile?._id;


  /* Date Formatting */

  const formatDate = (value) => {
    if (!value) return "Not Mention";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "Not Mention";
    }

    return date.toLocaleString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const formattedAccountCreatedDate = formatDate(
    empProfile?.createdAt
  );

  const formattedAccountUpdateDate = formatDate(
    empProfile?.updatedAt
  );


  /* States */

  const [selectCompansation, setSelectedCompansation] =
    useState(false);

  const [selectEmpInfo, setSelectEmpInfo] =
    useState(false);

  const [role, setRole] = useState(
    empProfile?.role || ""
  );

  const [department, setDepartment] = useState("");

  const [designation, setDesignation] = useState(
    empProfile?.designation || ""
  );

  const [manager, setManager] = useState("");

  const [annaulPackage, setAnnualPackage] = useState(
    String(empProfile?.salary ?? "")
  );

  const [isDepartmentOpen, setIsDepartmentOpen] =
    useState(false);

  const [isManagerOpen, setIsManagerOpen] =
    useState(false);


  /* Update Employee Information */

  const UpdateEmpInfo = async () => {
    try {
      const res = await axios.patch(
        `${API_END_POINT}/update-employee/${id}`,
        {
          role,
          department,
          designation,
          manager,
        },
        {
          withCredentials: true,
        }
      );

      if (res.data.success) {

        dispatch(updateEmployee(res.data.newUser));

        Toast.show({
          type: "success",
          text1: res.data.message,
        });

        setSelectEmpInfo(false);

        setUpdateprofile((prev) => !prev);
      }

    } catch (error) {
      console.log("error", error.message);
    }
  };


  /* Update Annual Package */

  const AnnualPackageHandler = async () => {
    try {
      const res = await axios.patch(
        `${API_END_POINT}/update-annualPackage/${id}`,
        {
          annaulPackage,
        },
        {
          withCredentials: true,
        }
      );

      if (res.data.success) {

        dispatch(updateEmployee(res.data.user));

        setSelectedCompansation(false);

        setUpdateprofile((prev) => !prev);

        Toast.show({
          type: "success",
          text1: res.data.message,
        });

        setAnnualPackage("");
      }

    } catch (error) {
      console.log(error.message);
    }
  };


  /* Dropdown Options */

  const departmentOptions = (
    Array.isArray(deptData) ? deptData : []
  ).map((dept) => ({
    id: dept?._id,
    label: dept?.departmentName,
    value: dept?.departmentName,
  }));

  const managerOptions = (
    Array.isArray(managerData) ? managerData : []
  ).map((item) => ({
    id: item?._id,
    label: `${item?.name} ${item?.lastName}`,
    value: `${item?.name} ${item?.lastName}`,
  }));


  const isDisabled =
    !role || !department || !designation || !manager;


  return (
    <View className="flex-1">

      <ScreenScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
      >

        {/* Personal Information */}

        <GlassView
          blur="lg"
          className="w-full border border-slate-600 rounded-xl bg-white/5 p-3"
        >

          <SectionHeading
            icon="user"
            title="Personal Information"
          />

          <View className="gap-1">

            <InfoRow
              label="FullName"
              value={`${empProfile?.name || ""} ${empProfile?.lastName || ""}`}
            />

            <InfoRow
              label="Email Address"
              value={empProfile?.email}
            />

            <InfoRow
              label="Phone Number"
              value={empProfile?.phone}
            />

            <InfoRow
              label="Address"
              value={empProfile?.address || "Not Mention"}
            />

            <InfoRow
              label="Bank Account"
              value={empProfile?.account || "Not Mention"}
            />

          </View>

        </GlassView>


        {/* Employee Information */}

        <GlassView
          blur="lg"
          className="w-full border border-slate-600 rounded-xl bg-white/5 p-3"
        >

          <SectionHeading
            icon="calendar-days"
            title="Employee Information"
            onEdit={() => {

              setRole(empProfile?.role || "");

              setDesignation(
                empProfile?.designation || ""
              );

              setIsDepartmentOpen(false);
              setIsManagerOpen(false);

              setSelectEmpInfo(true);
            }}
          />

          <View className="gap-1">

            <InfoRow
              label="EmployeeId"
              value={`EMP-${empProfile?.employeeId?.split("-")[1] || ""}`}
            />

            <InfoRow
              label="Role"
              value={empProfile?.role}
            />

            <InfoRow
              label="Department"
              value={empProfile?.departmentName}
            />

            <InfoRow
              label="Desination"
              value={empProfile?.designation}
            />

            <InfoRow
              label="Manager"
              value={empProfile?.managerName}
            />

            <InfoRow
              label="Joining Date"
              value={formattedAccountCreatedDate}
            />

            <InfoRow
              label="Status"
              value={empProfile?.status}
              valueColor="#4ade80"
            />

          </View>

        </GlassView>


        {/* Compensation Details */}

        <GlassView
          blur="lg"
          className="w-full bg-white/5 border border-slate-600 rounded-xl p-3"
        >

          <SectionHeading
            icon="indian-rupee-sign"
            title="Compansastion Details"
            onEdit={() => {

              setAnnualPackage(
                String(empProfile?.salary ?? "")
              );

              setSelectedCompansation(true);
            }}
          />

          <View className="gap-1">

            <InfoRow
              label="Salary(Annual)"
              value={`₹ ${empProfile?.salary ?? ""}`}
            />

            <InfoRow
              label="Gross Salary(Annual)"
              value={`₹ ${empProfile?.salary ?? ""}`}
            />

            <InfoRow
              label="Net Salary(Monthly)"
              value={`₹ ${Math.round(
                Number(empProfile?.salary || 0) / 12
              )}`}
            />

          </View>

        </GlassView>


        {/* Manager Information */}

        <GlassView
          blur="lg"
          className="w-full bg-white/5 border border-slate-600 rounded-xl p-3"
        >

          <SectionHeading
            icon="users"
            title="Manager Information"
            color="#67e8f9"
          />

          <View className="flex-row items-center justify-between gap-2">

            <View className="flex-row items-center gap-3 flex-1">

              <FontAwesome6
                name="circle-user"
                size={34}
                color="#ffffff"
                iconStyle="solid"
              />

              <Text className="text-white font-bold text-xl flex-1">
                {empProfile?.managerName}
              </Text>

            </View>

            <TouchableOpacity
              onPress={() =>
                navigation.navigate("manager-profile", {
                  id: empProfile?.manager?._id ||
                    empProfile?.manager,
                })
              }
              className="flex-row items-center gap-2 border border-slate-600 px-2 py-1 rounded-xl"
            >

              <FontAwesome6
                name="eye"
                size={14}
                color="#60a5fa"
                iconStyle="solid"
              />

              <Text className="text-blue-400">
                View Profile
              </Text>

            </TouchableOpacity>

          </View>

        </GlassView>


        {/* Department Details */}

        <GlassView
          blur="lg"
          className="w-full bg-white/5 border border-slate-600 rounded-xl p-3"
        >

          <SectionHeading
            icon="building"
            title="Department details"
          />

          <View className="flex-row items-center justify-between gap-2">

            <View className="flex-row items-center gap-3 flex-1">

              <View className="w-8 h-8 border border-white rounded-full bg-blue-600 items-center justify-center">

                <Text className="text-white text-lg">
                  IT
                </Text>

              </View>

              <Text className="text-white font-bold flex-1">
                {empProfile?.departmentName}
              </Text>

            </View>

            <TouchableOpacity
              onPress={() =>
                navigation.navigate("dept-details", {
                  id: empProfile?.department?._id ||
                    empProfile?.department,
                })
              }
              className="flex-row items-center gap-2 border border-slate-400 px-2 py-1 rounded-xl"
            >

              <FontAwesome6
                name="eye"
                size={14}
                color="#d1d5db"
                iconStyle="solid"
              />

              <Text className="text-gray-300">
                View Department
              </Text>

            </TouchableOpacity>

          </View>

        </GlassView>


        {/* Account Information */}

        <GlassView
          blur="lg"
          className="w-full bg-white/5 border border-slate-600 rounded-xl p-3"
        >

          <SectionHeading
            icon="building"
            title="Account Information"
          />

          <View className="gap-3">

            <View className="flex-row justify-between gap-3">

              <Text className="text-gray-400 flex-1">
                Account Created
              </Text>

              <Text className="text-white flex-1 text-right">
                {formattedAccountCreatedDate}
              </Text>

            </View>

            <View className="flex-row justify-between gap-3">

              <Text className="text-gray-400 flex-1">
                Last Updated
              </Text>

              <Text className="text-white flex-1 text-right">
                {formattedAccountUpdateDate}
              </Text>

            </View>

          </View>

        </GlassView>


        {/* Security Information */}

        <GlassView
          blur="lg"
          className="w-full bg-white/5 border border-slate-600 rounded-xl p-3"
        >

          <SectionHeading
            icon="shield-halved"
            title="Security Information"
          />

          <View className="gap-3">

            <View className="flex-row justify-between gap-3">

              <Text className="text-gray-400">
                Active Refresh Token
              </Text>

              <Text className="text-white">
                {empProfile?.refreshTokens?.length || "0"}
              </Text>

            </View>

            <View className="flex-row justify-between gap-3">

              <Text className="text-gray-400">
                Last Login
              </Text>

              <Text className="text-white">
                05 Aug 2026 11:30 AM
              </Text>

            </View>

          </View>

        </GlassView>

      </ScreenScrollView>


      {/* Update Annual Package Popup */}

      {selectCompansation && (

        <GlassView
          blur="sm"
          style={styles.overlay}
          className="items-center justify-center p-3"
        >

          <TouchableOpacity
            onPress={() =>
              setSelectedCompansation(false)
            }
            style={styles.closeButton}
          >
            <FontAwesome6
              name="xmark"
              size={40}
              color="rgba(255,255,255,0.29)"
              iconStyle="solid"
            />
          </TouchableOpacity>

          <View className="w-full rounded-xl bg-white/15 items-center gap-8 px-4 py-6">

            <Text className="text-2xl font-bold text-cyan-500 text-center">
              Update Employee Annual Package
            </Text>

            <TextInput
              value={annaulPackage}
              onChangeText={setAnnualPackage}
              placeholder="Enter Annual Package"
              placeholderTextColor="#d1d5db"
              keyboardType="numeric"
              className="w-full border border-white/20 px-3 py-3 rounded-xl font-bold text-white"
            />

            <TouchableOpacity
              onPress={AnnualPackageHandler}
              className="bg-blue-600 px-3 py-2 rounded-xl"
            >

              <Text className="text-white font-bold">
                Save Changes
              </Text>

            </TouchableOpacity>

          </View>

        </GlassView>

      )}


      {/* Update Employee Information Popup */}

      {selectEmpInfo && (

        <GlassView
          blur="lg"
          style={styles.overlay}
          className="justify-center p-3"
        >

          <TouchableOpacity
            onPress={() => setSelectEmpInfo(false)}
            style={styles.closeButton}
          >
            <FontAwesome6
              name="xmark"
              size={40}
              color="rgba(255,255,255,0.29)"
              iconStyle="solid"
            />
          </TouchableOpacity>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.popupContainer}
          >

            <View className="w-full bg-white/15 rounded-xl px-4 py-5 items-center gap-6">

              <Text className="text-2xl font-bold text-cyan-500 text-center">
                Update Employee Information
              </Text>

              <View className="w-full gap-6">

                {/* Role */}

                <GlassInput
                  value={role}
                  onChangeText={setRole}
                  placeholder="Enter new role"
                />


                {/* Department */}

                <GlassDropdown
                  value={department}
                  placeholder="Select department"
                  options={departmentOptions}
                  isOpen={isDepartmentOpen}
                  onToggle={() => {

                    setIsDepartmentOpen(
                      (prev) => !prev
                    );

                    setIsManagerOpen(false);
                  }}
                  onSelect={(value) => {

                    setDepartment(value);

                    setIsDepartmentOpen(false);
                  }}
                />


                {/* Designation */}

                <GlassInput
                  value={designation}
                  onChangeText={setDesignation}
                  placeholder="Enter new designation"
                />


                {/* Manager */}

                <GlassDropdown
                  value={manager}
                  placeholder="Select manager"
                  options={managerOptions}
                  isOpen={isManagerOpen}
                  onToggle={() => {

                    setIsManagerOpen(
                      (prev) => !prev
                    );

                    setIsDepartmentOpen(false);
                  }}
                  onSelect={(value) => {

                    setManager(value);

                    setIsManagerOpen(false);
                  }}
                />

              </View>

              <TouchableOpacity
                disabled={isDisabled}
                onPress={UpdateEmpInfo}
                className={`border border-slate-600 px-4 py-2 rounded-xl ${
                  isDisabled
                    ? "bg-gray-600"
                    : "bg-blue-600"
                }`}
              >

                <Text className="text-white font-bold">
                  Update Changes
                </Text>

              </TouchableOpacity>

            </View>

          </ScrollView>

        </GlassView>

      )}

    </View>
  );
};


const styles = StyleSheet.create({

  scrollContainer: {
    padding: 8,
    paddingBottom: 24,
    gap: 12,
  },

  dropdownList: {
    maxHeight: 180,
  },

  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 50,
    elevation: 50,
  },

  closeButton: {
    position: "absolute",
    right: 12,
    top: 8,
    zIndex: 60,
    elevation: 60,
    padding: 4,
  },

  popupContainer: {
    flexGrow: 1,
    justifyContent: "center",
    paddingTop: 60,
    paddingBottom: 20,
  },

});

export default EmployeeOver;
