import { prisma } from "@/lib/prisma";
import UserManager from "./user-manager";

// Always render fresh data — this page reflects the current DB state.
export const dynamic = "force-dynamic";

export default async function Home() {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
  });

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
