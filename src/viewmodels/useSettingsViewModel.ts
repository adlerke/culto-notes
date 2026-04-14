import { useState, useEffect, useCallback } from "react";
import { UserSettings, defaultUserSettings } from "../models/UserSettings";
import { UserSettingsService } from "../services/UserSettingsService";

export function useSettingsViewModel() {
  const [settings, setSettings] = useState<UserSettings>({
    ...defaultUserSettings,
  });

  const reload = useCallback(async () => {
    const loaded = await UserSettingsService.get();
    setSettings(loaded);
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const updateNome = useCallback(async (nome: string) => {
    await UserSettingsService.updateNome(nome);
    setSettings((prev) => ({ ...prev, nome }));
  }, []);

  const marcarPrimeiroAcesso = useCallback(async () => {
    await UserSettingsService.marcarPrimeiroAcesso();
    setSettings((prev) => ({ ...prev, primeiroAcesso: false }));
  }, []);

  return {
    settings,
    updateNome,
    marcarPrimeiroAcesso,
    reload,
  };
}
