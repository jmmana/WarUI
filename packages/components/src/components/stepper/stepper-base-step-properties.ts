import type { PropertyDeclarations } from 'lit';

import { WarKitElement } from '../../base/war-kit-element.js';

import { type WarStepperStep } from './stepper-model.js';

import { WarStepperBaseValidationProperties } from './stepper-base-validation-properties.js';

/** Initial step, hydration, persistence, steps, linear mode and orientation properties of the stepper. */
/** Numbers the default id prefix, so two steppers never share an id. */
let instances = 0;

export abstract class WarStepperBaseStepProperties extends WarStepperBaseValidationProperties {
  static override properties: typeof WarKitElement.properties & PropertyDeclarations = {
    ...WarKitElement.properties,
    ...WarKitElement.properties,
    initialIndex: { type: Number, attribute: 'initial-index' },
    initialActiveStep: { type: Number, attribute: 'initial-active-step' },
    idPrefix: { attribute: 'id-prefix' },
    animateOnMount: { type: Boolean, attribute: 'animate-on-mount' },
    lazy: { type: Boolean },
    hydration: {},
    hydrateOn: { attribute: 'hydrate-on' },
    onHydrated: { attribute: false },
    persistence: { attribute: false },
    noJsFallback: { type: Boolean, attribute: 'no-js-fallback' },
    devWarnings: { type: Boolean, attribute: 'dev-warnings' },
    templateErrorBoundary: {
      type: Boolean,
      attribute: 'template-error-boundary',
    },
    steps: { type: Array },
    activeStep: { type: Number, attribute: 'active-step', reflect: true },
    defaultStep: { attribute: 'default-step' },
    controlled: { type: Boolean },
    linear: { type: Boolean },
    orientation: { reflect: true },
  };

  /** Initial server/client panel index; URL values take precedence. */
    declare initialIndex: number;
  /** Adapter spelling of initialIndex; null uses initialIndex. */
    declare initialActiveStep: number | null;
  /** Stable per-instance prefix shared by server and client. */
    declare idPrefix: string;
  /** Opt into a panel animation on the first paint. */
    declare animateOnMount: boolean;
  /** Render inactive panels as empty shells until visited. */
    declare lazy: boolean;
  /** Eager behaviour is the fallback; progressive defers inactive content. */
    declare hydration: 'eager' | 'progressive';
  /** Trigger used to attach inactive panel behaviour. */
    declare hydrateOn: 'idle' | 'interaction' | 'visible';
  /** Called once per region and once with region="stepper". */
    declare onHydrated: ((detail: { region: string }) => void) | null;
  /** Storage reconciliation always runs after the first client update. */
    declare persistence: {
      restoreTiming?: 'afterHydration';
      restorePlaceholder?: 'none' | 'skeleton' | 'prompt';
    } | null;
  /** Add anchor links and readable sections for a static export. */
    declare noJsFallback: boolean;
  /** Emit template diagnostics only in Lit development builds. */
    declare devWarnings: boolean;
  /** Isolate a failing template and render the built-in slot fallback. */
    declare templateErrorBoundary: boolean;
  declare steps: WarStepperStep[];
  declare activeStep: number;
  declare defaultStep: string;
  declare controlled: boolean;
  declare linear: boolean;
  declare orientation: 'horizontal' | 'vertical';

  constructor() {
    super();
    this.initialIndex = 0;
    this.initialActiveStep = null;
    this.idPrefix = `war-stepper-${++instances}`;
    this.animateOnMount = false;
    this.lazy = false;
    this.hydration = 'eager';
    this.hydrateOn = 'idle';
    this.onHydrated = null;
    this.persistence = null;
    this.noJsFallback = false;
    this.devWarnings = false;
    this.templateErrorBoundary = true;
    this.steps = [];
    this.activeStep = 0;
    this.defaultStep = '';
    this.controlled = false;
    this.linear = false;
    this.orientation = 'horizontal';
  }
}
