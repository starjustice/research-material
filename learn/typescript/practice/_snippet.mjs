// Type checks a small piece of code next to an exercise file, then deletes it.
// The workbook tests use it to prove that wrong code is rejected and right code is accepted.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { typecheck } from "./_typecheck.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));

export function checkSnippet(name, code) {
  const file = path.join(here, name);
  fs.writeFileSync(file, code);
  try {
    return typecheck(file);
  } finally {
    fs.rmSync(file, { force: true });
  }
}
