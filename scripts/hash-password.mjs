#!/usr/bin/env node
// Makes one entry for the AUTH_USERS environment variable (accounts are by invitation; there is no sign-up).
// The password is read from the terminal without echo, or from stdin when piped, or generated if left empty.
// Only its scrypt hash goes into the entry.
//
//   node scripts/hash-password.mjs --id ana --username ana --email ana@example.com --name "Ana"
//
// Then add the printed object to the AUTH_USERS JSON array in Vercel (Settings → Environment Variables) and redeploy.
import { randomBytes, scryptSync } from "node:crypto";
import { createInterface } from "node:readline";
import { parseArgs } from "node:util";

const { values: a } = parseArgs({
  options: { id: { type: "string" }, username: { type: "string" }, email: { type: "string" }, name: { type: "string" } },
});
if (!a.id || !(a.username || a.email)) {
  console.error('Usage: node scripts/hash-password.mjs --id <id> --username <name> [--email <email>] [--name "<Name>"]');
  process.exit(1);
}

function askHidden(prompt) {
  return new Promise((resolve) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    rl._writeToOutput = (s) => { if (s.includes(prompt)) process.stdout.write(s); };
    rl.question(prompt, (answer) => { rl.close(); process.stdout.write("\n"); resolve(answer); });
  });
}
async function readStdin() {
  let s = "";
  for await (const chunk of process.stdin) s += chunk;
  return s.replace(/\r?\n$/, "");
}

let password = process.stdin.isTTY ? await askHidden("Password (Enter to generate one): ") : await readStdin();
let generated = false;
if (!password) {
  password = randomBytes(15).toString("base64url");
  generated = true;
}
if (password.length < 12) {
  console.error("Use at least 12 characters.");
  process.exit(1);
}

const N = 16384, r = 8, p = 1;
const salt = randomBytes(16);
const key = scryptSync(password, salt, 64, { N, r, p });
const hash = `scrypt:${N}:${r}:${p}:${salt.toString("base64")}:${key.toString("base64")}`;

const entry = { id: a.id, username: (a.username ?? "").toLowerCase(), email: (a.email ?? "").toLowerCase(), name: a.name ?? "", hash };
console.log(JSON.stringify(entry));
if (generated) console.error(`\nGenerated password: ${password}\nGive it to the user; it is not stored anywhere.`);
