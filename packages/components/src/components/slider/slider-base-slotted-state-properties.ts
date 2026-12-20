import { type PropertyDeclarations } from 'lit';
import { type WarSliderLazyFeature, type WarSliderBoundaryError } from './slider-reliability.js';
import { SliderStatePropertiesBase } from './slider-base-state-properties.js';

/** Declares the internal slotted-content, lazy-feature and diagnostics state properties of the slider. */
export class SliderSlottedStatePropertiesBase extends SliderStatePropertiesBase {
  static override properties: PropertyDeclarations = {
    isSlottedLabel: { state: true },
    slottedLabelText: { state: true },
    isSlottedHeader: { state: true },
    slottedHeaderText: { state: true },
    isSlottedTooltip: { state: true },
    isSlottedEmpty: { state: true },
    isFocusVisible: { state: true },
    isVisibleInViewport: { state: true },
    lazyFeatureLoading: { state: true },
    lazyFeatureStatusStamp: { state: true },
    boundaryErrorState: { state: true },
    diagnosticsNonce: { state: true },
    sizeTier: { state: true },
    invalidDataHint: { state: true },
  };

  declare private isSlottedLabel: boolean;

  declare private slottedLabelText: string;

  declare private isSlottedHeader: boolean;

  declare private slottedHeaderText: string;

  declare private isSlottedTooltip: boolean;

  declare private isSlottedEmpty: boolean;

  declare private isFocusVisible: boolean;

  declare private isVisibleInViewport: boolean;

  declare private lazyFeatureLoading: WarSliderLazyFeature | null;

  declare private lazyFeatureStatusStamp: number;

  declare private boundaryErrorState: WarSliderBoundaryError | null;

  declare private diagnosticsNonce: number;

  declare private sizeTier: 'full' | 'compact' | 'minimal';

  declare private invalidDataHint: string;

  constructor() {
    super();
    this.isSlottedLabel = false;
    this.slottedLabelText = '';
    this.isSlottedHeader = false;
    this.slottedHeaderText = '';
    this.isSlottedTooltip = false;
    this.isSlottedEmpty = false;
    this.isFocusVisible = false;
    this.isVisibleInViewport = true;
    this.lazyFeatureLoading = null;
    this.lazyFeatureStatusStamp = 0;
    this.boundaryErrorState = null;
    this.diagnosticsNonce = 0;
    this.sizeTier = 'full';
    this.invalidDataHint = '';
  }
}
