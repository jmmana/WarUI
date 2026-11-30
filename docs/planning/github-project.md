# Proposed GitHub Project configuration

This is a manual setup specification, not evidence that GitHub resources have been created. Repository maintainers should verify permissions, create approved resources without duplicates, and update this document with links only after verifying them.

## Project views

- **Roadmap:** initiatives and epics grouped by initiative, sorted by priority/status; show target milestone only when approved.
- **Discovery backlog:** discovery issues by status, epic, owner, and priority.
- **Implementation readiness:** implementation items grouped by blocked gate/ADR; show only verified gate state.
- **My work:** assigned issues by status and priority.
- **Release tracking:** milestones/releases with linked issues and completion state.
- **Architecture decisions:** ADR issues or records by status, owner, related epic, and review date.

## Issue types and metadata

Proposed types: Initiative, Epic, Feature, User Story, Task, Bug, Research Spike, Security, Performance, Documentation, and Technical Debt. If GitHub issue types are unavailable, use consistent labels and titles rather than claiming types exist.

Suggested fields: Status, Priority, Initiative, Epic/Parent, Related ADR, Target Release, Owner, and Gate/Blocked Reason. Avoid duplicating parent links or representing a dependency as hierarchy.

## Labels

Proposed label groups:

- `type:initiative`, `type:epic`, `type:feature`, `type:story`, `type:task`, `type:bug`, `type:research`, `type:security`, `type:performance`, `type:documentation`, `type:debt`
- `area:governance`, `area:product`, `area:architecture`, `area:engineering`, `area:quality`, `area:component`, `area:integration`, `area:community`
- `priority:P0`, `priority:P1`, `priority:P2`, `priority:P3`
- `status:blocked`, `status:needs-decision`, `status:needs-research`
- `gate:product`, `gate:architecture`, `gate:quality`

Define colors and priority semantics before creating labels. Priority labels do not imply commitment.

## Workflow statuses

Proposed flow: **Backlog → Discovery → Ready for Review → Approved → Ready for Development → In Progress → Code Review → QA → Done**.

Add **Blocked** as a visible status or equivalent field/label. Record the blocking dependency, owner, and condition for unblocking. “Approved” means the work item is approved for the next workflow step, not that an architecture decision is accepted. Keep implementation work blocked until its required gates pass. Define cancellation/duplicate handling and who may move work across approval states.

## Dependencies and hierarchy

Use native parent/sub-issue support when available for Initiative → Epic → Feature → Issue → Subtask. Otherwise, link parent identifiers consistently. Track “blocks / is blocked by” separately. Every item links to its roadmap outcome and applicable ADR. Never infer an ADR is accepted from a linked issue's status.

## Milestones and releases

Proposed milestones: **Foundation and Governance**, **Product Definition**, **Architecture Discovery**, **Engineering Readiness**, and later release milestones only after scope and dates are approved. Do not assign dates or promise releases before approval. Track release scope, verification, release notes, and support window as decisions.

## ADR tracking

Track ADR identifier, title, status (one of the six defined in `docs/adr/README.md`), decision owner, reviewers/approval evidence, related epics, and review date. Keep the durable ADR document in `docs/adr/`; GitHub is a navigation and workflow layer, not a substitute for decision history.

## Manual setup checklist

1. Confirm project owner, access, and required GitHub features.
2. Check for existing projects, issue types, labels, and milestones; avoid duplicates.
3. Approve field names, status semantics, label colors, and views.
4. Create only authorized resources and record verified URLs.
5. Import/backfill the backlog with explicit parent-child and ADR links.
6. Review permissions and workflow with contributors.
