import React, { useState, useCallback } from "react";
import {
  View,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useTheme } from "../../theme/ThemeContext";
import { useNotesViewModel } from "../../viewmodels/useNotesViewModel";
import { useSettingsViewModel } from "../../viewmodels/useSettingsViewModel";
import { NoteCard } from "../../components/notes/NoteCard";
import { FAB } from "../../components/common/FAB";
import { EmptyState } from "../../components/common/EmptyState";
import { WelcomeModal } from "./WelcomeModal";
import { RootStackParamList } from "../../navigation/types";

type HomeScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, "Home">;
};

export function HomeScreen({ navigation }: HomeScreenProps) {
  const { theme } = useTheme();
  const {
    notes,
    loading,
    searchQuery,
    setSearchQuery,
    loadNotes,
    deleteNote,
    isEmpty,
  } = useNotesViewModel();
  const { settings, updateNome, marcarPrimeiroAcesso } = useSettingsViewModel();

  const [welcomeNome, setWelcomeNome] = useState("");

  useFocusEffect(
    useCallback(() => {
      loadNotes();
    }, [loadNotes]),
  );

  const handleConfirmWelcome = () => {
    if (welcomeNome.trim()) {
      updateNome(welcomeNome.trim());
    }
    marcarPrimeiroAcesso();
  };

  const handleSkipWelcome = () => {
    marcarPrimeiroAcesso();
  };

  const handleDeleteNote = (id: string, titulo: string) => {
    Alert.alert("Excluir nota", `Deseja excluir "${titulo}"?`, [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: () => deleteNote(id),
      },
    ]);
  };

  const greeting = settings.nome
    ? `Olá, ${settings.nome}!`
    : "Minhas Anotações";

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <WelcomeModal
        visible={settings.primeiroAcesso}
        nome={welcomeNome}
        onChangeNome={setWelcomeNome}
        onConfirm={handleConfirmWelcome}
        onSkip={handleSkipWelcome}
      />

      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={{ flex: 1 }}>
            <Text
              style={[styles.greeting, { color: theme.colors.textSecondary }]}
            >
              ⛪ Culto Notes
            </Text>
            <Text style={[styles.titulo, { color: theme.colors.text }]}>
              {greeting}
            </Text>
          </View>
          <Ionicons
            name="settings-outline"
            size={24}
            color={theme.colors.textSecondary}
            onPress={() => navigation.navigate("Settings")}
          />
        </View>

        {!isEmpty && (
          <View
            style={[
              styles.searchContainer,
              {
                backgroundColor: theme.colors.inputBackground,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <Ionicons
              name="search"
              size={18}
              color={theme.colors.placeholder}
            />
            <TextInput
              style={[styles.searchInput, { color: theme.colors.text }]}
              placeholder="Buscar anotações..."
              placeholderTextColor={theme.colors.placeholder}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery ? (
              <Ionicons
                name="close-circle"
                size={18}
                color={theme.colors.placeholder}
                onPress={() => setSearchQuery("")}
              />
            ) : null}
          </View>
        )}
      </View>

      {isEmpty ? (
        <EmptyState
          titulo="Nenhuma anotação ainda"
          descricao="Toque no botão + para criar sua primeira anotação de culto"
          icon="document-text-outline"
        />
      ) : notes.length === 0 && searchQuery ? (
        <EmptyState
          titulo="Nenhum resultado"
          descricao="Tente buscar por outro termo"
          icon="search-outline"
        />
      ) : (
        <FlatList
          data={notes}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <NoteCard
              note={item}
              onPress={() =>
                navigation.navigate("NoteDetail", { noteId: item.id })
              }
              onLongPress={() => handleDeleteNote(item.id, item.titulo)}
            />
          )}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}

      <FAB onPress={() => navigation.navigate("CreateNote")} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  greeting: {
    fontSize: 13,
    fontWeight: "500",
    marginBottom: 2,
  },
  titulo: {
    fontSize: 24,
    fontWeight: "700",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 14,
  },
  list: {
    paddingBottom: 100,
    paddingTop: 4,
  },
});
