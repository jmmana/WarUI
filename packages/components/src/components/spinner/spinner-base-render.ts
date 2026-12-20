import { SpinnerBaseProgressState } from './spinner-base-progress-state.js';
import { getSpinnerHost } from './spinner-host.js';
import { handleRender } from './spinner-render.js';

export class SpinnerBaseRender extends SpinnerBaseProgressState {
  protected override render() { return handleRender(getSpinnerHost(this)); }
}
