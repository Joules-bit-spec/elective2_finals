import React from "react";
import { View, Text, StyleSheet } from "react-native";
import COLORS from "../constants/theme";

interface ProgressBarProps {
  completed: number;
  total: number;
}

export default function ProgressBar({ completed, total }: ProgressBarProps) {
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

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#E9E6DD",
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
    color: COLORS.text,
  },

  percentage: {
    fontSize: 26,
    fontWeight: "800",
    color: COLORS.text,
  },

  track: {
    height: 7,
    backgroundColor: "#D4D1C7",
    borderRadius: 10,
    marginVertical: 14,
    overflow: "hidden",
  },

  fill: {
    height: 7,
    backgroundColor: COLORS.green,
    borderRadius: 10,
  },

  subtitle: {
    fontSize: 11,
    color: COLORS.muted,
  },
});
