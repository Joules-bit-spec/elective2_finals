import AsyncStorage from "@react-native-async-storage/async-storage";
import { Task } from "../types/task";

const STORAGE_KEY = "@t_tasks";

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
      return JSON.parse(savedTasks) as Task[];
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
