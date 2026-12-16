import bcrypt from "bcryptjs";
import { randomBytes } from "crypto";
export { getCurrentUser } from "./session";

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export function createSecureToken() {
  return randomBytes(32).toString("hex");
}
