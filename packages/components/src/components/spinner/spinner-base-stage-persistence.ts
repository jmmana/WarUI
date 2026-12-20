import { type PropertyValues } from 'lit';
import { SpinnerBaseSelection } from './spinner-base-selection.js';
import { getSpinnerHost } from './spinner-host.js';
import { applyConfigDefaults,restorePersisted,stageInfo,syncPersist,syncStage,willUpdate } from './spinner-stage-persistence.js';

export class SpinnerBaseStagePersistence extends SpinnerBaseSelection {
  private syncStage(): void { syncStage(getSpinnerHost(this)); }

  private get stageInfo(): | { stage: { name: string; label: string }; index: number; total: number; text: string } | undefined { return stageInfo(getSpinnerHost(this)); }

  private syncPersist(changed: PropertyValues): void { syncPersist(getSpinnerHost(this), changed); }

  private restorePersisted(): void { restorePersisted(getSpinnerHost(this)); }

  private applyConfigDefaults(): void { applyConfigDefaults(getSpinnerHost(this)); }

  protected override willUpdate(changed: PropertyValues): void { willUpdate(getSpinnerHost(this), changed); }
}
