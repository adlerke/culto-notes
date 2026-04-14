export const DarkTheme = {
  dark: true,
  colors: {
    primary: "#8B7BF7",
    primaryLight: "#A89BFF",
    background: "#121212",
    surface: "#1E1E1E",
    surfaceVariant: "#2A2A2A",
    card: "#1E1E1E",
    text: "#EAEAEA",
    textSecondary: "#9E9E9E",
    textTertiary: "#666666",
    border: "#333333",
    notification: "#8B7BF7",
    error: "#CF6679",
    success: "#4CAF50",
    fab: "#8B7BF7",
    fabIcon: "#FFFFFF",
    inputBackground: "#2A2A2A",
    placeholder: "#666666",
    shadow: "#000000",
    overlay: "rgba(0,0,0,0.6)",
    statusBar: "light" as const,
  },
};

export const LightTheme = {
  dark: false,
  colors: {
    primary: "#6C5CE7",
    primaryLight: "#8B7BF7",
    background: "#F5F5F5",
    surface: "#FFFFFF",
    surfaceVariant: "#F0F0F0",
    card: "#FFFFFF",
    text: "#1A1A1A",
    textSecondary: "#666666",
    textTertiary: "#999999",
    border: "#E0E0E0",
    notification: "#6C5CE7",
    error: "#B00020",
    success: "#2E7D32",
    fab: "#6C5CE7",
    fabIcon: "#FFFFFF",
    inputBackground: "#F0F0F0",
    placeholder: "#999999",
    shadow: "#000000",
    overlay: "rgba(0,0,0,0.3)",
    statusBar: "dark" as const,
  },
};

export type AppTheme = typeof DarkTheme;
export type AppColors = typeof DarkTheme.colors;
