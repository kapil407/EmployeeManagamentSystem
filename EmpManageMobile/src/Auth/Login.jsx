import { ScreenScrollView } from '../Components/ScreenScroll';

import React, { useRef, useState } from "react";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from "react-native";

import { FontAwesome6 } from "@react-native-vector-icons/fontawesome6";

import DevicePicker from "./DevicePicker";
import { workApi } from "../Utils/workApi";
import { useDispatch } from "react-redux";

import Toast from "react-native-toast-message";

import { setUser } from "../redux/UserSlice.js";
import { setEmployee } from "../redux/EmployeeSlice.js";

import PublicNavbar from "../Home/PublicNavbar.jsx";
import GlassView from "../Components/GlassView.jsx";


/* Feature Data */

const features = [
  {
    title: "Smart Attendance",
    description:
      "Work Mode check-in tracking with custom half-day & absent logic.",
  },
  {
    title: "Department & Role Management",
    description:
      "Easily organize admins, managers, and employees with role-based dashboard access.",
  },
  
];


/* Feature Card */

const FeatureCard = ({ title, description }) => {

  return (

    <GlassView
      blur="xs"
      className="w-full px-4 py-2 rounded-xl "
    >

      <View className="flex-row items-center gap-3">

        <View style={styles.featureIcon}>

          <FontAwesome6
            name="circle-check"
            size={20}
            color="#38bdf8"
            iconStyle="regular"
          />

        </View>

        <Text className="flex-1 text-xl font-bold text-white">

          {title}

        </Text>

      </View>

      <Text className="ml-8 mt-1 text-gray-200">

        {description}

      </Text>

    </GlassView>

  );

};


/* Login Component */

