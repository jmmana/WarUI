import { SpinnerBaseStagePersistence } from './spinner-base-stage-persistence.js';
import { getSpinnerHost } from './spinner-host.js';
import { announces, handleCancel, handleKeydown } from './spinner-stall-cancel-focus.js';

export class SpinnerBaseStallCancelFocus extends SpinnerBaseStagePersistence {

  private readonly handleCancel = (): void => handleCancel(getSpinnerHost(this));

  private readonly handleKeydown = (event: KeyboardEvent): void => handleKeydown(getSpinnerHost(this), event);

  private get announces(): boolean { return announces(getSpinnerHost(this)); }
}
