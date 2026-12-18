import { ScreenScrollView } from '../Components/ScreenScroll';
import { API_END_POINT } from "../constants";
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  ImageBackground,
  ScrollView,
  StyleSheet,
} from "react-native";

import { FontAwesome6 } from "@react-native-vector-icons/fontawesome6";
import { useNavigation } from "@react-navigation/native";
import Svg, { Circle } from "react-native-svg";
import axios from "axios";

import SideBar from "./SideBar";
import useFetchMyTeam from "../Hooks/useFetchMyTeam";
import useFetchTeamLeave from "../Hooks/useFetchTeamLeave";

const CircularProgress = ({ percentage }) => {
  const radius = 26;
  const circumference = 2 * Math.PI * radius;

  return (
    <View style={styles.progressContainer}>
      <Svg width={64} height={64} viewBox="0 0 64 64">
        <Circle
          cx={32}
          cy={32}
          r={radius}
          stroke="#334155"
          strokeWidth={7}
          fill="none"
        />

        <Circle
          cx={32}
          cy={32}
          r={radius}
          stroke="#22c55e"
          strokeWidth={7}
          fill="none"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={
            circumference * (1 - percentage / 100)
          }
          rotation={-90}
          origin="32,32"
        />
      </Svg>

      <View style={styles.progressText}>
        <Text className="text-white font-bold">
          {percentage}%
        </Text>
      </View>
    </View>
  );
};

const SummaryCard = ({
  icon,
  color,
  title,
  value,
  percentage,
}) => {
  return (
    <View style={styles.cardWrapper}>
      <View className="bg-white/5 border border-slate-600 rounded-xl p-3">

        <View className="flex-row items-center gap-2">
          <View
            style={[
              styles.iconBox,
              { backgroundColor: color },
            ]}
          >
            <FontAwesome6
              name={icon}
              size={24}
              color="white"
              iconStyle="solid"
            />
          </View>

          <Text className="text-white font-bold flex-1">
            {title}
          </Text>
        </View>

        <View className="flex-row items-center justify-between mt-3">
          <Text className="text-white text-3xl font-bold">
            {value}
          </Text>

          {percentage !== undefined && (
            <CircularProgress percentage={percentage} />
          )}
        </View>

      </View>
    </View>
  );
};

