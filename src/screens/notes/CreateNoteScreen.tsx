import React, { useRef, useState, useEffect } from "react";
import {
  View,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  Platform,
  Alert,
  Modal,
  FlatList,
  KeyboardAvoidingView,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RouteProp } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import {
  RichEditor,
  RichToolbar,
  actions,
} from "react-native-pell-rich-editor";
import { useTheme } from "../../theme/ThemeContext";
import { useNoteFormViewModel } from "../../viewmodels/useNoteFormViewModel";
import { InputField } from "../../components/common/InputField";
import { NoteService } from "../../services/NoteService";
import { Note } from "../../models/Note";
import { RootStackParamList } from "../../navigation/types";
import { LIVROS_BIBLICOS } from "../../data/livrosBiblicos";

type CreateNoteScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, "CreateNote">;
  route: RouteProp<RootStackParamList, "CreateNote">;
};

function CreateNoteForm({
  navigation,
  existingNote,
  isDark,
  theme,
}: {
  navigation: NativeStackNavigationProp<RootStackParamList, "CreateNote">;
  existingNote?: Note;
  isDark: boolean;
  theme: any;
}) {
  const isEditing = !!existingNote;
  const { formData, errors, saving, updateField, saveNote } =
    useNoteFormViewModel(existingNote);
  const richEditor = useRef<RichEditor>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [livroPicker, setLivroPicker] = useState<number | null>(null); // index da passagem aberta

  interface PassagemItem {
    livro: string;
    capitulo: string;
    versiculo: string;
  }

  const parsePassagens = (): PassagemItem[] => {
    const raw = existingNote?.passagemBiblica ?? "";
    const list = raw.split("\n").filter(Boolean);
    if (list.length === 0) return [{ livro: "", capitulo: "", versiculo: "" }];
    return list.map((p) => {
      // Formato: "Livro Cap:Vers"
      const match = p.match(/^(.+?)\s+(\d+):(\d+)$/);
      if (match)
        return { livro: match[1], capitulo: match[2], versiculo: match[3] };
      return { livro: p, capitulo: "", versiculo: "" };
    });
  };

  const [passagens, setPassagens] = useState<PassagemItem[]>(parsePassagens);

  const buildPassagemString = (items: PassagemItem[]) =>
    items
      .filter((p) => p.livro.trim())
      .map((p) => {
        if (p.capitulo && p.versiculo)
          return `${p.livro} ${p.capitulo}:${p.versiculo}`;
        if (p.capitulo) return `${p.livro} ${p.capitulo}:1`;
        return p.livro;
      })
      .join("\n");

  const syncPassagens = (newList: PassagemItem[]) => {
    setPassagens(newList);
    updateField("passagemBiblica", buildPassagemString(newList));
  };

  const updatePassagem = (
    index: number,
    field: keyof PassagemItem,
    value: string,
  ) => {
    const updated = passagens.map((p, i) =>
      i === index ? { ...p, [field]: value } : p,
    );
    syncPassagens(updated);
  };

  const handleAddPassagem = () => {
    syncPassagens([...passagens, { livro: "", capitulo: "", versiculo: "" }]);
  };

  const handleRemovePassagem = (index: number) => {
    const updated = passagens.filter((_, i) => i !== index);
    syncPassagens(
      updated.length > 0
        ? updated
        : [{ livro: "", capitulo: "", versiculo: "" }],
    );
  };

  const handleSave = async () => {
    try {
      const result = await saveNote();
      if (result) {
        navigation.goBack();
      }
    } catch (error) {
      Alert.alert(
        "Erro",
        "Não foi possível salvar a anotação. Tente novamente.",
      );
    }
  };

  const formatDateDisplay = (dateStr: string) => {
    try {
      const [year, month, day] = dateStr.split("-");
      return `${day}/${month}/${year}`;
    } catch {
      return dateStr;
    }
  };

  const handleDatePress = () => {
    if (Platform.OS === "web") {
      Alert.prompt?.("Data do culto", "Informe a data (DD/MM/AAAA)", (text) => {
        if (text) {
          const parts = text.split("/");
          if (parts.length === 3) {
            updateField("data", `${parts[2]}-${parts[1]}-${parts[0]}`);
          }
        }
      });
    } else {
      setShowDatePicker(true);
    }
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      edges={["top", "bottom"]}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <View
          style={[styles.topBar, { borderBottomColor: theme.colors.border }]}
        >
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backBtn}
          >
            <Ionicons name="arrow-back" size={24} color={theme.colors.text} />
          </TouchableOpacity>
          <Text style={[styles.topTitle, { color: theme.colors.text }]}>
            {isEditing ? "Editar Anotação" : "Nova Anotação"}
          </Text>
          <TouchableOpacity
            onPress={handleSave}
            style={styles.saveBtn}
            disabled={saving}
          >
            <Ionicons name="checkmark" size={26} color={theme.colors.primary} />
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <InputField
            label="Título"
            placeholder="Nome da anotação"
            value={formData.titulo}
            onChangeText={(text) => updateField("titulo", text)}
            error={errors.titulo}
          />

          <View style={styles.fieldContainer}>
            <Text
              style={[styles.fieldLabel, { color: theme.colors.textSecondary }]}
            >
              Data do Culto
            </Text>
            <TouchableOpacity
              style={[
                styles.dateButton,
                {
                  backgroundColor: theme.colors.inputBackground,
                  borderColor: errors.data
                    ? theme.colors.error
                    : theme.colors.border,
                },
              ]}
              onPress={handleDatePress}
            >
              <Ionicons
                name="calendar-outline"
                size={18}
                color={theme.colors.primary}
              />
              <Text style={[styles.dateText, { color: theme.colors.text }]}>
                {formatDateDisplay(formData.data)}
              </Text>
            </TouchableOpacity>
            {errors.data && (
              <Text style={[styles.errorText, { color: theme.colors.error }]}>
                {errors.data}
              </Text>
            )}
          </View>

          {showDatePicker && Platform.OS !== "web" && (
            <DatePickerComponent
              date={formData.data}
              onDateChange={(date) => {
                updateField("data", date);
                setShowDatePicker(false);
              }}
              onClose={() => setShowDatePicker(false)}
              theme={theme}
            />
          )}

          <View style={styles.fieldContainer}>
            <Text
              style={[styles.fieldLabel, { color: theme.colors.textSecondary }]}
            >
              Passagens Bíblicas
            </Text>

            {passagens.map((passagem, index) => (
              <View key={index} style={styles.passagemRow}>
                {/* Seletor de Livro */}
                <TouchableOpacity
                  style={[
                    styles.passagemLivroBtn,
                    {
                      backgroundColor: theme.colors.inputBackground,
                      borderColor: theme.colors.border,
                    },
                  ]}
                  onPress={() => setLivroPicker(index)}
                >
                  <Ionicons
                    name="book-outline"
                    size={14}
                    color={theme.colors.primary}
                  />
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.passagemLivroText,
                      {
                        color: passagem.livro
                          ? theme.colors.text
                          : theme.colors.placeholder,
                      },
                    ]}
                  >
                    {passagem.livro || "Livro"}
                  </Text>
                  <Ionicons
                    name="chevron-down"
                    size={12}
                    color={theme.colors.textTertiary}
                  />
                </TouchableOpacity>

                {/* Capítulo */}
                <TextInput
                  style={[
                    styles.passagemNumInput,
                    {
                      backgroundColor: theme.colors.inputBackground,
                      borderColor: theme.colors.border,
                      color: theme.colors.text,
                    },
                  ]}
                  placeholder="Cap."
                  placeholderTextColor={theme.colors.placeholder}
                  keyboardType="number-pad"
                  value={passagem.capitulo}
                  onChangeText={(v) => updatePassagem(index, "capitulo", v)}
                  maxLength={3}
                />

                {/* Versículo */}
                <TextInput
                  style={[
                    styles.passagemNumInput,
                    {
                      backgroundColor: theme.colors.inputBackground,
                      borderColor: theme.colors.border,
                      color: theme.colors.text,
                    },
                  ]}
                  placeholder="Vers."
                  placeholderTextColor={theme.colors.placeholder}
                  keyboardType="number-pad"
                  value={passagem.versiculo}
                  onChangeText={(v) => updatePassagem(index, "versiculo", v)}
                  maxLength={3}
                />

                {/* Remover */}
                {passagens.length > 1 && (
                  <TouchableOpacity
                    onPress={() => handleRemovePassagem(index)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <Ionicons
                      name="close-circle"
                      size={20}
                      color={theme.colors.textTertiary}
                    />
                  </TouchableOpacity>
                )}
              </View>
            ))}

            <TouchableOpacity
              style={[
                styles.addPassagemBtn,
                { borderColor: theme.colors.primary },
              ]}
              onPress={handleAddPassagem}
            >
              <Ionicons name="add" size={16} color={theme.colors.primary} />
              <Text
                style={[
                  styles.addPassagemText,
                  { color: theme.colors.primary },
                ]}
              >
                Adicionar passagem
              </Text>
            </TouchableOpacity>
          </View>

          {/* Modal de seleção de livro */}
          <Modal
            visible={livroPicker !== null}
            transparent
            animationType="slide"
            onRequestClose={() => setLivroPicker(null)}
          >
            <TouchableOpacity
              style={styles.livroModalOverlay}
              activeOpacity={1}
              onPress={() => setLivroPicker(null)}
            />
            <View
              style={[
                styles.livroModalSheet,
                { backgroundColor: theme.colors.surface },
              ]}
            >
              <View
                style={[
                  styles.livroModalHeader,
                  { borderBottomColor: theme.colors.border },
                ]}
              >
                <Text
                  style={[styles.livroModalTitle, { color: theme.colors.text }]}
                >
                  Selecionar Livro
                </Text>
                <TouchableOpacity onPress={() => setLivroPicker(null)}>
                  <Ionicons
                    name="close"
                    size={22}
                    color={theme.colors.textSecondary}
                  />
                </TouchableOpacity>
              </View>
              <FlatList
                data={LIVROS_BIBLICOS}
                keyExtractor={(item) => item}
                keyboardShouldPersistTaps="handled"
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[
                      styles.livroItem,
                      { borderBottomColor: theme.colors.border },
                      livroPicker !== null &&
                        passagens[livroPicker]?.livro === item && {
                          backgroundColor: theme.colors.primaryLight,
                        },
                    ]}
                    onPress={() => {
                      if (livroPicker !== null) {
                        updatePassagem(livroPicker, "livro", item);
                        setLivroPicker(null);
                      }
                    }}
                  >
                    <Text
                      style={[
                        styles.livroItemText,
                        { color: theme.colors.text },
                      ]}
                    >
                      {item}
                    </Text>
                    {livroPicker !== null &&
                      passagens[livroPicker]?.livro === item && (
                        <Ionicons
                          name="checkmark"
                          size={16}
                          color={theme.colors.primary}
                        />
                      )}
                  </TouchableOpacity>
                )}
              />
            </View>
          </Modal>

          <View style={styles.editorContainer}>
            <Text
              style={[styles.fieldLabel, { color: theme.colors.textSecondary }]}
            >
              Anotações
            </Text>
            <View
              style={[
                styles.editorWrapper,
                {
                  backgroundColor: theme.colors.inputBackground,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              <RichToolbar
                editor={richEditor}
                actions={[
                  actions.setBold,
                  actions.setItalic,
                  actions.setUnderline,
                  actions.insertBulletsList,
                  actions.insertOrderedList,
                  actions.heading1,
                  actions.heading2,
                ]}
                iconTint={theme.colors.textSecondary}
                selectedIconTint={theme.colors.primary}
                style={[
                  styles.toolbar,
                  { backgroundColor: theme.colors.surfaceVariant },
                ]}
              />
              <RichEditor
                ref={richEditor}
                initialContentHTML={formData.conteudo}
                onChange={(html) => updateField("conteudo", html)}
                placeholder="Escreva suas anotações aqui..."
                editorStyle={{
                  backgroundColor: isDark ? "#2A2A2A" : "#F0F0F0",
                  color: isDark ? "#EAEAEA" : "#1A1A1A",
                  placeholderColor: isDark ? "#666666" : "#999999",
                  contentCSSText:
                    "font-size: 15px; padding: 8px; line-height: 1.6;",
                }}
                style={styles.editor}
              />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function CreateNoteScreen({ navigation, route }: CreateNoteScreenProps) {
  const { theme, isDark } = useTheme();
  const noteId = route.params?.noteId;
  const [existingNote, setExistingNote] = useState<Note | undefined>(undefined);
  const [loading, setLoading] = useState(!!noteId);

  useEffect(() => {
    if (noteId) {
      NoteService.getById(noteId).then((note) => {
        setExistingNote(note);
        setLoading(false);
      });
    }
  }, [noteId]);

  if (loading) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: theme.colors.background }]}
        edges={["top", "bottom"]}
      >
        <View
          style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
        >
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <CreateNoteForm
      navigation={navigation}
      existingNote={existingNote}
      isDark={isDark}
      theme={theme}
    />
  );
}

