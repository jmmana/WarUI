# Work-item templates

Copy the relevant template into an issue. Adapt sections where marked “if applicable,” but preserve traceability, scope, acceptance criteria, and links. Every work item belongs to a roadmap epic and initiative; link dependencies separately from parent-child relationships. Use **TBD** rather than inventing approved decisions.

## Common fields (all work items)

- **ID / title:**
- **Type / parent / initiative:**
- **Roadmap link and objective:**
- **Status / priority / owner:**
- **Related ADRs / issues:**
- **Objective:**
- **Rationale:**
- **Scope:**
- **Out of scope:**
- **Requirements:**
- **Acceptance criteria:** observable and verifiable.
- **Dependencies:**
- **Risks and mitigations:**
- **Definition of Ready:** objective, scope, acceptance criteria, owner, dependencies, ADR links, and requirements are clear enough to start.
- **Definition of Done:** acceptance criteria met; required review and validation recorded; documentation updated; related work and decisions linked.
- **Testing / validation requirements:**
- **Documentation requirements:**
- **Expected deliverables:**

## Epic

Use the common fields, plus: **Outcome**, **business/product value**, **features/issues included**, **success measures**, **cross-epic dependencies**, **target milestone (if approved)**, and **exit criteria**. For implementation epics, remain high-level until applicable architecture and quality gates pass.

## Feature

Use the common fields, plus: **user outcome**, **supported scenarios**, **behavioral boundaries**, **API/design dependencies**, and **rollout/support considerations**.

## User story

Use the common fields, plus: “As a **[user]**, I want **[capability]**, so that **[outcome]**”; include scenarios and accessibility needs. Do not prescribe implementation unless an accepted ADR requires it.

## Technical task

Use the common fields, plus: **technical outcome**, **existing constraints**, **implementation boundary**, **operational impact**, and **validation evidence**. Link an accepted ADR where a design decision is required.

## Architecture research spike

Use the common fields, plus: **decision question**, **hypotheses**, **alternatives**, **evaluation criteria**, **research method**, **timebox (proposed)**, **experiment boundaries**, **evidence required**, **risks**, **deliverable (findings/ADR, not production code)**, and **decision owner**.

## Bug

Use the common fields, plus: **affected version/environment**, **expected behavior**, **actual behavior**, **safe reproduction steps**, **impact/severity**, **regression range if known**, **workaround**, and **diagnostics with sensitive data removed**.

## Security issue

Use the common fields, plus: **private reporting channel** (never include vulnerability details in a public issue), **affected versions/scope**, **impact**, **safe reproduction**, **disclosure coordination**, and **mitigation/response owner**. Public tracker entries must not expose exploit details.

## Performance improvement

Use the common fields, plus: **user impact**, **baseline**, **representative workload**, **environment**, **measurement method**, **target/budget and source**, **trade-offs**, and **regression monitoring**. Do not invent targets before approval.

## Documentation task

Use the common fields, plus: **audience**, **user task/question**, **location**, **accuracy/source requirements**, **accessibility/readability needs**, and **review owner**.

## Technical debt

Use the common fields, plus: **origin**, **current cost/risk**, **affected users/areas**, **why not addressed earlier**, **proposed options**, and **cost of deferral**. Do not label an unapproved design as debt.

## Research experiment

Use the common fields, plus: **question/hypothesis**, **candidate alternatives**, **method**, **approved boundaries**, **data/privacy safeguards**, **success/failure criteria**, **results including negative findings**, and **follow-up ADR/issues**. Experiments do not authorize production adoption.
