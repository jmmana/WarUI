# Initial risks, assumptions, and dependencies

This is a proposed discovery register, not a complete risk assessment. Owners and ratings must be assigned during discovery.

| ID | Risk or assumption | Potential impact | Proposed response / dependency | Owner |
|---|---|---|---|---|
| R-01 | Cross-framework support may multiply implementation, testing, and maintenance cost. | Unsustainable support matrix or inconsistent APIs. | Validate target-user needs and interoperability alternatives; scope the support matrix before implementation. | TBD |
| R-02 | A shared abstraction may constrain framework-native behavior or accessibility. | Poor developer experience and fragile integrations. | Compare headless, custom-element, adapter, and native approaches against real scenarios. | TBD |
| R-03 | Enterprise expectations may be underspecified. | Scope expansion and untestable positioning. | Define measurable requirements and non-goals in EPIC-002. | TBD |
| R-04 | No maintainers, decision authority, or private reporting contacts are recorded. | Delayed decisions and unsafe community/security handling. | Complete EPIC-001 and confirm accountable owners before public scale or release. | TBD |
| R-05 | Data-heavy use cases may require costly virtualization or acceleration. | Performance shortfalls or unnecessary complexity. | Establish workloads and budgets before evaluating workers, Rust, or WebAssembly. | TBD |
| R-06 | Browser/framework versions and support duration are unknown. | Compatibility burden and unclear user expectations. | Approve a support and testing matrix before implementation. | TBD |
| R-07 | Dependency, packaging, distribution, and licensing choices are undecided. | Supply-chain, license, compatibility, or release risk. | Evaluate options and ownership in architecture discovery; do not add dependencies in this phase. | TBD |
| R-08 | Accessibility and security ownership may be deferred. | Barriers to use and preventable vulnerabilities. | Make both explicit gates and assign reviewers before product work. | TBD |
| A-01 | The proposed five components represent valuable initial use cases. | Portfolio may not match user needs. | Treat as hypotheses and validate through research before approving scope. | TBD |
| A-02 | The Apache 2.0 license reflects project intent. | Contribution expectations or trademark questions may remain unclear. | Confirm licensing and contribution practices with project owners. | TBD |

## External and organizational dependencies

Potential dependencies include maintainers and reviewers, target-user access, accessibility/security expertise, framework ecosystem support, browser test environments, legal/licensing review, and GitHub project feature/permission availability. No external service, library, or runtime dependency has been selected.
