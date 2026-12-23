import { type PropertyValues } from 'lit';
import { SpinnerBaseSelection } from './spinner-base-selection.js';
import { getSpinnerHost } from './spinner-host.js';
import { getStageInfo, willUpdate } from './spinner-stage-persistence.js';

export class SpinnerBaseStagePersistence extends SpinnerBaseSelection {

  private get stageInfo(): | { stage: { name: string; label: string }; index: number; total: number; text: string } | undefined { return getStageInfo(getSpinnerHost(this)); }

  protected override willUpdate(changed: PropertyValues): void { willUpdate(getSpinnerHost(this), changed); }
}
