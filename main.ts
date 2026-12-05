// Name the Group Chat Between You and the Judge AI — make.fun one-liner entry.
// The judge has been typing for three days.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "The Judge Is Typing... (He's Been Typing for 3 Days)!";

const MAX_CHARS = 140;

function validate(line: string): void {
  if (line.length === 0) {
    throw new Error("entry must not be empty");
  }
  if (/[\u0000-\u001f\u007f]/.test(line)) {
    throw new Error("entry must not contain control characters");
  }
  if (line.includes("  ")) {
    throw new Error("entry must not contain double spaces");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  if (line.length > MAX_CHARS) {
    throw new Error(`entry is ${line.length} chars, over the ${MAX_CHARS} cap`);
  }
  if (line !== line.trim()) {
    throw new Error("entry has leading or trailing whitespace");
  }
  if (!/[.!?]$/.test(line)) {
    throw new Error("entry must end with terminal punctuation (. ! or ?)");
  }
  // A chat name reads as one line: no sentence-ending punctuation mid-line
  // apart from the ellipsis that sets up the joke.
  const body = line.replace("...", "");
  if (/[.!?][ \t]/.test(body.slice(0, -1))) {
    throw new Error("entry must read as a single line");
  }
  if (line.split(" ").length < 3) {
    throw new Error("entry looks too short to be a chat name");
  }
}

validate(LINE);

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
const bytes = Buffer.from(LINE + "\n", "utf8");
writeFileSync(outPath, bytes);
const back = readFileSync(outPath);
if (!back.equals(bytes)) {
  throw new Error("read-back bytes differ from written bytes");
}
if (back.toString("utf8").trim() !== LINE) {
  throw new Error("read-back text differs from the entry line");
}
console.log(LINE);
