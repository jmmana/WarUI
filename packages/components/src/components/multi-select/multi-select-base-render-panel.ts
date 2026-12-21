import { getMultiSelectHost } from './multi-select-host.js';
import { render } from './multi-select-render-panel.js';
import { MultiSelectBaseRenderOptions } from './multi-select-base-render-options.js';

export class MultiSelectBaseRenderPanel extends MultiSelectBaseRenderOptions {

  override render() { return render(getMultiSelectHost(this)); }
}
