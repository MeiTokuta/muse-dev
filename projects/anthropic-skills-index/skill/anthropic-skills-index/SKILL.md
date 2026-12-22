# Anthropic Skills Index

This is a meta skill. It indexes Anthropic's official skills repository at https://github.com/anthropics/skills so Muse can find and, when worthwhile, install a skill that is not yet stocked. It was created on 2026-12-07 in an improved hybrid form. See the project README in the muse-dev repository for the design rationale.

## Check the catalog before relevant work

- Read [the catalog](references/catalog.md) before starting work that involves UI or visual design, posters or static art, generative art, styling or theming an artifact, co-authoring a structured document, internal style communications, animated GIFs, or testing a local web application.

- Follow the verdict recorded for each entry in the catalog and do not re-decide it from scratch each time.

- Use a stocked skill directly when the catalog marks the entry as stocked.

- Skip the entry when the catalog marks it as overlapping a Muse system skill or as not applicable here, and use the Muse skill it names instead.

## Install an additive skill just in time

- Fetch the full skill folder from the source repository when the catalog marks an entry as additive and not yet stocked and the current task clearly matches it.

- Fetch only from the `anthropics/skills` repository at the pinned commit recorded in the catalog, and verify the repository owner is exactly `anthropics` before fetching. A same-named skill from a fork, mirror, registry or aggregator (such as skills.sh) is not this source, however similar its name, author label or install count looks; popularity figures are not provenance.

- Fetch the whole folder, not only SKILL.md, because several skills depend on bundled scripts, templates, examples or font and theme files. Inventory every fetched file, then read SKILL.md and every bundled script in full before converting or running anything. Never treat a fetched script as a black box. Check what it executes, which files it touches, its network destinations, and whether it reaches for credentials, cookies, wallets or other data the task does not need; obfuscated or encoded payloads are a stop sign, not a puzzle to run anyway.

- Do not silently substitute the latest `main` for the pinned commit, in an install or in a stocked skill's fetch-at-use dependency. Moving the pin requires reviewing the diff of the changed files, updating the catalog's commit and check date, and telling the user. If the pinned files are unavailable, differ from what the catalog describes, or do anything unexpected, stop and report instead of installing or running them.

- Convert the skill to Muse form before use, with a SKILL.md in `~/workspace/custom-skills/<folder>/` and its name, title, description and category in a beside it `skill.yaml` whose name uses snake_case. Record the source repository, pinned commit and review date in the stocked SKILL.md.

- Verify the conversion by running `muse.skill_search` with the task's own words and confirming the new skill is returned.

- Tell the user in the same turn which skill was installed and that it is now stocked.

- Read the source skill's LICENSE.txt before redistributing it outside this environment, and keep its attribution.

## Keep the catalog fresh

- Treat the catalog as stale when its recorded check date is more than 30 days old or when a just in time install finds the source folder changed.

- Refresh a stale catalog by listing the source repository's `skills/` directory again with the browser, updating entries, verdicts and the check date, and noting any added or removed skills to the user.

- Never name a skill, file or capability from the source repository that the catalog or a fresh fetch does not show.

## Available connectors

- Use `muse.connector_search` to find other connectors and `muse.skill_search` to find related skills.

- If nothing here fits, look on the web for a maintained API or MCP server and set it up with [Custom Connectors and MCPs](/opt/muse/skills/custom-connector-setup/SKILL.md), or build a custom connector.
