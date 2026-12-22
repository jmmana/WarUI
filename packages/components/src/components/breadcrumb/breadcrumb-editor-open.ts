import { loadFeature } from '../../base/features.js';
import type { BreadcrumbHost } from './breadcrumb-host.js';

/** Executes startEdit for WarBreadcrumb. */
export function openEditor(host: BreadcrumbHost): void {
  host.draft = host.pathText;
  host.isEditing = true;
  host.suggestionList = [];
  host.requestUpdate();
  void loadFeature(host, 'editor');
  void host.updateComplete.then(() =>
    host.renderRoot
      .querySelector<HTMLInputElement>('[part="path-input"]')
      ?.focus(),
  );
}
