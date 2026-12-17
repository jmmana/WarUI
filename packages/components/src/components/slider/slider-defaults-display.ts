import type { SliderHost } from './slider-host.js';

/** Sets the tick, tooltip, scale, fill and adornment defaults. */
export function applySliderScaleDefaults(host: SliderHost): void {
  host.ticks = null;
  host.minorTicks = 0;
  host.tickPosition = 'below';
  host.tickFormat = null;
  host.tooltip = null;
  host.tooltipFormat = null;
  host.unit = '';
  host.currency = '';
  host.notation = 'standard';
  host.scale = 'linear';
  host.scaleExponent = 2;
  host.scaleFn = null;
  host.fill = 'start';
  host.fillOrigin = null;
  host.gradient = 'none';
  host.zones = null;
  host.markers = null;
  host.startIcon = '';
  host.endIcon = '';
  host.startIconLabel = '';
  host.endIconLabel = '';
  host.mirrorIcons = true;
  host.axis = 'none';
  host.histogram = null;
  host.preview = null;
  host.previewSummary = '';
  host.endLabels = false;
  host.minLabel = '';
  host.maxLabel = '';
  host.readout = 'none';
  host.readoutTemplate = '';
}

/** Sets the appearance, shape, popover and drag-state defaults. */
export function applySliderAppearanceDefaults(host: SliderHost): void {
  host.size = 'md';
  host.density = 'default';
  host.variant = 'filled';
  host.thumbShape = 'circle';
  host.thumbTemplate = null;
  host.showThumbValue = false;
  host.labelPosition = 'top';
  host.responsive = false;
  host.compactBreakpoint = 280;
  host.loading = false;
  host.loadingLabel = '';
  host.loadingError = '';
  host.shape = 'linear';
  host.startAngle = -135;
  host.endAngle = null;
  host.arcSize = 160;
  host.trackImage = '';
  host.trackCheckerboard = false;
  host.print = false;
  host.floating = false;
  host.popoverOpen = false;
  host.popoverLabel = '';
  host.popoverPlacement = 'bottom';
  host.isDragging = false;
  host.isHovering = false;
  host.isPressed = false;
  host.isFocused = false;
  host.isJumping = false;
  host.isHolding = false;
  host.activeStepMode = 'normal';
  host.trackWidth = 0;
  host.containerWidth = 0;
  host.stamp = 0;
}
