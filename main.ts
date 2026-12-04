// wallet-horoscope — Wallet Horoscopes for Next Week (make.fun, akun 1)
// Draft notes: three candidates were weighed against the judge brief.
// A forgotten-token screenshot line was true but thin on horoscope voice;
// a twin-rug romance line was funny but stock-shaped. The chosen line
// keeps a weekday horoscope frame and the painfully true degen math of
// paying more in gas than the airdrop is worth, closed by "proudly."
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "Tuesday brings a surprise airdrop worth $4. You will spend $11 in gas claiming it, proudly.";

const MAX_CHARS = 140; // sealed gate: 1..140 characters
const MAX_WORDS = 20; // brief: one line, at most 20 words

function graphemeCount(text: string): number {
  const segmenter = new Intl.Segmenter("en", { granularity: "grapheme" });
  let count = 0;
  for (const _segment of segmenter.segment(text)) count += 1;
  return count;
}

function wordCount(text: string): number {
  const trimmed = text.trim();
  if (trimmed === "") return 0;
  return trimmed.split(/\s+/).length;
}

function validate(text: string): string[] {
  const errors: string[] = [];
  if (text.trim() === "") errors.push("empty or whitespace only");
  if (text !== text.trim()) errors.push("leading or trailing whitespace");
  if (/[\r\n]/.test(text)) errors.push("must be a single line");
  if (/\t/.test(text)) errors.push("tab character not allowed");
  if (/ {2,}/.test(text)) errors.push("double space");
  const chars = graphemeCount(text);
  if (chars < 1 || chars > MAX_CHARS) {
    errors.push(`grapheme count ${chars} outside 1..${MAX_CHARS}`);
  }
  const words = wordCount(text);
  if (words > MAX_WORDS) errors.push(`word count ${words} over ${MAX_WORDS}`);
  if (!/[.!?]$/.test(text)) errors.push("must end with . ! or ?");
  return errors;
}

function selfTest(): void {
  const valid = validate(ENTRY);
  if (valid.length > 0) throw new Error(`entry failed gate: ${valid.join("; ")}`);
  const rejects: string[] = [
    "",
    "   ",
    "two\nlines here.",
    "no terminal punctuation",
    "double  space here.",
    `${"word ".repeat(30).trim()}.`,
    "x".repeat(MAX_CHARS + 1),
  ];
  for (const bad of rejects) {
    if (validate(bad).length === 0) {
      throw new Error(`selfTest: should reject ${JSON.stringify(bad.slice(0, 40))}`);
    }
  }
  const sample = "Friday: your oldest bag remembers you exist.";
  if (validate(sample).length > 0) {
    throw new Error("selfTest: valid sample was rejected");
  }
  // Subject guard (revision after first local test): the brief's first
  // criterion is a horoscope for a crypto wallet covering next week, so
  // the entry must carry a weekday frame and a wallet-life detail.
  if (!/(monday|tuesday|wednesday|thursday|friday|saturday|sunday|next week)/i.test(ENTRY)) {
    throw new Error("selfTest: entry needs a horoscope time frame");
  }
  if (!/(airdrop|wallet|gas|token|claim)/i.test(ENTRY)) {
    throw new Error("selfTest: entry needs a crypto-wallet detail");
  }
  if (validate("tab\tseparated words here.").length === 0) {
    throw new Error("selfTest: should reject tab-separated text");
  }
}

selfTest();

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, ENTRY, "utf8");

const readBack = readFileSync(outPath);
if (!readBack.equals(Buffer.from(ENTRY, "utf8"))) {
  throw new Error("read-back verification failed: bytes differ");
}

console.log(ENTRY);
console.log(
  `chars=${graphemeCount(ENTRY)} words=${wordCount(ENTRY)} bytes=${readBack.length} gate=ok`,
);
