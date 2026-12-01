
import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

import { Task } from "../types/task";
import COLORS from "../constants/theme";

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

  const priorityColor =
    task.priority === "High"
      ? COLORS.red
      : task.priority === "Medium"
      ? COLORS.yellow
      : COLORS.green;

  return (
    <View style={styles.card}>

      <TouchableOpacity
        style={styles.checkArea}
        onPress={() => onToggle(task.id)}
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
            <Text style={styles.date}>
              • {task.dueDate}
            </Text>
          ) : null}
        </View>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => onDelete(task.id)}
        style={styles.deleteButton}
      >
        <Text style={styles.deleteText}>×</Text>
      </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white,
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
    borderColor: "#B9B6AD",
    borderRadius: 7,
    justifyContent: "center",
    alignItems: "center",
  },

  checked: {
    backgroundColor: COLORS.green,
    borderColor: COLORS.green,
  },

  checkMark: {
    color: COLORS.white,
    fontWeight: "800",
  },

  content: {
    flex: 1,
  },

  title: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "600",
  },

  completed: {
    textDecorationLine: "line-through",
    color: COLORS.muted,
  },

  description: {
    color: COLORS.muted,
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
    color: COLORS.muted,
    fontSize: 9,
    letterSpacing: 1,
    fontWeight: "700",
  },

  date: {
    color: COLORS.muted,
    fontSize: 10,
  },

  deleteButton: {
    paddingLeft: 10,
  },

  deleteText: {
    fontSize: 23,
    color: "#AAA69D",
  },
});
