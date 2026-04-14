import { UserSettings, defaultUserSettings } from "../models/UserSettings";
import { storage, StorageKeys } from "./storage";

export class UserSettingsService {
  static async get(): Promise<UserSettings> {
    const raw = await storage.getItem(StorageKeys.USER_SETTINGS);
    if (!raw) return { ...defaultUserSettings };
    try {
      return JSON.parse(raw) as UserSettings;
    } catch {
      return { ...defaultUserSettings };
    }
  }

  static async save(settings: UserSettings): Promise<void> {
    await storage.setItem(StorageKeys.USER_SETTINGS, JSON.stringify(settings));
  }

  static async updateNome(nome: string): Promise<void> {
    const settings = await this.get();
    settings.nome = nome;
    await this.save(settings);
  }

  static async updateTema(tema: "escuro" | "claro"): Promise<void> {
    const settings = await this.get();
    settings.tema = tema;
    await this.save(settings);
  }

  static async marcarPrimeiroAcesso(): Promise<void> {
    const settings = await this.get();
    settings.primeiroAcesso = false;
    await this.save(settings);
  }
}
