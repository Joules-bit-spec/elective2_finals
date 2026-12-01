import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { useTheme } from "../context/ThemeContext";

interface HeaderProps {
  darkMode: boolean;
  onToggleTheme: () => void;
}

export default function Header({ darkMode, onToggleTheme }: HeaderProps) {
  const colors = useTheme();
  const styles = createStyles(colors);

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>taskly.</Text>

      <TouchableOpacity
        style={styles.themeButton}
        onPress={onToggleTheme}
        accessibilityRole="button"
        accessibilityLabel={`Switch to ${darkMode ? "light" : "dark"} mode`}
      >
        <Text style={styles.themeIcon}>{darkMode ? "☀" : "☾"}</Text>
      </TouchableOpacity>
    </View>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>) =>
  StyleSheet.create({
    container: {
      paddingHorizontal: 24,
      paddingVertical: 14,
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    logo: {
      fontSize: 27,
      fontWeight: "800",
      letterSpacing: -1.5,
      color: colors.text,
    },
    themeButton: {
      width: 38,
      height: 38,
      backgroundColor: colors.lightGreen,
      borderRadius: 20,
      justifyContent: "center",
      alignItems: "center",
    },
    themeIcon: {
      color: colors.text,
      fontSize: 20,
      fontWeight: "700",
    },
  });
