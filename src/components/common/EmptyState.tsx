import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../theme/ThemeContext";

interface EmptyStateProps {
  icon?: keyof typeof Ionicons.glyphMap;
  titulo: string;
  descricao?: string;
}

export function EmptyState({
  icon = "document-text-outline",
  titulo,
  descricao,
}: EmptyStateProps) {
  const { theme } = useTheme();

  return (
    <View style={styles.container}>
      <Ionicons name={icon} size={80} color={theme.colors.textTertiary} />
      <Text style={[styles.titulo, { color: theme.colors.text }]}>
        {titulo}
      </Text>
      {descricao && (
        <Text style={[styles.descricao, { color: theme.colors.textSecondary }]}>
          {descricao}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
    paddingBottom: 100,
  },
  titulo: {
    fontSize: 20,
    fontWeight: "600",
    marginTop: 16,
    textAlign: "center",
  },
  descricao: {
    fontSize: 14,
    marginTop: 8,
    textAlign: "center",
    lineHeight: 20,
  },
});
