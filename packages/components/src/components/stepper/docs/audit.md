# STEP-A08-F21 — Accessibility evidence

Scope: issue #1243. Dependencies: STEP-A08-F01/F05/F11/F12/F13/F15/F16/F18.

`warStepperWcagCriteria` enumerates all 55 WCAG 2.2 A/AA criteria (4.1.1 was removed in WCAG 2.2). The live matrix deliberately says **Not verified** until actual evidence exists; none of these rows claims Supports. `warStepperRunAudit(element, checker)` accepts a locally bundled axe-compatible checker. It performs no fetch, telemetry, or remote export. Consumers must inspect their supplied checker and bundle it locally. Reports contain schemaVersion, checkerVersion, checkedAt, violations, incomplete and manualVerification. Exported DOM snippets may include author content: review before sharing.

`warStepperAuditHooks(root, enabled)` adds/removes `data-war-a11y-test` values matching CSS parts after rendering. Hooks do not change behavior. Automated findings include targets and HTML; inspect targets within panel slots to distinguish author content from component internals, rather than guessing attribution.

## Manual protocol (no completed verification)

Required combinations: NVDA with Firefox and Chrome on Windows; VoiceOver with Safari on macOS and iOS; TalkBack with Chrome on Android. Last verified: **not verified**, for every combination. Record date, OS/browser/AT versions, commit, criterion, configuration, keyboard path, expected/actual announcements, result and evidence URL. Check both orientations, linear/nonlinear modes, RTL, keyboard focus, error recovery, zoom 400%, text spacing, forced colors, reduced motion, dragging alternatives and target size. Include author-provided labels and panel content.

Run the local browser harness in `tools/stepper-evidence/browser.mjs` against a locally served fixture. The configuration matrix covers both orientations and linear modes. A violation or incomplete result fails the harness; errors fail rather than report zero. Pin the existing lockfile's axe version and review changes when upgrading. CI integration and actual browser/manual verification are pending. Full AA conformance, third-party content conformance and color contrast are **not certified** by unit tests.
