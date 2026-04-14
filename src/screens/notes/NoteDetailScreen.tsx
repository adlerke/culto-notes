import React, { useState, useEffect } from "react";
import {
  View,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  Alert,
  Modal,
  ActivityIndicator,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RouteProp } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { WebView } from "react-native-webview";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { useTheme } from "../../theme/ThemeContext";
import { NoteService } from "../../services/NoteService";
import { Note } from "../../models/Note";
import { RootStackParamList } from "../../navigation/types";
import { Linking } from "react-native";

type NoteDetailScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, "NoteDetail">;
  route: RouteProp<RootStackParamList, "NoteDetail">;
};

interface VerseResult {
  reference: string;
  text: string;
  translation_name: string;
  verses: {
    book_name: string;
    chapter: number;
    verse: number;
    text: string;
  }[];
}

function formatDate(dateStr: string): string {
  try {
    const [year, month, day] = dateStr.split("-");
    return `${day}/${month}/${year}`;
  } catch {
    return dateStr;
  }
}

export function NoteDetailScreen({ navigation, route }: NoteDetailScreenProps) {
  const { theme } = useTheme();
  const { noteId } = route.params;
  const [note, setNote] = useState<Note | undefined>();
  const { width } = useWindowDimensions();

  const [verseModal, setVerseModal] = useState(false);
  const [verseLoading, setVerseLoading] = useState(false);
  const [verseData, setVerseData] = useState<VerseResult | null>(null);
  const [verseError, setVerseError] = useState<string | null>(null);

  useEffect(() => {
    NoteService.getById(noteId).then(setNote);
  }, [noteId]);

  const refreshNote = () => {
    NoteService.getById(noteId).then(setNote);
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", refreshNote);
    return unsubscribe;
  }, [navigation, noteId]);

  const handlePassagemPress = async (passagem: string) => {
    setVerseModal(true);
    setVerseLoading(true);
    setVerseData(null);
    setVerseError(null);
    try {
      const encoded = encodeURIComponent(passagem.trim());
      const res = await fetch(
        `https://bible-api.com/${encoded}?translation=almeida`,
      );
      if (!res.ok) throw new Error("Versículo não encontrado");
      const json: VerseResult = await res.json();
      setVerseData(json);
    } catch {
      setVerseError(
        "Não foi possível carregar o versículo.\nVerifique a referência e a conexão.",
      );
    } finally {
      setVerseLoading(false);
    }
  };

  const generateHtml = (nota: Note) => `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
          padding: 40px;
          color: #1A1A1A;
          line-height: 1.6;
        }
        h1 { font-size: 24px; margin-bottom: 4px; }
        .meta { color: #666; font-size: 14px; margin-bottom: 8px; }
        .passagem { color: #6C5CE7; font-weight: 600; margin-bottom: 12px; font-size: 15px; }
        .divider { border-top: 1px solid #E0E0E0; margin: 16px 0; }
        .content { font-size: 15px; }
        .footer { margin-top: 40px; color: #999; font-size: 12px; text-align: center; }
      </style>
    </head>
    <body>
      <h1>${nota.titulo}</h1>
      <p class="meta">📅 ${formatDate(nota.data)}</p>
      ${
        nota.passagemBiblica
          ? nota.passagemBiblica
              .split("\n")
              .filter(Boolean)
              .map((p) => `<p class="passagem">📖 ${p}</p>`)
              .join("")
          : ""
      }
      <div class="divider"></div>
      <div class="content">${nota.conteudo || "<em>Sem conteúdo</em>"}</div>
      <div class="footer">Gerado pelo Culto Notes</div>
    </body>
    </html>
  `;

  const handleExportPdf = async () => {
    if (!note) return;
    try {
      const html = generateHtml(note);
      const { uri } = await Print.printToFileAsync({ html });
      await Sharing.shareAsync(uri, {
        mimeType: "application/pdf",
        dialogTitle: "Exportar PDF",
      });
    } catch (error) {
      Alert.alert("Erro", "Não foi possível exportar o PDF.");
    }
  };

  const handleShareWhatsApp = () => {
    if (!note) return;
    const stripHtml = (html: string) =>
      html
        .replace(/<[^>]*>/g, "")
        .replace(/&nbsp;/g, " ")
        .trim();

    const text = [
      `*${note.titulo}*`,
      `📅 ${formatDate(note.data)}`,
      note.passagemBiblica ? `📖 ${note.passagemBiblica}` : "",
      "",
      stripHtml(note.conteudo),
      "",
      "_Enviado pelo Culto Notes_",
    ]
      .filter(Boolean)
      .join("\n");

    const url = `whatsapp://send?text=${encodeURIComponent(text)}`;
    Linking.openURL(url).catch(() => {
      Alert.alert("Erro", "WhatsApp não encontrado no dispositivo.");
    });
  };

  const handleDelete = () => {
    if (!note) return;
    Alert.alert("Excluir nota", `Deseja excluir "${note.titulo}"?`, [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: async () => {
          await NoteService.delete(note.id);
          navigation.goBack();
        },
      },
    ]);
  };

  if (!note) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: theme.colors.background }]}
      >
        <View style={styles.centered}>
          <Text style={{ color: theme.colors.textSecondary }}>
            Nota não encontrada
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const passagens = note.passagemBiblica
    ? note.passagemBiblica.split("\n").filter(Boolean)
    : [];

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      edges={["top", "bottom"]}
    >
      <View style={[styles.topBar, { borderBottomColor: theme.colors.border }]}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
        >
          <Ionicons name="arrow-back" size={24} color={theme.colors.text} />
        </TouchableOpacity>
        <View style={styles.topBarActions}>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() =>
              navigation.navigate("CreateNote", { noteId: note.id })
            }
          >
            <Ionicons
              name="create-outline"
              size={22}
              color={theme.colors.primary}
            />
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={handleExportPdf}>
            <Ionicons
              name="document-text-outline"
              size={22}
              color={theme.colors.primary}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={handleShareWhatsApp}
          >
            <Ionicons name="logo-whatsapp" size={22} color="#25D366" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={handleDelete}>
            <Ionicons
              name="trash-outline"
              size={22}
              color={theme.colors.error}
            />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.titulo, { color: theme.colors.text }]}>
          {note.titulo}
        </Text>

        <View style={styles.metaItem}>
          <Ionicons
            name="calendar-outline"
            size={15}
            color={theme.colors.textSecondary}
          />
          <Text
            style={[styles.metaText, { color: theme.colors.textSecondary }]}
          >
            {formatDate(note.data)}
          </Text>
        </View>

        {passagens.length > 0 && (
          <View style={styles.passagensSection}>
            <View style={styles.passagensHeader}>
              <Ionicons
                name="book-outline"
                size={14}
                color={theme.colors.textSecondary}
              />
              <Text
                style={[
                  styles.passagensLabel,
                  { color: theme.colors.textSecondary },
                ]}
              >
                Passagens bíblicas
              </Text>
            </View>
            {passagens.map((p, i) => (
              <TouchableOpacity
                key={i}
                style={[
                  styles.passagemCard,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.border,
                  },
                ]}
                onPress={() => handlePassagemPress(p)}
                activeOpacity={0.7}
              >
                <View
                  style={[
                    styles.passagemCardIcon,
                    { backgroundColor: theme.colors.surfaceVariant },
                  ]}
                >
                  <Ionicons
                    name="book"
                    size={16}
                    color={theme.colors.primary}
                  />
                </View>
                <Text
                  style={[
                    styles.passagemCardText,
                    { color: theme.colors.primary },
                  ]}
                >
                  {p}
                </Text>
                <Ionicons
                  name="chevron-forward"
                  size={16}
                  color={theme.colors.textTertiary}
                />
              </TouchableOpacity>
            ))}
            <View
              style={[
                styles.disclaimerBox,
                {
                  backgroundColor: theme.colors.surfaceVariant,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              <Ionicons
                name="information-circle-outline"
                size={14}
                color={theme.colors.textTertiary}
              />
              <Text
                style={[
                  styles.disclaimerText,
                  { color: theme.colors.textTertiary },
                ]}
              >
                Toque em uma passagem para ver o texto completo. Os versículos
                são carregados via{" "}
                <Text style={{ fontStyle: "italic" }}>bible-api.com</Text>{" "}
                (tradução Almeida) e requerem conexão com a internet.
              </Text>
            </View>
          </View>
        )}

        <View
          style={[styles.divider, { backgroundColor: theme.colors.border }]}
        />

        <View
          style={[
            styles.contentCard,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
            },
          ]}
        >
          {note.conteudo ? (
            <HtmlContent
              html={note.conteudo}
              theme={theme}
              width={width - 40}
            />
          ) : (
            <Text
              style={[
                styles.emptyContent,
                { color: theme.colors.textTertiary, padding: 16 },
              ]}
            >
              Sem conteúdo
            </Text>
          )}
        </View>
      </ScrollView>

      {/* Modal de versículo */}
      <Modal visible={verseModal} transparent animationType="slide">
        <TouchableOpacity
          style={[
            styles.modalOverlay,
            { backgroundColor: theme.colors.overlay },
          ]}
          activeOpacity={1}
          onPress={() => setVerseModal(false)}
        >
          <TouchableOpacity
            activeOpacity={1}
            style={[
              styles.verseSheet,
              { backgroundColor: theme.colors.surface },
            ]}
          >
            <View
              style={[
                styles.verseSheetHandle,
                { backgroundColor: theme.colors.border },
              ]}
            />

            {verseLoading && (
              <View style={styles.verseLoading}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
                <Text
                  style={[
                    styles.verseLoadingText,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  Carregando versículo...
                </Text>
              </View>
            )}

            {verseError && !verseLoading && (
              <View style={styles.verseErrorContainer}>
                <Ionicons
                  name="cloud-offline-outline"
                  size={48}
                  color={theme.colors.textTertiary}
                />
                <Text
                  style={[
                    styles.verseErrorText,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  {verseError}
                </Text>
              </View>
            )}

            {verseData && !verseLoading && (
              <ScrollView showsVerticalScrollIndicator={false}>
                <Text
                  style={[
                    styles.verseReference,
                    { color: theme.colors.primary },
                  ]}
                >
                  {verseData.reference}
                </Text>
                {verseData.verses.map((v, i) => (
                  <View key={i} style={styles.verseRow}>
                    <View
                      style={[
                        styles.verseMeta,
                        { backgroundColor: theme.colors.surfaceVariant },
                      ]}
                    >
                      <Text
                        style={[
                          styles.verseMetaText,
                          { color: theme.colors.textSecondary },
                        ]}
                      >
                        {v.book_name}
                      </Text>
                      <Text
                        style={[
                          styles.verseMetaText,
                          { color: theme.colors.textSecondary },
                        ]}
                      >
                        Cap. {v.chapter} • Vers. {v.verse}
                      </Text>
                    </View>
                    <Text
                      style={[styles.verseText, { color: theme.colors.text }]}
                    >
                      {v.text.trim()}
                    </Text>
                  </View>
                ))}
                <Text
                  style={[
                    styles.verseTranslation,
                    { color: theme.colors.textTertiary },
                  ]}
                >
                  Tradução: {verseData.translation_name}
                </Text>
              </ScrollView>
            )}

            <TouchableOpacity
              style={[
                styles.verseCloseBtn,
                { borderTopColor: theme.colors.border },
              ]}
              onPress={() => setVerseModal(false)}
            >
              <Text
                style={[
                  styles.verseCloseBtnText,
                  { color: theme.colors.primary },
                ]}
              >
                Fechar
              </Text>
            </TouchableOpacity>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

function HtmlContent({
  html,
  theme,
  width,
}: {
  html: string;
  theme: any;
  width: number;
}) {
  const [height, setHeight] = useState(200);
  const textColor = theme.dark ? "#EAEAEA" : "#1A1A1A";
  const bg = theme.dark ? "#1E1E1E" : "#FFFFFF";

  const wrappedHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
          font-size: 15px;
          line-height: 1.8;
          color: ${textColor};
          background: ${bg};
          padding: 16px;
          word-wrap: break-word;
        }
        p { margin-bottom: 10px; }
        p:last-child { margin-bottom: 0; }
        b, strong { font-weight: 700; }
        i, em { font-style: italic; }
        u { text-decoration: underline; }
        h1 { font-size: 20px; font-weight: 700; margin-top: 16px; margin-bottom: 8px; }
        h2 { font-size: 17px; font-weight: 600; margin-top: 14px; margin-bottom: 6px; }
        h1:first-child, h2:first-child { margin-top: 0; }
        ul, ol { padding-left: 22px; margin-bottom: 10px; }
        li { margin-bottom: 6px; }
        blockquote {
          border-left: 3px solid ${theme.dark ? "#8B7BF7" : "#6C5CE7"};
          padding-left: 12px;
          margin: 10px 0;
          color: ${theme.dark ? "#9E9E9E" : "#666666"};
        }
        br { display: block; margin-bottom: 4px; content: ""; }
      </style>
    </head>
    <body>${html}</body>
    </html>
  `;

  return (
    <WebView
      originWhitelist={["*"]}
      source={{ html: wrappedHtml }}
      style={{ width, height, backgroundColor: bg }}
      scrollEnabled={false}
      showsVerticalScrollIndicator={false}
      onMessage={(e) => {
        const h = Number(e.nativeEvent.data);
        if (h > 0) setHeight(h + 32);
      }}
      injectedJavaScript="window.ReactNativeWebView.postMessage(document.body.scrollHeight)"
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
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
  topBarActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 18,
  },
  actionBtn: {
    padding: 8,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  titulo: {
    fontSize: 26,
    fontWeight: "700",
    marginBottom: 8,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 16,
  },
  metaText: {
    fontSize: 14,
  },
  // Passagens
  passagensSection: {
    marginBottom: 16,
  },
  passagensHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginBottom: 8,
  },
  passagensLabel: {
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.4,
    textTransform: "uppercase",
  },
  passagemCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 10,
    borderWidth: 1,
    padding: 12,
    marginBottom: 8,
    gap: 10,
  },
  passagemCardIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  passagemCardText: {
    flex: 1,
    fontSize: 15,
    fontWeight: "600",
  },
  disclaimerBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
    borderRadius: 8,
    borderWidth: 1,
    padding: 10,
    marginTop: 4,
  },
  disclaimerText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
  },
  divider: {
    height: 1,
    marginBottom: 20,
  },
  contentCard: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: "hidden",
  },
  emptyContent: {
    fontStyle: "italic",
    fontSize: 14,
  },
  // Modal de versículo
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  verseSheet: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 8,
    maxHeight: "75%",
  },
  verseSheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 20,
  },
  verseLoading: {
    alignItems: "center",
    paddingVertical: 40,
    gap: 12,
  },
  verseLoadingText: {
    fontSize: 14,
  },
  verseErrorContainer: {
    alignItems: "center",
    paddingVertical: 40,
    gap: 12,
  },
  verseErrorText: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },
  verseReference: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 16,
  },
  verseRow: {
    marginBottom: 20,
  },
  verseMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginBottom: 10,
  },
  verseMetaText: {
    fontSize: 13,
    fontWeight: "500",
  },
  verseText: {
    fontSize: 16,
    lineHeight: 26,
  },
  verseTranslation: {
    fontSize: 12,
    fontStyle: "italic",
    textAlign: "center",
    marginBottom: 8,
  },
  verseCloseBtn: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 8,
  },
  verseCloseBtnText: {
    fontSize: 16,
    fontWeight: "600",
  },
});
