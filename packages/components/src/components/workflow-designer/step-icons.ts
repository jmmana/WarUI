/** The icons of the steps: SVG drawings for each kind, or the application's own. */
import { html } from 'lit';
import { getStepKind } from '@warlockcode/warui-core/workflow-designer/step-types';
import type {
  WorkflowStepKind,
  WorkflowStepType,
} from '@warlockcode/warui-core/workflow-designer/types';
import { renderSvgPath } from '../../functions/icon/render-svg-path.js';
import { settingsIcon } from '../icon/icons/settings.js';

const PATHS: Readonly<Record<WorkflowStepKind, string>> = {
  start: 'M8 5.5 18.5 12 8 18.5Z',
  end: 'M6.5 6.5h11v11h-11Z',
  action: settingsIcon.path,
  decision: 'M12 3l9 9-9 9-9-9Z',
  split: 'M12 3v7M12 10l-6 6v5M12 10l6 6v5',
  join: 'M6 3v5l6 6M18 3v5l-6 6M12 14v7',
  loop: 'M19 12a7 7 0 1 1-2.5-5.4M19 4v4h-4',
};

/** Renders the icon of a step type, or the one that stands for its kind. */
export function renderStepIcon(type: WorkflowStepType | undefined) {
  const own = type?.icon;
  if (typeof own === 'string') return html`${own}`;
  return renderSvgPath(own?.path ?? PATHS[getStepKind(type)], own?.directional);
}
