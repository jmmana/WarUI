# Architecture discovery framework

**Status: discovery only. No technical architecture is approved.** This framework defines questions and comparison criteria; it does not select a design or dependency. Create an ADR for material decisions and keep it Proposed or Under Review until the agreed approval process completes.

## Required evaluation method

For each question: identify user/product requirements and constraints; compare at least two viable alternatives; document evidence, criteria, weights (if used), trade-offs, lifecycle and migration costs, risks, and unknowns; define a validation approach; record the result in an ADR. Avoid evaluating technologies in isolation from the use cases. Any proof of concept needs a separately approved scope, must be disposable, and must not become production code by default.

Evaluation criteria should include framework interoperability, accessibility, security/privacy, performance, memory/resource behavior, browser support, developer experience, maintainability, testability, ecosystem maturity, dependency and licensing risk, distribution, backwards compatibility, and total lifecycle cost. The relative importance of criteria is an open decision.

## Alternatives and questions to evaluate

| Concern | Alternatives / candidates to compare (not selections) | Questions and evidence |
|---|---|---|
| Framework-independent composition | Web Components; headless primitives; framework-specific implementations; hybrid composition | What is shared, and what must remain native to each framework? Measure ergonomics, lifecycle, styling, events, accessibility, and integration friction. |
| Core engine vs rendering | Shared domain/state logic with separate renderers; framework-native component logic; custom elements with framework bindings; hybrid | Does separation reduce duplication or create an abstraction tax? Who owns focus, DOM lifecycle, and rendering? |
| Framework integration | Direct React and Angular APIs; custom elements; thin adapters; other validated approaches | Test controlled/uncontrolled data, event mapping, refs, forms, SSR/hydration, change detection, lifecycle, and framework version support. |
| Blazor interoperability | JavaScript interop; custom elements; framework-specific bridging; other documented alternatives | Assess serialization, async calls, disposal, event lifetime, accessibility, SSR, and failure handling. |
| Headless and visual layers | Behavior-only primitives; styled components; layered optional styling; theme tokens | How are semantics, styling freedom, design consistency, and support burden balanced? |
| State and events | Local state; shared state utilities; event contracts; framework-native state; interoperable event model | Define ownership, controlled state, event cancellation/order, cleanup, concurrency, and observable API stability. |
| Public API and plugins | Explicit per-component API; shared conventions; extension points; plugin model; no plugin model | Which capabilities need extension? Assess typing, discoverability, versioning, isolation, and security costs before adding extension points. |
| Data and virtualization | Main-thread processing; incremental algorithms; Web Workers; optional accelerated paths; no acceleration | Define representative datasets, transfer/serialization costs, cancellation, ordering, error paths, and thresholds. Include Rust/WebAssembly only if evidence supports its additional complexity. |
| Accessibility and interaction | Native platform semantics; custom interaction model; tested framework integrations | Specify keyboard, focus, screen reader, touch, high contrast, reduced motion, and form semantics. Validate with automated and human evaluation. |
| Browser, performance, and memory | Define support tiers and feature fallbacks; optimize only measured hot paths; resource ownership strategies | What browser versions and workloads are supported? Measure startup, interaction, rendering, memory, cleanup, and degradation behavior. |
| Theming and localization | CSS/custom properties; tokens; framework theming; locale/resource conventions; composable approaches | Compare runtime cost, encapsulation, dynamic themes, RTL, pluralization, formatting, and consumer customization. |
| Packaging and dependencies | Single/multiple packages; framework-specific distributions; dependency-free or limited dependencies; candidate bundling formats | Assess install ergonomics, tree shaking, peer/dependency policy, formats, licensing, provenance, and maintenance burden. |
| Testing and compatibility | Unit, integration, browser, framework matrix, visual, accessibility, performance, and contract checks | Decide required layers and matrix size; define reproducibility, flake policy, support window, and release evidence. |
| Versioning and evolution | Semantic versioning; deprecation windows; compatibility guarantees; independent package versions or coordinated releases | Define what constitutes a breaking change, support policy, migration path, and compatibility checks. |

## Candidate technologies

TypeScript, Lit, Web Components, Web Workers, Rust, and WebAssembly may be investigated where relevant. None is selected, required, or approved. Research should compare practical user and maintenance outcomes, not use popularity as a substitute for evidence.

## Cross-cutting questions

- What can be shared without forcing every framework into a lowest-common-denominator API?
- What are the component accessibility responsibilities versus consumer responsibilities?
- How are event listeners, workers, subscriptions, DOM references, and other resources disposed?
- How are untrusted content, URLs, data expressions, and extension points handled safely?
- Which browser/framework versions are feasible to test and support?
- Which public APIs are stable, and how are experimental APIs labeled?
- Which requirements need proof-of-concept evidence before ADR approval?

## Proposed decision sequence

1. Approve product requirements, constraints, and evaluation criteria.
2. Research alternatives and identify uncertainties and risks.
3. Draft linked ADRs for major decisions; review dependencies between decisions.
4. Approve narrowly scoped validation experiments when desk research is insufficient.
5. Publish findings, including negative results and limitations.
6. Accept or reject decisions through the approved governance process; retain unresolved items as proposed.
7. Revisit accepted decisions when assumptions, evidence, or requirements materially change.

See [ADR register](../adr/README.md) and [quality gates](../quality/gates.md).
