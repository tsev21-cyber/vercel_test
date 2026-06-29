"use server";

import { revalidatePath } from "next/cache";
import * as store from "@/lib/store";

export type ActionResult = { ok: true } | { ok: false; error: string };

const ROLES = ["admin", "member", "viewer"] as const;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type ParsedUser = { name: string; email: string; role: string };
type ParseResult =
  | { ok: false; error: string }
  | { ok: true; data: ParsedUser };

function parse(formData: FormData): ParseResult {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const role = String(formData.get("role") ?? "member").trim();

  if (!name) return { ok: false, error: "Name is required." };
  if (!EMAIL_RE.test(email))
    return { ok: false, error: "A valid email is required." };
  if (!ROLES.includes(role as (typeof ROLES)[number]))
    return { ok: false, error: "Invalid role." };

  return { ok: true, data: { name, email, role } };
}

export async function createUser(formData: FormData): Promise<ActionResult> {
  const parsed = parse(formData);
  if (!parsed.ok) return { ok: false, error: parsed.error };

  if (store.findByEmail(parsed.data.email))
    return { ok: false, error: "That email is already in use." };

  store.createUser(parsed.data);
  revalidatePath("/");
  return { ok: true };
}

export async function updateUser(
  id: number,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = parse(formData);
  if (!parsed.ok) return { ok: false, error: parsed.error };

  if (store.findByEmail(parsed.data.email, id))
    return { ok: false, error: "That email is already in use." };

  if (!store.updateUser(id, parsed.data))
    return { ok: false, error: "User not found." };

  revalidatePath("/");
  return { ok: true };
}

export async function deleteUser(id: number): Promise<ActionResult> {
  if (!store.deleteUser(id))
    return { ok: false, error: "Could not delete user." };

  revalidatePath("/");
  return { ok: true };
}
