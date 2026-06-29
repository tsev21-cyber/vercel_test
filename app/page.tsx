import { listUsers } from "@/lib/store";
import UserManager from "./user-manager";

// Always render fresh data — this page reflects the current store state.
export const dynamic = "force-dynamic";

export default function Home() {
  const users = listUsers();

  return (
    <main className="container">
      <header className="page-header">
        <h1>User Management</h1>
        <p className="subtitle">
          {users.length} {users.length === 1 ? "user" : "users"}
        </p>
      </header>
      <UserManager users={users} />
    </main>
  );
}
