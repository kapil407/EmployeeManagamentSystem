import React from "react";
import { View } from "react-native";

const Homepage = ({ children }) => {
  return (
    <View className="flex-1 w-full">

      {/* Show after login in to application */}

      <View className="flex-1 w-full">
        {children}
      </View>

    </View>
  );
};

export default Homepage;