const TeamMembersComponent = () => {
  const navigation = useNavigation();

  const [loading, setLoading] = useState(false);

  const teamMembers = useFetchMyTeam() || [];
  const teamLeave = useFetchTeamLeave() || [];

  const PendingLeave = teamLeave.filter(
    (leave) => leave.status === "Pending"
  );

  const [searchText, setSearchText] = useState("");
  const [searchedMember, setSearchedMember] = useState([]);

  useEffect(() => {
    let active = true;

    if (!searchText.trim()) {
      setSearchedMember([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setSearchedMember([]);

    const timer = setTimeout(async () => {
      try {
        const res = await axios.post(
          API_END_POINT + "/search-team-member",
          {
            value: searchText.trim(),
          },
          {
            withCredentials: true,
          }
        );

        if (active && res.data.success) {
          setSearchedMember(res.data.SearchMembers || []);
        }
      } catch (error) {
        if (active) {
          setSearchedMember([]);
          console.error("Search error", error.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }, 500);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [searchText]);

  const members = searchText.trim()
    ? searchedMember
    : teamMembers;

  return (
    <ImageBackground
      source={require("../assets/ManagerMobile.jpg")}
      resizeMode="cover"
      style={styles.background}
    >
      <View className="mt-14">
        <SideBar />
      </View>

      <ScreenScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}

        <View className="mt-2 mb-4">
          <Text className="text-3xl font-bold text-white">
            Team Members
          </Text>

          <Text className="text-gray-300 mt-1">
            View and manage your team members
          </Text>
        </View>

        {/* Search */}

        <View className="flex-row items-center gap-3 px-3 border border-slate-700 rounded-xl bg-white/5">

          <FontAwesome6
            name="magnifying-glass"
            size={18}
            color="#ffffff"
            iconStyle="solid"
          />

          <TextInput
            value={searchText}
            onChangeText={setSearchText}
            placeholder="Search team member"
            placeholderTextColor="#9ca3af"
            className="flex-1 text-white font-bold"
            style={styles.searchInput}
          />

        </View>

        {/* Summary Cards */}

        <View style={styles.cardsContainer}>

          <SummaryCard
            icon="users"
            color="#2563eb"
            title="Team Members"
            value={teamMembers.length}
          />

          <SummaryCard
            icon="calendar-check"
            color="#16a34a"
            title="Present Today"
            value="10/12"
            percentage={50}
          />

          <SummaryCard
            icon="calendar-days"
            color="#ca8a04"
            title="Leave Request"
            value={PendingLeave.length}
          />

          <SummaryCard
            icon="list-check"
            color="#9333ea"
            title="My Tasks"
            value={8}
          />

        </View>

        {/* Team Members Table */}

        <View className="border border-slate-700 rounded-xl mt-3 overflow-hidden">

          {loading ? (
            <View className="items-center py-16">
              <Text className="text-white font-bold">
                searching...
              </Text>
            </View>
          ) : searchText.trim() && members.length === 0 ? (
            <View className="items-center py-16">
              <Text className="text-white font-bold">
                Not Found
              </Text>
            </View>
          ) : (
            <ScrollView
              horizontal
              nestedScrollEnabled
              showsHorizontalScrollIndicator
            >
              <View>

                {/* Table Header */}

                <View style={styles.tableHeader}>
                  {[
                    ["Sr. No.", 65],
                    ["Name", 200],
                    ["EmpId", 220],
                    ["Department", 130],
                    ["Designation", 160],
                    ["Status", 100],
                  ].map(([label, width]) => (
                    <Text
                      key={label}
                      style={[styles.headerText, { width }]}
                    >
                      {label}
                    </Text>
                  ))}
                </View>

                {/* Table Rows */}

                {members.map((member, index) => (
                  <View
                    key={member._id || index}
                    style={styles.tableRow}
                  >

                    <Text
                      style={[
                        styles.cellText,
                        { width: 65 },
                      ]}
                    >
                      {index + 1}.
                    </Text>

                    <TouchableOpacity
                      onPress={() =>
                        navigation.navigate("emp-profile", {
                          id: member._id,
                        })
                      }
                      style={styles.nameCell}
                    >

                      <Image
                        source={
                          member.profilePicture
                            ? { uri: member.profilePicture }
                            : member.gender === "MALE"
                            ? require("../assets/Male.png")
                            : require("../assets/Female.png")
                        }
                        style={styles.profileImage}
                      />

                      <Text
                        className="text-cyan-400 font-bold flex-1"
                        numberOfLines={2}
                      >
                        {member.name} {member.lastName}
                      </Text>

                    </TouchableOpacity>

                    <Text
                      style={[
                        styles.cellText,
                        { width: 220 },
                      ]}
                    >
                      {member.email}
                    </Text>

                    <Text
                      style={[
                        styles.cellText,
                        { width: 130 },
                      ]}
                    >
                      {member.departmentName}
                    </Text>

                    <Text
                      style={[
                        styles.cellText,
                        { width: 160 },
                      ]}
                    >
                      {member.designation}
                    </Text>

                    <View style={{ width: 100 }}>
                      <View className="bg-green-600 rounded-xl px-3 py-1 self-start">
                        <Text className="text-white font-bold text-sm">
                          {member.status}
                        </Text>
                      </View>
                    </View>

                  </View>
                ))}

              </View>
            </ScrollView>
          )}

        </View>

      </ScreenScrollView>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  background: {
    flex: 1,
    backgroundColor: "#020617",
  },

  scrollView: {
    flex: 1,
  },

  scrollContent: {
    padding: 10,
  },

  searchInput: {
    paddingVertical: 12,
  },

  cardsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: -4,
    marginTop: 12,
  },

  cardWrapper: {
    width: "50%",
    padding: 4,
  },

  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },

  progressContainer: {
    width: 64,
    height: 64,
    justifyContent: "center",
    alignItems: "center",
  },

  progressText: {
    position: "absolute",
    justifyContent: "center",
    alignItems: "center",
  },

  tableHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 15,
    paddingHorizontal: 12,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderBottomWidth: 1,
    borderColor: "#475569",
  },

  headerText: {
    color: "#ffffff",
    fontWeight: "bold",
    paddingRight: 8,
  },

  tableRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginTop: 8,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderRadius: 12,
  },

  cellText: {
    color: "#ffffff",
    fontWeight: "600",
    paddingRight: 10,
  },

  nameCell: {
    width: 200,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingRight: 10,
  },

  profileImage: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#64748b",
  },
});

export default TeamMembersComponent;
