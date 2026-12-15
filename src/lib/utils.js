import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merges Tailwind CSS classes cleanly without conflicting utilities.
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

/**
 * Converts a Firestore Timestamp, Date, or string into a readable date string.
 */
export function formatNoteDate(timestamp) {
  if (!timestamp) {
    return "Just now";
  }

  let date;
  if (typeof timestamp?.toDate === "function") {
    date = timestamp.toDate();
  } else if (typeof timestamp?.seconds === "number") {
    date = new Date(timestamp.seconds * 1000);
  } else {
    date = new Date(timestamp);
  }

  if (Number.isNaN(date.getTime())) {
    return "Just now";
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

/**
 * Extracts a numeric epoch timestamp for client-side sorting.
 */
export function getTimestampMillis(timestamp) {
  if (!timestamp) {
    // Pending serverTimestamp() writes appear at the top immediately
    return Number.MAX_SAFE_INTEGER;
  }
  if (typeof timestamp?.toMillis === "function") {
    return timestamp.toMillis();
  }
  if (typeof timestamp?.seconds === "number") {
    return timestamp.seconds * 1000;
  }
  const parsed = new Date(timestamp).getTime();
  return Number.isNaN(parsed) ? 0 : parsed;
}
