# Engineering quality gates

**Implementation is blocked until all applicable gates have explicit evidence and approval.** Documentation or a proposed ADR alone does not satisfy a gate.

## Required gates before implementation

- [ ] Product vision approved.
- [ ] Initial product scope approved, including explicit non-goals.
- [ ] Functional and non-functional requirements documented, prioritized, and traceable.
- [ ] Architectural alternatives evaluated against agreed criteria.
- [ ] Critical ADRs reviewed and explicitly accepted under approved governance.
- [ ] Framework interoperability validated by approved proof-of-concept research where required.
- [ ] Public API and compatibility principles approved.
- [ ] Security and accessibility strategies documented and approved.
- [ ] Testing strategy approved.
- [ ] Measurable performance targets and representative workloads defined.
- [ ] Dependencies, licensing, operational risks, and mitigations identified.
- [ ] Implementation backlog reviewed, estimated at an appropriate level, and linked to approved decisions.

## Gate evidence

For each gate, record the owner, approving authority, date, linked requirements/ADRs, evidence, remaining risks, and scope to which approval applies. Approval is not transitive: a gate for one component or framework does not automatically approve another. Any material change in assumptions or scope triggers review.

## Per-change quality expectations (to be finalized)

Before product code is authorized, EPIC-005 must define applicable review, test, accessibility, security, dependency, browser/framework compatibility, performance, documentation, and release checks. No CI, build system, or toolchain is selected in this phase.

## Work item readiness

Implementation issues remain Blocked until all relevant gates pass, dependencies are understood, acceptance criteria are testable, and linked ADRs are accepted. Discovery and documentation work can proceed when its scope and owner are clear.
