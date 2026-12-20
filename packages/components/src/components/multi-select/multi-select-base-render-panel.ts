import { getMultiSelectHost } from './multi-select-host.js';
import { renderNative } from './multi-select-render-panel.js';
import { renderFailed, renderCreateRow } from './multi-select-render-panel.js';
import { render } from './multi-select-render-panel.js';
import { MultiSelectBaseRenderOptions } from './multi-select-base-render-options.js';

export class MultiSelectBaseRenderPanel extends MultiSelectBaseRenderOptions {
  private renderNative() { return renderNative(getMultiSelectHost(this)); }

  private renderFailed() { return renderFailed(getMultiSelectHost(this)); }

  private renderCreateRow(position: 'first' | 'last') { return renderCreateRow(getMultiSelectHost(this), position); }

  override render() { return render(getMultiSelectHost(this)); }
}
