import { ScreenScrollView } from '../Components/ScreenScroll';
import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  ImageBackground,
  TouchableOpacity,
  Modal,
  StyleSheet,
} from "react-native";

import { FontAwesome6 } from "@react-native-vector-icons/fontawesome6";
import { useSelector } from "react-redux";
import EmployeeSideBar from "./EmployeeSideBar";

const EmpSalary = () => {
  const [selectedMonth, setSelectedMonth] = useState("2026-10");
  const [showPayslip, setShowPayslip] = useState(false);
  const [isMonthOpen, setIsMonthOpen] = useState(false);

  const user = useSelector((store) => store.user.user);

  const monthlyGross = Math.round((user?.salary || 0) / 12);

  // Earnings Breakdown
  const basicSalary = Math.round(monthlyGross * 0.50);
  const allowances = monthlyGross - basicSalary;

  // Deductions Breakdown
  const pf = Math.round(basicSalary * 0.12);
  const professionalTax = monthlyGross > 15000 ? 200 : 0;
  const otherDeductions = 0;

  const totalDeductions =
    pf + professionalTax + otherDeductions;

  const netSalary = monthlyGross - totalDeductions;

  const salaryData = {
    monthlySalary: 50000,
    allowances: 5000,
    deductions: 3000,
    netSalary: 52000,

    employeeId: "BW1024",
    employeeName: "Rahul Sharma",
    department: "Software Development",
    designation: "Backend Developer",
    paymentDate: "05 Nov, 2026",
  };

  const salaryHistory = [
    {
      month: "October 2026",
      date: "2026-10",
      gross: 55000,
      deduction: 3000,
      net: 52000,
      status: "Paid",
    },
    {
      month: "September 2026",
      date: "2026-09",
      gross: 55000,
      deduction: 3000,
      net: 52000,
      status: "Paid",
    },
    {
      month: "August 2026",
      date: "2026-08",
      gross: 55000,
      deduction: 3000,
      net: 52000,
      status: "Paid",
    },
    {
      month: "July 2026",
      date: "2026-07",
      gross: 55000,
      deduction: 3000,
      net: 52000,
      status: "Paid",
    },
    {
      month: "June 2026",
      date: "2026-06",
      gross: 55000,
      deduction: 3000,
      net: 52000,
      status: "Paid",
    },
  ];

  const selectedSalary = salaryHistory.find(
    (item) => item.date === selectedMonth
  );

  const selectedMonthName =
    selectedSalary?.month || "October 2026";

  const selectedPayslip =
    selectedSalary || salaryHistory[0];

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
        <View className="border border-slate-700 bg-white/5 rounded-xl p-3">

          {/* Page Header */}

          <View className="mb-4">
            <Text className="text-3xl font-bold text-cyan-400">
              Salary
            </Text>

            <Text className="text-gray-400 text-sm mt-1">
              View your salary details, payslips and payment history.
            </Text>
          </View>

          {/* Salary Summary Cards */}

          <View className="flex-row flex-wrap mb-3">

            <SalaryCard
              title="Monthly Salary"
              amount={monthlyGross}
              icon="coins"
              color="#4ade80"
              bg="rgba(34,197,94,0.15)"
            />

            <SalaryCard
              title="Allowances"
              amount={allowances}
              icon="gift"
              color="#60a5fa"
              bg="rgba(59,130,246,0.15)"
            />

            <SalaryCard
              title="Deductions"
              amount={totalDeductions}
              icon="circle-minus"
              color="#f87171"
              bg="rgba(239,68,68,0.15)"
            />

            <SalaryCard
              title="Net Salary"
              amount={netSalary}
              icon="wallet"
              color="#c084fc"
              bg="rgba(168,85,247,0.15)"
            />

          </View>

          {/* Latest Payslip */}

          <View className="bg-white/5 rounded-xl p-3 mb-3">

            <View className="border-b border-slate-600 pb-3 mb-3">

              <View className="flex-row items-center gap-3">

                <FontAwesome6
                  name="file-invoice"
                  iconStyle="solid"
                  size={21}
                  color="#22d3ee"
                />

                <Text className="text-xl font-bold text-white">
                  Latest Payslip
                </Text>

              </View>

              {/* Month Dropdown */}

              <TouchableOpacity
                onPress={() => setIsMonthOpen(!isMonthOpen)}
                className="flex-row items-center justify-between bg-white/5 border border-slate-600 rounded-lg px-3 py-3 mt-3"
              >
                <Text className="text-white text-sm">
                  {selectedMonthName}
                </Text>

                <FontAwesome6
                  name={isMonthOpen ? "chevron-up" : "chevron-down"}
                  iconStyle="solid"
                  size={14}
                  color="#94a3b8"
                />
              </TouchableOpacity>

              {isMonthOpen && (
                <View className="bg-slate-800 border border-slate-600 rounded-lg mt-1">

                  {salaryHistory.map((item) => (
                    <TouchableOpacity
                      key={item.date}
                      onPress={() => {
                        setSelectedMonth(item.date);
                        setIsMonthOpen(false);
                      }}
                      className={`px-3 py-3 border-b border-slate-700 ${
                        selectedMonth === item.date
                          ? "bg-white/10"
                          : ""
                      }`}
                    >
                      <Text className="text-white font-semibold">
                        {item.month}
                      </Text>
                    </TouchableOpacity>
                  ))}

                </View>
              )}

            </View>

            {/* Employee Details */}

            <View className="gap-2 mb-3">

              <DetailRow
                label="Employee ID"
                value={salaryData.employeeId}
              />

              <DetailRow
                label="Name"
                value={salaryData.employeeName}
              />

              <DetailRow
                label="Department"
                value={salaryData.department}
              />

              <DetailRow
                label="Designation"
                value={salaryData.designation}
              />

              <DetailRow
                label="Pay Period"
                value={selectedMonthName}
              />

              <DetailRow
                label="Payment Date"
                value={salaryData.paymentDate}
              />

              <DetailRow
                label="Payment Status"
                value={selectedSalary?.status || "Not Available"}
              />

            </View>

            {/* Earnings */}

            <View className="bg-white/5 rounded-lg p-3 mb-3">

              <View className="flex-row justify-between items-center bg-green-500/15 rounded-lg px-3 py-2">

                <Text className="text-green-400 font-bold">
                  Gross Salary
                </Text>

                <Text className="text-green-400 font-bold">
                  ₹{formatMoney(monthlyGross)}
                </Text>

              </View>

              <AmountRow
                label="Basic Salary"
                amount={basicSalary}
              />

              <AmountRow
                label="Allowances"
                amount={allowances}
              />

            </View>

            {/* Deductions */}

            <View className="bg-white/5 rounded-lg p-3 mb-3">

              <View className="flex-row justify-between items-center bg-red-500/15 rounded-lg px-3 py-2">

                <Text className="text-red-400 font-bold">
                  Total Deductions
                </Text>

                <Text className="text-red-400 font-bold">
                  ₹{formatMoney(totalDeductions)}
                </Text>

              </View>

              <AmountRow
                label="Provident Fund (PF)"
                amount={pf}
              />

              <AmountRow
                label="Professional Tax"
                amount={professionalTax}
              />

            </View>

            {/* Net Salary */}

            <View className="border border-blue-400 bg-blue-500/10 rounded-xl p-3">

              <Text className="text-lg font-bold text-white">
                Net Salary (In Hand)
              </Text>

              <Text className="text-2xl font-bold text-cyan-400 mt-1">
                ₹{formatMoney(netSalary)}
              </Text>

            </View>

            <TouchableOpacity
              onPress={() => setShowPayslip(true)}
              className="flex-row justify-center items-center gap-2 bg-cyan-500/15 border border-cyan-500 rounded-xl py-3 mt-3"
            >
              <FontAwesome6
                name="eye"
                iconStyle="solid"
                size={17}
                color="#22d3ee"
              />

              <Text className="text-cyan-400 font-bold">
                View Payslip
              </Text>

            </TouchableOpacity>

          </View>

          {/* Annual Salary Overview */}

          <View className="bg-white/5 rounded-xl p-4 mb-3">

            <Text className="text-xl font-bold text-white mb-4">
              Salary Overview (This Year)
            </Text>

            {/* Circular Chart */}

            <View className="items-center mb-5">

              <View style={styles.outerCircle}>

                <View style={styles.innerCircle}>

                  <Text className="text-xl font-bold text-white">
                    ₹{formatMoney(netSalary * 12)}
                  </Text>

                  <Text className="text-gray-400 text-xs mt-1">
                    Net Paid
                  </Text>

                </View>

              </View>

            </View>

            <View className="gap-4">

              <OverviewRow
                label="Total Earnings"
                amount={user?.salary || 0}
                color="#4ade80"
              />

              <OverviewRow
                label="Total Deductions"
                amount={totalDeductions * 12}
                color="#f87171"
              />

              <OverviewRow
                label="Net Paid"
                amount={netSalary * 12}
                color="#60a5fa"
              />

            </View>

          </View>

          {/* Salary History */}

          <View className="bg-white/5 rounded-xl p-3">

            <View className="flex-row justify-between items-center mb-3">

              <Text className="text-xl font-bold text-white">
                Salary History
              </Text>

              <Text className="text-cyan-400 text-sm">
                {salaryHistory.length} Records
              </Text>

            </View>

            <ScrollView
              horizontal
              nestedScrollEnabled
              showsHorizontalScrollIndicator={false}
            >

              <View>

                {/* Table Header */}

                <View className="flex-row bg-white/15 rounded-t-lg">

                  <TableCell text="Month" width={100} header />

                  <TableCell text="Gross Salary" width={120} header />

                  <TableCell text="Deductions" width={110} header />

                  <TableCell text="Net Salary" width={120} header />

                  <TableCell text="Status" width={90} header />

                </View>

                {/* Table Rows */}

                {salaryHistory.map((item) => (
                  <TouchableOpacity
                    key={item.date}
                    onPress={() => setSelectedMonth(item.date)}
                    className={`flex-row items-center border-b border-slate-600 ${
                      selectedMonth === item.date
                        ? "bg-slate-600/50"
                        : ""
                    }`}
                  >

                    <TableCell
                      text={item.month.split(" ")[0]}
                      width={100}
                    />

                    <TableCell
                      text={`₹${formatMoney(item.gross)}`}
                      width={120}
                    />

                    <TableCell
                      text={`₹${formatMoney(item.deduction)}`}
                      width={110}
                    />

                    <TableCell
                      text={`₹${formatMoney(item.net)}`}
                      width={120}
                    />

                    <View
                      style={{ width: 90 }}
                      className="items-start px-2"
                    >

                      <View className="bg-green-600/20 border border-green-600/30 px-3 py-1 rounded-full">

                        <Text className="text-green-400 text-xs">
                          {item.status}
                        </Text>

                      </View>

                    </View>

                  </TouchableOpacity>
                ))}

              </View>

            </ScrollView>

          </View>

        </View>

      </ScreenScrollView>

      {/* Payslip Modal */}

      <Modal
        visible={showPayslip}
        transparent
        animationType="none"
        onRequestClose={() => setShowPayslip(false)}
      >

        <View style={styles.modalOverlay}>

          <View style={styles.modalContainer}>

            <View className="flex-row justify-between items-center border-b border-slate-600 p-4">

              <Text className="text-xl font-bold text-white">
                Salary Payslip
              </Text>

              <TouchableOpacity
                onPress={() => setShowPayslip(false)}
              >
                <FontAwesome6
                  name="xmark"
                  iconStyle="solid"
                  size={22}
                  color="#9ca3af"
                />
              </TouchableOpacity>

            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ padding: 16 }}
            >

              <View className="items-center border-b border-slate-600 pb-5 mb-5">

                <Text className="text-2xl font-bold text-cyan-400 text-center">
                  BlueWave Technologies
                </Text>

                <Text className="text-gray-400 text-sm mt-1">
                  Salary Payslip - {selectedMonthName}
                </Text>

              </View>

              <View className="gap-3 mb-6">

                <DetailRow
                  label="Employee ID"
                  value={salaryData.employeeId}
                />

                <DetailRow
                  label="Employee Name"
                  value={salaryData.employeeName}
                />

                <DetailRow
                  label="Department"
                  value={salaryData.department}
                />

                <DetailRow
                  label="Designation"
                  value={salaryData.designation}
                />

              </View>

              <Text className="font-bold text-green-400 mb-3">
                Earnings
              </Text>

              <AmountRow
                label="Basic Salary"
                amount={salaryData.monthlySalary}
              />

              <AmountRow
                label="Allowances"
                amount={salaryData.allowances}
              />

              <View className="border-t border-slate-600 mt-3 pt-3 mb-5">

                <AmountRow
                  label="Gross Salary"
                  amount={
                    salaryData.monthlySalary +
                    salaryData.allowances
                  }
                />

              </View>

              <Text className="font-bold text-red-400 mb-3">
                Deductions
              </Text>

              <AmountRow label="PF" amount={1500} />

              <AmountRow
                label="Professional Tax"
                amount={200}
              />

              <AmountRow
                label="Other Deductions"
                amount={1300}
              />

              <View className="flex-row justify-between border-t border-slate-600 mt-5 pt-4">

                <Text className="text-xl font-bold text-cyan-400">
                  Net Salary
                </Text>

                <Text className="text-xl font-bold text-cyan-400">
                  ₹{formatMoney(selectedPayslip.net)}
                </Text>

              </View>

            </ScrollView>

            <View className="border-t border-slate-600 p-4">

              <TouchableOpacity
                onPress={() => setShowPayslip(false)}
                className="bg-slate-600 rounded-lg py-3 items-center"
              >

                <Text className="text-white font-bold">
                  Close
                </Text>

              </TouchableOpacity>

            </View>

          </View>

        </View>

      </Modal>

    </ImageBackground>
  );
};

