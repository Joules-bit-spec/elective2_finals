
import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

import { Task, Filter } from "../types/task";
import TaskCard from "../components/TaskCard";
import COLORS from "../constants/theme";

interface AllTasksScreenProps {
  tasks: Task[];
  onToggle: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onAdd: () => void;
}

export default function AllTasksScreen({
  tasks,
  onToggle,
  onEdit,
  onDelete,
  onAdd,
}: AllTasksScreenProps) {

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("All");

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {

      const matchesSearch =
        task.title.toLowerCase().includes(search.toLowerCase()) ||
        task.description.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        filter === "All" ||
        (filter === "Active" && !task.completed) ||
        (filter === "Completed" && task.completed);

      return matchesSearch && matchesFilter;
    });
  }, [tasks, search, filter]);

  return (
    <View>
      <Text style={styles.heading}>Your tasks.</Text>

      <Text style={styles.subtitle}>
        Manage what matters most.
      </Text>

      <TextInput
        style={styles.search}
        placeholder="Search your tasks..."
        placeholderTextColor={COLORS.muted}
        value={search}
        onChangeText={setSearch}
      />

      <View style={styles.filterRow}>
        {(["All", "Active", "Completed"] as Filter[]).map(
          (item) => (
            <TouchableOpacity
              key={item}
              style={[
                styles.filterButton,
                filter === item && styles.activeFilter,
              ]}
              onPress={() => setFilter(item)}
            >
              <Text
                style={[
                  styles.filterText,
                  filter === item && styles.activeFilterText,
                ]}
              >
                {item}
              </Text>
            </TouchableOpacity>
          )
        )}
      </View>

      <Text style={styles.resultText}>
        {filteredTasks.length} tasks found
      </Text>

      {filteredTasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          onToggle={onToggle}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}

      {filteredTasks.length === 0 && (
        <Text style={styles.empty}>
          No tasks found.
        </Text>
      )}

      <TouchableOpacity
        style={styles.addButton}
        onPress={onAdd}
      >
        <Text style={styles.addButtonText}>
          + Add a task
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  heading: {
    fontSize: 32,
    fontWeight: "800",
    color: COLORS.text,
    letterSpacing: -1.4,
  },

  subtitle: {
    color: COLORS.muted,
    marginTop: 5,
    marginBottom: 24,
  },

  search: {
    height: 50,
    backgroundColor: COLORS.white,
    borderRadius: 13,
    paddingHorizontal: 16,
    color: COLORS.text,
    marginBottom: 15,
  },

  filterRow: {
    flexDirection: "row",
    gap: 9,
    marginBottom: 15,
  },

  filterButton: {
    backgroundColor: "#E9E6DD",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },

  activeFilter: {
    backgroundColor: COLORS.dark,
  },

  filterText: {
    fontSize: 11,
    color: COLORS.text,
  },

  activeFilterText: {
    color: COLORS.white,
    fontWeight: "700",
  },

  resultText: {
    fontSize: 12,
    color: COLORS.muted,
    marginBottom: 5,
  },

  empty: {
    textAlign: "center",
    color: COLORS.muted,
    marginTop: 30,
  },

  addButton: {
    backgroundColor: COLORS.dark,
    height: 53,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 14,
    marginTop: 23,
  },

  addButtonText: {
    color: COLORS.white,
    fontWeight: "700",
  },
});
