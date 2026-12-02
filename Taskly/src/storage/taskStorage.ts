import AsyncStorage from "@react-native-async-storage/async-storage";
import { Category, Priority, Subtask, Task, ThemeMode } from "../types/task";

const STORAGE_KEY = "@t_tasks";
const THEME_STORAGE_KEY = "@t_theme_mode";

function isValidSubtask(value: unknown): value is Subtask {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const subtask = value as Record<string, unknown>;

  return (
    typeof subtask.id === "string" &&
    typeof subtask.title === "string" &&
    typeof subtask.completed === "boolean"
  );
}

function isValidTask(value: unknown): value is Task {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const task = value as Record<string, unknown>;

  const validCategories: Category[] = [
    "Work",
    "Personal",
    "Study",
    "Other",
  ];

  const validPriorities: Priority[] = ["Low", "Medium", "High"];

  return (
    typeof task.id === "string" &&
    typeof task.title === "string" &&
    typeof task.description === "string" &&
    validCategories.includes(task.category as Category) &&
    validPriorities.includes(task.priority as Priority) &&
    typeof task.dueDate === "string" &&
    typeof task.completed === "boolean" &&
    typeof task.createdAt === "string" &&
    typeof task.updatedAt === "string"
  );
}

// Queue writes so rapid task updates cannot finish out of order.
let taskSaveQueue: Promise<void> = Promise.resolve();

// Save tasks
export async function saveTasks(tasks: Task[]): Promise<void> {
  try {
    const serializedTasks = JSON.stringify(tasks);
    const saveOperation = taskSaveQueue
      .catch(() => undefined)
      .then(() => AsyncStorage.setItem(STORAGE_KEY, serializedTasks));

    taskSaveQueue = saveOperation;
    await saveOperation;
  } catch (error) {
    console.log("Error saving tasks:", error);
    throw error;
  }
}

// Load tasks
export async function loadTasks(): Promise<Task[]> {
  try {
    const savedTasks = await AsyncStorage.getItem(STORAGE_KEY);

    if (savedTasks === null) {
      return [];
    }

    const parsedData: unknown = JSON.parse(savedTasks);

    // Make sure the saved data is an array.
    if (!Array.isArray(parsedData)) {
      console.warn("Saved tasks data is not an array.");
      return [];
    }

    // Keep only valid task objects.
    const validTasks = parsedData.filter(isValidTask);

    // Restore optional fields and validate subtasks.
    return validTasks.map((task) => ({
      ...task,
      subtasks: Array.isArray(task.subtasks)
        ? task.subtasks.filter(isValidSubtask)
        : [],
      reminderEnabled: task.reminderEnabled === true,
      reminderId:
        typeof task.reminderId === "string"
          ? task.reminderId
          : undefined,
    }));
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

