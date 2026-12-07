import type { Example } from './examples.js';
import { defineElementExample } from './element-example.js';

const { example, source } = defineElementExample({
  tag: 'war-checkbox-group',
  names: {
    html: 'war-checkbox-group',
    react: 'WarCheckboxGroup',
    angular: 'war-checkbox-group-angular',
    vue: 'WarCheckboxGroup',
    blazor: 'WarCheckboxGroup',
  },
});

type Group = HTMLElement & {
  label: string;
  options: readonly unknown[];
  announce: boolean;
  announceLevel: string;
  textAlternative: string;
  keyboardAlternatives: boolean;
  tooltip: string;
  showOnFocus: boolean;
  motion: string;
  touchTargets: boolean;
  changeSummary: boolean;
  keymap: Readonly<Record<string, string>>;
  describe(): string;
  describeChanges(): string;
};

const titles = [
  'Accessible name and description',
  'Keyboard map',
  'Predictable focus',
  'Batched announcements',
  'Text alternative',
  'Item-level semantics',
  'Pointer-free alternatives',
  'Focus tooltips',
  'Forced-colour support',
  'Reduced motion',
  'Touch targets',
  'Change summaries',
];
const details = [
  'Inspect a computed group name, purpose, options and checked values.',
  'Read the key map and try Home and End to move focus.',
  'Use the focus action to land on the first available checkbox.',
  'Select options and hear one concise update from a single live region.',
  'Expose a text description that matches all options and selections.',
  'Inspect each checkbox position and set size.',
  'Select all from a keyboard-accessible control.',
  'Focus an option to reveal its described tooltip.',
  'Use system forced colours while retaining visible control boundaries.',
  'Choose automatic, reduced or full motion.',
  'Enable larger touch targets for every option.',
  'Read a plain text summary of changes without external tracking.',
];

export function checkboxGroupAccessibilityExample(featureId: string): Example {
  const index = Number(featureId.slice(-2)) - 1;
  if (
    index < 0 ||
    index >= titles.length ||
    featureId !== `CHECK-A05-F${String(index + 1).padStart(2, '0')}`
  )
    throw new Error(
      `Unknown checkbox group accessibility feature: ${featureId}`,
    );
  return example(
    {
      featureId,
      title: titles[index]!,
      description: details[index]!,
      expectedBehavior: details[index]!,
      controls: [],
      api: [
        {
          kind: 'property',
          name: [
            'aria-label, aria-labelledby, aria-describedby',
            'keymap',
            'focus()',
            'announce, announceLevel',
            'textAlternative, describe()',
            'aria-posinset, aria-setsize',
            'keyboardAlternatives',
            'tooltip, showOnFocus',
            'forced-colors',
            'motion',
            'touchTargets',
            'describeChanges(), changeSummary',
          ][index]!,
          type: 'accessibility API',
          description: details[index]!,
        },
        {
          kind: 'event',
          name: 'war-checkbox-group-interaction',
          description:
            'Reports local user interactions without sending analytics.',
        },
      ],
      render: (target) =>
        renderCheckboxGroupAccessibilityExample(featureId, target),
    },
    (frame) => source(frame, '', [['aria-label', 'Notification preferences']]),
  );
}

export async function renderCheckboxGroupAccessibilityExample(
  featureId: string,
  target: HTMLElement,
): Promise<void> {
  await import('@warlockcode/warui');
  const index = Number(featureId.slice(-2));
  const group = target.ownerDocument.createElement(
    'war-checkbox-group',
  ) as Group;
  group.label = 'Notification preferences';
  group.options = [
    {
      value: 'email',
      label: 'Email updates',
      description: 'Product and account news',
      tooltip: 'Monthly product notes',
      count: 5,
    },
    {
      value: 'security',
      label: 'Security alerts',
      description: 'Sign-in and account changes',
      tooltip: 'Recommended for account safety',
      count: 2,
    },
  ];
  group.setAttribute('aria-label', 'Notification preferences');
  group.announce = index === 3;
  group.announceLevel = 'polite';
  group.textAlternative = index === 4 ? 'sr-only' : 'off';
  group.keyboardAlternatives = index === 6;
  group.tooltip = index === 7 ? 'Choose this notification type.' : '';
  group.showOnFocus = true;
  group.motion = index === 9 ? 'reduce' : 'auto';
  group.touchTargets = index === 10;
  group.changeSummary = index === 11;
  const status = target.ownerDocument.createElement('output');
  status.setAttribute('aria-live', 'polite');
  const update = (): void => {
    status.textContent =
      index === 1
        ? `Keyboard: ${Object.entries(group.keymap)
            .map(([key, action]) => `${key}: ${action}`)
            .join(' · ')}`
        : `Description: ${group.describe()}`;
  };
  group.addEventListener('war-checkbox-group-change', update);
  group.addEventListener('war-checkbox-group-interaction', update);
  update();
  target.append(group, status);
  if (index === 2 || index === 11) {
    const button = target.ownerDocument.createElement('button');
    button.type = 'button';
    button.textContent = index === 2 ? 'Focus choices' : 'Focus group';
    button.addEventListener('click', () => group.focus());
    target.append(button);
  }
}