// Format Money

const formatMoney = (amount) =>
  Number(amount || 0).toLocaleString("en-IN");

// Salary Summary Card

const SalaryCard = ({ title, amount, icon, color, bg }) => (
  <View style={styles.cardWrapper}>

    <View className="bg-white/5 border border-white/15 rounded-xl p-3 items-center">

      <View
        style={[
          styles.iconBox,
          { backgroundColor: bg },
        ]}
      >
        <FontAwesome6
          name={icon}
          iconStyle="solid"
          size={27}
          color={color}
        />

      </View>

      <Text className="font-bold text-slate-400 text-sm mt-2">
        {title}
      </Text>

      <Text className="text-xl font-bold text-white mt-1">
        ₹{formatMoney(amount)}
      </Text>

    </View>

  </View>
);

// Employee Details Row

const DetailRow = ({ label, value }) => (
  <View className="flex-row justify-between items-start gap-3 border-b border-slate-600 pb-2">

    <Text className="text-gray-400 text-sm flex-1">
      {label}
    </Text>

    <Text className="text-white text-sm font-semibold flex-1 text-right">
      {value}
    </Text>

  </View>
);

// Salary Amount Row

const AmountRow = ({ label, amount }) => (
  <View className="flex-row justify-between items-center py-2">

    <Text className="text-gray-300 text-sm">
      {label}
    </Text>

    <Text className="text-white font-semibold text-sm">
      ₹{formatMoney(amount)}
    </Text>

  </View>
);

