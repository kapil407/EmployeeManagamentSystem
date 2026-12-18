import { ScreenScrollView } from '../Components/ScreenScroll';
import { API_END_POINT } from "../constants";
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  Alert,
  StyleSheet,
} from 'react-native';

import { FontAwesome6 } from '@react-native-vector-icons/fontawesome6';
import DateTimePicker from '../Components/CompatibleDateTimePicker';

import EmployeeSideBar from './EmployeeSideBar';
import axios from 'axios';
import { useDispatch } from 'react-redux';
import { addLeave, setLeave } from '../redux/LeaveSlice';
import Toast from 'react-native-toast-message';

const leaveLimits = {
  Casual: 12,
  Sick: 8,
  Earned: 15,
};

const getLocalDate = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

const EmpApplyLeave = () => {
  const dispatch = useDispatch();

  const [flage, setFlage] = useState(false);
  const [leaveType, setLeaveType] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');

  const [requests, setRequests] = useState([]);
  const [leaveUsed, setLeaveUsed] = useState([]);

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [datePicker, setDatePicker] = useState(null);

  const [isSubmitting, setIsSubmitting] = useState(false);

  // Approved leave calculation

  const balance = leaveUsed.reduce(
    (result, leave) => {
      if (
        leave.status === 'Approved' &&
        Object.prototype.hasOwnProperty.call(result, leave.leaveType)
      ) {
        result[leave.leaveType] += Number(leave.totalDays) || 0;
      }

      return result;
    },
    {
      Casual: 0,
      Sick: 0,
      Earned: 0,
    },
  );

  const totalUsed = balance.Casual + balance.Sick + balance.Earned;

  const totalRemaining = 35 - totalUsed;

  const availableBalance = leaveType
    ? Math.max(0, leaveLimits[leaveType] - balance[leaveType])
    : 0;

  const totalDays =
    startDate && endDate && endDate >= startDate
      ? Math.floor(
          (new Date(`${endDate}T00:00:00Z`) -
            new Date(`${startDate}T00:00:00Z`)) /
            86400000,
        ) + 1
      : 0;

  const resetForm = () => {
    setLeaveType('');
    setStartDate('');
    setEndDate('');
    setReason('');
    setIsDropdownOpen(false);
  };

  // Apply Leave

  const ApplyLeaveHandler = async () => {
    if (isSubmitting) return;

    if (!leaveType || !startDate || !endDate || !reason.trim()) {
      Alert.alert('Please fill all required fields.');
      return;
    }

    if (endDate < startDate) {
      Alert.alert('To Date cannot be earlier than From Date.');
      return;
    }

    if (startDate < getLocalDate()) {
      Alert.alert('Past dates cannot be selected.');
      return;
    }

    if (totalDays > availableBalance) {
      Alert.alert('Insufficient leave balance.');
      return;
    }

    try {
      setIsSubmitting(true);

      const res = await axios.post(
        API_END_POINT + '/apply-leave',
        {
          leaveType,
          startDate,
          endDate,
          reason,
          totalDays,
        },
        {
          withCredentials: true,
        },
      );

      if (res.data.success) {
        dispatch(addLeave(res.data.newApply));

        setFlage(prev => !prev);

        Toast.show({
          type: 'success',
          text1: res.data.message,
        });

        resetForm();
      }
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: error.response?.data?.message || 'Unable to apply for leave',
      });

      console.log('Leave application error', error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Fetch Leave History

  useEffect(() => {
    let active = true;

    const LeaveHistory = async () => {
      try {
        const res = await axios.get(API_END_POINT + '/get-leavehistory', {
          withCredentials: true,
        });

        if (active && res.data.success) {
          const allLeave = Array.isArray(res.data.AllLeave)
            ? res.data.AllLeave
            : [];

          dispatch(setLeave(allLeave));

          setLeaveUsed(allLeave);
          setRequests(allLeave);
        }
      } catch (error) {
        console.log('Leave history error', error.message);
      }
    };

    LeaveHistory();

    return () => {
      active = false;
    };
  }, [flage, dispatch]);

  // Date Picker

  const handleDateChange = (event, selectedDate) => {
    const selectedField = datePicker;

    setDatePicker(null);

    if (event.type !== 'set' || !selectedDate) return;

    const formattedDate = getLocalDate(selectedDate);

    if (selectedField === 'start') {
      setStartDate(formattedDate);

      if (endDate && formattedDate > endDate) {
        setEndDate('');
      }
    } else {
      setEndDate(formattedDate);
    }
  };

  const formatDate = date => {
    if (!date) return 'N/A';

    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    });
  };

  const getStatusStyle = status => {
    switch (status) {
      case 'Approved':
        return {
          color: '#4ade80',
          backgroundColor: 'rgba(22,163,74,0.2)',
          borderColor: 'rgba(22,163,74,0.3)',
        };

      case 'Pending':
        return {
          color: '#facc15',
          backgroundColor: 'rgba(202,138,4,0.2)',
          borderColor: 'rgba(202,138,4,0.3)',
        };

      case 'Rejected':
        return {
          color: '#f87171',
          backgroundColor: 'rgba(220,38,38,0.2)',
          borderColor: 'rgba(220,38,38,0.3)',
        };

      default:
        return {
          color: '#ffffff',
          backgroundColor: '#475569',
          borderColor: '#64748b',
        };
    }
  };

  const isDisabled =
    !leaveType ||
    !startDate ||
    !endDate ||
    !reason.trim() ||
    totalDays <= 0 ||
    totalDays > availableBalance ||
    isSubmitting;

  return (
    <ImageBackground
      source={require('../assets/empProfile1.png')}
      resizeMode="cover"
      style={styles.background}
    >
      <EmployeeSideBar />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScreenScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContainer}
        >
          <View className="border border-slate-700 bg-white/5 rounded-xl p-3">
            {/* Page Header */}

            <View className="mb-4">
              <Text className="text-3xl font-bold text-cyan-400">
                Apply Leave
              </Text>

              <Text className="text-gray-400 text-sm mt-1">
                Submit a leave request and track its status.
              </Text>
            </View>

            {/* Leave Balance */}

            <Text className="text-xl font-bold text-white mb-3">
              Leave Balance{' '}
              <Text className="text-gray-400 text-sm font-normal">
                (This Year)
              </Text>
            </Text>

            <View style={styles.balanceGrid}>
              <LeaveBalanceCard
                title="Casual Leave"
                value={`${12 - balance.Casual}/12`}
                icon="umbrella-beach"
                color="#4ade80"
                bg="rgba(34,197,94,0.15)"
              />

              <LeaveBalanceCard
                title="Sick Leave"
                value={`${8 - balance.Sick}/8`}
                icon="briefcase-medical"
                color="#c084fc"
                bg="rgba(168,85,247,0.15)"
              />

              <LeaveBalanceCard
                title="Earned Leave"
                value={`${15 - balance.Earned}/15`}
                icon="layer-group"
                color="#60a5fa"
                bg="rgba(59,130,246,0.15)"
              />

              <LeaveBalanceCard
                title="Total Remaining"
                value={`${totalRemaining}/35`}
                icon="calendar-check"
                color="#facc15"
                bg="rgba(234,179,8,0.15)"
              />
            </View>

            {/* Apply New Leave */}

            <View className="bg-white/5 rounded-xl p-3 mt-4">
              <Text className="text-xl font-bold text-white mb-4">
                Apply New Leave
              </Text>

              {/* Leave Type */}

              <RequiredLabel title="Leave Type" />

              <TouchableOpacity
                onPress={() => setIsDropdownOpen(prev => !prev)}
                style={styles.input}
                className="flex-row justify-between items-center"
              >
                <Text
                  style={{
                    color: leaveType ? '#ffffff' : '#9ca3af',
                  }}
                >
                  {leaveType ? `${leaveType} Leave` : 'Select Leave Type'}
                </Text>

                <FontAwesome6
                  name={isDropdownOpen ? 'chevron-up' : 'chevron-down'}
                  iconStyle="solid"
                  size={14}
                  color="#ffffff"
                />
              </TouchableOpacity>

              {isDropdownOpen && (
                <View className="bg-slate-800 border border-slate-600 rounded-lg mt-1">
                  {Object.keys(leaveLimits).map(type => (
                    <TouchableOpacity
                      key={type}
                      onPress={() => {
                        setLeaveType(type);
                        setIsDropdownOpen(false);
                      }}
                      className="px-3 py-3 border-b border-slate-700"
                    >
                      <Text className="text-white font-semibold">
                        {type} Leave
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {/* From and To Date */}

              <View style={styles.dateRow}>
                <View style={styles.dateColumn}>
                  <RequiredLabel title="From Date" />

                  <TouchableOpacity
                    onPress={() => setDatePicker('start')}
                    style={styles.input}
                    className="flex-row items-center justify-between"
                  >
                    <Text
                      style={{
                        color: startDate ? '#ffffff' : '#9ca3af',
                        flexShrink: 1,
                        fontSize: 12,
                      }}
                    >
                      {startDate ? formatDate(startDate) : 'Select Date'}
                    </Text>

                    <FontAwesome6
                      name="calendar-days"
                      iconStyle="solid"
                      size={16}
                      color="#9ca3af"
                    />
                  </TouchableOpacity>
                </View>

                <View style={styles.dateColumn}>
                  <RequiredLabel title="To Date" />

                  <TouchableOpacity
                    disabled={!startDate}
                    onPress={() => setDatePicker('end')}
                    style={[styles.input, !startDate && { opacity: 0.5 }]}
                    className="flex-row items-center justify-between"
                  >
                    <Text
                      style={{
                        color: endDate ? '#ffffff' : '#9ca3af',
                        flexShrink: 1,
                        fontSize: 12,
                      }}
                    >
                      {endDate ? formatDate(endDate) : 'Select Date'}
                    </Text>

                    <FontAwesome6
                      name="calendar-days"
                      iconStyle="solid"
                      size={16}
                      color="#9ca3af"
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {datePicker && (
                <DateTimePicker
                  mode="date"
                  display="default"
                  value={
                    datePicker === 'start'
                      ? startDate
                        ? new Date(`${startDate}T00:00:00`)
                        : new Date()
                      : new Date(`${endDate || startDate}T00:00:00`)
                  }
                  minimumDate={
                    datePicker === 'end' && startDate
                      ? new Date(`${startDate}T00:00:00`)
                      : new Date(`${getLocalDate()}T00:00:00`)
                  }
                  onChange={handleDateChange}
                />
              )}

              {/* Total Requested Days */}

              <View
                style={styles.input}
                className="flex-row items-center justify-between mt-4"
              >
                <Text className="text-gray-300 text-sm flex-shrink">
                  Total Requested Days
                </Text>

                <Text className="text-xl font-bold text-cyan-400">
                  {totalDays} Days
                </Text>
              </View>

              {/* Reason */}

              <View className="mt-4 ">
                <RequiredLabel title="Reason" />

                <TextInput
                  value={reason}
                  onChangeText={setReason}
                  placeholder="Enter reason for leave..."
                  placeholderTextColor="#9ca3af"
                  maxLength={300}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                  style={[styles.input, styles.reasonInput]}
                  className='bg-slate-900/30'
                />

                <Text className="text-gray-400 text-xs text-right mt-1">
                  {reason.length}/300
                </Text>
              </View>

              {/* Available Balance */}

              <View
                style={styles.input}
                className="flex-row items-center justify-between mt-3"
              >
                <Text className="text-gray-300 text-sm">Available Balance</Text>

                <Text className="text-green-400 font-bold">
                  {leaveType ? `${availableBalance} Days` : '--'}
                </Text>
              </View>

              {leaveType && totalDays > availableBalance && (
                <View className="flex-row items-center gap-2 mt-2">
                  <FontAwesome6
                    name="circle-exclamation"
                    iconStyle="solid"
                    size={15}
                    color="#f87171"
                  />

                  <Text className="text-red-400 text-sm flex-1">
                    Insufficient leave balance.
                  </Text>
                </View>
              )}

              {/* Buttons */}

              <View className="flex-row gap-3 mt-5">
                <TouchableOpacity
                  onPress={resetForm}
                  disabled={isSubmitting}
                  className="flex-1 bg-slate-600 rounded-lg py-3 flex-row items-center justify-center gap-2"
                >
                  <FontAwesome6
                    name="xmark"
                    iconStyle="solid"
                    size={16}
                    color="#ffffff"
                  />

                  <Text className="text-white font-bold">Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  disabled={isDisabled}
                  onPress={ApplyLeaveHandler}
                  style={{ opacity: isDisabled ? 0.4 : 1 }}
                  className="flex-1 bg-cyan-500 rounded-lg py-3 px-1 flex-row items-center justify-center gap-2"
                >
                  <FontAwesome6
                    name="paper-plane"
                    iconStyle="solid"
                    size={14}
                    color="#0f172a"
                  />

                  <Text className="text-slate-900 font-bold flex-shrink">
                    {isSubmitting ? 'Submitting...' : 'Submit Request'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Leave Summary */}

            <View className="bg-white/5 border border-white/15 rounded-xl p-3 mt-4">
              <View className="flex-row items-center gap-3 mb-4">
                <View
                  style={[
                    styles.iconBox,
                    {
                      backgroundColor: 'rgba(34,197,94,0.15)',
                      borderRadius: 30,
                    },
                  ]}
                >
                  <FontAwesome6
                    name="calendar-check"
                    iconStyle="solid"
                    size={24}
                    color="#4ade80"
                  />
                </View>

                <Text className="text-xl font-bold text-white">
                  Leave Summary
                </Text>
              </View>

              <SummaryRow
                label="Requested Days"
                value={totalDays || '--'}
                color="#ffffff"
              />

              <SummaryRow
                label="Available Balance"
                value={`${leaveType ? availableBalance : totalRemaining} Days`}
                color="#4ade80"
              />

              <SummaryRow
                label="Request Status"
                value="Pending"
                color="#facc15"
                last
              />
            </View>

            {/* Recent Leave Requests */}

            <View className="bg-white/5 border border-white/15 rounded-xl p-3 mt-4">
              <View className="flex-row justify-between items-center mb-3 gap-2">
                <Text className="text-xl font-bold text-white flex-1">
                  Recent Leave Requests
                </Text>

                <View className="flex-row items-center gap-1">
                  <Text className="text-cyan-400 text-sm">View All</Text>

                  <FontAwesome6
                    name="arrow-right"
                    iconStyle="solid"
                    size={12}
                    color="#22d3ee"
                  />
                </View>
              </View>

              {/* Table */}

              <ScrollView
                horizontal
                nestedScrollEnabled
                showsHorizontalScrollIndicator
              >
                <View style={{ width: 470 }}>
                  <View style={styles.tableHeader}>
                    <Text style={[styles.headerText, { width: 100 }]}>
                      Leave Type
                    </Text>

                    <Text style={[styles.headerText, { width: 170 }]}>
                      Duration
                    </Text>

                    <Text style={[styles.headerText, { width: 65 }]}>Days</Text>

                    <Text style={[styles.headerText, { width: 110 }]}>
                      Status
                    </Text>
                  </View>

                  {requests.map(request => {
                    const statusStyle = getStatusStyle(request.status);

                    return (
                      <View key={request._id} style={styles.tableRow}>
                        <Text style={[styles.cellText, { width: 100 }]}>
                          {request.leaveType}
                        </Text>

                        <View style={{ width: 170 }}>
                          <Text className="text-gray-100 text-sm">
                            {formatDate(request.startDate)}
                          </Text>

                          <Text className="text-gray-200 text-xs mt-1">
                            To {formatDate(request.endDate)}
                          </Text>
                        </View>

                        <Text
                          style={{
                            width: 65,
                            color: '#22d3ee',
                            fontWeight: 'bold',
                          }}
                        >
                          {request.totalDays}
                        </Text>

                        <View style={{ width: 110 }}>
                          <View
                            style={{
                              alignSelf: 'flex-start',
                              backgroundColor: statusStyle.backgroundColor,
                              borderColor: statusStyle.borderColor,
                              borderWidth: 1,
                              borderRadius: 20,
                              paddingHorizontal: 10,
                              paddingVertical: 5,
                            }}
                          >
                            <Text
                              style={{
                                color: statusStyle.color,
                                fontSize: 12,
                                fontWeight: '600',
                              }}
                            >
                              {request.status}
                            </Text>
                          </View>
                        </View>
                      </View>
                    );
                  })}
                </View>
              </ScrollView>

              {requests.length === 0 && (
                <Text className="text-gray-400 text-center py-6">
                  No leave requests found.
                </Text>
              )}
            </View>
          </View>
        </ScreenScrollView>
      </KeyboardAvoidingView>
    </ImageBackground>
  );
};

// Required Label

const RequiredLabel = ({ title }) => (
  <Text className="text-white text-sm font-semibold mb-2">
    {title} <Text className="text-red-400">*</Text>
  </Text>
);

// Leave Balance Card

const LeaveBalanceCard = ({ title, value, icon, color, bg }) => (
  <View style={styles.balanceCardWrapper}>
    <View style={styles.balanceCard}>
      <View style={[styles.iconBox, { backgroundColor: bg }]}>
        <FontAwesome6 name={icon} iconStyle="solid" size={26} color={color} />
      </View>

      <Text className="text-white font-bold text-sm mt-2 text-center">
        {title}
      </Text>

      <Text className="text-white font-bold text-2xl mt-1">{value}</Text>
    </View>
  </View>
);

// Leave Summary Row

const SummaryRow = ({ label, value, color, last }) => (
  <View style={[styles.summaryRow, last && { borderBottomWidth: 0 }]}>
    <Text className="text-gray-300 flex-1">{label}</Text>

    <Text
      style={{
        color,
        fontWeight: 'bold',
      }}
    >
      {value}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  background: {
    flex: 1,
    backgroundColor: '#020617',
  },

  scrollContainer: {
    padding: 8,
    paddingBottom: 30,
  },

  balanceGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -4,
  },

  balanceCardWrapper: {
    width: '50%',
    padding: 4,
  },

  balanceCard: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: '#475569',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    minHeight: 135,
  },

  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  input: {
    width: '100%',
    // backgroundColor: 'rgba(7, 15, 38, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 12,
    color: '#ffffff',
  },

  dateRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 16,
  },

  dateColumn: {
    flex: 1,
    minWidth: 0,
  },

  reasonInput: {
    minHeight: 110,
    fontSize: 14,
  },

  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#475569',
    paddingVertical: 12,
    gap: 10,
  },

  tableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 10,
    paddingVertical: 14,
  },

  headerText: {
    color: '#e5e7eb',
    fontWeight: '600',
    fontSize: 13,
  },

  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderBottomWidth: 1,
    borderBottomColor: '#475569',
    paddingHorizontal: 10,
    paddingVertical: 14,
  },

  cellText: {
    color: '#f3f4f6',
    fontSize: 14,
  },
});

export default EmpApplyLeave;
