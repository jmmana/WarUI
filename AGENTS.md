# WarUI agent and contributor instructions

Read README.md, docs/planning/foundation-policy.md, docs/planning/backlog-index.md and the relevant issue. Inspect existing PRs; PR #1 contains a complementary governance proposal.

- English for repository documentation, issues and commits.
- Apache 2.0, no premium tiers, no required telemetry or mandatory AI.
- Technology stack is decided in [ADR-001](https://github.com/jmmana/warui/issues/212) (accepted 2026-11-30): TypeScript strict; framework-free core in `@warlockcode/warui-core`; Lit Web Components in `@warlockcode/warui`; wrappers for React, Angular and Vue generated from the Custom Elements Manifest; Blazor wrapper `WarUI.Blazor` in C#. Changing the stack requires a new ADR.
- Implementation is approved for the foundation issues #213–#218, in dependency order. Component work is approved for every epic now: the WarButton pilot (#218) no longer gates other components, and the maintainer (jmmana) approves gate G4 for all component epics, so the "blocked until G4" and "no production code before G4" lines in epics no longer apply. Work from each epic's child issues, one PR per area.
- Publishing to npm, NuGet.org or PyPI requires release gate G6 (#175). Use dry runs only.
- Link changes to issues; record scope, acceptance criteria, dependencies, evidence and risks. Agents cannot approve gates.
- WarGrid minimum reference is UI-Grid (#40); independently author implementation and documentation.
- Every supported capability requires tested examples and live documentation (#41).
- Use branches and reviewed PRs; never auto-merge or fabricate benchmarks, tests or bugs.
- At handoff record actual validation, limitations and remaining tasks.
