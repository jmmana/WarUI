import type { QueryField } from '@warlockcode/warui-core/query-builder/api';
import { getFeatureController } from '../../base/features.js';
import type { EditingHost, QueryPath } from './query-builder-editing.js';
import type { OptionsController } from './query-builder-options.js';
import type { BuilderView } from './query-builder-view.js';
import type { ReorderController } from './reorder-controller.js';
import type { WarQueryBuilder } from './war-query-builder.js';

export type LazyName = 'text' | 'reorder' | 'options';

type Load = (name: LazyName) => Promise<boolean>;

/** The options of a field; a loader function downloads the code that runs it. */
export function getLazyOptions(
  element: WarQueryBuilder,
  field: QueryField,
  load: Load,
): ReturnType<BuilderView['options']> {
  const { options } = field;
  if (typeof options !== 'function')
    return { state: 'ready', options: options ?? [] };
  const controller = getFeatureController<OptionsController>(
    element,
    'options',
  );
  if (controller) return controller.getState(options);
  void load('options');
  return { state: 'loading', options: [] };
}

/** Runs a failed option loader of a field once more. */
export function handleOptionsRetry(
  element: WarQueryBuilder,
  field: QueryField,
): void {
  const { options } = field;
  if (typeof options !== 'function') return;
  getFeatureController<OptionsController>(element, 'options')?.loadAgain(
    options,
  );
}

/** Hands a handle event to reordering; a key pressed early waits for it. */
export function handleReorder(
  element: WarQueryBuilder,
  load: Load,
  event: Event,
  path: QueryPath,
  editing: EditingHost,
): void {
  const isKey = event instanceof KeyboardEvent;
  if (isKey && !/^Arrow(Up|Down)$/.test(event.key)) return;
  if (isKey) event.preventDefault();
  const run = () =>
    getFeatureController<ReorderController>(element, 'reorder')?.handle(
      event,
      path,
      editing,
    );
  if (getFeatureController(element, 'reorder')) return run();
  // A drag cannot be replayed once the code is here; a key can.
  void load('reorder').then((ok) => ok && isKey && run());
}
