import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../theme/ThemeContext";
import { Note } from "../../models/Note";

interface NoteCardProps {
  note: Note;
  onPress: () => void;
  onLongPress?: () => void;
}

function formatDate(dateStr: string): string {
  try {
    const [year, month, day] = dateStr.split("-");
    return `${day}/${month}/${year}`;
  } catch {
    return dateStr;
  }
}

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .trim();
}

export function NoteCard({ note, onPress, onLongPress }: NoteCardProps) {
  const { theme } = useTheme();
  const preview = stripHtml(note.conteudo).substring(0, 100);

  return (
    <TouchableOpacity
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          shadowColor: theme.colors.shadow,
        },
      ]}
      onPress={onPress}
      onLongPress={onLongPress}
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        <Text
          style={[styles.titulo, { color: theme.colors.text }]}
          numberOfLines={1}
        >
          {note.titulo}
        </Text>
        <Text style={[styles.data, { color: theme.colors.textSecondary }]}>
          {formatDate(note.data)}
        </Text>
      </View>

      {note.passagemBiblica ? (
        <View style={styles.passagemContainer}>
          <Ionicons
            name="book-outline"
            size={14}
            color={theme.colors.primary}
          />
          <Text
            style={[styles.passagem, { color: theme.colors.primary }]}
            numberOfLines={1}
          >
            {note.passagemBiblica.split("\n").filter(Boolean).join("  •  ")}
          </Text>
        </View>
      ) : null}

      {preview ? (
        <Text
          style={[styles.preview, { color: theme.colors.textSecondary }]}
          numberOfLines={2}
        >
          {preview}
        </Text>
      ) : null}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 6,
    borderWidth: 1,
    elevation: 2,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  titulo: {
    fontSize: 16,
    fontWeight: "600",
    flex: 1,
    marginRight: 8,
  },
  data: {
    fontSize: 12,
  },
  passagemContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
    gap: 4,
  },
  passagem: {
    fontSize: 13,
    fontWeight: "500",
  },
  preview: {
    fontSize: 13,
    marginTop: 8,
    lineHeight: 18,
  },
});
