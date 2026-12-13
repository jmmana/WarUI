import {
  transferGenerate,
  transferPeople,
  transferWords,
  type TransferElement,
} from './transfer-list-kit.js';
import type { TransferSpec } from './transfer-list-specs.js';

void [transferGenerate, transferPeople, transferWords];
export type { TransferElement };

export const transferSpecsA13: Record<string, TransferSpec> = {
  'TRAN-A13-F01': [
    'Stable Test ID Scheme',
    "Overlay badges show IDs such as 'war-transfer-source-item-apple'. Sorting or filtering changes positions but never changes any item's ID. Turning testIds off removes all data-testid attributes from the DOM.",
    { props: { showSelectAll: true, searchable: true, testIdPrefix: 'demo' } },
  ],
  'TRAN-A13-F02': [
    'Per-Instance Test ID Namespace',
    'Editing a prefix updates every ID in that instance live. Part overrides apply only to the chosen part. If both prefixes are set to the same value, a dev warning appears in the warnings console.',
    { props: { testIdPrefix: 'a' } },
  ],
  'TRAN-A13-F03': [
    'Testing-Library Query Helpers',
    "Running a sample executes it against the live demo and shows green or red per assertion. Switching the strategy shows that both approaches find the same elements. The 'missing item' sample shows a helpful error that lists the available item",
    { props: { searchable: true } },
  ],
  'TRAN-A13-F04': [
    'User-Event Action Helpers',
    'Each step visibly highlights the targeted element and then performs the action. In keyboard mode, focus moves through the real tab order. The final pane contents are shown next to the expected result.',
    { props: { showMoveAll: true } },
  ],
  'TRAN-A13-F05': [
    'State Snapshot Assertions',
    "Every interaction updates the JSON live. 'Copy as assertion' produces a ready-to-paste matcher call that reflects the current state.",
    { props: { defaultValue: ['write'] } },
  ],
  'TRAN-A13-F06': [
    'Playwright Page Object',
    'Choosing a scenario updates the spec code and replays the recorded steps on the live demo, highlighting each locator as it resolves.',
    { props: { testIdPrefix: 'po' } },
  ],
  'TRAN-A13-F07': [
    'Cypress Page Object and Custom Commands',
    'The chosen scenario replays on the demo while a mock Cypress command log lists each command with its subject.',
    { props: { testIdPrefix: 'cy' } },
  ],
  'TRAN-A13-F08': [
    'Automated Axe Accessibility Checks',
    'Every built-in state and theme reports 0 violations. Injecting the broken template shows violations with rule ID, affected node and a fix hint, and highlights the affected node in the demo.',
    {
      props: {
        theme: 'high-contrast',
        sourceLabel: 'Available',
        targetLabel: 'Chosen',
      },
    },
  ],
  'TRAN-A13-F09': [
    'Keyboard Interaction Test Harness',
    'Playing a row sends the keys, shows a key overlay and marks the row as passed. Remapping a shortcut updates both the table and the test. In RTL mode, the meaning of the arrow keys flips according to the contract.',
    { props: { transferOnEnter: true } },
  ],
  'TRAN-A13-F10': [
    'Deterministic Test Mode',
    'List B reaches its final state instantly and its generated IDs are identical across reloads. List A animates and debounces normally.',
    { props: { testMode: true } },
  ],
  'TRAN-A13-F11': [
    'Visual Regression Baselines',
    'Unmodified live renders match the baseline at 0% difference. Simulating a token change highlights the differing pixels and reports the percentage difference.',
    {
      props: { density: 'compact', theme: 'dark', dir: 'rtl', testMode: true },
    },
  ],
  'TRAN-A13-F12': [
    'Adapter Contract Tests',
    'Switching adapters re-renders an identical demo with identical event logs. The dashboard lists every case with its pass/fail status and links to its source.',
    { props: { defaultValue: ['read'] } },
  ],
  'TRAN-A13-F13': [
    'Dev-Mode Warnings Console',
    "Each injected misuse adds one deduplicated entry with its code, message, component path and a 'Learn more' link. Throw mode shows an error boundary. Silent mode shows nothing but still calls onDevWarning.",
    { props: { devWarnings: 'console', transferDirection: 'toTarget' } },
  ],
  'TRAN-A13-F14': [
    'Live Event Log Inspector',
    'Each interaction appends events in their exact emission order with the full payload. Copy produces an array that can be used in assertions.',
    { props: { showMoveAll: true } },
  ],
  'TRAN-A13-F15': [
    'Mock Async Data Source Fixtures',
    "Loading skeletons appear for the configured latency. 'Fail next request' shows the error state with a retry button, and retrying recovers. Changing the fixture set reloads the data.",
    { props: { showMoveAll: true } },
  ],
  'TRAN-A13-F16': [
    'Live Example Harness with Config Controls, Source and API Tables',
    'Changing a control updates the render and the source snippet at the same time. Only non-default props appear in the source. The behaviour checklist items can be ticked and are validated automatically in CI.',
    { props: { searchable: true, theme: 'auto' } },
  ],
  'TRAN-A13-F17': [
    'Migration Guide from Comparable Libraries',
    'Known keys are translated and highlighted in green. Unsupported keys are flagged with a suggested alternative. The live render reflects the migrated configuration, and the differences panel lists semantic changes such as selection clearing ',
    { props: { searchable: true } },
  ],
  'TRAN-A13-F18': [
    'Playground with Shareable Links',
    'Generating a link produces a URL. Opening it restores identical props, data, adapter and editor contents. Links created with an older schema version load with a migration notice.',
    { props: { searchable: true, theme: 'dark' } },
  ],
  'TRAN-A13-F19': [
    'Performance Budget Benchmarks',
    'Running the benchmark reports the median and p95 time for each operation against its budget, with pass or fail status. Turning virtualization off at 50k shows the expected degradation.',
    { props: { virtualization: true, itemHeight: 20, listHeight: 200 } },
  ],
  'TRAN-A13-F20': [
    'Type-Level API Contract Tests',
    'Hovering over handlers shows correctly inferred generics. The sample type error produces a clear compiler message. The API report diff shows how a breaking change would be flagged.',
    { props: { defaultValue: ['read'] } },
  ],
};
