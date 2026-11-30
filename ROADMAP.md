# Roadmap and proposed backlog

**Status: proposed.** This roadmap organizes discovery and planning; it is not a delivery commitment. Dates, release numbers, prioritization, and staffing are not yet approved. Every work item should link to its epic, roadmap objective, and applicable ADR(s).

## Work hierarchy

**Initiative → Epic → Feature → Issue → Subtask**

An Initiative groups outcomes; an Epic delivers a coherent roadmap objective; a Feature describes user-visible or technical capability; an Issue is actionable work; a Subtask is a bounded part of an issue. Parent-child links express hierarchy. Dependencies are separate links and do not imply parentage. Each item records its identifier, status, priority, owner (when known), acceptance criteria, dependencies, risks, testing/documentation expectations, and related ADRs. See [work-item templates](docs/planning/work-item-templates.md) and [GitHub setup proposal](docs/planning/github-project.md).

## Initiatives

| Initiative | Outcome | Epics |
|---|---|---|
| I-001: Foundation and discovery | Establish approved governance, product direction, requirements, and validated architecture before implementation. | EPIC-001–006 |
| I-002: Product platform | Build an approved engine, design system, and data-processing capabilities after gates pass. | EPIC-007–009 |
| I-003: Initial component portfolio | Deliver the proposed components only after product and architecture approval. | EPIC-010–014 |
| I-004: Framework reach and quality | Validate integrations, performance, accessibility, and security. | EPIC-015–020 |
| I-005: Adoption and future research | Prepare learning and release channels and evaluate future research capabilities. | EPIC-021–023 |

## Epic catalog

All implementation epics below are **Blocked pending applicable quality gates and accepted ADRs**. These entries are high-level only; do not create detailed implementation plans before architecture approval. Dependencies describe likely prerequisites, not selected designs.

| Epic | Objective and proposed scope | Dependencies | Preliminary acceptance criteria |
|---|---|---|---|
| EPIC-001: Project Governance and Repository Foundation | Establish governance, contribution, conduct, security, and documentation foundation. | None | Policies reviewed; maintainers, decision authority, and private contacts confirmed; repository setup documented. |
| EPIC-002: Product Vision and Requirements | Validate vision, audience, use cases, scope, requirements, success measures, and release strategy. | EPIC-001 | Product scope and requirements reviewed and approved; out-of-scope items explicit. |
| EPIC-003: Market and Competitive Research | Research user needs, alternatives, positioning, licensing, and differentiation with cited evidence. | EPIC-002 | Research is sourced, balanced, and informs product decisions without unsupported claims. |
| EPIC-004: Architecture Discovery and Validation | Compare alternatives and validate interoperability, risks, and critical architecture assumptions. | EPIC-002, EPIC-003 | Relevant ADRs accepted; proof-of-concept questions and results documented; no candidate treated as adopted without approval. |
| EPIC-005: Engineering Standards and Quality Strategy | Define contribution, testing, security, accessibility, compatibility, release, and maintenance standards. | EPIC-001, EPIC-004 | Quality strategy reviewed; measurable gates and responsibilities approved. |
| EPIC-006: Developer Experience and Public API Design | Discover installation, learning, API consistency, and contributor experience requirements. | EPIC-002, EPIC-004, EPIC-005 | API principles and developer workflows reviewed and approved; no implementation implied. |
| EPIC-007: Core Engine | Deliver shared capabilities if architecture approves a framework-independent core. | EPIC-004–006 | Only architecture-approved scope is delivered; quality and compatibility criteria pass. |
| EPIC-008: Design System and Theming | Establish consistent visual foundations and theming capabilities. | EPIC-002, EPIC-004–006 | Approved design and accessibility requirements pass across supported integrations. |
| EPIC-009: Data Processing Engine | Provide data processing capabilities needed by planned data-oriented components. | EPIC-004–007 | Approved data requirements, correctness, performance, and security criteria pass. |
| EPIC-010: WarGrid | Deliver the proposed data-grid capability. | EPIC-007–009, EPIC-015–018, EPIC-020 | Product scope and API approved; documented acceptance, accessibility, security, integration, and performance criteria pass. |
| EPIC-011: WarComboBox | Deliver the proposed combo-box capability. | EPIC-007, EPIC-008, EPIC-015–018, EPIC-020 | Product scope and API approved; documented acceptance, accessibility, security, and integration criteria pass. |
| EPIC-012: WarCheckbox | Deliver the proposed checkbox capability. | EPIC-007, EPIC-008, EPIC-015–018, EPIC-020 | Product scope and API approved; documented acceptance, accessibility, security, and integration criteria pass. |
| EPIC-013: WarImageViewer | Deliver the proposed image-viewing capability. | EPIC-007, EPIC-008, EPIC-015–018, EPIC-020 | Product scope and API approved; documented acceptance, accessibility, security, and integration criteria pass. |
| EPIC-014: WarQueryBuilder | Deliver the proposed query-building capability. | EPIC-007, EPIC-009, EPIC-015–018, EPIC-020 | Product scope and API approved; documented acceptance, security, integration, and performance criteria pass. |
| EPIC-015: React Integration | Evaluate and deliver a React integration if selected through architecture review. | EPIC-004–008 | Integration requirements and support policy approved; compatibility and quality criteria pass. |
| EPIC-016: Angular Integration | Evaluate and deliver an Angular integration if selected through architecture review. | EPIC-004–008 | Integration requirements and support policy approved; compatibility and quality criteria pass. |
| EPIC-017: Blazor Integration | Evaluate and deliver a Blazor integration if selected through architecture review. | EPIC-004–008 | Interoperability requirements and support policy approved; compatibility and quality criteria pass. |
| EPIC-018: Vanilla JavaScript and TypeScript Integration | Evaluate and deliver direct JavaScript/TypeScript usage if selected through architecture review. | EPIC-004–008 | Integration requirements and support policy approved; compatibility and quality criteria pass. |
| EPIC-019: Performance and Benchmarking | Define targets and establish evidence for performance and resource use. | EPIC-002, EPIC-004–009 | Representative workloads, baselines, budgets, and regression process approved and measured. |
| EPIC-020: Accessibility and Security | Define and validate accessibility, threat management, and secure development requirements. | EPIC-002, EPIC-004–006 | Review criteria, ownership, and release gates approved and demonstrably met. |
| EPIC-021: Documentation Website and Playground | Evaluate and provide public learning and demonstration facilities. | EPIC-002, EPIC-004–006 | Content, accessibility, maintenance, and hosting requirements approved; user tasks validated. |
| EPIC-022: Open-Source Community and Release Management | Establish community operations, support policy, versioning, and release practices. | EPIC-001, EPIC-005, EPIC-006 | Ownership, support, release, compatibility, and disclosure policies approved. |
| EPIC-023: Future AI and Research Capabilities | Evaluate optional research capabilities without committing to AI functionality. | EPIC-002–006, EPIC-020 | Use cases, privacy, security, cost, and value assessed; proceed only with explicit approval. |

