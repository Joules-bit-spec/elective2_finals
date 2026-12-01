import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

import { Category, Filter, Priority, Task, TaskSort } from "../types/task";
import TaskCard from "../components/TaskCard";
import { useTheme } from "../context/ThemeContext";
import {
  compareTaskPriority,
  parseTaskDate,
} from "../utils/taskDates";

interface AllTasksScreenProps {
  tasks: Task[];
  onToggle: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onAdd: () => void;
}

const categories: (Category | "All")[] = [
  "All",
  "Work",
  "Personal",
  "Study",
  "Other",
];
const priorities: (Priority | "All")[] = [
  "All",
  "High",
  "Medium",
  "Low",
];
const sorts: TaskSort[] = ["Manual", "Due date", "Priority"];

export default function AllTasksScreen({
  tasks,
  onToggle,
  onEdit,
  onDelete,
  onAdd,
}: AllTasksScreenProps) {
  const colors = useTheme();
  const styles = createStyles(colors);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("All");
  const [category, setCategory] = useState<Category | "All">("All");
  const [priority, setPriority] = useState<Priority | "All">("All");
  const [sort, setSort] = useState<TaskSort>("Due date");

  const filteredTasks = useMemo(() => {
    const query = search.trim().toLowerCase();
    const result = tasks.filter((task) => {
      const matchesSearch =
        task.title.toLowerCase().includes(query) ||
        task.description.toLowerCase().includes(query);
      const matchesStatus =
        filter === "All" ||
        (filter === "Active" && !task.completed) ||
        (filter === "Completed" && task.completed);
      const matchesCategory =
        category === "All" || task.category === category;
      const matchesPriority =
        priority === "All" || task.priority === priority;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesCategory &&
        matchesPriority
      );
    });

    if (sort === "Due date") {
      return result.sort((first, second) => {
        const firstDate = parseTaskDate(first.dueDate);
        const secondDate = parseTaskDate(second.dueDate);
        if (firstDate && secondDate) {
          return firstDate.getTime() - secondDate.getTime();
        }
        if (firstDate) return -1;
        if (secondDate) return 1;
        return 0;
      });
    }

    if (sort === "Priority") {
      return result.sort(
        (first, second) => compareTaskPriority(first, second)
      );
    }

    return result;
  }, [tasks, search, filter, category, priority, sort]);

  const stylesForChip = (selected: boolean) => [
    styles.filterButton,
    selected && styles.activeFilter,
  ];
  const textStyleForChip = (selected: boolean) => [
    styles.filterText,
    selected && styles.activeFilterText,
  ];

  return (
    <View>
      <Text style={styles.heading}>Your tasks.</Text>

      <Text style={styles.subtitle}>Manage what matters most.</Text>

      <TextInput
        style={styles.search}
        placeholder="Search your tasks..."
        placeholderTextColor={colors.muted}
        value={search}
        onChangeText={setSearch}
        accessibilityLabel="Search tasks"
      />

      <Text style={styles.filterLabel}>STATUS</Text>
      <View style={styles.filterRow}>
        {(["All", "Active", "Completed"] as Filter[]).map((item) => (
          <TouchableOpacity
            key={item}
            style={stylesForChip(filter === item)}
            onPress={() => setFilter(item)}
            accessibilityRole="button"
            accessibilityState={{ selected: filter === item }}
          >
            <Text style={textStyleForChip(filter === item)}>{item}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.filterLabel}>CATEGORY</Text>
      <View style={styles.filterRow}>
        {categories.map((item) => (
          <TouchableOpacity
            key={item}
            style={stylesForChip(category === item)}
            onPress={() => setCategory(item)}
            accessibilityRole="button"
            accessibilityState={{ selected: category === item }}
          >
            <Text style={textStyleForChip(category === item)}>{item}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.priorityAndSort}>
        <View style={styles.priorityFilter}>
          <Text style={styles.filterLabel}>PRIORITY</Text>
          <View style={styles.filterRow}>
            {priorities.map((item) => (
              <TouchableOpacity
                key={item}
                style={stylesForChip(priority === item)}
                onPress={() => setPriority(item)}
                accessibilityRole="button"
                accessibilityState={{ selected: priority === item }}
              >
                <Text style={textStyleForChip(priority === item)}>
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        <View style={styles.sortControl}>
          <Text style={styles.filterLabel}>SORT</Text>
          <TouchableOpacity
            style={styles.sortButton}
            onPress={() =>
              setSort((current) => {
                const index = sorts.indexOf(current);
                return sorts[(index + 1) % sorts.length];
              })
            }
            accessibilityRole="button"
            accessibilityLabel={`Sort by ${sort}. Tap to change sort order.`}
          >
            <Text style={styles.sortText}>{sort} ↻</Text>
          </TouchableOpacity>
        </View>
      </View>

      <Text style={styles.resultText}>
        {filteredTasks.length} {filteredTasks.length === 1 ? "task" : "tasks"} found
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
        <Text style={styles.empty}>No tasks found.</Text>
      )}

      <TouchableOpacity style={styles.addButton} onPress={onAdd}>
        <Text style={styles.addButtonText}>+ Add a task</Text>
      </TouchableOpacity>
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
    search: {
      height: 50,
      backgroundColor: colors.white,
      borderRadius: 13,
      paddingHorizontal: 16,
      color: colors.text,
      marginBottom: 15,
    },
    filterLabel: {
      color: colors.muted,
      fontSize: 10,
      fontWeight: "800",
      letterSpacing: 1.1,
      marginBottom: 7,
    },
    filterRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 7,
      marginBottom: 13,
    },
    filterButton: {
      backgroundColor: colors.lightGreen,
      paddingHorizontal: 12,
      paddingVertical: 9,
      borderRadius: 20,
    },
    activeFilter: {
      backgroundColor: colors.dark,
    },
    filterText: {
      fontSize: 10,
      color: colors.text,
    },
    activeFilterText: {
      color: colors.white,
      fontWeight: "700",
    },
    priorityAndSort: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
    },
    priorityFilter: {
      flex: 1,
    },
    sortControl: {
      alignItems: "flex-end",
      marginLeft: 8,
    },
    sortButton: {
      backgroundColor: colors.lightGreen,
      borderRadius: 20,
      paddingHorizontal: 12,
      paddingVertical: 9,
    },
    sortText: {
      color: colors.text,
      fontSize: 10,
      fontWeight: "600",
    },
    resultText: {
      fontSize: 12,
      color: colors.muted,
      marginBottom: 5,
    },
    empty: {
      textAlign: "center",
      color: colors.muted,
      marginTop: 30,
    },
    addButton: {
      backgroundColor: colors.dark,
      height: 53,
      justifyContent: "center",
      alignItems: "center",
      borderRadius: 14,
      marginTop: 23,
    },
    addButtonText: {
      color: colors.white,
      fontWeight: "700",
    },
  });
