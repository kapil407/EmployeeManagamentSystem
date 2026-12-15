import { API_END_POINT } from "../../constants";

import React from "react";

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

import axios from "axios";

import { useDispatch } from "react-redux";
import { useNavigation } from "@react-navigation/native";

import Toast from "react-native-toast-message";

import GlassView from "../../Components/GlassView.jsx";

import { clearManager } from "../../redux/ManagerSlice.js";


const DeleteWarning = ({ setOpenWarning, id }) => {

  const dispatch = useDispatch();
  const navigation = useNavigation();


  /* Delete Manager Handler */

  const deleteManagerHandler = async () => {

    try {

      const res = await axios.delete(
        `${API_END_POINT}/delete-manager/${id}`,
        {
          withCredentials: true,
        }
      );

      console.log("res in delete manager", res);

      if (res.data.success) {

        dispatch(clearManager());

        Toast.show({
          type: "success",
          text1: res.data.message,
        });

        navigation.navigate("all-manager");

      }

    } catch (error) {

      console.log(error.message);

      Toast.show({
        type: "error",
        text1:
          error.response?.data?.message ||
          "Something went wrong",
      });

    }

  };


  return (

    <GlassView
      blur="sm"
      style={styles.overlay}
      className="items-center justify-center bg-black/60 p-4"
    >

      {/* Warning Card */}

      <View className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-800 p-6 shadow-2xl">


        {/* Warning Header */}

        <View className="mb-4 flex-row items-center gap-3 border-b border-slate-700 pb-4">

          <View className="h-12 w-12 items-center justify-center rounded-full bg-red-500/10">

            <Text className="text-red-500 text-2xl">
              ⚠
            </Text>

          </View>

          <Text className="text-3xl font-black text-red-500">
            Warning!
          </Text>

        </View>


        {/* Warning Message */}

        <Text className="mb-6 leading-7 text-slate-300">

          All the data of this manager will be permanently deleted
          and cannot be recovered. Are you sure you want to continue?

        </Text>


        {/* Action Buttons */}

        <View className="flex-row justify-end gap-3">


          {/* Cancel Button */}

          <TouchableOpacity
            onPress={() => setOpenWarning(false)}
            className="rounded-lg border border-slate-600 px-5 py-2"
          >

            <Text className="font-semibold text-slate-300">
              Cancel
            </Text>

          </TouchableOpacity>


          {/* Delete Button */}

          <TouchableOpacity
            onPress={deleteManagerHandler}
            className="rounded-lg bg-red-600 px-5 py-2"
          >

            <Text className="font-semibold text-white">
              Delete
            </Text>

          </TouchableOpacity>

        </View>

      </View>

    </GlassView>

  );

};


const styles = StyleSheet.create({

  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 50,
    elevation: 50,
  },

});

export default DeleteWarning;
