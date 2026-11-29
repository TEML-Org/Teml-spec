# Teml-spec
The Event Modeling Language (TEML) spec defines a versioned language for representing Event Models using text only. See https://teml.org for updates.

TEML is based on YAML, so it is fast to write, simple to read, and works with any editor and with version control.

```yaml
apiVersion: teml.org/v-beta-001
metadata:
  name: sample

aggs:
  - UserAgg:
      id: g
      firstName: s
      lastName: s

views:
  - UserView:
      id: g
      firstName: s
      lastName: s

slices:
  - AddUser:
      agg: UserAgg
      events:
        - AddedUser:
            id: g
            firstName: s
            lastName: s
      views: [UserView]
```

You can write TEML as a quick **sketch** (no header, untyped props) or as a **compliant** document that tools can process.

## Contents

| Path | What it is |
|---|---|
| [`spec/teml-beta-001.md`](spec/teml-beta-001.md) | The language specification (`teml.org/v-beta-001`, beta). The alpha versions, [`v-alpha-003`](spec/teml-alpha-003.md), [`v-alpha-002`](spec/teml-alpha-002.md) and [`v-alpha-001`](spec/teml-alpha-001.md), are kept for reference. |
| [`schema/teml-beta-001.schema.json`](schema/teml-beta-001.schema.json) | JSON Schema for compliant documents (editor autocomplete and validation) |
| [`Examples/user-sketch.teml.yaml`](Examples/user-sketch.teml.yaml) | The user example as a sketch |
| [`Examples/user-compliant.teml.yaml`](Examples/user-compliant.teml.yaml) | The user example as a compliant document |
| [`Examples/hotel.teml.yaml`](Examples/hotel.teml.yaml) | The classic Event Modeling hotel example: actors, screens, view slices, a payment provider that calls our API, and specs |
| [`Examples/returns.teml.yaml`](Examples/returns.teml.yaml) | Returns for an online store: existing and new slices, two external systems, automations, and a command with two possible events |
| [`Examples/clinic.teml.yaml`](Examples/clinic.teml.yaml) | Appointments at a clinic: three actors, a screen with a different wireframe in each slice, an SMS gateway, and scheduled automations |
| [`Examples/features/`](Examples/features/) | Small examples of actors and screens, view slices, and an external system |
| [`Examples/hotel-split/`](Examples/hotel-split/) | The hotel example split across a root file and three parts (`include`, spec §3.2) |
| [`conformance/`](conformance/) | Documents that test a processor against the validation rules (§14), each with the problems it must report |
| [`scripts/conformance.mjs`](scripts/conformance.mjs) | Runs any processor over the conformance suite |
| [`scripts/merge-parts.mjs`](scripts/merge-parts.mjs) | Merges a root file with its parts; CI uses it to check the split example |

The tools (the checker, the `teml` command, the `<teml-board>` web component and the viewer) moved to their own repository, [TEML-Org/teml-tools](https://github.com/TEML-Org/teml-tools), on 2026-10-05. The viewer is at [tools.teml.org](https://tools.teml.org/), and the boards they draw are at [teml.org/demos](https://teml.org/demos/).

### Editor support

Add this line to the top of a compliant `.teml.yaml` file to get autocomplete and validation in VS Code (Red Hat YAML extension) and other editors that use yaml-language-server:

```yaml
# yaml-language-server: $schema=https://teml.org/schema/teml-beta-001.schema.json
```

## Contributing

Fixes are welcome as pull requests. A change to the language starts with an issue that describes a concrete need; see [CONTRIBUTING.md](CONTRIBUTING.md).

## History

2026/11/29: `v-beta-001`, the first beta version. The language is the same as `v-alpha-003`; from now on a published version receives corrections only, breaking changes are rare and come with migration steps, and error and warning codes keep their meaning.

2026/10/18: Slices can give a screen its own `wireframe`, so a board can show each screen as it looks in that slice.

2026/10/06: `v-alpha-003` adds parts: a root file's `include` lists the other files of a model.

2026/10/04: Draft `v-alpha-003`: a smaller language. References are plain names (no YAML anchors or aliases), one name per type, one `events` list per slice, and `automations` that always work from a to-do view.

2026/10/02: Draft `v-alpha-002`: actors and screens, view slices, and external systems.

2026/10/01: First draft of the `v-alpha-001` spec, aligned with teml.org, plus a JSON Schema and examples.

2025/01/07: We are just at the very beginning stages of defining this spec. If you would like to help, your contributions will be appreciated.

2024/12/29: started this repo and project
