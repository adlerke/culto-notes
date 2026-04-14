import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { DarkTheme, LightTheme, AppTheme } from "./colors";
import { UserSettingsService } from "../services/UserSettingsService";
import { setBackgroundColorAsync } from "expo-system-ui";

interface ThemeContextData {
  theme: AppTheme;
  isDark: boolean;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextData>({
  theme: DarkTheme,
  isDark: true,
  toggleTheme: () => {},
});

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    UserSettingsService.get().then((settings) => {
      setIsDark(settings.tema === "escuro");
    });
  }, []);

  const toggleTheme = () => {
    const newTema = isDark ? "claro" : "escuro";
    const newTheme = isDark ? LightTheme : DarkTheme;
    UserSettingsService.updateTema(newTema);
    setBackgroundColorAsync(newTheme.colors.background).catch(() => {});
    setIsDark(!isDark);
  };

  const theme = isDark ? DarkTheme : LightTheme;

  useEffect(() => {
    setBackgroundColorAsync(theme.colors.background).catch(() => {});
  }, [theme.colors.background]);

  return (
    <ThemeContext.Provider value={{ theme, isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme deve ser usado dentro de um ThemeProvider");
  }
  return context;
}
