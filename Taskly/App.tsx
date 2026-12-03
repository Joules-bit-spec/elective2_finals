import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  StatusBar,
  Modal,
  TextInput,
  Alert,
  Switch,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";

import Header from "./src/components/Header";
import HomeScreen from "./src/screens/HomeScreen";
import AllTasksScreen from "./src/screens/AllTaskScreen";
import StatisticsScreen from "./src/screens/StatisticsScreen";
import {
  Category,
  Priority,
  Screen,
  Subtask,
  Task,
  ThemeMode,
} from "./src/types/task";
import {
  loadTasks,
  loadThemeMode,
  saveTasks,
  saveThemeMode,
} from "./src/storage/taskStorage";
import { getTheme } from "./src/constants/theme";
import { ThemeProvider } from "./src/context/ThemeContext";
import {
  cancelTaskReminder,
  requestTaskReminderPermission,
  scheduleTaskReminder,
} from "./src/services/taskReminders";
import { parseTaskDate } from "./src/utils/taskDates";

function createId(): string {
  return `${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}

// Converts a Date into the "YYYY-MM-DD" string the rest of the app expects.
function formatDateInput(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Converts the saved "YYYY-MM-DD" string back into a Date for the picker.
function toPickerDate(value: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return new Date();
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

// Returns a "YYYY-MM-DD" string for today plus the given number of days.
function addDays(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return formatDateInput(date);
}

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [screen, setScreen] = useState<Screen>("Home");
  const [loaded, setLoaded] = useState(false);
  const [themeMode, setThemeMode] = useState<ThemeMode>("light");

  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<Category>("Personal");
  const [priority, setPriority] = useState<Priority>("Medium");
  const [dueDate, setDueDate] = useState("");
  const [subtasks, setSubtasks] = useState<Subtask[]>([]);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState("");
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [savingTask, setSavingTask] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const colors = getTheme(themeMode);
  const styles = createStyles(colors);

  useEffect(() => {
    async function initialize() {
      const [savedTasks, savedTheme] = await Promise.all([
        loadTasks(),
        loadThemeMode(),
      ]);
      setTasks(savedTasks);
      setThemeMode(savedTheme);
      setLoaded(true);
    }

    void initialize();
  }, []);

  useEffect(() => {
    if (!loaded) return;

    saveTasks(tasks).catch((error) => {
      console.log("Save failed:", error);

      Alert.alert(
        "Tasks not saved",
        "Your changes could not be saved to your device. Please try again."
      );
    });
  }, [tasks, loaded]);

  useEffect(() => {
    if (!loaded) return;
    saveThemeMode(themeMode).catch((error) => {
      Alert.alert("Theme not saved", "Your theme preference could not be saved.");
      console.log("Theme save failed:", error);
    });
  }, [themeMode, loaded]);

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setCategory("Personal");
    setPriority("Medium");
    setDueDate("");
    setSubtasks([]);
    setNewSubtaskTitle("");
    setReminderEnabled(false);
    setShowDatePicker(false);
    setEditingId(null);
  };

  const openAddModal = () => {
    resetForm();
    setModalVisible(true);
  };

  const openEditModal = (task: Task) => {
    setTitle(task.title);
    setDescription(task.description);
    setCategory(task.category);
    setPriority(task.priority);
    setDueDate(task.dueDate);
    setSubtasks(task.subtasks);
    setNewSubtaskTitle("");
    setReminderEnabled(task.reminderEnabled && !task.completed);
    setShowDatePicker(false);
    setEditingId(task.id);
    setModalVisible(true);
  };

  const handleDateChange = (event: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS === "android") setShowDatePicker(false);
    if (event.type === "set" && selected) {
      setDueDate(formatDateInput(selected));
    }
  };

  const handleReminderToggle = async (enabled: boolean) => {
    if (!enabled) {
      setReminderEnabled(false);
      return;
    }

    if (Platform.OS === "web") {
      Alert.alert(
        "Not available on web",
        "Task reminders are available in Expo Go on iOS and Android."
      );
      return;
    }

    if (!parseTaskDate(dueDate)) {
      Alert.alert(
        "Add a due date",
        "Select a due date before enabling a reminder."
      );
      return;
    }

    try {
      const granted = await requestTaskReminderPermission();
      if (granted) {
        setReminderEnabled(true);
      } else {
        Alert.alert(
          "Notifications are off",
          "Allow notifications in your device settings to use task reminders."
        );
      }
    } catch (error) {
      Alert.alert(
        "Could not enable reminders",
        error instanceof Error ? error.message : "Please try again."
      );
    }
  };

  const handleSaveTask = async () => {
    if (savingTask) return;

    if (!title.trim()) {
      Alert.alert("Missing title", "Please enter a task title.");
      return;
    }

    const normalizedDueDate = dueDate.trim();

    if (normalizedDueDate && !parseTaskDate(normalizedDueDate)) {
      Alert.alert(
        "Invalid due date",
        "Please select a valid due date."
      );
      return;
    }

    setSavingTask(true);

    try {
      const existingTask = tasks.find((task) => task.id === editingId);
      const taskId = existingTask?.id ?? createId();
      let reminderId: string | undefined;

      try {
        if (reminderEnabled) {
          const permissionGranted = await requestTaskReminderPermission();
          if (!permissionGranted) {
            Alert.alert(
              "Notifications are off",
              "Allow notifications in your device settings to save this reminder."
            );
            return;
          }

          reminderId = await scheduleTaskReminder(
            taskId,
            title.trim(),
            normalizedDueDate
          );
        }
      } catch (error) {
        Alert.alert(
          "Could not schedule reminder",
          error instanceof Error ? error.message : "Please try again."
        );
        return;
      }

      if (existingTask?.reminderId) {
        try {
          await cancelTaskReminder(existingTask.reminderId);
        } catch {
          let newReminderCleanupFailed = false;

          // Attempt to remove the newly scheduled reminder.
          if (reminderId) {
            try {
              await cancelTaskReminder(reminderId);
            } catch {
              newReminderCleanupFailed = true;
            }
          }

          Alert.alert(
            "Reminder update failed",
            newReminderCleanupFailed
              ? "The previous reminder could not be cancelled, and the new reminder could not be cleaned up. Your task was not updated. A duplicate reminder may occur."
              : "The previous reminder could not be cancelled. Your task was not updated, and we attempted to remove the new reminder."
          );

          return;
        }
      }

      const now = new Date().toISOString();
      const updatedTask: Task = {
        id: taskId,
        title: title.trim(),
        description: description.trim(),
        category,
        priority,
        dueDate: normalizedDueDate,
        completed: existingTask?.completed ?? false,
        subtasks,
        reminderEnabled,
        reminderId,
        createdAt: existingTask?.createdAt ?? now,
        updatedAt: now,
      };

      setTasks((previous) =>
        existingTask
          ? previous.map((task) => (task.id === taskId ? updatedTask : task))
          : [updatedTask, ...previous]
      );
      resetForm();
      setModalVisible(false);
    } finally {
      setSavingTask(false);
    }
  };

  const handleToggleTask = async (id: string) => {
    const task = tasks.find((item) => item.id === id);
    if (!task) return;

    const completing = !task.completed;
    let reminderId = task.reminderId;

    if (completing) {
      try {
        await cancelTaskReminder(reminderId);
        reminderId = undefined;
      } catch {
        Alert.alert(
          "Reminder update warning",
          "The task was completed, but its reminder could not be cancelled."
        );
      }
    } else if (task.reminderEnabled) {
      try {
        // Retry cancelling any previous reminder before scheduling another.
        if (reminderId) {
          await cancelTaskReminder(reminderId);
          reminderId = undefined;
        }

        reminderId = await scheduleTaskReminder(
          task.id,
          task.title,
          task.dueDate
        );
      } catch (error) {
        Alert.alert(
          "Could not restore reminder",
          error instanceof Error
            ? error.message
            : "Please check notification settings."
        );
      }
    }

    setTasks((previous) =>
      previous.map((item) =>
        item.id === id
          ? {
              ...item,
              completed: completing,
              reminderId,
              updatedAt: new Date().toISOString(),
            }
          : item
      )
    );
  };

  const handleDeleteTask = (id: string) => {
    Alert.alert("Delete task", "Are you sure you want to delete this task?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          void (async () => {
            const task = tasks.find((item) => item.id === id);
            try {
              await cancelTaskReminder(task?.reminderId);
            } catch {
              Alert.alert(
                "Could not delete task",
                "Its reminder could not be cancelled. Please try again."
              );
              return;
            }
            setTasks((previous) => previous.filter((item) => item.id !== id));
          })();
        },
      },
    ]);
  };

  const handleAddSubtask = () => {
    const trimmedTitle = newSubtaskTitle.trim();
    if (!trimmedTitle) return;
    setSubtasks((previous) => [
      ...previous,
      { id: createId(), title: trimmedTitle, completed: false },
    ]);
    setNewSubtaskTitle("");
  };

  if (!loaded) {
    return (
      <ThemeProvider value={colors}>
        <SafeAreaView style={styles.container}>
          <View style={styles.loading}>
            <Text style={styles.logo}>taskly.</Text>
            <Text style={styles.loadingText}>Loading your tasks...</Text>
          </View>
        </SafeAreaView>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider value={colors}>
      <SafeAreaView style={styles.container}>
        <StatusBar
          barStyle={themeMode === "dark" ? "light-content" : "dark-content"}
        />
        <Header
          darkMode={themeMode === "dark"}
          onToggleTheme={() =>
            setThemeMode((current) => (current === "dark" ? "light" : "dark"))
          }
        />

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >
          {screen === "Home" && (
            <HomeScreen
              tasks={tasks}
              onToggle={handleToggleTask}
              onEdit={openEditModal}
              onDelete={handleDeleteTask}
              onAdd={openAddModal}
              onViewAll={() => setScreen("Tasks")}
            />
          )}

          {screen === "Tasks" && (
            <AllTasksScreen
              tasks={tasks}
              onToggle={handleToggleTask}
              onEdit={openEditModal}
              onDelete={handleDeleteTask}
              onAdd={openAddModal}
            />
          )}

          {screen === "Stats" && <StatisticsScreen tasks={tasks} />}
        </ScrollView>

        <View style={styles.bottomNav}>
          {(
            [
              { name: "Home", icon: "⌂" },
              { name: "Tasks", icon: "☷" },
              { name: "Stats", icon: "▥" },
            ] as { name: Screen; icon: string }[]
          ).map((item) => (
            <TouchableOpacity
              key={item.name}
              style={styles.navItem}
              onPress={() => setScreen(item.name)}
              accessibilityRole="button"
              accessibilityState={{ selected: screen === item.name }}
            >
              <Text
                style={[
                  styles.navIcon,
                  screen === item.name && styles.navSelected,
                ]}
              >
                {item.icon}
              </Text>
              <Text
                style={[
                  styles.navText,
                  screen === item.name && styles.navSelected,
                ]}
              >
                {item.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Modal
          visible={modalVisible}
          animationType="slide"
          transparent
          onRequestClose={() => setModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>
                  {editingId ? "Edit task" : "Create a task"}
                </Text>
                <TouchableOpacity
                  onPress={() => setModalVisible(false)}
                  accessibilityRole="button"
                  accessibilityLabel="Close task form"
                >
                  <Text style={styles.closeButton}>×</Text>
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                <Text style={styles.inputLabel}>TASK TITLE</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="What needs to be done?"
                  placeholderTextColor={colors.muted}
                  value={title}
                  onChangeText={setTitle}
                />

                <Text style={styles.inputLabel}>DESCRIPTION</Text>
                <TextInput
                  style={[styles.formInput, styles.descriptionInput]}
                  placeholder="Add more details..."
                  placeholderTextColor={colors.muted}
                  value={description}
                  onChangeText={setDescription}
                  multiline
                />

                <Text style={styles.inputLabel}>CATEGORY</Text>
                <View style={styles.optionRow}>
                  {(["Work", "Personal", "Study", "Other"] as Category[]).map(
                    (item) => (
                      <TouchableOpacity
                        key={item}
                        style={[
                          styles.optionButton,
                          category === item && styles.optionSelected,
                        ]}
                        onPress={() => setCategory(item)}
                        accessibilityRole="button"
                        accessibilityState={{ selected: category === item }}
                      >
                        <Text
                          style={[
                            styles.optionText,
                            category === item && styles.optionTextSelected,
                          ]}
                        >
                          {item}
                        </Text>
                      </TouchableOpacity>
                    )
                  )}
                </View>

                <Text style={styles.inputLabel}>PRIORITY</Text>
                <View style={styles.optionRow}>
                  {(["Low", "Medium", "High"] as Priority[]).map((item) => (
                    <TouchableOpacity
                      key={item}
                      style={[
                        styles.optionButton,
                        priority === item && styles.optionSelected,
                      ]}
                      onPress={() => setPriority(item)}
                      accessibilityRole="button"
                      accessibilityState={{ selected: priority === item }}
                    >
                      <Text
                        style={[
                          styles.optionText,
                          priority === item && styles.optionTextSelected,
                        ]}
                      >
                        {item}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={styles.inputLabel}>DUE DATE (OPTIONAL)</Text>
                <View style={styles.dateRow}>
                  <TouchableOpacity
                    style={[styles.formInput, styles.dateButton]}
                    onPress={() => setShowDatePicker(true)}
                    accessibilityRole="button"
                    accessibilityLabel="Choose due date"
                  >
                    <Text
                      style={dueDate ? styles.dateText : styles.datePlaceholder}
                    >
                      {dueDate || "Select a date"}
                    </Text>
                  </TouchableOpacity>
                  {dueDate !== "" && (
                    <TouchableOpacity
                      onPress={() => {
                        setDueDate("");
                        setReminderEnabled(false);
                      }}
                      accessibilityRole="button"
                      accessibilityLabel="Clear due date"
                    >
                      <Text style={styles.removeSubtask}>×</Text>
                    </TouchableOpacity>
                  )}
                </View>

                {showDatePicker && (
                  <DateTimePicker
                    value={toPickerDate(dueDate)}
                    mode="date"
                    display={Platform.OS === "ios" ? "spinner" : "default"}
                    onChange={handleDateChange}
                  />
                )}
                {showDatePicker && Platform.OS === "ios" && (
                  <TouchableOpacity
                    style={styles.addSubtaskButton}
                    onPress={() => setShowDatePicker(false)}
                  >
                    <Text style={styles.addSubtaskButtonText}>✓</Text>
                  </TouchableOpacity>
                )}

                <View style={[styles.optionRow, { marginTop: 10 }]}>
                  {[
                    { label: "Today", days: 0 },
                    { label: "Tomorrow", days: 1 },
                    { label: "Next week", days: 7 },
                  ].map((item) => {
                    const value = addDays(item.days);
                    const selected = dueDate === value;
                    return (
                      <TouchableOpacity
                        key={item.label}
                        style={[
                          styles.optionButton,
                          selected && styles.optionSelected,
                        ]}
                        onPress={() => setDueDate(value)}
                        accessibilityRole="button"
                        accessibilityState={{ selected }}
                      >
                        <Text
                          style={[
                            styles.optionText,
                            selected && styles.optionTextSelected,
                          ]}
                        >
                          {item.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <View style={styles.reminderRow}>
                  <View style={styles.reminderCopy}>
                    <Text style={styles.reminderTitle}>Due-date reminder</Text>
                    <Text style={styles.reminderHint}>
                      {Platform.OS === "web"
                        ? "Available in Expo Go on iOS and Android."
                        : "Get a notification at 9:00 AM on the due date."}
                    </Text>
                  </View>
                  <Switch
                    value={reminderEnabled}
                    onValueChange={handleReminderToggle}
                    disabled={Platform.OS === "web"}
                    trackColor={{
                      false: colors.border,
                      true: colors.green,
                    }}
                    thumbColor={colors.white}
                    accessibilityLabel="Enable due-date reminder"
                  />
                </View>

                <Text style={styles.inputLabel}>CHECKLIST</Text>
                {subtasks.map((subtask) => (
                  <View key={subtask.id} style={styles.subtaskRow}>
                    <TouchableOpacity
                      style={[
                        styles.subtaskCheck,
                        subtask.completed && styles.subtaskChecked,
                      ]}
                      onPress={() =>
                        setSubtasks((previous) =>
                          previous.map((item) =>
                            item.id === subtask.id
                              ? { ...item, completed: !item.completed }
                              : item
                          )
                        )
                      }
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: subtask.completed }}
                      accessibilityLabel={`Mark ${subtask.title} ${
                        subtask.completed ? "incomplete" : "complete"
                      }`}
                    >
                      {subtask.completed && (
                        <Text style={styles.subtaskCheckMark}>✓</Text>
                      )}
                    </TouchableOpacity>
                    <Text
                      style={[
                        styles.subtaskTitle,
                        subtask.completed && styles.subtaskCompleted,
                      ]}
                    >
                      {subtask.title}
                    </Text>
                    <TouchableOpacity
                      onPress={() =>
                        setSubtasks((previous) =>
                          previous.filter((item) => item.id !== subtask.id)
                        )
                      }
                      accessibilityRole="button"
                      accessibilityLabel={`Remove ${subtask.title}`}
                    >
                      <Text style={styles.removeSubtask}>×</Text>
                    </TouchableOpacity>
                  </View>
                ))}
                <View style={styles.addSubtaskRow}>
                  <TextInput
                    style={[styles.formInput, styles.subtaskInput]}
                    placeholder="Add a checklist item"
                    placeholderTextColor={colors.muted}
                    value={newSubtaskTitle}
                    onChangeText={setNewSubtaskTitle}
                    onSubmitEditing={handleAddSubtask}
                    returnKeyType="done"
                  />
                  <TouchableOpacity
                    style={styles.addSubtaskButton}
                    onPress={handleAddSubtask}
                    accessibilityRole="button"
                    accessibilityLabel="Add checklist item"
                  >
                    <Text style={styles.addSubtaskButtonText}>+</Text>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  style={[
                    styles.saveButton,
                    savingTask && styles.saveButtonDisabled,
                  ]}
                  onPress={() => void handleSaveTask()}
                  disabled={savingTask}
                >
                  <Text style={styles.saveButtonText}>
                    {savingTask
                      ? "Saving..."
                      : editingId
                      ? "Save changes"
                      : "Create task"}
                  </Text>
                </TouchableOpacity>
              </ScrollView>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </ThemeProvider>
  );
}

const createStyles = (colors: ReturnType<typeof getTheme>) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    content: {
      paddingHorizontal: 24,
      paddingTop: 18,
      paddingBottom: 35,
    },
    loading: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
    },
    logo: {
      fontSize: 32,
      fontWeight: "800",
      color: colors.text,
    },
    loadingText: {
      marginTop: 10,
      color: colors.muted,
    },
    bottomNav: {
      backgroundColor: colors.white,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      paddingVertical: 12,
      flexDirection: "row",
      justifyContent: "space-around",
    },
    navItem: {
      alignItems: "center",
      gap: 3,
      minWidth: 65,
    },
    navIcon: {
      fontSize: 23,
      color: colors.muted,
    },
    navText: {
      fontSize: 11,
      color: colors.muted,
    },
    navSelected: {
      color: colors.green,
      fontWeight: "800",
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.4)",
      justifyContent: "flex-end",
    },
    modalContent: {
      backgroundColor: colors.background,
      borderTopLeftRadius: 25,
      borderTopRightRadius: 25,
      padding: 24,
      paddingBottom: 35,
      maxHeight: "90%",
    },
    modalHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 22,
    },
    modalTitle: {
      fontSize: 23,
      fontWeight: "800",
      color: colors.text,
    },
    closeButton: {
      fontSize: 30,
      color: colors.muted,
    },
    inputLabel: {
      fontSize: 10,
      fontWeight: "800",
      letterSpacing: 1.2,
      color: colors.muted,
      marginTop: 18,
      marginBottom: 9,
    },
    formInput: {
      backgroundColor: colors.white,
      borderRadius: 12,
      padding: 15,
      fontSize: 14,
      color: colors.text,
    },
    descriptionInput: {
      minHeight: 80,
      textAlignVertical: "top",
    },
    dateRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
    },
    dateButton: {
      flex: 1,
      justifyContent: "center",
    },
    dateText: {
      color: colors.text,
      fontSize: 14,
    },
    datePlaceholder: {
      color: colors.muted,
      fontSize: 14,
    },
    optionRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
    },
    optionButton: {
      paddingHorizontal: 13,
      paddingVertical: 10,
      borderRadius: 10,
      backgroundColor: colors.lightGreen,
    },
    optionSelected: {
      backgroundColor: colors.dark,
    },
    optionText: {
      color: colors.text,
      fontSize: 12,
    },
    optionTextSelected: {
      color: colors.white,
      fontWeight: "700",
    },
    reminderRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
      backgroundColor: colors.white,
      paddingHorizontal: 14,
      paddingVertical: 12,
      marginTop: 10,
      borderRadius: 12,
    },
    reminderCopy: {
      flex: 1,
    },
    reminderTitle: {
      color: colors.text,
      fontSize: 13,
      fontWeight: "700",
    },
    reminderHint: {
      color: colors.muted,
      fontSize: 10,
      marginTop: 4,
    },
    subtaskRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      backgroundColor: colors.white,
      paddingHorizontal: 12,
      paddingVertical: 10,
      borderRadius: 10,
      marginBottom: 7,
    },
    subtaskCheck: {
      width: 20,
      height: 20,
      borderWidth: 1.5,
      borderColor: colors.muted,
      borderRadius: 6,
      justifyContent: "center",
      alignItems: "center",
    },
    subtaskChecked: {
      backgroundColor: colors.green,
      borderColor: colors.green,
    },
    subtaskCheckMark: {
      color: colors.white,
      fontSize: 12,
      fontWeight: "800",
    },
    subtaskTitle: {
      flex: 1,
      color: colors.text,
      fontSize: 13,
    },
    subtaskCompleted: {
      color: colors.muted,
      textDecorationLine: "line-through",
    },
    removeSubtask: {
      color: colors.muted,
      fontSize: 22,
      paddingHorizontal: 3,
    },
    addSubtaskRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    subtaskInput: {
      flex: 1,
      borderWidth: 1,
      borderColor: colors.border,
    },
    addSubtaskButton: {
      width: 48,
      height: 48,
      borderRadius: 12,
      backgroundColor: colors.lightGreen,
      justifyContent: "center",
      alignItems: "center",
    },
    addSubtaskButtonText: {
      color: colors.text,
      fontSize: 25,
      fontWeight: "600",
    },
    saveButton: {
      backgroundColor: colors.dark,
      height: 53,
      justifyContent: "center",
      alignItems: "center",
      borderRadius: 14,
      marginTop: 25,
    },
    saveButtonDisabled: {
      opacity: 0.6,
    },
    saveButtonText: {
      color: colors.white,
      fontSize: 14,
      fontWeight: "700",
    },
  });
