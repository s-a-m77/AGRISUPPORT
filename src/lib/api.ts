// API configuration
const RAW_API_URL =
  import.meta.env["VITE_API_URL"] || "http://localhost:3000";
// Remove trailing slashes and prevent duplicate /api prefixes
const API_URL = `${RAW_API_URL.replace(/\/+$/, "").replace(/\/api$/i, "")}/api`;

const TOKEN_KEY = "agrisupport_access_token";

// Types
type AuthUser = {
  id: string;
  email: string;
  fullName: string;
};

type AuthSession = {
  access_token: string;
};

type AuthListener = (
  event: "SIGNED_IN" | "SIGNED_OUT",
  session: AuthSession | null
) => void;

const listeners = new Set<AuthListener>();

// Safely access localStorage
function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;

  return localStorage.getItem(TOKEN_KEY);
}

function removeStoredToken(): void {
  if (typeof window === "undefined") return;

  localStorage.removeItem(TOKEN_KEY);
}

// Reusable API request function
async function request<T>(
  path: string,
  init?: RequestInit
): Promise<T> {
  const token = getStoredToken();

  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "content-type": "application/json",
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...init?.headers,
    },
  });

  const body = (await response.json().catch(() => null)) as
    | { message?: string }
    | T
    | null;

  if (!response.ok) {
    const message =
      body &&
      typeof body === "object" &&
      "message" in body
        ? String(body.message)
        : `Request failed with status ${response.status}.`;

    throw new Error(message);
  }

  return body as T;
}

// Save authentication session
function saveSession(accessToken: string) {
  if (typeof window !== "undefined") {
    localStorage.setItem(TOKEN_KEY, accessToken);
  }

  const session = {
    access_token: accessToken,
  };

  listeners.forEach((listener) =>
    listener("SIGNED_IN", session)
  );

  return session;
}

// Authentication and API methods
export const api = {
  auth: {
    // Register a new user
    async signUp(input: {
      email: string;
      password: string;
      fullName: string;
      agriculturalRole?: string;
      role?: string;
      language?: string;
      region?: string;
      zone?: string;
      latitude?: number | null;
      longitude?: number | null;
      crop?: string;
      farmSizeHectares?: number | null;
      concern?: string;
    }) {
      const result = await request<{
        accessToken: string;
        user: AuthUser;
      }>("/auth/signup", {
        method: "POST",
        body: JSON.stringify(input),
      });

      return {
        data: {
          session: saveSession(result.accessToken),
          user: result.user,
        },
        error: null,
      };
    },

    // Sign in an existing user
    async signIn(input: {
      email: string;
      password: string;
    }) {
      const result = await request<{
        accessToken: string;
        user: AuthUser;
      }>("/auth/signin", {
        method: "POST",
        body: JSON.stringify(input),
      });

      return {
        data: {
          session: saveSession(result.accessToken),
          user: result.user,
        },
        error: null,
      };
    },

    // Get the current authentication session
    async getSession() {
      const token = getStoredToken();

      return {
        data: {
          session: token
            ? { access_token: token }
            : null,
        },
      };
    },

    // Get the currently authenticated user
    async getUser() {
      const token = getStoredToken();

      if (!token) {
        return {
          data: {
            user: null,
          },
        };
      }

      try {
        const user = await request<AuthUser>("/auth/me");

        return {
          data: {
            user,
          },
        };
      } catch {
        removeStoredToken();

        return {
          data: {
            user: null,
          },
        };
      }
    },

    // Listen for authentication changes
    onAuthStateChange(listener: AuthListener) {
      listeners.add(listener);

      return {
        data: {
          subscription: {
            unsubscribe: () => listeners.delete(listener),
          },
        },
      };
    },

    // Sign out
    async signOut() {
      removeStoredToken();

      listeners.forEach((listener) =>
        listener("SIGNED_OUT", null)
      );
    },

    // Password reset
    async resetPasswordForEmail() {
      return {
        error: new Error(
          "Password reset is not configured for the PostgreSQL backend."
        ),
      };
    },

    // Update password
    async updateUser(input: {
      password: string;
    }) {
      await request("/auth/password", {
        method: "PATCH",
        body: JSON.stringify(input),
      });

      return {
        error: null,
      };
    },
  },
};

// General API request helper
export async function apiRequest<T>(
  path: string,
  init?: RequestInit
): Promise<T> {
  return request<T>(path, init);
}

// AI advisor
export async function askAiAdvisor(input: {
  messages: Array<{
    role: "user" | "model";
    text: string;
  }>;
  farmId?: string;
  provider?: "gemini" | "openrouter";
  conversationId?: string;
  responseLanguage?: "en" | "am" | "om";
}): Promise<{
  text: string;
  sources: Array<{
    title: string;
    url: string;
  }>;
}> {
  return request("/ai/chat", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

// Get AI chat history
export async function getAiChatHistory(): Promise<
  Array<{
    id: string;
    role: "user" | "model";
    text: string;
    createdAt: string;
    conversationId: string | null;
  }>
> {
  return request("/ai/history");
}