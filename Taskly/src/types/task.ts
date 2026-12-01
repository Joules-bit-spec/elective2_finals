export type Category = "Work" | "Personal" | "Study" | "Other";
export type Priority = "Low" | "Medium" | "High";
export type Filter = "All" | "Active" | "Completed";
export type Screen = "Home" | "Tasks" | "Stats";

export interface Task {
  id: string;
  title: string;
  description: string;
  category: Category;
  priority: Priority;
  dueDate: string;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}
