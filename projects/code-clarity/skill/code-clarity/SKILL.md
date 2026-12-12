# Code Clarity (adapted)

Source: Adapted from Lakr233's `code-clarity` skill, https://github.com/Lakr233/code-clarity (commit `a0d5802`, reviewed 2026-12-12), licensed under the MIT License; see `LICENSE` in this folder. The files under `references/` are the upstream reference texts, kept as study material. This `SKILL.md` is an adapted version in Muse custom-skill form: it keeps the upstream core (concept inventory, ownership, deletion pass) and adds reader-profile calibration, a research/experiment exception, Python notes, and narrower trigger conditions, per the user's direction on 2026-12-12.

## When to use

Use this skill only when the user explicitly asks for a code review, a readability/clarity pass, or a refactor whose goal is reducing complexity while preserving behavior. Do not apply it silently to ordinary feature work, bug fixes, or throwaway scripts; at most, let its naming and ownership instincts inform code you write anyway.

## First: name the reader

"Readable" depends on who reads. Before reviewing or refactoring, state which reader profile the code serves, inferred from context (ask only when the choice would change the outcome):

- **Experienced maintainer** — fluent in the language, domain, and this repository. Optimize for global compressibility: few concepts, few states, one owner per behavior, idioms read as single chunks. This is the upstream skill's home ground; apply the full method below.
- **Beginner or domain newcomer** — learning the language, domain, or codebase. Optimize for local explicitness: intermediate variables that name each step, familiar constructs over clever idioms, linear top-to-bottom traceability, comments that explain both why and (briefly) how, and diagnostic distinctions kept visible. Concept reduction still helps, but never at the cost of hiding the steps the reader is trying to learn. Avoid scope-proportional short names, dense comprehensions/chaining, and abstraction jumps that force the reader to hold several files in mind.
- **Public API consumer** — reads signatures, errors, and examples, not internals. Optimize for a small, honest surface: precise names, distinct documented errors where callers must react differently, and examples that show the normal path. Internal concept reduction must not collapse distinctions the consumer needs.
- **Research / experiment code** — the reader (often the author, weeks later) needs inspectability and reproducibility. Explicit intermediate state, stored derived values, shape/dtype/unit annotations, seeds and config captured in one place, and separately logged failure modes are features, not clutter. Apply concept reduction only to code that has graduated into a maintained pipeline or library.

When profiles conflict (e.g. a library with beginner users and expert maintainers), keep internals maintainer-clear and the surface beginner-clear, and say so in the review.

## Core method (maintainer profile)

Optimize for the amount of code and state a maintainer must understand, not for the apparent completeness of each local branch.

1. **Establish the real contract.** Read repository instructions and representative surrounding code first. State the invariant, the normal successful path, the failures that need different recovery, the already-authoritative facts, and the scope/non-goals. Start from the abstraction that owns the behavior, not from the line mentioned in feedback.
2. **Inventory concepts, not lines.** Each stored property, enum case, flag, sentinel/error type, public method, branch, wrapper, type, and test seam is a cost. For each ask: can it be derived from authoritative facts? Does a caller behave differently because it exists? Can it stay private to its owner? Can it fold into an existing path or type? Would deleting it make a real supported scenario ambiguous or unsafe? If the last answer is no, delete or avoid it.
3. **Collapse failures by recovery behavior.** If several failures produce the same return, fallback, or caller action, use one path; keep diagnostic detail in logs, not in control state. (Beginner, public-API, and research profiles may keep distinctions for learning, contract, or diagnosis — see above.)
4. **Choose the smallest honest representation.** Derive instead of storing duplicates; boolean for one independent yes/no fact; enum/discriminated union only for mutually exclusive states with exhaustive consumers; value types for data, reference/lifecycle types only when identity or ownership matters. Closed modeling that removes no invalid combination is ceremony.
5. **One path, one owner.** Prefer one parameterized implementation over parallel mode-specific ones when mechanics match. Decisions in the calling layer, mechanics in the owning type. Do not export raw fields for every caller to reconstruct the same predicate. Keep the happy path flat; extract a function when it names a coherent operation or hides a lower abstraction level, not to reduce line count.
6. **Test behavior classes, not implementation inventory.** Protect externally distinct outcomes and dangerous boundaries; do not write one test per private branch that converges on the same fallback. If every fake gains a no-op method after an interface change, reconsider the interface first.
7. **Deletion pass after correctness.** Reread the whole changed context, then ask what can now be computed, folded, or removed: forwarding wrappers, branches protecting unsupported scenarios, comments narrating code instead of rationale, tests asserting choreography instead of behavior, compatibility paths with no consumer. Delete first; rename or document what remains.

