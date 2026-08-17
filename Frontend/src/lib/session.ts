const STORAGE_KEY = "daftar.auth";

export type Session = {
  token: string;
  userId: number;
  email: string;
  displayName: string;
  role: string;
};

export function canManageComment(
  session: Session | null,
  commentAuthorId: number | null,
  postAuthorId: number | null,
) {
  if (!session) {
    return false;
  }

  return (
    session.role === "Admin" ||
    session.userId === commentAuthorId ||
    session.userId === postAuthorId
  );
}

export function canManagePost(session: Session | null, authorId: number | null) {
  if (!session) {
    return false;
  }

  return session.role === "Admin" || session.userId === authorId;
}

export function readSession(): Session | null {
  if (typeof window === "undefined") {
    return null;
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw) as Session;
    return {
      ...parsed,
      role: parsed.role ?? "Author",
    };
  } catch {
    return null;
  }
}

export function writeSession(session: Session) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
}

export function clearSession() {
  window.localStorage.removeItem(STORAGE_KEY);
}
