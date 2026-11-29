#!/usr/bin/env node
// Runs a TEML processor over the conformance suite (conformance/README.md) and compares
// the problems it reports with each file's "# expect:" lines.
//
//   node scripts/conformance.mjs [--codes-only] <command> [args…]
//
// The command is run once per test, with the test's file appended, and must print each problem
// on its own line as "<file>:<line>: <error|warning> <code> …". Other lines are ignored.
// Example, from a teml-tools checkout:  node spec/scripts/conformance.mjs node core/teml.mjs check
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const args = process.argv.slice(2);
const codesOnly = args[0] === "--codes-only" && args.shift();
if (!args.length) {
  console.error("usage: node scripts/conformance.mjs [--codes-only] <command> [args…]");
  process.exit(2);
}

const suite = path.join(path.dirname(new URL(import.meta.url).pathname), "..", "conformance");

// Every .teml.yaml file is a test, except the parts in parts/<case>/, where only root.teml.yaml is.
const tests = fs.readdirSync(suite, { recursive: true })
  .filter(f => f.endsWith(".teml.yaml"))
  .filter(f => !f.startsWith("parts" + path.sep) || path.basename(f) === "root.teml.yaml")
  .sort();

// "# expect: nothing" or "# expect: <code> [<file>] line <n>".
function expected(test) {
  const text = fs.readFileSync(path.join(suite, test), "utf8");
  const lines = [...text.matchAll(/^# expect: (.+)$/gm)].map(m => m[1].trim());
  if (!lines.length) throw new Error(`${test}: no "# expect:" line`);
  if (lines.length === 1 && lines[0] === "nothing") return [];
  const sketch = test.startsWith("sketch" + path.sep);
  return lines.map(l => {
    const m = l.match(/^(\S+)(?: (\S+))? line (\d+)$/);
    if (!m) throw new Error(`${test}: can't read "# expect: ${l}"`);
    const [, code, file = path.basename(test), line] = m;
    const level = sketch || code.startsWith("W") ? "warning" : "error";
    return { level, code, file, line: Number(line) };
  });
}

function reported(test) {
  const file = path.join(suite, test);
  const r = spawnSync(args[0], [...args.slice(1), file], { encoding: "utf8" });
  if (r.error) throw r.error;
  return (r.stdout + r.stderr).split("\n").flatMap(l => {
    const m = l.match(/^(.+?):(\d+): (error|warning) (\S+)/);
    return m ? [{ level: m[3], code: m[4], file: path.basename(m[1]), line: Number(m[2]) }] : [];
  });
}

const key = p => `${p.level} ${p.code} ${p.file}` + (codesOnly ? "" : ` line ${p.line}`);
const matches = (want, got) => key(want) === key(got);

let failed = 0;
for (const test of tests) {
  const want = expected(test);
  let got = reported(test);
  // When a test expects errors, other warnings are allowed: a broken document often causes more.
  if (want.some(p => p.level === "error")) got = got.filter(p => p.level === "error");
  const missing = want.filter(w => !got.some(g => matches(w, g)));
  const extra = got.filter(g => !want.some(w => matches(w, g)));
  if (missing.length || extra.length) {
    failed++;
    console.log(`FAIL ${test}`);
    for (const p of missing) console.log(`  missing: ${key(p)}`);
    for (const p of extra) console.log(`  unexpected: ${key(p)}`);
  } else console.log(`ok   ${test}`);
}
console.log(`\n${tests.length - failed} of ${tests.length} passed`);
process.exit(failed ? 1 : 0);
