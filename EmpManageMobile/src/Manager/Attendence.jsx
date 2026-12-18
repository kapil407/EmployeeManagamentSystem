import { ScreenScrollView } from '../Components/ScreenScroll';
import React, { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  Image,
  ImageBackground,
  ScrollView,
  StyleSheet,
  StatusBar,
  SafeAreaView,
} from 'react-native';

import { FontAwesome6 } from '@react-native-vector-icons/fontawesome6';
import { useSelector } from 'react-redux';

import SideBar from './SideBar';
import GlassView from '../Components/GlassView.jsx';
import useFetchTeamAttendence from '../Hooks/useFetchTeamAttendence';

const AttendanceCard = ({ title, count, icon, color, percentage }) => {
  return (
    <View style={styles.cardWrapper}>
      <GlassView
        blur="xl"
        className="bg-white/5 border border-slate-600 rounded-xl p-3"
      >
        <View className="flex-row items-center gap-2">
          <View style={[styles.iconBox, { backgroundColor: color }]}>
            <FontAwesome6
              name={icon}
              size={25}
              color="#ffffff"
              iconStyle="solid"
            />
          </View>

          <View className="flex-1">
            <Text className="text-3xl font-bold text-white">{count}</Text>

            <Text className="text-white font-semibold">{title}</Text>
          </View>
        </View>

        <View className="flex-row items-center gap-2 mt-3">
          <View className="flex-1 bg-red-600 h-1 rounded-xl overflow-hidden">
            <View
              className="bg-green-600 h-1 rounded-xl"
              style={{ width: `${percentage}%` }}
            />
          </View>

          <Text className="text-white text-xs">{percentage}%</Text>
        </View>
      </GlassView>
    </View>
  );
};