## Actionable discovery backlog

The following are proposed issues, not GitHub issues verified as created. “Subtasks” are suggested child issues. All work is linked to its epic; use the standard work-item template for details. Keep status **Backlog** until a maintainer confirms ownership and readiness.

### EPIC-001 — Project Governance and Repository Foundation

- **E001-01 — Confirm maintainers and decision authority.** Deliverable: named maintainers, decision scope, ADR approval path, and escalation process. Subtasks: propose role model; confirm appointments; document review and appeal path.
- **E001-02 — Approve governance and community policies.** Deliverable: reviewed governance, contribution, conduct, and security policies. Subtasks: review policy gaps; confirm private conduct/security contacts; approve and publish policies.
- **E001-03 — Configure repository collaboration controls.** Deliverable: documented and verified branch protections, issue settings, and contribution permissions. Subtasks: inventory repository settings; agree review requirements; apply and verify settings (only by authorized maintainers).
- **E001-04 — Confirm licensing and contribution handling.** Deliverable: maintainers' documented decision on contribution licensing and any trademark/CLA needs. Subtasks: verify license intent; review contribution implications; publish approved policy.

### EPIC-002 — Product Vision and Requirements

- **E002-01 — Validate target users and priority problems.** Subtasks: identify user segments; gather evidence/interviews; map pain points and unmet needs; review findings.
- **E002-02 — Define initial product scope and exclusions.** Subtasks: assess the five proposed components; define capability boundaries; document non-goals and assumptions; obtain product approval.
- **E002-03 — Elicit functional and non-functional requirements.** Subtasks: collect use cases; define accessibility, security, compatibility, performance, and localization requirements; prioritize and trace requirements to epics.
- **E002-04 — Define success measures and initial release strategy.** Subtasks: propose measurable adoption, quality, and community indicators; compare release strategies; record approval dependencies and open questions.
- **E002-05 — Approve product definition.** Subtasks: circulate vision and requirements; resolve feedback; record scope approval and review date.

### EPIC-003 — Market and Competitive Research

