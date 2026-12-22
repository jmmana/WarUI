import type { TwoWayModel } from './model-types.ts';

const openModel: TwoWayModel = { property: 'open', event: 'war-open-change' };

export const twoWayModels: Readonly<Record<string, TwoWayModel>> = {
  'war-alert-dialog': openModel,
  'war-anchor': { property: 'value', event: 'war-value-change' },
  'war-bottom-sheet': openModel,
  'war-code-editor': {
    property: 'value',
    event: 'war-input',
    detailKey: 'value',
  },
  'war-command-palette': openModel,
  'war-mind-map': { property: 'value', event: 'war-value-change' },
  'war-context-menu': openModel,
  'war-drawer': openModel,
  'war-lightbox': { property: 'opened', event: 'war-open-change' },
  'war-tour': { property: 'opened', event: 'war-open-change' },
  'war-dropdown': openModel,
  'war-dropdown-button': openModel,
  'war-modal': openModel,
  'war-popover': openModel,
  'war-split-button': openModel,
  'war-speed-dial': openModel,
  'war-window': openModel,
  'war-tabs': { property: 'value', event: 'war-value-change' },
  'war-gauge': { property: 'value', event: 'war-value-change' },
  'war-timeline': { property: 'value', event: 'war-value-change' },
  'war-workflow-designer': { property: 'value', event: 'war-value-change' },
};


export const registrationOverrides: Readonly<Record<string, string>> = {
  'war-gauge': 'components/gauge/war-gauge',
};

/**
 * Form-associated elements whose `value` is an object, not text: wrappers bind
 * them as plain properties and events, without the string form-control code.
 */
export const objectValueTags: ReadonlySet<string> = new Set([
  'war-property-grid',
]);
