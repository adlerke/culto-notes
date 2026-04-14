export interface UserSettings {
  nome: string;
  tema: "escuro" | "claro";
  primeiroAcesso: boolean;
}

export const defaultUserSettings: UserSettings = {
  nome: "",
  tema: "escuro",
  primeiroAcesso: false,
};
