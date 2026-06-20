# Benchmark results — behavioral tier (adversarial)

Each skill was handed to a **fresh-context agent on a different model than the author**
(writer ≠ reviewer), instructed to apply the skill to a representative task and to *try to
break it* — reward substance, punish fluff. Verbatim-ish verdicts below.

The behavioral prompt template (reusable):

> You are an adversarial, honest skill evaluator. Read `<skill>`. Pick a representative task it
> claims to help with, apply it, and judge: (1) claims clear? (2) actionable or vague? (3) does
> it deliver on the task — cite lines? (4) what's missing/wrong/over-claimed? Return
> VERDICT / SCORE(0-100) / STRENGTHS / WEAKNESSES / CLAIMS_HOLD. Find failures, don't praise.

---

## design-master — PASS · 88
- **Strengths:** the anti-slop checklist names exact failure patterns an agent can check
  mechanically; the build recipe has real sequential discipline (lock tokens before layout);
  paste-ready token blocks (type/color/shadow/motion).
- **Weaknesses:** component-layout section says what to avoid but gives no structural code for the
  positive alternatives; a `picsum.photos` placeholder contradicts its own "real image" rule;
  the philosophy intro is mostly vibe.
- **Claims hold:** partly — "concrete & copyable" holds for type/color/motion, weaker for layout
  composition and icon/image integration.

## seo-master — PASS · 87
- **Strengths:** concrete thresholds everywhere (LCP<2.5s / INP<200ms / CLS<0.1, title 50–60,
  meta 130–160, image-size gates, density 0.5–1.5%); ordered runbook with a per-step verify and a
  CRITICAL-open gate; fan-out agent table with writer≠reviewer.
- **Weaknesses:** verify step degrades silently to static analysis when the target is a local repo
  with no live URL; "134–167 words" GEO precision is stated as fact with no source; no branching
  for JS-rendered SPAs.
- **Claims hold:** partly — orchestration/thresholds/schema accurate; GEO precision over-claimed.

## loop-engineering — PARTIAL · 62
- **Strengths:** the 4-condition test is concrete and complete; the tool-routing table is a real
  decision (daily cadence → cloud cron); explicit budget/HALT against unbounded loops.
- **Weaknesses:** the action+verify step is never grounded (no "how to observe" guidance);
  open-ended monitoring loops have no natural done-state and the skill doesn't address that.
- **Judge error (corrected):** the judge called `ScheduleWakeup` "fabricated"; it is a real harness
  tool absent from the judge's sandbox. Not a skill defect.
- **Claims hold:** partly — sound for finite-goal loops, weaker for open-ended monitoring.

## reverse-engineer — PASS · 82
- **Strengths:** per-target routing table names exact capture + rebuild + compare tools; the binary
  branch is genuinely actionable (real `checksec`/`r2`/gdb/Frida/angr usage); the authorized-use
  gate is precise and non-preachy (DRM/cheating/piracy explicitly refused).
- **Weaknesses:** 536 lines is partly padded (learning path + sub-skill index belong in a README);
  the web-clone path is tightly coupled to other skills with no graceful degradation if they're
  absent.
- **Claims hold:** partly — both web-clone and CTF paths are actionable, but the "conductor" claim
  overstates independence.

## skill-composer — PARTIAL · 68
- **Strengths:** the worked example is genuinely concrete (names exact skills, parallel vs
  sequential, a specific conflict resolution); the de-dup/richness rule is sound; guardrails are
  enforceable (cap 4–6 workers, marginal-skill stop, HALT budget, mandatory verify).
- **Weaknesses:** "infinite skills at once" over-claims and contradicts its own 4–6 cap; overlap
  with `skill-router` lacks a clean tiebreaker; the merge step has no decision logic for multi-
  conflict scenarios.
- **Claims hold:** partly — decompose→match→compose is procedural; "infinite" is marketing its own
  guardrails walk back.

## grunt — PASS · 87
- **Strengths:** the offload-vs-keep table maps both test tasks unambiguously; every cited CLI
  command (`run`/`map`/`pipe`/`doctor`/`status`) exists verbatim in the actual CLI; the
  `--self-check` / exit-3 escalation claim is fully backed by the code.
- **Weaknesses:** **(fixed)** the skill cited the wrong CLI path; the `map -- file1 file2` example
  sends literal filenames, not file contents (use the `-f glob` form); `--system` flag undocumented.
- **Claims hold:** yes — routing, commands, and escalation all verified accurate.

---

## What was fixed after this run
- `grunt`: corrected the CLI path (`~/.claude/tools/grunt` → `~/tools/grunt`).
- `loop-engineering` + `design-master`: added missing `risk:` field.
- `design-master`, `reverse-engineer`: replaced decorative emoji with standard glyphs.

Deeper gaps (layout code, GEO sourcing, observe-step grounding, merge logic, padding) are left
documented above rather than silently patched.
