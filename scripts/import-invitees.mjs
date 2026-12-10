// Replaces the guest list with the entries in a JSON file:
//   npm run invitees:import -- path/to/invitees.json
// The file is an array of { "name": "…", "phones": ["+2348031234567", …] } with
// numbers already in international format. Keep it out of the repo: it holds
// guests' personal numbers.
import { readFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

const file = process.argv[2];
if (!file) {
  console.error("Usage: npm run invitees:import -- path/to/invitees.json");
  process.exit(1);
}
if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}

const entries = JSON.parse(readFileSync(file, "utf8"));
const byPhone = new Map();
for (const { name, phones } of entries) {
  for (const phone of phones ?? []) {
    if (!/^\+\d{8,15}$/.test(phone)) throw new Error(`Not an international number: ${phone} (${name})`);
    const names = byPhone.get(phone) ?? [];
    if (!names.includes(name)) names.push(name);
    byPhone.set(phone, names);
  }
}

const phones = [...byPhone.keys()];
const names = phones.map((p) => byPhone.get(p).join(" / "));
const keys = phones.map((p) => p.replace(/\D/g, "").slice(-10));

const sql = neon(process.env.DATABASE_URL);
await sql.transaction([
  sql`delete from invitees`,
  sql`insert into invitees (phone, name, match_key)
      select * from unnest(${phones}::text[], ${names}::text[], ${keys}::text[])`,
]);
const [{ count }] = await sql`select count(*)::int as count from invitees`;
console.log(`Guest list now has ${count} numbers.`);
