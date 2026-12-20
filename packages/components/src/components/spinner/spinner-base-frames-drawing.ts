import { SpinnerBaseCoverDiagnostics } from './spinner-base-cover-diagnostics.js';
import { context,handleImageError,handleRetry,handleSlotChange,renderArtwork,renderDrawing,resolvedFrames,syncMessageTimer,syncTimer } from './spinner-frames-drawing.js';
import { getSpinnerHost } from './spinner-host.js';
import { type SpinnerContext } from './spinner-shared.js';
import type { WarSpinner } from './war-spinner.js';

export class SpinnerBaseFramesDrawing extends SpinnerBaseCoverDiagnostics {
  private syncMessageTimer(): void { syncMessageTimer(getSpinnerHost(this)); }

  private get resolvedFrames(): readonly string[] { return resolvedFrames(getSpinnerHost(this)); }

  private syncTimer(): void { syncTimer(getSpinnerHost(this)); }

  private readonly handleImageError = (): void => handleImageError(getSpinnerHost(this));

  private readonly handleSlotChange = (): void => handleSlotChange(getSpinnerHost(this));

  private get context(): SpinnerContext { return context(getSpinnerHost(this)); }

  private renderDrawing(kind: WarSpinner['resolvedKind']) { return renderDrawing(getSpinnerHost(this), kind); }

  private readonly handleRetry = (): void => handleRetry(getSpinnerHost(this));

  private renderArtwork(hidden = false) { return renderArtwork(getSpinnerHost(this), hidden); }
}
