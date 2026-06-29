// In-memory user store.
//
// NOTE: On Vercel (serverless) this data is NOT durable. Each function instance
// has its own copy, instances are recycled, and there's no shared state between
// them. Good for demos; use a real database for anything persistent.

export type User = {
  id: number;
  name: string;
  email: string;
  role: string;
  createdAt: Date;
};

type Store = { users: User[]; nextId: number };

// Persist across dev hot-reloads and warm-lambda reuse via globalThis.
const globalForStore = globalThis as unknown as { __userStore?: Store };

function seed(): Store {
  const now = Date.now();
  return {
    nextId: 3,
    users: [
      {
        id: 1,
        name: "Ada Lovelace",
        email: "ada@example.com",
        role: "admin",
        createdAt: new Date(now - 86_400_000),
      },
      {
        id: 2,
        name: "Alan Turing",
        email: "alan@example.com",
        role: "member",
        createdAt: new Date(now - 3_600_000),
      },
    ],
  };
}

const store: Store = (globalForStore.__userStore ??= seed());

export function listUsers(): User[] {
  return [...store.users].sort(
    (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
  );
}

export function findByEmail(email: string, exceptId?: number): User | undefined {
  return store.users.find((u) => u.email === email && u.id !== exceptId);
}

export function createUser(data: Omit<User, "id" | "createdAt">): User {
  const user: User = { id: store.nextId++, createdAt: new Date(), ...data };
  store.users.push(user);
  return user;
}

export function updateUser(
  id: number,
  data: Omit<User, "id" | "createdAt">,
): User | undefined {
  const user = store.users.find((u) => u.id === id);
  if (!user) return undefined;
  user.name = data.name;
  user.email = data.email;
  user.role = data.role;
  return user;
}

export function deleteUser(id: number): boolean {
  const i = store.users.findIndex((u) => u.id === id);
  if (i === -1) return false;
  store.users.splice(i, 1);
  return true;
}
