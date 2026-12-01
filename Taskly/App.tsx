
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
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import Header from "./src/components/Header";

import HomeScreen from "./src/screens/HomeScreen";
import AllTasksScreen from "./src/screens/AllTaskScreen";
import StatisticsScreen from "./src/screens/StatisticsScreen";

import {
  Task,
  Category,
  Priority,
  Screen,
} from "./src/types/task";

import {
  loadTasks,
  saveTasks,
} from "./src/storage/taskStorage";

import COLORS from "./src/constants/theme";

export default function App() {

  // Application states
  const [tasks, setTasks] = useState<Task[]>([]);
  const [screen, setScreen] = useState<Screen>("Home");
  const [loaded, setLoaded] = useState(false);

  // Modal states
  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form states
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<Category>("Personal");
  const [priority, setPriority] = useState<Priority>("Medium");
  const [dueDate, setDueDate] = useState("");

  // Load tasks when app starts
  useEffect(() => {
    async function initialize() {
      const savedTasks = await loadTasks();
      setTasks(savedTasks);
      setLoaded(true);
    }

    initialize();
  }, []);

  // Save whenever tasks change
  useEffect(() => {
    if (!loaded) return;

    saveTasks(tasks).catch((error) => {
      console.log("Save failed:", error);
    });
  }, [tasks, loaded]);

  // Reset task form
  const resetForm = () => {
    setTitle("");
    setDescription("");
    setCategory("Personal");
    setPriority("Medium");
    setDueDate("");
    setEditingId(null);
  };

  // Open add task modal
  const openAddModal = () => {
    resetForm();
    setModalVisible(true);
  };

  // Open edit task modal
  const openEditModal = (task: Task) => {
    setTitle(task.title);
    setDescription(task.description);
    setCategory(task.category);
    setPriority(task.priority);
    setDueDate(task.dueDate);
    setEditingId(task.id);
    setModalVisible(true);
  };

  // Save a new task or update existing task
  const handleSaveTask = () => {

    if (!title.trim()) {
      Alert.alert(
        "Missing title",
        "Please enter a task title."
      );
      return;
    }

    if (editingId) {

      setTasks((previous) =>
        previous.map((task) =>
          task.id === editingId
            ? {
                ...task,
                title: title.trim(),
                description: description.trim(),
                category,
                priority,
                dueDate: dueDate.trim(),
                updatedAt: new Date().toISOString(),
              }
            : task
        )
      );

    } else {

      const newTask: Task = {
        id: Date.now().toString(),
        title: title.trim(),
        description: description.trim(),
        category,
        priority,
        dueDate: dueDate.trim(),
        completed: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      setTasks((previous) => [
        newTask,
        ...previous,
      ]);
    }

    resetForm();
    setModalVisible(false);
  };

  // Complete or uncomplete task
  const handleToggleTask = (id: string) => {
    setTasks((previous) =>
      previous.map((task) =>
        task.id === id
          ? {
              ...task,
              completed: !task.completed,
            }
          : task
      )
    );
  };

  // Delete task
  const handleDeleteTask = (id: string) => {
    Alert.alert(
      "Delete task",
      "Are you sure you want to delete this task?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            setTasks((previous) =>
              previous.filter((task) => task.id !== id)
            );
          },
        },
      ]
    );
  };

  // Loading screen
  if (!loaded) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loading}>
          <Text style={styles.logo}>taskly.</Text>
          <Text style={styles.loadingText}>
            Loading your tasks...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>

      <StatusBar
        barStyle="dark-content"
      />

      <Header />

      {/* MAIN CONTENT */}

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

        {screen === "Stats" && (
          <StatisticsScreen tasks={tasks} />
        )}

      </ScrollView>

      {/* BOTTOM NAVIGATION */}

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

      {/* CREATE / EDIT TASK MODAL */}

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
              >
                <Text style={styles.closeButton}>×</Text>
              </TouchableOpacity>

            </View>

            <ScrollView showsVerticalScrollIndicator={false}>

              <Text style={styles.inputLabel}>
                TASK TITLE
              </Text>

              <TextInput
                style={styles.formInput}
                placeholder="What needs to be done?"
                placeholderTextColor={COLORS.muted}
                value={title}
                onChangeText={setTitle}
              />

              <Text style={styles.inputLabel}>
                DESCRIPTION
              </Text>

              <TextInput
                style={[styles.formInput, styles.descriptionInput]}
                placeholder="Add more details..."
                placeholderTextColor={COLORS.muted}
                value={description}
                onChangeText={setDescription}
                multiline
              />

              <Text style={styles.inputLabel}>
                CATEGORY
              </Text>

              <View style={styles.optionRow}>

                {(
                  ["Work", "Personal", "Study", "Other"] as Category[]
                ).map((item) => (

                  <TouchableOpacity
                    key={item}
                    style={[
                      styles.optionButton,
                      category === item && styles.optionSelected,
                    ]}
                    onPress={() => setCategory(item)}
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

                ))}

              </View>

              <Text style={styles.inputLabel}>
                PRIORITY
              </Text>

              <View style={styles.optionRow}>

                {(
                  ["Low", "Medium", "High"] as Priority[]
                ).map((item) => (

                  <TouchableOpacity
                    key={item}
                    style={[
                      styles.optionButton,
                      priority === item && styles.optionSelected,
                    ]}
                    onPress={() => setPriority(item)}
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

              <Text style={styles.inputLabel}>
                DUE DATE (OPTIONAL)
              </Text>

              <TextInput
                style={styles.formInput}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={COLORS.muted}
                value={dueDate}
                onChangeText={setDueDate}
              />

              <TouchableOpacity
                style={styles.saveButton}
                onPress={handleSaveTask}
              >

                <Text style={styles.saveButtonText}>
                  {editingId ? "Save changes" : "Create task"}
                </Text>

              </TouchableOpacity>

            </ScrollView>

          </View>

        </View>

      </Modal>

    </SafeAreaView>
  );
}

// APP STYLES

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: COLORS.background,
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
    color: COLORS.text,
  },

  loadingText: {
    marginTop: 10,
    color: COLORS.muted,
  },

  bottomNav: {
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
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
    color: "#A6A398",
  },

  navText: {
    fontSize: 11,
    color: "#A6A398",
  },

  navSelected: {
    color: COLORS.green,
    fontWeight: "800",
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },

  modalContent: {
    backgroundColor: COLORS.background,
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
    color: COLORS.text,
  },

  closeButton: {
    fontSize: 30,
    color: COLORS.muted,
  },

  inputLabel: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.2,
    color: COLORS.muted,
    marginTop: 18,
    marginBottom: 9,
  },

  formInput: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 15,
    fontSize: 14,
    color: COLORS.text,
  },

  descriptionInput: {
    minHeight: 80,
    textAlignVertical: "top",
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
    backgroundColor: "#E9E6DD",
  },

  optionSelected: {
    backgroundColor: COLORS.dark,
  },

  optionText: {
    color: COLORS.text,
    fontSize: 12,
  },

  optionTextSelected: {
    color: COLORS.white,
    fontWeight: "700",
  },

  saveButton: {
    backgroundColor: COLORS.dark,
    height: 53,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 14,
    marginTop: 25,
  },

  saveButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "700",
  },

});
