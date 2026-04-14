import React from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useTheme } from "../../theme/ThemeContext";
import { AppButton } from "../../components/common/AppButton";

interface WelcomeModalProps {
  visible: boolean;
  nome: string;
  onChangeNome: (nome: string) => void;
  onConfirm: () => void;
  onSkip: () => void;
}

export function WelcomeModal({
  visible,
  nome,
  onChangeNome,
  onConfirm,
  onSkip,
}: WelcomeModalProps) {
  const { theme } = useTheme();

  return (
    <Modal visible={visible} transparent animationType="fade">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={[styles.overlay, { backgroundColor: theme.colors.overlay }]}
      >
        <View style={[styles.modal, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.emoji]}>⛪</Text>
          <Text style={[styles.titulo, { color: theme.colors.text }]}>
            Bem-vindo ao Culto Notes!
          </Text>
          <Text
            style={[styles.descricao, { color: theme.colors.textSecondary }]}
          >
            Seu companheiro para anotar pregações e estudos bíblicos.
          </Text>
          <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
            Como podemos te chamar?
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: theme.colors.inputBackground,
                color: theme.colors.text,
                borderColor: theme.colors.border,
              },
            ]}
            placeholder="Seu nome (opcional)"
            placeholderTextColor={theme.colors.placeholder}
            value={nome}
            onChangeText={onChangeNome}
            autoFocus
          />
          <View style={styles.buttons}>
            <AppButton
              title="Começar"
              onPress={onConfirm}
              style={{ flex: 1 }}
            />
          </View>
          <AppButton title="Pular" onPress={onSkip} variant="ghost" />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  modal: {
    width: "100%",
    borderRadius: 20,
    padding: 28,
    alignItems: "center",
  },
  emoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  titulo: {
    fontSize: 22,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 8,
  },
  descricao: {
    fontSize: 14,
    textAlign: "center",
    marginBottom: 24,
    lineHeight: 20,
  },
  label: {
    fontSize: 14,
    alignSelf: "flex-start",
    marginBottom: 8,
  },
  input: {
    width: "100%",
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    marginBottom: 20,
  },
  buttons: {
    flexDirection: "row",
    width: "100%",
    gap: 12,
  },
});