### Decision gates

- **Store state** only when it is needed beyond the current computation, cannot be derived from one authoritative source, has one clear owner for writes/transitions, and a reader needs the stored distinction.
- **Add an error type/code** only when a caller identifies it structurally, takes a distinct action, the distinction is stable API surface, and diagnostic text alone is insufficient.
- **Add a branch** only when the condition can occur for valid inputs, is detectable with facts at hand, the response differs from existing paths, it improves correctness or observable behavior, and it can be verified proportionally to its risk.
- **Add an abstraction** only when it hides more complexity than it exposes. Shallow wrappers and speculative protocols increase cognitive load.

### Anti-ceremony guardrails (keep these)

- Do not enum-ify every finite set; do not split functions/files merely for line counts or one-type-per-file.
- Do not force early returns where branches are genuinely equal in importance.
- Infer and preserve repository-local conventions (naming vocabulary, file splits, comment tone) unless they cause real bugs or serious maintenance cost. Clarity is partly local: a change is clear when it reads like the surrounding good code.
- Mechanical style belongs to a formatter and committed config, not to hand-wrapping. Keep a complete statement on one line when it remains locally readable; prefer a generous width target (around 120) over fragmenting calls to fit 80 columns.

## Python notes (added in adaptation)

- Prefer explicit intermediate variables with domain names over nested comprehensions or chained calls when the reader must follow data transformations; a comprehension is fine when it is a single obvious map/filter.
- Use `dataclass` (often `frozen=True`) for structured values that travel together; `TypedDict` at JSON/dict boundaries; plain dicts for genuinely dynamic data. Do not build a class hierarchy where a function plus a dataclass suffices.
- Use `Enum` for mutually exclusive states consumers switch on; keep independent facts as separate booleans. `match` is for structural cases, not a replacement for simple `if`.
- Exceptions: define a small hierarchy only where callers catch differently; otherwise raise/wrap standard exceptions with context. Never swallow exceptions silently; `contextlib.suppress` only for named, expected cases.
- Type hints at boundaries (public functions, dataclass fields, return types); do not annotate every local. `pathlib` over string path surgery; context managers for resources; generators when streaming genuinely helps, lists when the reader needs to inspect or reuse.
- ML/research code: annotate tensor/array shapes, dtypes, and units in names or comments; keep preprocessing steps inspectable; one config object/dict as the source of truth for hyperparameters and seeds.

## References (upstream, maintainer-oriented)

Load only the relevant one, and read it through the reader profile chosen above — the references assume an experienced maintainer:

- `references/naming-conventions.md` — intention-revealing names, boolean naming, scope-proportional naming
- `references/early-return.md` — guard clauses, and when not to use them
- `references/function-design.md` — one coherent contract, parameters, side effects
- `references/abstraction-levels.md` — step-down rule, level violations
- `references/class-struct-design.md` — coherent ownership, coupling/cohesion (Swift-leaning)
- `references/file-organization.md` — cohesive files, named constants
- `references/formatting-consistency.md` — formatter-owned style, line width
- `references/repository-conventions.md` — local clarity principle
- `references/testing-and-seams.md` — seams only where behavior varies, fakes over mocks
- `references/typescript-and-electron.md` — TS modeling, Electron trust boundaries
- `references/objective-c.md` — Objective-C ownership and formatting

## Review output

Lead with the reader profile and concrete findings. For a large or feedback-driven diff, classify each finding:

| Verdict | Meaning |
|---|---|
| Delete | No distinct supported behavior depends on it |
| Derive | Existing authoritative facts already determine it |
| Fold | It shares ownership or recovery behavior with an existing path |
| Keep | It protects a real boundary and changes behavior (or, in beginner/research profiles, it carries learning, diagnostic, or reproducibility value) |
| Prove | Plausible, but evidence is required before paying permanent complexity |

Cite the owning code and explain the behavior change, not just the style preference. Do not use a clarity score as a substitute for evidence. The result should make it easy to answer: where is the one authoritative state, which failures actually change recovery, which module owns each transition, and what can be deleted without changing observable behavior?
