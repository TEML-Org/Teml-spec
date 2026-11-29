# TEML conformance suite

These documents test a processor (spec §1.2) against the validation rules in §14. Each document says, in `# expect:` comments, which problems a processor must report for it. The suite belongs to the spec: when the spec and a tool disagree, the spec decides, and either the tool or the spec is fixed.

## Layout

| Folder | What its documents test |
|---|---|
| [`valid/`](valid/) | Compliant documents with no errors and no warnings. [`every-key.teml.yaml`](valid/every-key.teml.yaml) uses every section and slice key. |
| [`errors/`](errors/) | One error each, in a document that is otherwise valid. Named after the error's code. |
| [`warnings/`](warnings/) | One warning each, in a document that has no other problem. |
| [`sketch/`](sketch/) | Sketches (§2). Every problem they list is reported as a warning, never an error. |
| [`parts/`](parts/) | Models split across files (§3.2). Each case is a folder, and the test is its `root.teml.yaml`. |

## Expectations

Each test starts with one or more `# expect:` lines:

```yaml
# expect: nothing                    # no errors and no warnings
# expect: E3 line 16                 # error E3, on line 16 of this file
# expect: E2 users.teml.yaml line 3  # error E2, on line 3 of a part
```

Codes starting with `E` are errors and codes starting with `W` are warnings, except in `sketch/`, where every code is a warning.

A processor passes a test when:

- it reports exactly the expected errors, and no others; and
- when the test expects no errors, it reports exactly the expected warnings, and no others.

When a test expects an error, other warnings are allowed, because a broken document often causes them. For example, a slice that is neither kind can leave its aggregate unreferenced (W2).

The line is where the problem is written. A processor that reports problems without lines, or on another line of the same problem, can be checked with `--codes-only` (below).

## Running it

[`scripts/conformance.mjs`](../scripts/conformance.mjs) runs any processor over the suite. Give it the command that checks one file. The runner appends each test's path, and the command must print each problem on its own line, as `<file>:<line>: <error|warning> <code> …`.

```sh
node scripts/conformance.mjs [--codes-only] <command> [args…]

# For example, from a TEML-Org/teml-tools checkout, where this repository is spec/:
node spec/scripts/conformance.mjs node core/teml.mjs check
```

It prints `ok` or `FAIL` for each test, with what was missing and what was unexpected, and exits with 1 if any test failed.

## Adding a test

Every rule in §14 has at least one test. A change that adds or changes a rule adds or changes its tests in the same pull request (CONTRIBUTING.md). Start from [`valid/minimal.teml.yaml`](valid/minimal.teml.yaml), change it to break one rule, and check that the change causes no other problem.
