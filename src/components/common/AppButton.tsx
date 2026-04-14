import React from "react";
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
} from "react-native";
import { useTheme } from "../../theme/ThemeContext";

interface AppButtonProps {
  title: string;
  onPress: () => void;
  variant?: "primary" | "outline" | "ghost";
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
}

export function AppButton({
  title,
  onPress,
  variant = "primary",
  loading = false,
  disabled = false,
  style,
}: AppButtonProps) {
  const { theme } = useTheme();

  const getStyles = () => {
    switch (variant) {
      case "outline":
        return {
          container: {
            backgroundColor: "transparent",
            borderColor: theme.colors.primary,
            borderWidth: 1.5,
          },
          text: { color: theme.colors.primary },
        };
      case "ghost":
        return {
          container: {
            backgroundColor: "transparent",
            borderColor: "transparent",
            borderWidth: 0,
          },
          text: { color: theme.colors.primary },
        };
      default:
        return {
          container: {
            backgroundColor: theme.colors.primary,
            borderColor: theme.colors.primary,
            borderWidth: 0,
          },
          text: { color: "#FFFFFF" },
        };
    }
  };

  const variantStyles = getStyles();

  return (
    <TouchableOpacity
      style={[
        styles.button,
        variantStyles.container,
        disabled && styles.disabled,
        style,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
    >
      {loading ? (
        <ActivityIndicator color={variantStyles.text.color} size="small" />
      ) : (
        <Text style={[styles.text, variantStyles.text]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 24,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48,
  },
  text: {
    fontSize: 15,
    fontWeight: "600",
  },
  disabled: {
    opacity: 0.5,
  },
});
