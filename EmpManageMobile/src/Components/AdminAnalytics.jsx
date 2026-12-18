import { ScreenScrollView } from './ScreenScroll';
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { FontAwesome6 } from "@react-native-vector-icons/fontawesome6";
import WorkScreen, { WorkCard } from "./WorkScreen";

export function AnalyticsScreen({ children, refreshControl, contentTint }) {
  return (
    <WorkScreen contentTint={contentTint}>
      <ScreenScrollView contentContainerStyle={styles.scrollContent} refreshControl={refreshControl}>
        <View className="mx-auto w-full max-w-3xl gap-4">{children}</View>
      </ScreenScrollView>
    </WorkScreen>
  );
}

export function MetricGrid({ metrics, glass }) {
  return (
    <View className="gap-3">
      {[metrics.slice(0, 2), metrics.slice(2)].map((row, index) => (
        <View key={index} className="flex-row gap-3">
          {row.map(({ label, value, icon, accent, onPress }) => {
            const card = (
              <WorkCard glass={glass}>
                <View className="mb-2 flex-row items-center justify-between">
                  <View className={`size-9 items-center justify-center rounded-lg ${accent}`}>
                    <FontAwesome6 name={icon} size={16} color="#e0f2fe" iconStyle="solid" />
                  </View>
                  {onPress && <FontAwesome6 name="arrow-up-right-from-square" size={12} color="#a5f3fc" iconStyle="solid" />}
                </View>
                <Text className="text-3xl font-semibold text-white">{value ?? "—"}</Text>
                <Text className="mt-1 text-sm font-medium text-slate-200">{label}</Text>
              </WorkCard>
            );
            return onPress ? (
              <Pressable key={label} accessibilityRole="button" accessibilityLabel={`${label}, ${value ?? "unavailable"}`}
                className="min-w-0 flex-1" onPress={onPress}>{card}</Pressable>
            ) : <View key={label} className="min-w-0 flex-1">{card}</View>;
          })}
        </View>
      ))}
    </View>
  );
}

export function Panel({ title, icon, description, linkLabel, onPress, glass, children }) {
  return (
    <WorkCard glass={glass}>
      <View className="flex-row flex-wrap items-center justify-between gap-2">
        <View className="min-w-0 flex-row items-center gap-2">
          {icon && <FontAwesome6 name={icon} size={15} color="#a5f3fc" iconStyle="solid" />}
          <Text className="text-base font-bold text-white">{title}</Text>
        </View>
        {onPress && <Pressable accessibilityRole="button" onPress={onPress} className="flex-row items-center gap-1.5 py-1">
          <Text className="text-xs font-semibold text-cyan-200">{linkLabel}</Text>
          <FontAwesome6 name="arrow-right" size={11} color="#a5f3fc" iconStyle="solid" />
        </Pressable>}
      </View>
      {description && <Text className="mt-1 text-xs text-slate-300">{description}</Text>}
      <View className="mt-3 gap-3">{children}</View>
    </WorkCard>
  );
}

export function MetricRow({ label, value, total, color }) {
  return (
    <View className="gap-1.5">
      <View className="flex-row items-center justify-between gap-2">
        <Text className="min-w-0 flex-1 text-sm text-slate-200">{label}</Text>
        <Text className="text-sm font-semibold text-white">{value}</Text>
      </View>
      <View className="h-1.5 overflow-hidden rounded-full bg-white/10">
        <View className={`h-full rounded-full ${color}`} style={{ width: `${total ? value / total * 100 : 0}%` }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  scrollContent: { paddingHorizontal: 16, paddingTop: 20, paddingBottom: 28 },
});
