import { type TemplateResult } from 'lit';
import { SpinnerBaseFramesDrawing } from './spinner-base-frames-drawing.js';
import { getSpinnerHost } from './spinner-host.js';
import { renderLayer } from './spinner-layer.js';
import type { LayerMode } from './spinner-types.js';

export class SpinnerBaseLayer extends SpinnerBaseFramesDrawing {
  private renderLayer(mode: LayerMode, unit: TemplateResult) { return renderLayer(getSpinnerHost(this), mode, unit); }
}
