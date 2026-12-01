import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { useTheme } from "../context/ThemeContext";

interface ProgressBarProps {
  completed: number;
  total: number;
}

export default function ProgressBar({ completed, total }: ProgressBarProps) {
  const colors = useTheme();
  const styles = createStyles(colors);
  const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Your progress</Text>
        <Text style={styles.percentage}>{percentage}%</Text>
      </View>

      <View style={styles.track}>
        <View style={[styles.fill, { width: `${percentage}%` }]} />
      </View>

      <Text style={styles.subtitle}>
        {completed} completed · {total - completed} remaining
      </Text>
    </View>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>) =>
  StyleSheet.create({
    container: {
      backgroundColor: colors.lightGreen,
      padding: 20,
      borderRadius: 18,
      marginBottom: 28,
    },
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    title: {
      fontSize: 14,
      fontWeight: "700",
      color: colors.text,
    },
    percentage: {
      fontSize: 26,
      fontWeight: "800",
      color: colors.text,
    },
    track: {
      height: 7,
      backgroundColor: colors.border,
      borderRadius: 10,
      marginVertical: 14,
      overflow: "hidden",
    },
    fill: {
      height: 7,
      backgroundColor: colors.green,
      borderRadius: 10,
    },
    subtitle: {
      fontSize: 11,
      color: colors.muted,
    },
  });
