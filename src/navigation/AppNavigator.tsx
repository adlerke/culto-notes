import React from "react";
import {
  NavigationContainer,
  DefaultTheme,
  DarkTheme,
} from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useTheme } from "../theme/ThemeContext";
import { RootStackParamList } from "./types";

import { HomeScreen } from "../screens/home/HomeScreen";
import { CreateNoteScreen } from "../screens/notes/CreateNoteScreen";
import { NoteDetailScreen } from "../screens/notes/NoteDetailScreen";
import { SettingsScreen } from "../screens/settings/SettingsScreen";
import { Platform } from "react-native";

const Stack = createNativeStackNavigator<RootStackParamList>();

export function AppNavigator() {
  const { theme, isDark } = useTheme();

  const navigationTheme: ReactNavigation.Theme = {
    ...(isDark ? DarkTheme : DefaultTheme),
    colors: {
      ...(isDark ? DarkTheme : DefaultTheme).colors,
      background: theme.colors.background,
      card: theme.colors.background,
      text: theme.colors.text,
      border: theme.colors.border,
      primary: theme.colors.primary,
      notification: theme.colors.notification,
    },
  };

  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: Platform.OS === "ios" ? "slide_from_right" : "fade",
          contentStyle: { backgroundColor: theme.colors.background },
        }}
      >
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="CreateNote" component={CreateNoteScreen} />
        <Stack.Screen name="NoteDetail" component={NoteDetailScreen} />
        <Stack.Screen name="Settings" component={SettingsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
