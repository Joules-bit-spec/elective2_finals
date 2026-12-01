import React from "react";
import { View, Text, StyleSheet } from "react-native";

import { Task } from "../types/task";
import ProgressBar from "../components/ProgressBar";
import { useTheme } from "../context/ThemeContext";

interface StatisticsScreenProps {
  tasks: Task[];
}

export default function StatisticsScreen({
  tasks,
}: StatisticsScreenProps) {
  const colors = useTheme();
  const styles = createStyles(colors);
  const completed = tasks.filter((task) => task.completed).length;
  const active = tasks.length - completed;
  const highPriority = tasks.filter(
    (task) => task.priority === "High" && !task.completed
  ).length;

  return (
    <View>
      <Text style={styles.heading}>Your progress.</Text>

      <Text style={styles.subtitle}>Every completed task counts.</Text>

      <View style={styles.grid}>
        <View style={styles.card}>
          <Text style={styles.number}>{tasks.length}</Text>
          <Text style={styles.label}>Total tasks</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.number}>{completed}</Text>
          <Text style={styles.label}>Completed</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.number}>{active}</Text>
          <Text style={styles.label}>Remaining</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.number}>{highPriority}</Text>
          <Text style={styles.label}>High priority</Text>
        </View>
      </View>

      <ProgressBar completed={completed} total={tasks.length} />

      <Text style={styles.note}>
        Keep going! Every small achievement matters.
      </Text>
    </View>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>) =>
  StyleSheet.create({
    heading: {
      fontSize: 32,
      fontWeight: "800",
      color: colors.text,
      letterSpacing: -1.4,
    },
    subtitle: {
      color: colors.muted,
      marginTop: 5,
      marginBottom: 24,
    },
    grid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 12,
      marginBottom: 25,
    },
    card: {
      width: "48%",
      flexGrow: 1,
      backgroundColor: colors.white,
      padding: 20,
      borderRadius: 16,
    },
    number: {
      fontSize: 30,
      fontWeight: "800",
      color: colors.text,
      marginBottom: 5,
    },
    label: {
      fontSize: 11,
      color: colors.muted,
    },
    note: {
      color: colors.muted,
      textAlign: "center",
      fontSize: 12,
      marginTop: 5,
    },
  });
