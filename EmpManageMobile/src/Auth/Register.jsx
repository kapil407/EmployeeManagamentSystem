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
import { useNavigation } from "@react-navigation/native";
import { useDispatch } from "react-redux";

import axios from "axios";
import Toast from "react-native-toast-message";

import { setUser } from "../redux/UserSlice.js";

import PublicNavbar from "../Home/PublicNavbar.jsx";
import GlassView from "../Components/GlassView.jsx";


const features = [
  {
    title: "Quick Onboarding & Setup",
    description:
      "Create your account in seconds, connect with your assigned department, and get ready to manage your daily work from day one.",
    blur: "lg",
  },
  {
    title: "Effortless Shift & Time Tracking",
    description:
      "Log your check-ins and check-outs smoothly while the system automatically calculates your working hours and daily attendance status.",
    blur: "sm",
  },
  {
    title: "Clear Team & Role Visibility",
    description:
      "Access a dedicated dashboard tailored to your role so you can stay aligned with your manager, team updates, and workplace workflows.",
    blur: "sm",
  },
];


const RegisterController = () => {

  const dispatch = useDispatch();
  const navigation = useNavigation();

  const [FocuseInput, setFocusInput] = useState(null);

  const [name, setName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(true);


  /* Password Visibility */

  const showPasswordHandler = () => {
    setShowPassword(!showPassword);
  };


  /* Register Handler */

  const registerHandler = async () => {

    try {

      const res = await axios.post(
        "http://10.0.2.2:5200/register",
        {
          name,
          lastName,
          email,
          password,
        },
        {
          withCredentials: true,
        }
      );

      if (res.data.succes || res.data.success) {

        Toast.show({
          type: "success",
          text1: res.data.message,
        });

        dispatch(setUser(res.data.user));

        navigation.navigate("login");

      }

    } catch (error) {

      Toast.show({
        type: "error",
        text1:
          error.response?.data?.message ||
          "Registration failed",
      });

      console.error(
        "Register error:",
        error.message
      );

    }

  };


  const loginHandler = () => {
    navigation.navigate("login");
  };


  const isDisabled =
    !name || !lastName || !email || !password;


  const inputFields = [
    {
      id: "FirstName",
      icon: "user",
      value: name,
      onChangeText: setName,
      placeholder: "Enter FirstName",
    },
    {
      id: "LastName",
      icon: "user",
      value: lastName,
      onChangeText: setLastName,
      placeholder: "Enter LastName",
    },
    {
      id: "Email",
      icon: "envelope",
      value: email,
      onChangeText: setEmail,
      placeholder: "Enter Email",
    },
    {
      id: "Password",
      icon: "lock",
      value: password,
      onChangeText: setPassword,
      placeholder: "Enter password",
    },
  ];


  return (

    <ImageBackground
      source={require("../assets/login3.jpg")}
      resizeMode="cover"
      style={styles.background}
    >

      <PublicNavbar />

      <KeyboardAvoidingView
        behavior={
          Platform.OS === "ios"
            ? "padding"
            : undefined
        }
        style={styles.keyboardContainer}
      >

        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContainer}
        >

          {/* Employee Management System Heading */}

          <View className="w-full px-2 mb-6">

            <Text
              className="text-4xl font-black text-white"
              style={styles.mainHeading}
            >
              Employee
            </Text>

            <Text
              className="text-4xl font-black text-blue-400"
              style={styles.mainHeading}
            >
              Management System
            </Text>

            <Text className="font-bold text-gray-400 mt-2">
              Manage people, streamline operations,
              and build a productive workplace.
            </Text>

          </View>


          {/* Registration Form */}

          <GlassView
            blur="sm"
            className="w-full bg-white/5 border border-slate-600 rounded-xl p-5"
            style={styles.registerCard}
          >

            <Text
              className="text-center text-3xl font-bold text-slate-200 mb-4"
              style={styles.formHeading}
            >
              Create an Account
            </Text>

            <Text className="text-gray-400 text-center mb-6">
              Get started with your free account
            </Text>


            {/* Input Fields */}

            <View className="w-full gap-5">

              {inputFields.map((item) => (

                <GlassView
                  key={item.id}
                  blur="lg"
                  className={`w-full flex-row items-center gap-2 px-3 rounded-lg border ${
                    FocuseInput === item.id
                      ? "border-blue-400"
                      : "border-slate-600"
                  }`}
                >

                  <FontAwesome6
                    name={item.icon}
                    size={22}
                    color="#ffffff"
                    iconStyle={
                      item.id === "Password"
                        ? "solid"
                        : "regular"
                    }
                  />

                  <TextInput
                    value={item.value}
                    onChangeText={item.onChangeText}
                    onFocus={() =>
                      setFocusInput(item.id)
                    }
                    onBlur={() =>
                      setFocusInput(null)
                    }
                    placeholder={item.placeholder}
                    placeholderTextColor="#9ca3af"
                    keyboardType={
                      item.id === "Email"
                        ? "email-address"
                        : "default"
                    }
                    autoCapitalize={
                      item.id === "Email" ||
                      item.id === "Password"
                        ? "none"
                        : "words"
                    }
                    autoCorrect={false}
                    secureTextEntry={
                      item.id === "Password" &&
                      showPassword
                    }
                    className="flex-1 font-black text-lg text-white px-2 py-3"
                    style={styles.input}
                  />


                  {/* Show / Hide Password */}

                  {item.id === "Password" && (

                    <TouchableOpacity
                      onPress={showPasswordHandler}
                      className="p-2"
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

                  )}

                </GlassView>

              ))}


              {/* Create Account Button */}

              <TouchableOpacity
                disabled={isDisabled}
                onPress={registerHandler}
                className={`w-full py-3 rounded-lg ${
                  isDisabled
                    ? "bg-blue-400"
                    : "bg-blue-600"
                }`}
              >

                <Text
                  className={`text-center text-lg font-black ${
                    isDisabled
                      ? "text-gray-400"
                      : "text-white"
                  }`}
                >
                  Create Account
                </Text>

              </TouchableOpacity>

            </View>


            {/* Already Have an Account */}

            <View className="flex-row flex-wrap justify-center items-center mt-4">

              <Text className="text-white text-base">
                Already have an account?{" "}
              </Text>

              <TouchableOpacity onPress={loginHandler}>

                <Text className="text-blue-600 underline text-base">
                  Login
                </Text>

              </TouchableOpacity>

            </View>

          </GlassView>


          {/* Features Section */}

          <View className="w-full bg-white/5 border border-cyan-950 rounded-xl px-3 py-4 mt-6 gap-5">

            {features.map((item) => (

              <GlassView
                key={item.title}
                blur={item.blur}
                className="w-full px-2 py-2 rounded-xl"
              >

                <View className="flex-row items-center gap-3">

                  <View style={styles.checkIcon}>

                    <FontAwesome6
                      name="circle-check"
                      size={20}
                      color="#38bdf8"
                      iconStyle="regular"
                    />

                  </View>

                  <Text className="flex-1 text-xl font-bold text-white">
                    {item.title}
                  </Text>

                </View>

                <Text className="ml-8 mt-1 text-gray-200">
                  {item.description}
                </Text>

              </GlassView>

            ))}

          </View>

        </ScrollView>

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
    paddingHorizontal: 12,
    paddingTop: 24,
    paddingBottom: 30,
  },

  mainHeading: {
    textShadowColor: "rgba(15,73,235,0.7)",
    textShadowOffset: {
      width: 0,
      height: 0,
    },
    textShadowRadius: 15,
  },

  formHeading: {
    textShadowColor: "rgba(157,183,239,0.7)",
    textShadowOffset: {
      width: 0,
      height: 0,
    },
    textShadowRadius: 20,
  },

  registerCard: {
    shadowColor: "#1590ac",
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.6,
    shadowRadius: 15,
  },

  input: {
    minWidth: 0,
    minHeight: 50,
  },

  checkIcon: {
    borderRadius: 50,
    backgroundColor: "rgba(255,255,255,0.08)",
  },

});

export default RegisterController;