- **E003-01 — Define research questions and comparison method.** Subtasks: agree user-centered criteria; define evidence freshness and citation format; identify bias and licensing risks.
- **E003-02 — Research user alternatives and unmet needs.** Subtasks: gather primary/secondary evidence; compare relevant open-source and commercial options; document user needs without copying proprietary material.
- **E003-03 — Assess product positioning and differentiation.** Subtasks: compare support models and ecosystem reach; assess feasibility; recommend differentiators; review against product scope.
- **E003-04 — Publish research findings and recommendation.** Subtasks: peer review sources; record limitations; link findings to product requirements and ADRs.

### EPIC-004 — Architecture Discovery and Validation

- **E004-01 — Define architecture evaluation criteria.** Subtasks: capture requirements and constraints; define interoperability, maintainability, accessibility, security, performance, and lifecycle criteria; agree weighting and evidence rules.
- **E004-02 — Compare component composition approaches.** Subtasks: research Web Components, headless architecture, and framework-specific approaches; identify compatibility and ownership trade-offs; draft ADR.
- **E004-03 — Compare core/rendering and framework interoperability models.** Subtasks: identify separation options; assess React, Angular, vanilla, and Blazor integration questions; specify proof-of-concept scope without implementing production code.
- **E004-04 — Research Blazor interoperability.** Subtasks: identify interop boundaries and lifecycle constraints; compare alternatives; record unknowns and validation criteria.
- **E004-05 — Evaluate state, event, public API, and plugin design.** Subtasks: capture cross-framework consistency needs; compare alternatives; document risks and API evolution questions.
- **E004-06 — Evaluate data, virtualization, and worker/WASM candidates.** Subtasks: define representative workloads; research data-processing choices including Web Workers, Rust, and WebAssembly; compare complexity, transfer costs, fallbacks, and measurable thresholds.
- **E004-07 — Define architecture security, accessibility, and resource questions.** Subtasks: threat-model boundaries; identify accessibility responsibilities; assess browser support, memory, performance, localization, and theming needs.
- **E004-08 — Evaluate packaging, dependencies, compatibility, and testing approaches.** Subtasks: compare distribution models; define dependency policy options; assess versioning and backward-compatibility schemes; outline test layers and support matrix.
- **E004-09 — Run approved interoperability proof-of-concept research.** Subtasks: obtain ADR approval for experiment boundaries; define disposable evaluation criteria; record reproducible results; do not convert experiments into product code without separate approval.
- **E004-10 — Review and accept critical architecture decisions.** Subtasks: resolve ADR feedback; record explicit approvals, trade-offs, risks, and validation; identify decisions still blocked.

### EPIC-005 — Engineering Standards and Quality Strategy

- **E005-01 — Define testing and verification strategy.** Subtasks: identify test layers and ownership; define framework/browser coverage needs; assess testability and accessibility validation.
- **E005-02 — Define security and dependency governance.** Subtasks: define threat modeling; propose dependency intake/updates; define vulnerability disclosure and response; specify release integrity requirements.
- **E005-03 — Define accessibility and internationalization practices.** Subtasks: select evaluation criteria through review; define localization and directionality requirements; define manual and automated evidence expectations.
- **E005-04 — Define compatibility and performance quality gates.** Subtasks: propose browser/framework support matrix; define measurable budgets and representative scenarios; define regression and deprecation handling.
- **E005-05 — Approve engineering standards and quality gates.** Subtasks: review quality strategy; identify owners; link accepted decisions; publish readiness checklist.

### EPIC-006 — Developer Experience and Public API Design

- **E006-01 — Map developer and contributor journeys.** Subtasks: identify install, learn, integrate, troubleshoot, upgrade, and contribute tasks; validate with target users; prioritize friction.
- **E006-02 — Define public API principles and compatibility needs.** Subtasks: identify naming/configuration/event needs; evaluate discoverability and typing expectations; define evolution/deprecation questions; do not select implementation technology.
- **E006-03 — Define documentation and example requirements.** Subtasks: identify learning content and API reference needs; evaluate examples/playground requirements; define accessibility and maintenance criteria.
- **E006-04 — Review and approve developer experience principles.** Subtasks: consolidate user findings; link decisions and requirements; obtain approval before API implementation planning.

## GitHub project setup

Proposed project views, issue types, labels, milestones, workflow statuses, dependency links, parent-child relationships, release tracking, and ADR tracking are specified in [GitHub Project Management](docs/planning/github-project.md). Repository tools may not permit creating these resources; verify live state before claiming creation. No GitHub project, issue, milestone, or issue type is asserted to exist.
