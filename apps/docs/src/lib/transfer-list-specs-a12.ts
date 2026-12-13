import {
  transferGenerate,
  transferPeople,
  transferWords,
  type TransferElement,
} from './transfer-list-kit.js';
import type { TransferSpec } from './transfer-list-specs.js';

void [transferGenerate, transferPeople, transferWords];
export type { TransferElement };

export const transferSpecsA12: Record<string, TransferSpec> = {
  'TRAN-A12-F01': [
    'Framework-Agnostic Core Mounted with Plain JavaScript',
    'Selecting items and pressing move-right transfers them to the target list. The state panel updates through subscribe. After destroy, all DOM nodes and listeners are removed and the container is empty. Remounting restores a fresh instance. s',
    { props: { defaultValue: ['write'] } },
  ],
  'TRAN-A12-F02': [
    'React Adapter',
    'In controlled mode, the list only changes when the parent updates targetKeys. In uncontrolled mode, it manages its own state from defaultTargetKeys. Under StrictMode, exactly one core instance stays alive after the effects double-run. A cus',
    { props: { defaultValue: ['write'] } },
  ],
  'TRAN-A12-F03': [
    'Vue Adapter with v-model',
    'Moving items updates the bound ref immediately. Pushing into a reactive dataSource array shows the new item without a remount. When the scoped slot is on, it receives item, selected and disabled as slot props.',
    { props: { defaultValue: ['write'] } },
  ],
  'TRAN-A12-F04': [
    'Angular Adapter with Forms Integration',
    'While the target list is empty and required is on, the form is INVALID. Disabling the FormControl disables the whole component. Under OnPush, updates still render correctly.',
    { props: { defaultValue: ['write'] } },
  ],
  'TRAN-A12-F05': [
    'Svelte Adapter',
    'The bound variable stays in sync both ways. Reassigning dataSource updates the lists. The snippet renders custom markup inside each item.',
    { props: { defaultValue: ['write'] } },
  ],
  'TRAN-A12-F06': [
    'Solid Adapter',
    'The render counter stays at 1 while props change. The lists update through effects.',
    { props: { defaultValue: ['write'] } },
  ],
  'TRAN-A12-F07': [
    'Web Component (Custom Element) Adapter',
    'Attribute and property changes stay in sync. war-change events bubble and are composed, with a detail payload. ::part rules restyle the internal buttons.',
    { props: { showMoveAll: true } },
  ],
  'TRAN-A12-F08': [
    'CDN Build via Script Tag',
    'The generated snippet runs inside the iframe. The SRI hash matches the selected version. The IIFE format exposes a single global namespace.',
    { props: { showMoveAll: true } },
  ],
  'TRAN-A12-F09': [
    'ESM and CJS Dual Package Consumption',
    'The inspector shows the resolved file path and type declaration for each combination. Mismatches are highlighted as errors.',
    { props: { showMoveAll: true } },
  ],
  'TRAN-A12-F10': [
    'Tree-Shaking and Bundle Size Inspector',
    'The size figures update for each combination. Unchecked modules do not appear in the output listing.',
    { props: { searchable: true } },
  ],
  'TRAN-A12-F11': [
    'TypeScript Generic Item Types',
    'The intentional error (user.emial) shows a compiler diagnostic. Hovering over callback parameters shows User.',
    { props: { showMoveAll: true } },
  ],
  'TRAN-A12-F12': [
    'Typed Keys via rowKey Extractor',
    'The TKey displayed updates to match the selected rowKey. Passing mismatched keys produces a compile error, and at runtime a dev warning names the unknown keys.',
    { props: { showMoveAll: true } },
  ],
  'TRAN-A12-F13': [
    'Server-Side Rendering Output',
    "With JS disabled, both lists and their items are visible and read-only. The HTML matches the client's initial render structure.",
    { props: { showMoveAll: true } },
  ],
  'TRAN-A12-F14': [
    'Hydration Safety and Deterministic IDs',
    'The default configuration produces zero mismatch warnings. The intentional mismatch shows a documented dev warning. Clicks made before hydration are replayed or preserved, with no lost selection.',
    { props: { showMoveAll: true } },
  ],
  'TRAN-A12-F15': [
    'Cross-Adapter Behaviour Parity Matrix',
    'After each step, all instances show the same lists, and the diff table shows no differences.',
    { props: { searchable: true } },
  ],
  'TRAN-A12-F16': [
    'Style Distribution and CSP-Safe Styling',
    'Styles apply under strict CSP with no violations logged. Token edits update the appearance live.',
    { props: { theme: 'auto' } },
  ],
  'TRAN-A12-F17': [
    'Zero Runtime Dependencies Verification',
    'The dependencies count shows 0 for every package. Peers appear only for their own adapter and are marked optional where applicable.',
    { props: { showMoveAll: true } },
  ],
  'TRAN-A12-F18': [
    'No Telemetry Network Audit',
    'The request log stays empty during all interactions, and everything works offline.',
    { props: { showMoveAll: true } },
  ],
  'TRAN-A12-F19': [
    'Apache-2.0 License and Attribution',
    'Every artifact shows LICENSE availability and the preserved banner. The SPDX field reads Apache-2.0.',
    { props: { showMoveAll: true } },
  ],
  'TRAN-A12-F20': [
    'Semver Policy, Deprecations and Version Switcher',
    'Switching versions reloads the example. A deprecated alias works but logs one dev warning with its replacement name. The removed option in the next major is shown in a diff.',
    { props: { showMoveAll: true } },
  ],
  'TRAN-A12-F21': [
    'Multiple Versions and Instances Coexisting (Micro-Frontends)',
    'Each instance works independently. A shared idPrefix shows a dev warning about id collisions. Events from one instance never affect the other.',
    { props: { showMoveAll: true } },
  ],
};
