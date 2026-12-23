import { SpinnerBaseCoverDiagnostics } from './spinner-base-cover-diagnostics.js';
import { handleImageError, handleRetry, handleSlotChange, renderArtwork } from './spinner-frames-drawing.js';
import { getSpinnerHost } from './spinner-host.js';

export class SpinnerBaseFramesDrawing extends SpinnerBaseCoverDiagnostics {

  private readonly handleImageError = (): void => handleImageError(getSpinnerHost(this));

  private readonly handleSlotChange = (): void => handleSlotChange(getSpinnerHost(this));

  private readonly handleRetry = (): void => handleRetry(getSpinnerHost(this));

  private renderArtwork(hidden = false) { return renderArtwork(getSpinnerHost(this), hidden); }
}
