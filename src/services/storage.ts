import AsyncStorage from "@react-native-async-storage/async-storage";

export const storage = AsyncStorage;

export const StorageKeys = {
  NOTES: "notas",
  USER_SETTINGS: "configuracoes_usuario",
} as const;
