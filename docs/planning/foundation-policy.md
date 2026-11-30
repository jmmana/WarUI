# Engineering foundation policy — proposed

G0: repository setup, license, governance, project board, templates, labels, milestones and review policy.
G1: charter, PRD, scope, competitive analysis and requirements.
G2: architecture options, critical ADR approval, risk register and approved isolated spike evidence.
G3: API design, testing, security, privacy, accessibility and performance strategy.
G4: refined backlog, dependencies, acceptance criteria and maintainer approval.
G5: implementation in small reviewed increments.
G6: release validation, documentation, benchmarks and compatibility.

G0–G4 precede production code. No gate is currently accepted. GitHub issues are the source of truth. Use epic → issue → task checklists; link native sub-issues and dependencies when permissions allow. Preserve canonical 23 epic IDs; expand through children.

Project proposed: WarUI — Product & Engineering. Views: backlog, board, roadmap, architecture, bugs, risks, releases. Status: Backlog, Discovery, Review, Approved, Ready, In Progress, QA, Done, Blocked. Priorities P0–P3. Milestones M00–M12 (one foundation and twelve component families; gates G0–G6 are separate). See #27–#29 for setup.

Definition of Ready: clear scope, acceptance tests, dependencies, risks, relevant ADR and gate approval.
Definition of Done: reviewed deliverable, actual validation evidence, documentation and traceability, no unresolved critical risks.

ADR format: context, requirements, options, evaluation criteria, evidence, trade-offs, decision, consequences, status, approver and supersession. Decisions are Proposed until accepted by maintainers.

Bug reports: actual reproducible defects only; environment, expected/actual results, reproduction, severity, evidence. Use private security reporting when enabled. No fabricated issues.

Repository owner retains admin controls; maintainers approve gates and releases. Agents assist, never self-approve.
