import React, { useState, useCallback } from "react";
import {
  View,
  ScrollView,
  StyleSheet,
  Text,
  Alert,
  TextInput,
  Modal,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import * as DocumentPicker from "expo-document-picker";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useTheme } from "../../theme/ThemeContext";
import { useSettingsViewModel } from "../../viewmodels/useSettingsViewModel";
import { NoteService } from "../../services/NoteService";
import { SettingsItem } from "../../components/common/SettingsItem";
import { AppButton } from "../../components/common/AppButton";
import { RootStackParamList } from "../../navigation/types";

type SettingsScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, "Settings">;
};

const APP_VERSION = "1.0.0";

export function SettingsScreen({ navigation }: SettingsScreenProps) {
  const { theme, isDark, toggleTheme } = useTheme();
  const { settings, updateNome, reload } = useSettingsViewModel();
  const [showNameModal, setShowNameModal] = useState(false);
  const [showAboutModal, setShowAboutModal] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [tempNome, setTempNome] = useState("");

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );

  const handleEditName = () => {
    setTempNome(settings.nome);
    setShowNameModal(true);
  };

  const handleSaveName = () => {
    updateNome(tempNome.trim());
    setShowNameModal(false);
  };

  const handleImportJson = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/json",
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;

      const fileUri = result.assets[0].uri;
      const json = await FileSystem.readAsStringAsync(fileUri);
      const count = await NoteService.importFromJson(json);

      if (count === 0) {
        Alert.alert(
          "Importação",
          "Nenhuma anotação nova encontrada.\nAs que já existem foram ignoradas.",
        );
      } else {
        Alert.alert(
          "Importação concluída",
          `${count} anotaç${count === 1 ? "ão importada" : "ões importadas"} com sucesso!`,
        );
      }
    } catch {
      Alert.alert(
        "Erro",
        "Não foi possível importar. Verifique se o arquivo é um backup válido.",
      );
    }
  };

  const handleExportAll = async () => {
    try {
      const json = await NoteService.exportAllAsJson();
      const notes = await NoteService.getAll();
      if (notes.length === 0) {
        Alert.alert("Aviso", "Você não possui nenhuma anotação para exportar.");
        return;
      }
      const fileUri = FileSystem.documentDirectory + "culto-notes-backup.json";
      await FileSystem.writeAsStringAsync(fileUri, json);
      await Sharing.shareAsync(fileUri, {
        mimeType: "application/json",
        dialogTitle: "Exportar anotações",
      });
    } catch {
      Alert.alert("Erro", "Não foi possível exportar as anotações.");
    }
  };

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
        <Text style={[styles.topTitle, { color: theme.colors.text }]}>
          Configurações
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text
          style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}
        >
          PERFIL
        </Text>
        <View
          style={[
            styles.section,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <SettingsItem
            icon="person-outline"
            titulo="Nome"
            descricao={settings.nome || "Não informado"}
            onPress={handleEditName}
          />
        </View>

        <Text
          style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}
        >
          APARÊNCIA
        </Text>
        <View
          style={[
            styles.section,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <SettingsItem
            icon="moon-outline"
            titulo="Modo Escuro"
            isSwitch
            switchValue={isDark}
            onSwitchChange={toggleTheme}
          />
        </View>

        <Text
          style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}
        >
          DADOS
        </Text>
        <View
          style={[
            styles.section,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <SettingsItem
            icon="cloud-upload-outline"
            titulo="Exportar todas as anotações"
            descricao="Salvar backup em JSON"
            onPress={handleExportAll}
          />
          <SettingsItem
            icon="cloud-download-outline"
            titulo="Importar anotações"
            descricao="Restaurar de um backup JSON"
            onPress={handleImportJson}
          />
        </View>

        <Text
          style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}
        >
          SOBRE
        </Text>
        <View
          style={[
            styles.section,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <SettingsItem
            icon="information-circle-outline"
            titulo="Sobre o App"
            onPress={() => setShowAboutModal(true)}
          />
          <SettingsItem
            icon="shield-outline"
            titulo="Política de Privacidade"
            onPress={() => setShowPrivacyModal(true)}
          />
          <SettingsItem
            icon="document-text-outline"
            titulo="Termos de Uso"
            onPress={() => setShowTermsModal(true)}
          />
          <SettingsItem
            icon="code-slash-outline"
            titulo="Versão"
            rightText={APP_VERSION}
          />
        </View>
      </ScrollView>

      {/* Modal Nome */}
      <Modal visible={showNameModal} transparent animationType="fade">
        <View
          style={[
            styles.modalOverlay,
            { backgroundColor: theme.colors.overlay },
          ]}
        >
          <View
            style={[styles.modal, { backgroundColor: theme.colors.surface }]}
          >
            <Text style={[styles.modalTitle, { color: theme.colors.text }]}>
              Editar Nome
            </Text>
            <TextInput
              style={[
                styles.modalInput,
                {
                  backgroundColor: theme.colors.inputBackground,
                  color: theme.colors.text,
                  borderColor: theme.colors.border,
                },
              ]}
              value={tempNome}
              onChangeText={setTempNome}
              placeholder="Seu nome"
              placeholderTextColor={theme.colors.placeholder}
              autoFocus
            />
            <View style={styles.modalButtons}>
              <AppButton
                title="Cancelar"
                variant="ghost"
                onPress={() => setShowNameModal(false)}
              />
              <AppButton title="Salvar" onPress={handleSaveName} />
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal Sobre */}
      <InfoModal
        visible={showAboutModal}
        onClose={() => setShowAboutModal(false)}
        title="Sobre o Culto Notes"
        theme={theme}
      >
        <Text style={[styles.infoText, { color: theme.colors.text }]}>
          O Culto Notes é um aplicativo desenvolvido para auxiliar fiéis a
          organizar suas anotações durante cultos, pregações e estudos bíblicos.
        </Text>
        <Text style={[styles.infoText, { color: theme.colors.text }]}>
          Com ele você pode registrar seus insights, passagens bíblicas
          importantes e reflexões de cada culto, mantendo tudo organizado e
          acessível.
        </Text>
        <Text style={[styles.infoText, { color: theme.colors.textSecondary }]}>
          Versão {APP_VERSION}
        </Text>
        <Text style={[styles.infoText, { color: theme.colors.textSecondary }]}>
          Desenvolvido com ❤️ para a comunidade cristã.
        </Text>
      </InfoModal>

      {/* Modal Privacidade */}
      <InfoModal
        visible={showPrivacyModal}
        onClose={() => setShowPrivacyModal(false)}
        title="Política de Privacidade"
        theme={theme}
      >
        <Text style={[styles.infoText, { color: theme.colors.text }]}>
          O Culto Notes respeita sua privacidade. Todos os seus dados são
          armazenados exclusivamente no seu dispositivo.
        </Text>
        <Text style={[styles.infoText, { color: theme.colors.text }]}>
          • Não coletamos dados pessoais{"\n"}• Não enviamos informações para
          servidores externos{"\n"}• Não utilizamos rastreadores ou analytics
          {"\n"}• Seus dados ficam apenas no seu aparelho{"\n"}• Ao desinstalar
          o app, todos os dados são removidos
        </Text>
        <Text style={[styles.infoText, { color: theme.colors.text }]}>
          Caso tenha dúvidas sobre a privacidade dos seus dados, entre em
          contato conosco.
        </Text>
      </InfoModal>

      {/* Modal Termos */}
      <InfoModal
        visible={showTermsModal}
        onClose={() => setShowTermsModal(false)}
        title="Termos de Uso"
        theme={theme}
      >
        <Text style={[styles.infoText, { color: theme.colors.text }]}>
          Ao utilizar o Culto Notes, você concorda com os seguintes termos:
        </Text>
        <Text style={[styles.infoText, { color: theme.colors.text }]}>
          1. O aplicativo é fornecido "como está", sem garantias de qualquer
          tipo.{"\n\n"}
          2. Você é responsável por fazer backup das suas anotações.{"\n\n"}
          3. O aplicativo é destinado ao uso pessoal para anotações de cultos e
          estudos bíblicos.{"\n\n"}
          4. Não nos responsabilizamos por perda de dados causada por mau uso,
          atualizações do sistema ou desinstalação do app.{"\n\n"}
          5. Reservamo-nos o direito de atualizar estes termos a qualquer
          momento.
        </Text>
      </InfoModal>
    </SafeAreaView>
  );
}

function InfoModal({
  visible,
  onClose,
  title,
  theme,
  children,
}: {
  visible: boolean;
  onClose: () => void;
  title: string;
  theme: any;
  children: React.ReactNode;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View
        style={[styles.modalOverlay, { backgroundColor: theme.colors.overlay }]}
      >
        <View
          style={[styles.infoModal, { backgroundColor: theme.colors.surface }]}
        >
          <Text style={[styles.modalTitle, { color: theme.colors.text }]}>
            {title}
          </Text>
          <ScrollView style={styles.infoScroll}>{children}</ScrollView>
          <AppButton title="Fechar" variant="outline" onPress={onClose} />
        </View>
      </View>
    </Modal>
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
  scrollContent: {
    paddingBottom: 40,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.5,
    marginTop: 24,
    marginBottom: 8,
    marginLeft: 16,
  },
  section: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  modal: {
    width: "100%",
    borderRadius: 16,
    padding: 24,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 16,
  },
  modalInput: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    marginBottom: 20,
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
  },
  infoModal: {
    width: "100%",
    maxHeight: "80%",
    borderRadius: 16,
    padding: 24,
  },
  infoScroll: {
    marginBottom: 16,
  },
  infoText: {
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 12,
  },
});
