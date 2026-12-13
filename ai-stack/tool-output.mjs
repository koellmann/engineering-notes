/**
 * Measure one run at a time. Feed one JSON string per line on stdin.
 * Use --example to run the built-in example.
 * Only counters leave this process. Keep raw logs private.
 */
import { createHash } from "node:crypto";
import { createInterface } from "node:readline";
import { pathToFileURL } from "node:url";

export function measureRun() {
  const counts = { outputs: 0, bytes: 0, large: 0, repeats: 0, repeatBytes: 0, mostCopies: 0 };
  const copies = new Map();

  function add(text) {
    if (typeof text !== "string") throw new TypeError("Expected a tool result as a JSON string");
    const size = Buffer.byteLength(text, "utf8");
    counts.outputs++;
    counts.bytes += size;
    if (size >= 20_000) counts.large++;
    if (size < 1_000) return;

    const key = createHash("sha256").update(text).digest("hex");
    const previous = copies.get(key) ?? 0;
    if (previous > 0) {
      counts.repeats++;
      counts.repeatBytes += size;
    }
    copies.set(key, previous + 1);
    counts.mostCopies = Math.max(counts.mostCopies, previous + 1);
  }
  return { add, result: () => ({ ...counts }) };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const run = measureRun();
  if (process.argv.includes("--example")) {
    run.add("a".repeat(22_000));
    for (let i = 0; i < 5; i++) run.add("b".repeat(6_000));
  } else {
    for await (const line of createInterface({ input: process.stdin })) {
      if (line.trim()) run.add(JSON.parse(line));
    }
  }
  console.log(JSON.stringify(run.result(), null, 2));
}
