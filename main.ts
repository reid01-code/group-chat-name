// group-chat-name: a funny name for the group chat with the judge AI.
//
// The name is a constant in this file. A map of small validators checks it,
// then it is written to entry.txt and read back as raw bytes so the program
// can prove the file on disk is exactly the name it meant to submit.
// Node 22, standard library only.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const CHAT_NAME = "The Judge Is Typing... (He's Been Typing for 3 Days)!";

const LIMIT = 140;

const VALIDATORS: Record<string, (text: string) => boolean> = {
  "not empty": (t) => t.length > 0,
  "within 140 characters": (t) => t.length <= LIMIT,
  "one line only": (t) => !t.includes("\n") && !t.includes("\r"),
  "no control characters": (t) => [...t].every((c) => c.charCodeAt(0) >= 0x20),
  "no leading or trailing space": (t) => t.trim() === t,
  "no doubled spaces": (t) => !t.includes("  "),
  "ends with terminal punctuation": (t) => [".", "!", "?"].includes(t.slice(-1)),
  "parentheses balanced": (t) => {
    let depth = 0;
    for (const c of t) {
      if (c === "(") depth++;
      if (c === ")") depth--;
      if (depth < 0) return false;
    }
    return depth === 0;
  },
  "names the judge": (t) => t.includes("Judge"),
};

const failures = Object.entries(VALIDATORS)
  .filter(([, check]) => !check(CHAT_NAME))
  .map(([name]) => name);

if (failures.length > 0) {
  throw new Error(`chat name failed validation: ${failures.join("; ")}`);
}

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
mkdirSync(outputDir, { recursive: true });
const entryPath = join(outputDir, "entry.txt");
const wanted = Buffer.from(CHAT_NAME + "\n", "utf8");
writeFileSync(entryPath, wanted);

// Byte-level round trip: what was written must be what is on disk.
const onDisk = readFileSync(entryPath);
if (!wanted.equals(onDisk)) {
  throw new Error("entry.txt bytes do not match the chat name");
}

console.log(CHAT_NAME);
