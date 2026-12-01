import AsyncStorage from "@react-native-async-storage/async-storage";
import { Task, ThemeMode } from "../types/task";

const STORAGE_KEY = "@t_tasks";
const THEME_STORAGE_KEY = "@t_theme_mode";

// Save tasks
export async function saveTasks(tasks: Task[]): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.log("Error saving tasks:", error);
    throw error;
  }
}

// Load tasks
export async function loadTasks(): Promise<Task[]> {
  try {
    const savedTasks = await AsyncStorage.getItem(STORAGE_KEY);

    if (savedTasks !== null) {
      const tasks = JSON.parse(savedTasks) as Task[];
      return tasks.map((task) => ({
        ...task,
        subtasks: Array.isArray(task.subtasks) ? task.subtasks : [],
        reminderEnabled: task.reminderEnabled === true,
        reminderId:
          typeof task.reminderId === "string" ? task.reminderId : undefined,
      }));
    }

    return [];
  } catch (error) {
    console.log("Error loading tasks:", error);
    return [];
  }
}

// Delete all saved tasks
export async function clearTasks(): Promise<void> {
  await AsyncStorage.removeItem(STORAGE_KEY);
}

export async function loadThemeMode(): Promise<ThemeMode> {
  try {
    const savedMode = await AsyncStorage.getItem(THEME_STORAGE_KEY);
    return savedMode === "dark" ? "dark" : "light";
  } catch (error) {
    console.log("Error loading theme:", error);
    return "light";
  }
}

export async function saveThemeMode(mode: ThemeMode): Promise<void> {
  await AsyncStorage.setItem(THEME_STORAGE_KEY, mode);
}
