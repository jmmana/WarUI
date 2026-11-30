# Architecture decision records

ADRs capture significant architecture decisions, including decisions to defer. They document reasoning and consequences; they are not implementation instructions by themselves.

## Statuses

- **Proposed** — written for discussion; not approved.
- **Under Review** — actively reviewed; not approved.
- **Accepted** — explicitly approved under the governance process.
- **Rejected** — reviewed and declined, with rationale.
- **Superseded** — replaced by a later ADR.
- **Deprecated** — no longer recommended, but not necessarily replaced.

## Process

Create one ADR for a coherent decision, use the [template](template.md), link it to roadmap epics/issues and related ADRs, and identify an owner and reviewers. Preserve the alternatives, evidence, trade-offs, risks, and validation criteria. A Proposed or Under Review ADR cannot authorize implementation. Maintainers must confirm the decision authority and approval evidence in governance before any ADR is marked Accepted. Update the register and link a superseding ADR rather than rewriting the history of an accepted decision.

## Decision register

All entries below are **Proposed** discovery topics and make no technical selection:

| ADR | Topic | Related epics | Current status |
|---|---|---|---|
| ADR-0001 | Framework interoperability and component composition | EPIC-004, 015–018 | Proposed |
| ADR-0002 | Core engine, rendering, and headless boundaries | EPIC-004, 007 | Proposed |
| ADR-0003 | Public API, state, events, and extension model | EPIC-004, 006–007 | Proposed |
| ADR-0004 | Blazor interoperability model | EPIC-004, 017 | Proposed |
| ADR-0005 | Data processing, virtualization, and optional acceleration | EPIC-004, 009–010, 014, 019 | Proposed |
| ADR-0006 | Accessibility, security, and resource ownership principles | EPIC-004–005, 020 | Proposed |
| ADR-0007 | Theming, styling, and internationalization boundaries | EPIC-004, 008 | Proposed |
| ADR-0008 | Packaging, dependency, and distribution strategy | EPIC-004–006, 022 | Proposed |
| ADR-0009 | Testing, browser/framework support, and compatibility policy | EPIC-004–005, 019–020 | Proposed |
| ADR-0010 | Versioning, public API stability, and deprecation policy | EPIC-005–006, 022 | Proposed |

The register is a planning list only. ADR files are created when a decision owner is assigned and investigation begins; no entry is accepted by this list.