const LoginHandler = () => {

  const dispatch = useDispatch();
  const [busy, setBusy] = useState(false);
  const [devices, setDevices] = useState(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const scrollRef = useRef(null);
  const passwordRef = useRef(null);
  const formTop = useRef(0);
  const fieldsTop = useRef(0);
  const passwordTop = useRef(0);

  // ScrollView clamps the offset when the entire form already fits.
  const revealField = field => {
    if (!field) return;
    const offset = field === "Password" ? passwordTop.current : 0;
    scrollRef.current?.scrollTo({
      y: Math.max(0, formTop.current + fieldsTop.current + offset - 12),
      animated: true,
    });
  };

  const [FocusedInput, setFocusedInput] =
    useState(null);

  const [showPassword, setShowPassword] =
    useState(true);


  /* Show / Hide Password */

  const showPasswordHandler = () => {

    setShowPassword((prev) => !prev);

  };


  /* Login Handler */

  const loginHandler = async replaceSessionId => {
    if (busy) return;
    setBusy(true);
    try {
      const { data } = await workApi.post(
        "/login",
        { email, password, replaceSessionId },
        { headers: { "X-Mobile-Platform": Platform.OS } }
      );
      if (data.success) {
        dispatch(setEmployee(data.user));
        dispatch(setUser(data.user));
        Toast.show({ type: "success", text1: data.message });
      }
    } catch (error) {
      const data = error.response?.data;
      if (data?.code === "DEVICE_LIMIT") {
        setDevices(data.devices);
      } else {
        setDevices(null);
        Toast.show({ type: "error", text1: data?.message || "Login failed" });
      }
    } finally {
      setBusy(false);
    }
  };

  const isDisabled = busy || !email || !password;


  return (

    <ImageBackground
      source={require("../assets/publicMobile.jpg")}
      resizeMode="cover"
      style={styles.background}
    >

      {/* Public Navbar */}

      <PublicNavbar />
      <DevicePicker devices={devices} busy={busy} onChoose={loginHandler}
        onCancel={() => { if (!busy) setDevices(null); }} />


      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior="padding"
      >
        <ScreenScrollView
          ref={scrollRef}
          style={styles.keyboardContainer}
          onLayout={() => revealField(FocusedInput)}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContainer}
        >
          {/* Employee Management System Features */}

          <View className="w-full bg-white/5 rounded-xl px-4 py-5 mb-6">

            <Text
              className="text-4xl ml-6 font-black text-white"
              style={styles.mainHeading}
            >

              Employee{"\n"}

              <Text className="text-blue-400">

                Management System

              </Text>

            </Text>

            <Text className="font-bold text-gray-400 mt-2 ml-6">

              Manage people, streamline operations, and
              build a productive workplace.

            </Text>


            {/* Feature Cards */}

            {/* <View className="w-full gap-4 mt-6">

              {features.map((item) => (

                <FeatureCard
                  key={item.title}
                  title={item.title}
                  description={item.description}
                />

              ))}

            </View> */}

          </View>

          {/* Login Form */}

          <View
            onLayout={event => { formTop.current = event.nativeEvent.layout.y; }}
            className="w-full bg-white/5 border border-slate-600 rounded-xl px-5 py-6"
          >

            {/* Welcome Heading */}

            <Text
              className="text-center text-4xl font-bold text-white mb-4"
              style={styles.welcomeHeading}
            >

              Welcome Back

            </Text>

            <Text className="text-gray-400 text-center mb-6">

              Login to your Employee Management System

            </Text>


            <View
              className="w-full gap-6"
              onLayout={event => { fieldsTop.current = event.nativeEvent.layout.y; }}
            >


              {/* Email Input */}

              <GlassView
                blur="lg"
                className={`w-full rounded-lg border ${
                  FocusedInput === "Email"
                    ? "border-blue-400"
                    : "border-slate-600"
                }`}
              >

                <View className="flex-row items-center px-3">

                  <FontAwesome6
                    name="envelope"
                    size={22}
                    color="#ffffff"
                    iconStyle="regular"
                  />

                  <TextInput
                    value={email}
                    onChangeText={setEmail}
                    onFocus={() => {
                      setFocusedInput("Email");
                      revealField("Email");
                    }}
                    returnKeyType="next"
                    submitBehavior="submit"
                    onSubmitEditing={() => passwordRef.current?.focus()}
                    onBlur={() =>
                      setFocusedInput(null)
                    }
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    placeholder="Enter Email"
                    placeholderTextColor="#9ca3af"
                    className="flex-1 font-black text-lg text-white px-3"
                    style={styles.input}
                  />

                </View>

              </GlassView>


              {/* Password Input */}

              <View onLayout={event => { passwordTop.current = event.nativeEvent.layout.y; }}>

                <GlassView
                  blur="lg"
                  className={`w-full rounded-lg border ${
                    FocusedInput === "Password"
                      ? "border-blue-400"
                      : "border-slate-600"
                  }`}
                >

                  <View className="flex-row items-center px-3">

                    <FontAwesome6
                      name="lock"
                      size={22}
                      color="#ffffff"
                      iconStyle="solid"
                    />

                    <TextInput
                      ref={passwordRef}
                      value={password}
                      onChangeText={setPassword}
                      onFocus={() => {
                        setFocusedInput("Password");
                        revealField("Password");
                      }}
                      returnKeyType="done"
                      onBlur={() =>
                        setFocusedInput(null)
                      }
                      secureTextEntry={showPassword}
                      autoCapitalize="none"
                      autoCorrect={false}
                      placeholder="Enter password"
                      placeholderTextColor="#9ca3af"
                      className="flex-1 font-black text-lg text-white px-3"
                      style={styles.input}
                    />

                    {/* Show / Hide Password */}

                    <TouchableOpacity
                      onPress={showPasswordHandler}
                      className="p-2"
                      accessibilityLabel={
                        showPassword
                          ? "Show password"
                          : "Hide password"
                      }
                    >

                      <FontAwesome6
                        name={
                          showPassword
                            ? "eye"
                            : "eye-slash"
                        }
                        size={18}
                        color="#ffffff"
                        iconStyle="solid"
                      />

                    </TouchableOpacity>

                  </View>

                </GlassView>


                {/* Forgot Password */}

                <Text className="text-blue-600 font-bold text-right mt-2">

                  Forgot Password

                </Text>

              </View>


              {/* Login Button */}

              <TouchableOpacity
                disabled={isDisabled}
                onPress={() => loginHandler()}
                className={`w-full py-3 rounded-lg ${
                  isDisabled
                    ? "bg-blue-400"
                    : "bg-blue-600"
                }`}
              >

                <Text
                  className={`text-xl text-center font-bold ${
                    isDisabled
                      ? "text-gray-600"
                      : "text-white"
                  }`}
                >

                  Login

                </Text>

              </TouchableOpacity>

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
    flexGrow: 1,
    padding: 12,
    paddingTop: 24,
    paddingBottom: 24,
  },

  input: {
    minWidth: 0,
    paddingVertical: 14,
  },

  featureIcon: {
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.08)",
  },

  mainHeading: {
    textShadowColor: "rgba(12,126,239,0.8)",
    textShadowOffset: {
      width: 0,
      height: 0,
    },
    textShadowRadius: 10,
  },

  welcomeHeading: {
    textShadowColor: "rgba(49,196,233,0.8)",
    textShadowOffset: {
      width: 0,
      height: 0,
    },
    textShadowRadius: 10,
  },

});

export default LoginHandler;
