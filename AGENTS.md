# AGENTS.md

This repo is `vertical-slice-architecture`: An architectural approach to build modular, maintainable, and feature-oriented systems..
Scaffolded with `@adbayb/stack`; workflow scripts delegate to the `stack` binary.

> Extend any section below as rules emerge.

## Project overview

- `vertical-slice-architecture`: An architectural approach to build modular, maintainable, and feature-oriented systems..
- Repository: `git@github.com:adbayb/vertical-slice-architecture.git` (`adbayb/vertical-slice-architecture`).
- `vertical-slice-architecture/`: publishable package (`src/index.ts`; colocated `src/*.test.ts` via vitest; `exports` point to `dist/**`; built with quickbundle).
- `vertical-slice-architecture/src/modules/<module>/`: business areas (singular noun) holding feature slices (verb phrase, such as `toggle-bookmark`) and entity slices (singular noun, such as `product`). Import a slice or a module only through its `index.ts`. Read the module `README.md` before changing a module, and update it when its slices, public surface, or rules change.
- `vertical-slice-architecture/src/hosts/web/`: composition root for the runnable catalog showcase; it is not exported from the package.
- Root configs: `oxfmt.config.ts` re-exports the `@adbayb/stack` preset; `oxlint.config.ts` extends it with the import boundaries between modules and slices (register new modules and entity slices in `ENTITY_SLICES`); `tsconfig.json` extends the shared preset; `turbo.json` is local. Extend, don't replace.
- Workspace: `vertical-slice-architecture` (`pnpm-workspace.yaml`, `saveExact`). Add nested `AGENTS.md` for package-specific rules; nearest wins.

## Instruction precedence

`AGENTS.md` applies to its subtree; nearest wins on conflicts. Repo rules override skill defaults; each skill owns its internal precedence.

## Bootstrap

- Match `devEngines` in root `package.json` (Node, pnpm) before running anything.
- `stack create` already runs `pnpm install` and `stack install`; when cloning instead, run `pnpm install --frozen-lockfile` (its lifecycle runs `stack install`).
- `stack install` writes `.git/hooks/pre-commit` (`stack fix` on staged files, then `git add -A`) and `commit-msg` (`stack check --filter commit`). Re-run if missing.

## Commands

Root scripts are thin wrappers; use them, not raw tools.

- `pnpm build` -> `stack build`: cached turbo build to `dist/**` via quickbundle.
- `pnpm check` -> `stack check`: build + dependency/template/format/code checks; commit checks are separate (`--filter commit` or hook).
- `pnpm fix` -> `stack fix`: cached build, then oxlint + oxfmt autofix.
- `pnpm test` -> `stack test`: turbo tests, build first.
- `pnpm start` / `pnpm watch`: turbo start/watch runs (package-defined).
- `pnpm migrate` -> `stack migrate`: bumps `@adbayb/stack` to latest, then 3-way merges its template changes; resolve conflict markers, keep intentional local edits.
- `pnpm clean` -> `stack clean`: removes git-ignored files and `node_modules/.cache`; keeps installed dependencies/`.env*`; never hand-delete `dist/`.
- `pnpm release:changelog` adds a changeset; `release:{version,snapshot,publish}` run only in `.github/workflows/continuous-delivery.yml`.

Focused: `pnpm check --filter <code|formatting> [files...]` (files only apply to these filters), `pnpm check --filter <dependency|template|commit>`, `pnpm fix [files...]`, `pnpm --filter <package> test`. CI: install -> build -> check -> test.

### Testing

- Use Vitest with its `expect` assertions and `vi` mocking APIs.
- Run `pnpm check` and `pnpm test` before finishing; fix regressions, report pre-existing failures.
- Test design and baseline handling: `software-design` reference `testing-refactoring.md`.

## Code style guidelines

Use `pnpm fix` for formatting and lint autofixes; never hand-format.

Name files/folders in kebab-case unless tooling-mandated (`README.md`).

Design/style defaults: the `software-design` skill (SKILL.md + references). Load the repo copy when present; otherwise ask before installing it (`pnpm dlx skills add adbayb/stack --skill software-design -g`). Add repo-specific rules here; if it cannot load, follow local conventions and ask before structural changes.

## Security considerations

- Never commit secrets; use env vars, keep `.env*` ignored, and never log/print them.
- Code-level security rules: `software-design` reference `security.md`.
- Pin devDependencies exactly (`saveExact`, `workspace:*` locally); use caret for `dependencies` and `peerDependencies` (`workspace:^` for local deps); peer ranges stay explicit. `stack check` enforces; review Renovate.

## PR instructions

- Conventional Commits for PR titles and commits (commitlint + hooks).
- Before review: required checks green; changeset for non-internal changes (`pnpm release:changelog`).
- Do not commit, push, force-push, or publish unless asked; preserve unrelated worktree edits.
