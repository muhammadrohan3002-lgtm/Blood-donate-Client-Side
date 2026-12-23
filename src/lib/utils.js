import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export const DEFAULT_AVATAR =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 128 128'%3E%3Crect width='128' height='128' rx='64' fill='%23ffe4e6'/%3E%3Ccircle cx='64' cy='48' r='22' fill='%23e11d48'/%3E%3Cpath d='M24 114c4-22 20-34 40-34s36 12 40 34' fill='%23e11d48'/%3E%3C/svg%3E";

export function formatDisplayDate(value) {
  if (!value) return 'N/A';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function getStatusBadgeTone(status) {
  switch ((status || '').toLowerCase()) {
    case 'done':
    case 'active':
      return 'success';
    case 'inprogress':
      return 'warning';
    case 'canceled':
    case 'blocked':
      return 'danger';
    default:
      return 'info';
  }
}
