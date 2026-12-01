import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

import { Task } from "../types/task";
import { useTheme } from "../context/ThemeContext";
import { getDueStatus } from "../utils/taskDates";

interface TaskCardProps {
  task: Task;
  onToggle: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}

export default function TaskCard({
  task,
  onToggle,
  onEdit,
  onDelete,
}: TaskCardProps) {
  const colors = useTheme();
  const styles = createStyles(colors);
  const priorityColor =
    task.priority === "High"
      ? colors.red
      : task.priority === "Medium"
      ? colors.yellow
      : colors.green;
  const dueStatus = task.completed ? null : getDueStatus(task.dueDate);
  const completedSubtasks = task.subtasks.filter(
    (subtask) => subtask.completed
  ).length;

  return (
    <View style={styles.card}>
      <TouchableOpacity
        style={styles.checkArea}
        onPress={() => onToggle(task.id)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: task.completed }}
        accessibilityLabel={`Mark ${task.title} ${
          task.completed ? "incomplete" : "complete"
        }`}
      >
        <View
          style={[
            styles.checkbox,
            task.completed && styles.checked,
          ]}
        >
          {task.completed && (
            <Text style={styles.checkMark}>✓</Text>
          )}
        </View>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.content}
        onPress={() => onEdit(task)}
        accessibilityRole="button"
        accessibilityLabel={`Edit ${task.title}`}
      >
        <Text
          style={[
            styles.title,
            task.completed && styles.completed,
          ]}
        >
          {task.title}
        </Text>

        {task.description ? (
          <Text style={styles.description}>
            {task.description}
          </Text>
        ) : null}

        <View style={styles.meta}>
          <Text style={styles.category}>
            {task.category.toUpperCase()}
          </Text>

          <Text style={{ color: priorityColor }}>
            • {task.priority}
          </Text>

          {task.dueDate ? (
            <Text style={dueStatus === "Overdue" ? styles.overdue : styles.date}>
              • {dueStatus ?? task.dueDate}
            </Text>
          ) : null}
        </View>

        {task.subtasks.length > 0 && (
          <Text style={styles.subtaskProgress}>
            {completedSubtasks}/{task.subtasks.length} checklist items complete
          </Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => onDelete(task.id)}
        style={styles.deleteButton}
        accessibilityRole="button"
        accessibilityLabel={`Delete ${task.title}`}
      >
        <Text style={styles.deleteText}>×</Text>
      </TouchableOpacity>
    </View>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.white,
      borderRadius: 15,
      padding: 15,
      marginTop: 10,
      flexDirection: "row",
      alignItems: "center",
    },
    checkArea: {
      paddingRight: 12,
    },
    checkbox: {
      height: 22,
      width: 22,
      borderWidth: 1.5,
      borderColor: colors.muted,
      borderRadius: 7,
      justifyContent: "center",
      alignItems: "center",
    },
    checked: {
      backgroundColor: colors.green,
      borderColor: colors.green,
    },
    checkMark: {
      color: colors.white,
      fontWeight: "800",
    },
    content: {
      flex: 1,
    },
    title: {
      color: colors.text,
      fontSize: 14,
      fontWeight: "600",
    },
    completed: {
      textDecorationLine: "line-through",
      color: colors.muted,
    },
    description: {
      color: colors.muted,
      fontSize: 11,
      marginTop: 5,
    },
    meta: {
      flexDirection: "row",
      gap: 9,
      marginTop: 8,
      alignItems: "center",
      flexWrap: "wrap",
    },
    category: {
      color: colors.muted,
      fontSize: 9,
      letterSpacing: 1,
      fontWeight: "700",
    },
    date: {
      color: colors.muted,
      fontSize: 10,
    },
    overdue: {
      color: colors.red,
      fontSize: 10,
      fontWeight: "700",
    },
    subtaskProgress: {
      color: colors.muted,
      fontSize: 10,
      marginTop: 7,
    },
    deleteButton: {
      paddingLeft: 10,
    },
    deleteText: {
      fontSize: 23,
      color: colors.muted,
    },
  });
