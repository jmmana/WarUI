/** What the editing tests share: the sample flow and a designer in the page. */
import type { WorkflowValue } from '@warlockcode/warui-core/workflow-designer/types';
import './full.js';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';
import type { EditingController } from './editing-controller.js';
import { getFeatureController } from '../../base/features.js';

export const flow: WorkflowValue = {
  steps: [
    { id: 's', type: 'start', deletable: false },
    { id: 'a', type: 'action', label: 'Review' },
    { id: 'e', type: 'end' },
  ],
  connections: [
    { id: 'c1', from: 's', to: 'a' },
    { id: 'c2', from: 'a', to: 'e' },
  ],
};

/** Waits for the updates and the lazy code to settle. */
export async function resolveUpdates(element: WarWorkflowDesigner) {
  await element.updateComplete;
  await Promise.resolve();
  await element.updateComplete;
}

/** An outline designer of the sample flow, in the page. */
export async function createDesigner(
  options: WarWorkflowDesigner['options'] = {},
) {
  const element = document.createElement('war-workflow-designer');
  Object.assign(element, { value: flow, view: 'outline', options });
  document.body.append(element);
  await resolveUpdates(element);
  return element;
}

/** The history of the editing feature. */
export const getHistory = (element: WarWorkflowDesigner) =>
  getFeatureController<EditingController>(element, 'editing')!.history;
/** The element of the shadow root that matches. */
export const getElement = <T extends Element = HTMLElement>(
  element: WarWorkflowDesigner,
  selector: string,
) => element.shadowRoot!.querySelector<T>(selector)!;
/** Dispatches a keydown as the browser would. */
export const handlePress = (
  target: Element,
  key: string,
  init: KeyboardEventInit = {},
) =>
  target.dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      composed: true,
      cancelable: true,
      ...init,
    }),
  );
/** Collects the war- events of these names. */
export function getEvents(element: Element, names: string[]) {
  const seen: [string, unknown][] = [];
  for (const name of names)
    element.addEventListener(`war-${name}`, (event) =>
      seen.push([name, (event as CustomEvent).detail]),
    );
  return seen;
}
