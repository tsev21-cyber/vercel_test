"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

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

// Prisma throws P2002 on a unique-constraint violation (duplicate email).
function isDuplicateEmail(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code?: string }).code === "P2002"
  );
}

export async function createUser(formData: FormData): Promise<ActionResult> {
  const parsed = parse(formData);
  if (!parsed.ok) return { ok: false, error: parsed.error };

  try {
    await prisma.user.create({ data: parsed.data });
  } catch (err) {
    if (isDuplicateEmail(err))
      return { ok: false, error: "That email is already in use." };
    return { ok: false, error: "Could not create user." };
  }

  revalidatePath("/");
  return { ok: true };
}

export async function updateUser(
  id: number,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = parse(formData);
  if (!parsed.ok) return { ok: false, error: parsed.error };

  try {
    await prisma.user.update({ where: { id }, data: parsed.data });
  } catch (err) {
    if (isDuplicateEmail(err))
      return { ok: false, error: "That email is already in use." };
    return { ok: false, error: "Could not update user." };
  }

  revalidatePath("/");
  return { ok: true };
}

export async function deleteUser(id: number): Promise<ActionResult> {
  try {
    await prisma.user.delete({ where: { id } });
  } catch {
    return { ok: false, error: "Could not delete user." };
  }

  revalidatePath("/");
  return { ok: true };
}
