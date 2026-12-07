import "server-only";
import { scrypt as scryptCb, timingSafeEqual, type ScryptOptions } from "node:crypto";

// There is no sign-up: accounts are by invitation, created by the administrator. They live in the AUTH_USERS
// environment variable as a JSON array:
//   [{ "id": "admin", "username": "…", "email": "…", "name": "…", "hash": "scrypt:…" }]
// A user logs in with their username or their email; either may be left out, but not both. Make an entry with
// `node scripts/hash-password.mjs`. Only the hash is stored, never the password.
export type User = { id: string; username: string; email: string; name: string };
type StoredUser = User & { hash: string };

function scrypt(password: string, salt: Buffer, keylen: number, options: ScryptOptions) {
  return new Promise<Buffer>((resolve, reject) =>
    scryptCb(password, salt, keylen, options, (err, key) => (err ? reject(err) : resolve(key))),
  );
}

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

function loadUsers(): StoredUser[] {
  const raw = process.env.AUTH_USERS;
  if (!raw) return [];
  try {
    const list: unknown = JSON.parse(raw);
    if (!Array.isArray(list)) return [];
    return list
      .map((u) => ({
        id: str(u?.id),
        username: str(u?.username).toLowerCase(),
        email: str(u?.email).toLowerCase(),
        name: str(u?.name),
        hash: str(u?.hash),
      }))
      .filter((u) => u.id && u.hash && (u.username || u.email));
  } catch {
    console.error("AUTH_USERS is not valid JSON.");
    return [];
  }
}

export function authConfigured() {
  return loadUsers().length > 0 && !!process.env.AUTH_SECRET;
}

const publicUser = ({ id, username, email, name }: StoredUser): User => ({ id, username, email, name });

export function findUserById(id: string): User | null {
  const u = loadUsers().find((x) => x.id === id);
  return u ? publicUser(u) : null;
}

// A fixed hash to compare against when the login is unknown, so a wrong username takes as long as a wrong password.
const DUMMY = "scrypt:16384:8:1:AAAAAAAAAAAAAAAAAAAAAA==:" + "A".repeat(86) + "==";

async function verifyHash(password: string, stored: string) {
  const [scheme, n, r, p, saltB64, keyB64] = stored.split(":");
  if (scheme !== "scrypt" || !saltB64 || !keyB64) return false;
  const expected = Buffer.from(keyB64, "base64");
  const actual = await scrypt(password, Buffer.from(saltB64, "base64"), expected.length, {
    N: Number(n), r: Number(r), p: Number(p), maxmem: 64 * 1024 * 1024,
  });
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export async function checkCredentials(login: string, password: string): Promise<User | null> {
  const key = login.trim().toLowerCase();
  const u = key ? loadUsers().find((x) => x.username === key || x.email === key) : undefined;
  const ok = await verifyHash(password, u?.hash ?? DUMMY);
  return u && ok ? publicUser(u) : null;
}
