import { getAutocompleteHost } from '../autocomplete/autocomplete-host.js';
import { applyResetQuery } from '../autocomplete/autocomplete-multi-overflow.js';
import { handleFeatureCall } from '../../base/handle-feature-call.js';
import type { WarComboBox } from './war-combo-box.js';

/**
 * Handles a multi mode key that arrives before the tags chunk: only Enter must
 * neither be lost nor submit the form, so it adds the tag once the chunk loads.
 */
export function applyEarlyEnter(
  host: WarComboBox,
  event: KeyboardEvent,
): boolean {
  if (
    event.key !== 'Enter' ||
    (host['open'] && host['tracker'].active) ||
    !host['model'].inputValue.trim()
  )
    return false;
  event.preventDefault();
  const addTag = (): void => {
    if (host['applyAddTag'](host['model'].inputValue))
      applyResetQuery(getAutocompleteHost(host));
  };
  // After a render: that update is what builds the multi model.
  handleFeatureCall(host, 'multiple', addTag, true);
  return true;
}
