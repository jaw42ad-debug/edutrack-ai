import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return `${hours}h ${minutes}m`;
}

// Swiss grade scale: 1.0 (worst) to 6.0 (best), 4.0 = pass
export function gradeToColor(grade: number): string {
  if (grade >= 5.5) return 'text-emerald-600';
  if (grade >= 4.5) return 'text-blue-600';
  if (grade >= 4.0) return 'text-amber-600';
  return 'text-red-600';
}

export function gradeToLabel(grade: number): string {
  if (grade >= 5.5) return 'Excellent';
  if (grade >= 4.5) return 'Good';
  if (grade >= 4.0) return 'Pass';
  return 'Needs Work';
}

export function generateId(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}
