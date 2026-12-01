export type Category = "Work" | "Personal" | "Study" | "Other";
export type Priority = "Low" | "Medium" | "High";
export type Filter = "All" | "Active" | "Completed";
export type TaskSort = "Manual" | "Due date" | "Priority";
export type Screen = "Home" | "Tasks" | "Stats";
export type ThemeMode = "light" | "dark";

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  category: Category;
  priority: Priority;
  dueDate: string;
  completed: boolean;
  subtasks: Subtask[];
  reminderEnabled: boolean;
  reminderId?: string;
  createdAt: string;
  updatedAt: string;
}
