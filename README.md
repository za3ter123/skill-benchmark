# skill-benchmark

An honest, reproducible benchmark for **Claude Code skills**. A skill is just a markdown
instruction file — it's easy to write one that *looks* authoritative and does nothing.
This separates skills that measurably help from skills that are vibes.

Two tiers:

1. **Deterministic validator** (`validate.js`) — objective structural/quality checks per skill:
   valid frontmatter, `name` matches directory, a real description with trigger phrases, size
   within bounds, body present, `risk:` declared, no decorative emoji, and `[[wikilinks]]` that
   resolve. Emits PASS / WARN / FAIL + a score. No dependencies, runs anywhere.
2. **Adversarial behavioral judges** — a fresh-context agent (a *different model* than the one
   that wrote the skill — writer ≠ reviewer) is told to **try to break** each skill: apply it to
   a representative task and report where it fails or over-claims. No praise, no glaze.

## Run it on your own skills

```sh
node validate.js <path-to-skills-dir> [name1 name2 ...]
```

Each skill is `<dir>/<name>/SKILL.md`. Writes `results.json` + `RESULTS.md`. The behavioral
tier is a prompt template (see `BEHAVIORAL.md`) you run per skill with your agent of choice.

## First run — 6 skills built in a single session

| Skill | Deterministic | Behavioral (adversarial) |
| --- | --- | --- |
| `design-master` | 100% | PASS · 88 |
| `seo-master` | 100% | PASS · 87 |
| `loop-engineering` | 95% | PARTIAL · 62 |
| `reverse-engineer` | 100% | PASS · 82 |
| `skill-composer` | 100% | PARTIAL · 68 |
| `grunt` | 100% | PASS · 87 |

**It worked — it caught real bugs** (this is the whole point):

- `grunt` pointed at the wrong CLI path (`~/.claude/tools/...` vs the real `~/tools/...`) — it
  would have failed to invoke the tool.
- Two skills were missing a `risk:` field.
- Decorative emoji in two skills (against a strict no-emoji rule).
- `skill-composer`'s "infinite skills" headline contradicted its own 4–6 concurrency cap.

The cheap, real ones were fixed and the deterministic tier re-run (now 5×100% + 1×95%). The
**deeper honest gaps** found by the behavioral judges — vague layout-composition guidance in
`design-master`, invented GEO word-count precision in `seo-master`, no grounded "how to observe"
step in `loop-engineering`, an under-specified merge step in `skill-composer`, 536 lines of
partial padding in `reverse-engineer` — are **logged in `BEHAVIORAL.md`, not hidden.**

## Honesty note

Even the adversarial judges aren't infallible. One called a **real** harness tool
(`ScheduleWakeup`) "fabricated" because its sandbox didn't expose it — a false-positive, cross-
checked and corrected. A benchmark that hides its own failure modes *is* the thing it's built to
catch, so this one names them.

## License

MIT
