import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

import { Task } from "../types/task";
import TaskCard from "../components/TaskCard";
import ProgressBar from "../components/ProgressBar";
import { useTheme } from "../context/ThemeContext";
import { sortTasksByDueDate } from "../utils/taskDates";

interface HomeScreenProps {
  tasks: Task[];
  onToggle: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onAdd: () => void;
  onViewAll: () => void;
}

export default function HomeScreen({
  tasks,
  onToggle,
  onEdit,
  onDelete,
  onAdd,
  onViewAll,
}: HomeScreenProps) {
  const colors = useTheme();
  const styles = createStyles(colors);
  const completed = tasks.filter((task) => task.completed).length;
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
  const upcomingTasks = sortTasksByDueDate(tasks).slice(0, 4);

  return (
    <View>
      <Text style={styles.date}>{today.toUpperCase()}</Text>

      <Text style={styles.heading}>Stay focused.</Text>

      <Text style={styles.subtitle}>
        Small steps. Big achievements.
      </Text>

      <ProgressBar completed={completed} total={tasks.length} />

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Upcoming tasks</Text>

        <TouchableOpacity onPress={onViewAll}>
          <Text style={styles.link}>VIEW ALL →</Text>
        </TouchableOpacity>
      </View>

      {upcomingTasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          onToggle={onToggle}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}

      {tasks.length === 0 && (
        <Text style={styles.empty}>
          No tasks yet. Create your first task!
        </Text>
      )}

      <TouchableOpacity style={styles.button} onPress={onAdd}>
        <Text style={styles.buttonText}>+ Create new task</Text>
      </TouchableOpacity>
    </View>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>) =>
  StyleSheet.create({
    date: {
      color: colors.muted,
      fontSize: 10,
      letterSpacing: 1.8,
    },
    heading: {
      fontSize: 32,
      fontWeight: "800",
      letterSpacing: -1.4,
      color: colors.text,
      marginTop: 12,
    },
    subtitle: {
      fontSize: 14,
      color: colors.muted,
      marginTop: 5,
      marginBottom: 26,
    },
    sectionHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 5,
    },
    sectionTitle: {
      fontSize: 19,
      fontWeight: "800",
      color: colors.text,
    },
    link: {
      color: colors.green,
      fontSize: 10,
      fontWeight: "800",
    },
    empty: {
      color: colors.muted,
      textAlign: "center",
      marginTop: 25,
    },
    button: {
      backgroundColor: colors.dark,
      height: 53,
      justifyContent: "center",
      alignItems: "center",
      borderRadius: 14,
      marginTop: 23,
    },
    buttonText: {
      color: colors.white,
      fontSize: 14,
      fontWeight: "700",
    },
  });
