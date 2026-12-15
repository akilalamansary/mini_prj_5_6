import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { AppRoutes } from "@/App";
import { NoteForm } from "@/components/NoteForm";
import { NoteItem } from "@/components/NoteItem";

const mockAuthState = {
  user: null,
  authLoading: false,
  authNotice: null,
  clearAuthNotice: vi.fn(),
  isAuthenticated: false,
  isInstitutionalUser: false,
  isEmailVerified: false,
  isAuthorizedUser: false,
  isFirebaseConfigured: true,
  registerWithEmail: vi.fn(),
  loginWithEmail: vi.fn(),
  loginWithGoogle: vi.fn(),
  resendVerificationEmail: vi.fn(),
  refreshVerificationStatus: vi.fn(),
  logout: vi.fn(),
};

vi.mock("@/context/AuthContext", () => ({
  AuthProvider: ({ children }) => children,
  useAuth: () => mockAuthState,
}));

const mockSubscribeToUserNotes = vi.fn();
const mockCreateNote = vi.fn();
const mockUpdateNote = vi.fn();
const mockDeleteNote = vi.fn();

vi.mock("@/services/notesService", () => ({
  NOTES_COLLECTION: "notes",
  subscribeToUserNotes: (...args) => mockSubscribeToUserNotes(...args),
  createNote: (...args) => mockCreateNote(...args),
  updateNote: (...args) => mockUpdateNote(...args),
  deleteNote: (...args) => mockDeleteNote(...args),
}));

function setAuth(overrides) {
  Object.assign(mockAuthState, {
    user: null,
    authLoading: false,
    authNotice: null,
    isAuthenticated: false,
    isInstitutionalUser: false,
    isEmailVerified: false,
    isAuthorizedUser: false,
    isFirebaseConfigured: true,
    ...overrides,
  });
}

