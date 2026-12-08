import { check, choice, defineElementExample } from './element-example.js';
import type { Control } from './examples.js';
import type { WarTabs } from '@warlockcode/warui';

const { source, example } = defineElementExample({
  tag: 'war-tabs',
  names: {
    html: 'war-tabs',
    react: 'WarTabs',
    angular: 'war-tabs-angular',
    vue: 'WarTabs',
    blazor: 'WarTabs',
  },
});

type Value = string | boolean | number;
interface Spec {
  title: string;
  behavior: string;
  content?: string;
  props?: Partial<WarTabs>;
  control?: [Control, (tabs: WarTabs, value: Value) => void];
  /** Framework sources that replace the generic ones. */
  sources?: Partial<Record<string, string>>;
  setup?: (tabs: WarTabs, status: HTMLOutputElement) => HTMLElement[];
}

/** A host model bound both ways, with a button that changes it from outside. */
const bound: NonNullable<Spec['setup']> = (tabs, status) => {
  const outside = tabs.ownerDocument.createElement('button');
  outside.type = 'button';
  outside.textContent = 'Set model to team';
  tabs.value = 'profile';
  status.textContent = 'Selected profile.';
  tabs.addEventListener('war-value-change', (event) => {
    status.textContent = `Selected ${(event as CustomEvent<string>).detail}.`;
  });
  outside.addEventListener('click', () => {
    tabs.value = 'team';
    status.textContent = 'Selected team.';
  });
  return [outside];
};

const panels =
  '<div slot="profile" data-label="Profile">Profile settings</div><div slot="billing" data-label="Billing">Billing details</div><div slot="team" data-label="Team">Team members</div>';

