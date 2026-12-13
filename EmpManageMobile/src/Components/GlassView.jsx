import React from "react";
import { View, StyleSheet, TouchableOpacity } from "react-native";
import { BlurView } from "@react-native-community/blur";

const blurLevels = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  "2xl": 32,
};

const GlassView = ({
  children,
  blur = "xl",
  className = "",
  style,
  ...props
}) => {
  return (
    <View
      {...props}
      className={`relative overflow-hidden ${className}`}
      style={style}
    >
      <BlurView
        style={StyleSheet.absoluteFillObject}
        blurType="light"
        blurAmount={blurLevels[blur] ?? 24}
        overlayColor="transparent"
        reducedTransparencyFallbackColor="transparent"
        pointerEvents="none"
      />

      {children}
    </View>
  );
};

export default GlassView;
// Keep the original touch target and its layout while blurring behind content.
export const GlassTouchable = ({ children, blur = "xl", className = "", style, ...props }) => (
  <TouchableOpacity {...props} className={`relative overflow-hidden ${className}`} style={style}>
    <BlurView style={StyleSheet.absoluteFillObject} blurType="light"
      blurAmount={blurLevels[blur] ?? 24} overlayColor="transparent"
      reducedTransparencyFallbackColor="transparent" pointerEvents="none" />
    {children}
  </TouchableOpacity>
);
