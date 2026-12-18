import React from 'react';
import { FlatList, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Keep the viewport full height. Only the end of the content needs clearance.
function useScreenContentStyle(style) {
  const { bottom } = useSafeAreaInsets();
  const existing = StyleSheet.flatten(style);
  const paddingBottom = Math.max(
    40,
    bottom + 12,
    existing?.paddingBottom ?? existing?.paddingVertical ?? existing?.padding ?? 0,
  );
  return [style, { paddingBottom }];
}

export function ScreenScrollView({ contentContainerStyle, ...props }) {
  const style = useScreenContentStyle(contentContainerStyle);
  return <ScrollView {...props} contentContainerStyle={style} />;
}

export function ScreenFlatList({ contentContainerStyle, ...props }) {
  const style = useScreenContentStyle(contentContainerStyle);
  return <FlatList {...props} contentContainerStyle={style} />;
}