function DatePickerComponent({
  date,
  onDateChange,
  onClose,
  theme,
}: {
  date: string;
  onDateChange: (date: string) => void;
  onClose: () => void;
  theme: any;
}) {
  const DateTimePicker =
    require("@react-native-community/datetimepicker").default;
  const currentDate = date ? new Date(date + "T00:00:00") : new Date();

  return (
    <DateTimePicker
      value={currentDate}
      mode="date"
      display={Platform.OS === "ios" ? "spinner" : "default"}
      onChange={(_: any, selectedDate?: Date) => {
        if (Platform.OS === "android") {
          onClose();
        }
        if (selectedDate) {
          const year = selectedDate.getFullYear();
          const month = String(selectedDate.getMonth() + 1).padStart(2, "0");
          const day = String(selectedDate.getDate()).padStart(2, "0");
          onDateChange(`${year}-${month}-${day}`);
        }
      }}
      themeVariant={theme.dark ? "dark" : "light"}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 8,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  backBtn: {
    padding: 8,
  },
  topTitle: {
    fontSize: 17,
    fontWeight: "600",
  },
  saveBtn: {
    padding: 8,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  fieldContainer: {
    marginBottom: 16,
  },
  passagemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  addPassagemBtn: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    borderWidth: 1,
    borderRadius: 8,
    borderStyle: "dashed",
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 4,
    marginTop: 4,
  },
  addPassagemText: {
    fontSize: 13,
    fontWeight: "500",
  },
  passagemRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  },
  passagemLivroBtn: {
    flex: 2,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 11,
    gap: 6,
    minWidth: 0,
  },
  passagemLivroText: {
    flex: 1,
    fontSize: 14,
  },
  passagemNumInput: {
    flex: 1,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 11,
    fontSize: 14,
    textAlign: "center",
    minWidth: 0,
  },
  livroModalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  livroModalSheet: {
    maxHeight: "65%",
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    elevation: 8,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: -2 },
  },
  livroModalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  livroModalTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
  livroItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  livroItemText: {
    fontSize: 15,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: "500",
    marginBottom: 6,
  },
  dateButton: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 8,
  },
  dateText: {
    fontSize: 15,
  },
  errorText: {
    fontSize: 12,
    marginTop: 4,
    marginLeft: 4,
  },
  editorContainer: {
    marginBottom: 16,
  },
  editorWrapper: {
    borderRadius: 10,
    borderWidth: 1,
    overflow: "hidden",
  },
  toolbar: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: "#333",
  },
  editor: {
    minHeight: 250,
  },
});
