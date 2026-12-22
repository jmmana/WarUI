import type { TwoWayModel } from './model-types.ts';

const openModel: TwoWayModel = { property: 'open', event: 'war-open-change' };

export const twoWayModels: Readonly<Record<string, TwoWayModel>> = {
  'war-alert-dialog': openModel,
  'war-anchor': { property: 'value', event: 'war-value-change' },
  'war-bottom-sheet': openModel,
  'war-command-palette': openModel,
  'war-context-menu': openModel,
  'war-date-picker': { property: 'value', event: 'war-change' },
  'war-date-range-picker': { property: 'value', event: 'war-change' },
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
  'war-time-picker': { property: 'value', event: 'war-change' },
  'war-timeline': { property: 'value', event: 'war-value-change' },
};


export const registrationOverrides: Readonly<Record<string, string>> = {
  'war-gauge': 'components/gauge/war-gauge',
};