const specs: Record<string, Spec> = {
  'TABS-A01-F01': {
    title: 'Tabs and panels from markup or data',
    behavior: 'Tab labels come from the panels or from the items property.',
    control: [
      check('data', 'Use items data'),
      (tabs, value) => {
        if (value === true)
          tabs.items = [
            { value: 'profile', label: 'My profile' },
            { value: 'team', label: 'My team' },
          ];
      },
    ],
  },
  'TABS-A01-F02': {
    title: 'Selected tab and change event',
    behavior: 'The status line reports each selected value.',
  },
  'TABS-A01-F05': {
    title: 'Controlled mode',
    behavior: 'The host applies the value after each change request.',
    props: { controlled: true, value: 'billing' },
  },
  'TABS-A02-F01': {
    title: 'Click and tap selection',
    behavior: 'Clicking a tab shows its panel.',
  },
  'TABS-A02-F02': {
    title: 'Arrow key navigation',
    behavior: 'Arrows move between tabs and wrap at the ends.',
  },
  'TABS-A03-F02': {
    title: 'Scrollable tab list',
    behavior: 'Eight tabs scroll sideways inside a narrow container.',
    content: Array.from(
      { length: 8 },
      (_, i) =>
        `<div slot="s${i}" data-label="Long section ${i + 1}">Section ${i + 1}</div>`,
    ).join(''),
  },
  'TABS-A04-F01': {
    title: 'Lazy rendering of panels',
    behavior: 'Panel content is created the first time it is shown.',
    content:
      '<div slot="one" data-label="One">Ready</div><div slot="two" data-label="Two"><template><p>Created on demand</p></template></div>',
    props: { lazy: true },
  },
  'TABS-A07-F01': {
    title: 'Role and accessible name',
    behavior: 'The list is announced with its accessible name.',
    props: { label: 'Account sections' },
  },
  'TABS-A07-F02': {
    title: 'Keyboard map',
    behavior: 'Arrows, Home, End, Enter and Space operate the tabs.',
    control: [
      choice('activation', 'Activation', 'automatic', ['automatic', 'manual']),
      (tabs, value) => {
        tabs.activation = value as WarTabs['activation'];
      },
    ],
  },
  'TABS-A07-F03': {
    title: 'Focus management',
    behavior: 'Tab enters on the selected tab and then moves to the panel.',
    control: [
      choice('orientation', 'Orientation', 'horizontal', [
        'horizontal',
        'vertical',
      ]),
      (tabs, value) => {
        tabs.orientation = value as WarTabs['orientation'];
      },
    ],
  },
  'TABS-A08-F02': {
    title: 'Light, dark and auto themes',
    behavior: 'The tabs use the selected theme.',
    control: [
      choice('theme', 'Theme', 'auto', ['auto', 'light', 'dark']),
      (tabs, value) => {
        tabs.theme = value as WarTabs['theme'];
      },
    ],
  },
  'TABS-A08-F05': {
    title: 'Exposed parts',
    behavior: 'A page style restyles the selected tab through ::part.',
    content: `<style>war-tabs::part(selected) { font-weight: bold; }</style>${panels}`,
  },
  'TABS-A10-F02': {
    title: 'React integration',
    behavior: 'The host owns the value, as a React component does.',
    props: { controlled: true },
  },
  'TABS-A10-F03': {
    title: 'Angular integration',
    behavior: 'The model follows the tabs and the tabs follow the model.',
    setup: bound,
    sources: {
      angular:
        '<war-tabs-angular [(value)]="tab" />\n<war-tabs-angular [formControl]="control" />',
    },
  },
  'TABS-A10-F04': {
    title: 'Vue integration',
    behavior: 'The model follows the tabs and the tabs follow the model.',
    setup: bound,
    sources: { vue: '<WarTabs v-model="tab" />' },
  },
  'TABS-A10-F05': {
    title: 'Blazor integration',
    behavior: 'The model follows the tabs and the tabs follow the model.',
    setup: bound,
    sources: { blazor: '<WarTabs @bind-Value="tab" />' },
  },
  'TABS-A10-F06': {
    title: 'Forms and state integration',
    behavior: 'The form is dirty after a user choice and clean after a reset.',
    sources: {
      angular: '<war-tabs-angular [formControl]="control" />',
      vue: '<WarTabs v-model="store.tab" />',
      blazor:
        '<EditForm Model="model"><WarTabs @bind-Value="model.Tab" /></EditForm>',
      react:
        '<WarTabs value={field.value} onValueChange={(e) => field.onChange(e.detail)} />',
    },
    setup(tabs, status) {
      const reset = tabs.ownerDocument.createElement('button');
      reset.type = 'button';
      reset.textContent = 'Reset';
      const show = () => {
        status.textContent = `Selected ${tabs.value}: ${tabs.value === 'profile' ? 'pristine' : 'dirty'}.`;
      };
      tabs.value = 'profile';
      show();
      tabs.addEventListener('war-value-change', show);
      reset.addEventListener('click', () => {
        tabs.value = 'profile';
        show();
      });
      return [reset];
    },
  },
};

export const tabsFeatureIds = Object.keys(specs);

export function tabsExample(featureId: string) {
  const spec = specs[featureId];
  if (!spec) throw new Error(`Unknown tabs feature ${featureId}`);
  const react = featureId === 'TABS-A10-F02';
  return example(
    {
      featureId,
      title: spec.title,
      description: spec.behavior,
      expectedBehavior: spec.behavior,
      controls: spec.control ? [spec.control[0]] : [],
      render(target, values) {
        const doc = target.ownerDocument;
        const status = doc.createElement('output');
        status.textContent = 'No change yet.';
        const tabs = doc.createElement('war-tabs') as WarTabs;
        tabs.innerHTML = spec.content ?? panels;
        Object.assign(tabs, { label: spec.title }, spec.props);
        if (spec.control) spec.control[1](tabs, values[spec.control[0].name]!);
        tabs.addEventListener('war-change', (event) => {
          const { value } = (event as CustomEvent<{ value: string }>).detail;
          if (tabs.controlled) tabs.value = value;
          status.textContent = `Selected ${value}.`;
        });
        const extra = spec.setup?.(tabs, status) ?? [];
        target.replaceChildren(tabs, ...extra, status);
      },
    },
    (frame) =>
      spec.sources?.[frame] ??
      (react && frame === 'react'
        ? '<WarTabs controlled value={tab} onChange={(e) => setTab(e.detail.value)} label="Account"><div slot="profile" data-label="Profile" /></WarTabs>'
        : source(frame, '<div slot="profile" data-label="Profile">…</div>', [
            ['label', spec.title],
          ])),
  );
}
