import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { getTimestampMillis } from "@/lib/utils";

/**
 * Single Firestore collection required by the project specification.
 */
export const NOTES_COLLECTION = "notes";

function assertDbConfigured() {
  if (!db) {
    throw new Error("Firebase Firestore is not configured. Check your .env file.");
  }
}

/**
 * Subscribes to real-time updates for notes owned by the authenticated user.
 * Filters by userId == user.uid and sorts newest-first client-side so no
 * manual composite Firestore index is required on fresh deployments.
 */
export function subscribeToUserNotes(userId, onSuccess, onError) {
  assertDbConfigured();

  const notesQuery = query(
    collection(db, NOTES_COLLECTION),
    where("userId", "==", userId)
  );

  return onSnapshot(
    notesQuery,
    (snapshot) => {
      const items = snapshot.docs
        .map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }))
        .sort(
          (a, b) => getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt)
        );
      onSuccess(items);
    },
    (error) => {
      onError?.(error);
    }
  );
}

/**
 * Creates a new note document with the exact required schema:
 * { title, content, userId, createdAt }.
 */
export async function createNote({ title, content, userId }) {
  assertDbConfigured();

  const docRef = await addDoc(collection(db, NOTES_COLLECTION), {
    title: title.trim(),
    content: content.trim(),
    userId,
    createdAt: serverTimestamp(),
  });

  return docRef.id;
}

/**
 * Updates an existing note's title and content (userId and createdAt remain intact).
 */
export async function updateNote(noteId, { title, content }) {
  assertDbConfigured();

  const noteRef = doc(db, NOTES_COLLECTION, noteId);
  await updateDoc(noteRef, {
    title: title.trim(),
    content: content.trim(),
  });
}

/**
 * Permanently deletes a note document by ID.
 */
export async function deleteNote(noteId) {
  assertDbConfigured();

  const noteRef = doc(db, NOTES_COLLECTION, noteId);
  await deleteDoc(noteRef);
}