// Annual Overview Row

const OverviewRow = ({ label, amount, color }) => (
  <View className="flex-row justify-between items-center border-b border-slate-600 pb-3">

    <View className="flex-row items-center gap-2">

      <FontAwesome6
        name="circle"
        iconStyle="solid"
        size={12}
        color={color}
      />

      <Text className="text-gray-300 text-sm">
        {label}
      </Text>

    </View>

    <Text className="font-bold text-white text-sm">
      ₹{formatMoney(amount)}
    </Text>

  </View>
);

// Salary History Table Cell

const TableCell = ({ text, width, header }) => (
  <View style={{ width, padding: 12 }}>

    <Text
      className={`text-sm ${
        header
          ? "font-bold text-gray-200"
          : "text-white"
      }`}
    >
      {text}
    </Text>

  </View>
);

const styles = StyleSheet.create({
  background: {
    flex: 1,
    backgroundColor: "#0f172a",
  },

  scrollContainer: {
    padding: 8,
    paddingBottom: 24,
  },

  cardWrapper: {
    width: "50%",
    padding: 3,
  },

  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  outerCircle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 13,
    borderColor: "#22c55e",
    borderTopColor: "#334155",
    alignItems: "center",
    justifyContent: "center",
  },

  innerCircle: {
    flex: 1,
    width: "100%",
    borderRadius: 80,
    backgroundColor: "#1e293b",
    alignItems: "center",
    justifyContent: "center",
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "center",
    padding: 12,
  },

  modalContainer: {
    backgroundColor: "#1e293b",
    borderWidth: 1,
    borderColor: "#475569",
    borderRadius: 12,
    maxHeight: "90%",
    overflow: "hidden",
  },
});

export default EmpSalary;