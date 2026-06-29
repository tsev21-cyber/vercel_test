"use client";

import { useRef, useState, useTransition } from "react";
import { createUser, updateUser, deleteUser } from "./actions";

type User = {
  id: number;
  name: string;
  email: string;
  role: string;
  createdAt: Date;
};

const ROLES = ["admin", "member", "viewer"];

export default function UserManager({ users }: { users: User[] }) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const addFormRef = useRef<HTMLFormElement>(null);

  function handleAdd(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const res = await createUser(formData);
      if (res.ok) addFormRef.current?.reset();
      else setError(res.error);
    });
  }

  function handleUpdate(id: number, formData: FormData) {
    setError(null);
    startTransition(async () => {
      const res = await updateUser(id, formData);
      if (res.ok) setEditingId(null);
      else setError(res.error);
    });
  }

  function handleDelete(user: User) {
    if (!confirm(`Delete ${user.name}?`)) return;
    setError(null);
    startTransition(async () => {
      const res = await deleteUser(user.id);
      if (!res.ok) setError(res.error);
    });
  }

  return (
    <div className="stack">
      {error && <div className="alert">{error}</div>}

      <section className="card">
        <h2>Add user</h2>
        <form ref={addFormRef} action={handleAdd} className="form-row">
          <input name="name" placeholder="Name" required />
          <input name="email" type="email" placeholder="Email" required />
          <select name="role" defaultValue="member">
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          <button type="submit" disabled={isPending}>
            Add
          </button>
        </form>
      </section>

      <section className="card">
        <h2>Users</h2>
        {users.length === 0 ? (
          <p className="empty">No users yet. Add one above.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th aria-label="actions" />
              </tr>
            </thead>
            <tbody>
              {users.map((user) =>
                editingId === user.id ? (
                  <tr key={user.id}>
                    <td colSpan={4}>
                      <form
                        action={(fd) => handleUpdate(user.id, fd)}
                        className="form-row"
                      >
                        <input
                          name="name"
                          defaultValue={user.name}
                          placeholder="Name"
                          required
                        />
                        <input
                          name="email"
                          type="email"
                          defaultValue={user.email}
                          placeholder="Email"
                          required
                        />
                        <select name="role" defaultValue={user.role}>
                          {ROLES.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                        <button type="submit" disabled={isPending}>
                          Save
                        </button>
                        <button
                          type="button"
                          className="ghost"
                          onClick={() => setEditingId(null)}
                        >
                          Cancel
                        </button>
                      </form>
                    </td>
                  </tr>
                ) : (
                  <tr key={user.id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>
                      <span className={`badge badge-${user.role}`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="actions">
                      <button
                        type="button"
                        className="ghost"
                        onClick={() => {
                          setError(null);
                          setEditingId(user.id);
                        }}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="danger"
                        onClick={() => handleDelete(user)}
                        disabled={isPending}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ),
              )}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