describe("Campus Workspace SPA routing and access control", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    setAuth({});
    mockSubscribeToUserNotes.mockImplementation((_uid, onSuccess) => {
      onSuccess([]);
      return () => {};
    });
  });

  it("renders landing page at / with active Home navigation link", () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("heading", {
        name: /your private campus workspace/i,
      })
    ).toBeInTheDocument();

    const homeLink = screen.getByRole("link", { name: /^home$/i });
    expect(homeLink).toHaveAttribute("aria-current", "page");
  });

  it("renders 404 fallback for unknown routes", () => {
    render(
      <MemoryRouter initialEntries={["/unknown-campus-page"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(screen.getByText(/404 — Page Not Found/i)).toBeInTheDocument();
  });

  it("redirects unauthenticated users away from /dashboard and /notes to /login", () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={["/dashboard"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(screen.getByRole("heading", { name: /^sign in$/i })).toBeInTheDocument();
    expect(screen.getByText(/authentication required/i)).toBeInTheDocument();
    unmount();

    render(
      <MemoryRouter initialEntries={["/notes"]}>
        <AppRoutes />
      </MemoryRouter>
    );
    expect(screen.getByRole("heading", { name: /^sign in$/i })).toBeInTheDocument();
  });

  it("blocks unverified @ac.bd users from /dashboard and prompts verification", () => {
    setAuth({
      user: { uid: "u1", email: "student@iiuc.ac.bd", emailVerified: false },
      isAuthenticated: true,
      isInstitutionalUser: true,
      isEmailVerified: false,
      isAuthorizedUser: false,
    });

    render(
      <MemoryRouter initialEntries={["/dashboard"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(screen.getByRole("heading", { name: /^sign in$/i })).toBeInTheDocument();
    expect(screen.getByText(/email verification required/i)).toBeInTheDocument();
  });

  it("shows loading state during auth restoration instead of redirecting", () => {
    setAuth({ authLoading: true });

    render(
      <MemoryRouter initialEntries={["/dashboard"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(screen.getByText(/verifying institutional session/i)).toBeInTheDocument();
  });

  it("allows verified @ac.bd users into /dashboard and /notes and displays notes", async () => {
    setAuth({
      user: { uid: "u1", email: "student@iiuc.ac.bd", emailVerified: true },
      isAuthenticated: true,
      isInstitutionalUser: true,
      isEmailVerified: true,
      isAuthorizedUser: true,
    });

    mockSubscribeToUserNotes.mockImplementation((_uid, onSuccess) => {
      onSuccess([
        {
          id: "n1",
          title: "Algorithm Lab Notes",
          content: "Review Dijkstra and Bellman-Ford.",
          userId: "u1",
          createdAt: new Date("2026-12-10T10:00:00Z"),
        },
      ]);
      return () => {};
    });

    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={["/dashboard"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("heading", { name: /welcome, student@iiuc\.ac\.bd/i })
    ).toBeInTheDocument();
    expect(screen.getByText("Algorithm Lab Notes")).toBeInTheDocument();

    // Navigate to My Notes and create a new note
    await user.click(screen.getByRole("link", { name: /^my notes$/i }));
    expect(screen.getByRole("heading", { name: /^my notes$/i })).toBeInTheDocument();

    await user.type(screen.getByLabelText(/title/i), "OS Seminar");
    await user.type(screen.getByLabelText(/content/i), "Prepare slides on scheduling.");
    await user.click(screen.getByRole("button", { name: /add note/i }));

    await waitFor(() => {
      expect(mockCreateNote).toHaveBeenCalledWith({
        title: "OS Seminar",
        content: "Prepare slides on scheduling.",
        userId: "u1",
      });
    });

    // Sign out action invokes logout
    await user.click(screen.getByRole("button", { name: /sign out/i }));
    expect(mockAuthState.logout).toHaveBeenCalledTimes(1);
  });

  it("blocks non-@ac.bd email registration in the UI before calling Firebase", async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={["/register"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    await user.type(screen.getByLabelText(/institutional email/i), "user@gmail.com");
    await user.type(screen.getByLabelText(/^password$/i), "password123");
    await user.type(screen.getByLabelText(/confirm password/i), "password123");
    await user.click(screen.getByRole("button", { name: /create account/i }));

    expect(
      screen.getByText(/only institutional email addresses ending in @ac\.bd/i)
    ).toBeInTheDocument();
    expect(mockAuthState.registerWithEmail).not.toHaveBeenCalled();
  });
});

describe("Reusable NoteForm and NoteItem props & handlers", () => {
  it("passes note data and calls onEdit and onDelete handlers from NoteItem", async () => {
    const user = userEvent.setup();
    const note = {
      id: "note-42",
      title: "Database Normalization",
      content: "Review 1NF, 2NF, 3NF, BCNF.",
      createdAt: new Date("2026-12-11T09:00:00Z"),
    };
    const onView = vi.fn();
    const onEdit = vi.fn();
    const onDelete = vi.fn();

    render(
      <NoteItem note={note} onView={onView} onEdit={onEdit} onDelete={onDelete} />
    );

    await user.click(screen.getByRole("button", { name: /view database normalization/i }));
    expect(onView).toHaveBeenCalledWith(note);

    await user.click(screen.getByRole("button", { name: /edit database normalization/i }));
    expect(onEdit).toHaveBeenCalledWith(note);

    await user.click(screen.getByRole("button", { name: /delete database normalization/i }));
    expect(onDelete).toHaveBeenCalledWith(note);
  });

  it("populates NoteForm when editingNote prop is passed and supports cancel", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const onCancel = vi.fn();

    render(
      <NoteForm
        editingNote={{ id: "n1", title: "Original", content: "Old body" }}
        onSubmit={onSubmit}
        onCancel={onCancel}
      />
    );

    expect(screen.getByLabelText(/title/i)).toHaveValue("Original");
    expect(screen.getByLabelText(/content/i)).toHaveValue("Old body");

    await user.clear(screen.getByLabelText(/title/i));
    await user.type(screen.getByLabelText(/title/i), "Updated Title");
    await user.click(screen.getByRole("button", { name: /save changes/i }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        title: "Updated Title",
        content: "Old body",
      });
    });

    await user.click(screen.getByRole("button", { name: /cancel/i }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});
