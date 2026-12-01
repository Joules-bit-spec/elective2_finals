import { Task } from "../types/task";

export function parseTaskDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
}

export function getReminderDate(value: string): Date | null {
  const date = parseTaskDate(value);
  if (!date) return null;
  date.setHours(9, 0, 0, 0);
  return date;
}

export function getDueStatus(value: string): string | null {
  const dueDate = parseTaskDate(value);
  if (!dueDate) return null;

  const today = new Date();
  const todayUtc = Date.UTC(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );
  const dueUtc = Date.UTC(
    dueDate.getFullYear(),
    dueDate.getMonth(),
    dueDate.getDate()
  );
  const daysUntilDue = Math.round((dueUtc - todayUtc) / 86_400_000);

  if (daysUntilDue < 0) return "Overdue";
  if (daysUntilDue === 0) return "Due today";
  if (daysUntilDue === 1) return "Due tomorrow";
  if (daysUntilDue <= 3) return `Due in ${daysUntilDue} days`;
  return null;
}

const priorityRank = { High: 0, Medium: 1, Low: 2 };

export function sortTasksByDueDate(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    const firstDate = parseTaskDate(a.dueDate);
    const secondDate = parseTaskDate(b.dueDate);
    if (firstDate && secondDate) return firstDate.getTime() - secondDate.getTime();
    if (firstDate) return -1;
    if (secondDate) return 1;
    return 0;
  });
}

export function compareTaskPriority(a: Task, b: Task): number {
  return priorityRank[a.priority] - priorityRank[b.priority];
}