const AttendenceComponent = () => {
  const teamAttendence = useFetchTeamAttendence();

  const user = useSelector(store => store.user.user);

  const [searchText, setSearchText] = useState('');

  /* Filter Manager Attendance */

  const teamAttendenceFilter = (
    Array.isArray(teamAttendence) ? teamAttendence : []
  ).filter(emp => {
    const managerId = emp.manager?._id || emp.manager;

    return user?._id && String(managerId) === String(user._id);
  });

  /* Search Team Members */

  const filteredEmployees = teamAttendenceFilter.filter(emp => {
    const fullName = `${emp.employee?.name || ''} ${
      emp.employee?.lastName || ''
    }`;

    return fullName.toLowerCase().includes(searchText.trim().toLowerCase());
  });

  /* Current Date */

  const currentDate = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  });

  /* Format Check-In */

  const formatCheckIn = checkIn => {
    if (!checkIn) return 'Not Checked In';

    return new Date(checkIn).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZone: 'Asia/Kolkata',
    });
  };

  /* Attendance Status */

  const getStatusStyle = status => {
    switch (status) {
      case 'Present':
      case 'In-Progress':
        return {
          label: 'Present',
          text: 'text-green-400',
          background: 'bg-green-500/15',
        };

      case 'Absent':
        return {
          label: 'Absent',
          text: 'text-red-400',
          background: 'bg-red-500/15',
        };

      case 'Half-Day':
        return {
          label: 'Half-Day',
          text: 'text-yellow-400',
          background: 'bg-yellow-500/15',
        };

      default:
        return {
          label: status || 'N/A',
          text: 'text-gray-400',
          background: 'bg-white/5',
        };
    }
  };

  return (
    <ImageBackground
      source={require('../assets/ManagerMobile.jpg')}
      resizeMode="cover"
      style={styles.background}
      className="mt-14 "
    >
      <StatusBar hidden={false} barStyle="light-content " />

      <SideBar />

      <ScreenScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scrollContainer}
      >
        <View className="rounded-xl border-slate-700">
          {/* Page Header */}

          <View className="mb-4">
            <View className="flex-row justify-between items-center">
              <Text className="text-3xl font-black text-cyan-400">
                Attendence
              </Text>

              <Text className="text-white text-sm font-semibold">
                {currentDate}
              </Text>
            </View>

            <Text className="text-white text-base font-semibold mt-1">
              View your team's attendence.
            </Text>
          </View>

          {/* Attendance Summary */}

          <View style={styles.cardGrid}>
            <AttendanceCard
              title="Present"
              count={10}
              icon="users"
              color="#2563eb"
              percentage={parseInt((10 / 12) * 100)}
            />

            <AttendanceCard
              title="Absent"
              count={2}
              icon="calendar-check"
              color="#16a34a"
              percentage={parseInt((2 / 12) * 100)}
            />

            <AttendanceCard
              title="On Leave"
              count={3}
              icon="calendar-days"
              color="#ca8a04"
              percentage={parseInt((3 / 12) * 100)}
            />

            <AttendanceCard
              title="On Holiday"
              count={1}
              icon="list-check"
              color="#9333ea"
              percentage={parseInt((1 / 12) * 100)}
            />
          </View>

          {/* Marks Attendence */}

          <View className="bg-white/5 border border-slate-600 rounded-xl mt-5 py-2">
            <View className="px-2">
              <View className="items-start">
                <GlassView blur="xl" className="px-2 py-1 rounded-xl">
                  <Text className="text-2xl font-bold text-cyan-300">
                    Marks Attendence
                  </Text>
                </GlassView>
              </View>

              {/* Search */}

              <View className="flex-row items-center gap-3 border border-slate-600 rounded-xl px-3 mt-3">
                <FontAwesome6
                  name="magnifying-glass"
                  size={18}
                  color="#ffffff"
                  iconStyle="solid"
                />

                <TextInput
                  value={searchText}
                  onChangeText={setSearchText}
                  placeholder="Search team member..."
                  placeholderTextColor="#9ca3af"
                  className="flex-1 text-white font-bold"
                  style={styles.searchInput}
                />
              </View>
            </View>

            {/* Attendance Table */}

            <ScrollView
              horizontal
              nestedScrollEnabled
              showsHorizontalScrollIndicator
              className="mt-4"
            >
              <View style={styles.table}>
                {/* Table Header */}

                <GlassView blur="xl" className="bg-white/5 px-3 py-3">
                  <View className="flex-row items-center">
                    <Text
                      style={styles.serialColumn}
                      className="text-white font-bold"
                    >
                      Sr. No.
                    </Text>

                    <Text
                      style={styles.nameColumn}
                      className="text-white font-bold"
                    >
                      Name
                    </Text>

                    <Text
                      style={styles.checkInColumn}
                      className="text-white font-bold"
                    >
                      checkIn
                    </Text>

                    <Text
                      style={styles.departmentColumn}
                      className="text-white font-bold"
                    >
                      Department
                    </Text>

                    <Text
                      style={styles.designationColumn}
                      className="text-white font-bold"
                    >
                      Designation
                    </Text>

                    <Text
                      style={styles.statusColumn}
                      className="text-white font-bold"
                    >
                      Status
                    </Text>
                  </View>
                </GlassView>

                {/* Table Rows */}

                {filteredEmployees.map((emp, index) => {
                  const status = getStatusStyle(emp.status);

                  return (
                    <GlassView
                      key={emp._id || emp.empId || index}
                      blur="lg"
                      className="bg-white/5 rounded-xl mt-2 px-3 py-2"
                    >
                      <View className="flex-row items-center">
                        {/* Serial Number */}

                        <Text
                          style={styles.serialColumn}
                          className="text-white"
                        >
                          {index + 1}
                        </Text>

                        {/* Employee Name */}

                        <View
                          style={styles.nameColumn}
                          className="flex-row items-center gap-3"
                        >
                          <Image
                            source={
                              emp.employee?.profilePicture
                                ? {
                                    uri: emp.employee.profilePicture,
                                  }
                                : require('../assets/User.png')
                            }
                            style={styles.profilePicture}
                            resizeMode="cover"
                          />

                          <Text className="flex-1 text-cyan-400 font-bold text-base">
                            {emp.employee?.name} {emp.employee?.lastName}
                          </Text>
                        </View>

                        {/* Check-In */}

                        <Text
                          style={styles.checkInColumn}
                          className="text-white"
                        >
                          {formatCheckIn(emp.checkIn)}
                        </Text>

                        {/* Department */}

                        <Text
                          style={styles.departmentColumn}
                          className="text-white"
                        >
                          {emp.employee?.departmentName}
                        </Text>

                        {/* Designation */}

                        <Text
                          style={styles.designationColumn}
                          className="text-white"
                        >
                          {emp.employee?.designation}
                        </Text>

                        {/* Status */}

                        <View style={styles.statusColumn}>
                          <View
                            className={`self-start px-3 py-1 rounded-xl ${status.background}`}
                          >
                            <Text className={`font-bold ${status.text}`}>
                              {status.label}
                            </Text>
                          </View>
                        </View>
                      </View>
                    </GlassView>
                  );
                })}

                {/* Empty Attendance */}

                {filteredEmployees.length === 0 && (
                  <Text className="text-gray-400 text-center py-6">
                    No attendance records found.
                  </Text>
                )}
              </View>
            </ScrollView>
          </View>
        </View>
      </ScreenScrollView>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  background: {
    flex: 1,
    backgroundColor: '#020617',
  },

  scrollContainer: {
    padding: 8,
    paddingBottom: 24,
  },

  cardGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -4,
  },

  cardWrapper: {
    width: '50%',
    padding: 4,
  },

  iconBox: {
    width: 45,
    height: 45,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  searchInput: {
    paddingVertical: 10,
  },

  table: {
    width: 914,
  },

  serialColumn: {
    width: 65,
  },

  nameColumn: {
    width: 205,
    paddingRight: 12,
  },

  checkInColumn: {
    width: 170,
    paddingRight: 12,
  },

  departmentColumn: {
    width: 140,
    paddingRight: 12,
  },

  designationColumn: {
    width: 180,
    paddingRight: 12,
  },

  statusColumn: {
    width: 130,
  },

  profilePicture: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#64748b',
  },
});

export default AttendenceComponent;
