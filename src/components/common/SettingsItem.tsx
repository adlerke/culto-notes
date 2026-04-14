import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Switch } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../theme/ThemeContext";

interface SettingsItemProps {
  icon: keyof typeof Ionicons.glyphMap;
  titulo: string;
  descricao?: string;
  onPress?: () => void;
  isSwitch?: boolean;
  switchValue?: boolean;
  onSwitchChange?: (value: boolean) => void;
  rightText?: string;
}

export function SettingsItem({
  icon,
  titulo,
  descricao,
  onPress,
  isSwitch,
  switchValue,
  onSwitchChange,
  rightText,
}: SettingsItemProps) {
  const { theme } = useTheme();

  const content = (
    <View
      style={[styles.container, { borderBottomColor: theme.colors.border }]}
    >
      <View
        style={[
          styles.iconContainer,
          { backgroundColor: theme.colors.surfaceVariant },
        ]}
      >
        <Ionicons name={icon} size={20} color={theme.colors.primary} />
      </View>
      <View style={styles.textContainer}>
        <Text style={[styles.titulo, { color: theme.colors.text }]}>
          {titulo}
        </Text>
        {descricao && (
          <Text
            style={[styles.descricao, { color: theme.colors.textSecondary }]}
          >
            {descricao}
          </Text>
        )}
      </View>
      {isSwitch ? (
        <Switch
          value={switchValue}
          onValueChange={onSwitchChange}
          trackColor={{
            false: theme.colors.border,
            true: theme.colors.primaryLight,
          }}
          thumbColor={
            switchValue ? theme.colors.primary : theme.colors.textTertiary
          }
        />
      ) : rightText ? (
        <Text style={[styles.rightText, { color: theme.colors.textSecondary }]}>
          {rightText}
        </Text>
      ) : (
        <Ionicons
          name="chevron-forward"
          size={18}
          color={theme.colors.textTertiary}
        />
      )}
    </View>
  );

  if (onPress && !isSwitch) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.6}>
        {content}
      </TouchableOpacity>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  titulo: {
    fontSize: 15,
    fontWeight: "500",
  },
  descricao: {
    fontSize: 12,
    marginTop: 2,
  },
  rightText: {
    fontSize: 13,
  },
});
