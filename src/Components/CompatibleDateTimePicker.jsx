import React, { useState } from "react";
import { KeyboardAvoidingView, Modal, Platform, Text, TurboModuleRegistry, UIManager, View } from "react-native";
import { Action, Field } from "./WorkScreen";
import { parsePickerFields, pickerFields } from "../Utils/datePicker";

function getNativePicker() {
  if (Platform.OS === "android") {
    // This package loads all four Android modules when it is imported.
    const names = ["RNCDatePicker", "RNCTimePicker", "RNCMaterialDatePicker", "RNCMaterialTimePicker"];
    if (!names.every((name) => TurboModuleRegistry.get(name))) return null;
  } else if (Platform.OS !== "ios" || !UIManager.hasViewManagerConfig?.("RNDateTimePicker")) {
    return null;
  }

  return require("@react-native-community/datetimepicker").default;
}

function FallbackPicker({ value, mode = "date", minimumDate, maximumDate, onChange, onFallbackClose }) {
  const [fields, setFields] = useState(() => pickerFields(value, mode));
  const [error, setError] = useState("");
  const isTime = mode === "time";
  const inputs = isTime ? [["hour", "Hour", 2], ["minute", "Minute", 2]]
    : [["year", "Year", 4], ["month", "Month", 2], ["day", "Day", 2]];

  function cancel() {
    onChange({ type: "dismissed", nativeEvent: {} });
    onFallbackClose?.();
  }

  function confirm() {
    const result = parsePickerFields(fields, mode, value, minimumDate, maximumDate);
    if (result.error) {
      setError(result.error);
      return;
    }
    onChange({ type: "set", nativeEvent: { timestamp: result.date.getTime() } }, result.date);
    onFallbackClose?.();
  }

  return (
    <Modal visible transparent animationType="fade" onRequestClose={cancel}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} className="flex-1 justify-center bg-black/65 px-5">
        <View accessibilityViewIsModal className="gap-4 rounded-2xl border border-slate-500 bg-slate-900 p-4">
          <Text className="text-lg font-bold text-white">{isTime ? "Choose time" : "Choose date"}</Text>
          {isTime && <Text className="text-sm text-slate-300">24-hour format</Text>}
          <View className="flex-row gap-2">
            {inputs.map(([key, label, maxLength]) => (
              <View key={key} className="min-w-0 flex-1">
                <Field label={label} value={fields[key]} keyboardType="number-pad" maxLength={maxLength}
                  onChangeText={(text) => setFields((previous) => ({ ...previous, [key]: text }))} />
              </View>
            ))}
          </View>
          {error && <Text accessibilityRole="alert" className="text-rose-200">{error}</Text>}
          <View className="flex-row flex-wrap justify-end gap-2">
            <Action label="Cancel" onPress={cancel} />
            <Action label="Done" primary onPress={confirm} />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export default function CompatibleDateTimePicker({ onFallbackClose, ...props }) {
  const NativePicker = getNativePicker();
  return NativePicker ? <NativePicker {...props} /> : <FallbackPicker {...props} onFallbackClose={onFallbackClose} />;
}
