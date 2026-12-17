import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { progressBarStyles } from './progress-styles.js';
import { list } from './progress-util.js';
import { en as progressBarEnglish } from '@warlockcode/warui-core/i18n/messages/progress-bar';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures } from '../../base/features.js';
import type { PropertyDeclarations } from 'lit';
import { ProgressBaseValueProperties } from './progress-base-value-properties.js';
import { ProgressBaseVisualProperties } from './progress-base-visual-properties.js';

registerMessages('progress-bar', 'en', progressBarEnglish);

/**
 * Displays known or unknown progress of a task.
 * @tag war-progress-bar
 * @slot label - Rich heading content.
 * @slot - Extra content below the bar.
 * @slot icon - Replaces the state glyph.
 * @csspart track - The element with the progressbar role.
 * @csspart fill - The filled portion.
 * @csspart status - The visible failure message.
 * @csspart heading - The title.
 * @csspart value - The visible value text.
 * @csspart buffer - The secondary value.
 * @csspart segment - One stacked part.
 * @csspart legend - The legend list.
 * @csspart actions - Pause, resume, cancel and retry buttons.
 * @cssprop --war-progress-bar-track - Track color.
 * @cssprop --war-progress-bar-fill - Fill color.
 * @cssprop --war-progress-bar-buffer - Secondary value color.
 * @cssprop --war-progress-bar-error-color - Fill and message color when failed.
 * @cssprop --war-progress-bar-success-color - Fill color when complete.
 * @cssprop --war-progress-bar-track-size - Track thickness.
 * @cssprop --war-progress-bar-radius - Corner radius.
 * @cssprop --war-progress-bar-duration - Fill transition time.
 * @cssprop --war-progress-bar-easing - Fill transition easing.
 * @cssprop --war-progress-bar-font-size - Text size.
 * @cssprop --war-progress-bar-circle-size - Diameter of ring shapes.
 * @cssprop --war-progress-bar-length - Length of a vertical bar.
 * @fires war-change - The value changed.
 * @fires war-complete - The maximum was reached.
 * @fires war-state-change - The state changed.
 * @fires war-seek - A user chose a new value.
 * @fires war-range-change - A user moved the selected range.
 * @fires war-action - A pause, resume, cancel or retry button was used.
 * @fires war-loop - A looping task started again.
 */
export class WarProgressBar extends ProgressBaseVisualProperties {
  static override properties: PropertyDeclarations = {
    ...ProgressBaseValueProperties.properties,
    ...ProgressBaseVisualProperties.properties,
  };

  static override styles = [WarElement.styles, progressBarStyles];

  /** Loaded when one of their properties is set; `progress-bar/full` loads all. */
  static override features = defineFeatures({
    meta: {
      props: {
        showEta: false,
        showElapsed: false,
        remainingItems: null,
        previous: null,
      },
      load: () => import('./features/meta.js'),
    },
    lists: {
      props: {
        steps: [],
        legend: false,
        sortLegend: false,
        textAlternative: false,
      },
      load: () => import('./features/lists.js'),
    },
    actions: {
      props: { controls: false },
      load: () => import('./features/actions.js'),
    },
    shape: {
      props: { shape: 'linear', blocks: 10 },
      load: () => import('./features/shape.js'),
    },
    interaction: {
      props: { interactive: false },
      load: () => import('./features/interaction.js'),
    },
    overlays: {
      props: {
        segments: [],
        zones: [],
        markers: [],
        target: null,
        limit: null,
        rangeStart: null,
        rangeEnd: null,
      },
      load: () => import('./features/overlays.js'),
    },
  });

  constructor() {
    super();
    // Shared, so an untouched list is the default the feature loader compares with.
    this.steps = [];
  }
}

defineWarElement('progress-bar', WarProgressBar);
