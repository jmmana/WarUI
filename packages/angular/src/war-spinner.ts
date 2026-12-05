import {
  ChangeDetectionStrategy,
  CUSTOM_ELEMENTS_SCHEMA,
  Component,
  ElementRef,
  NgZone,
  type OnDestroy,
  type OnInit,
  type ProviderToken,
  effect,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import type {
  WarSpinnerButtonLabelMode,
  WarSpinnerCancelDetail,
  WarSpinnerEscalationStep,
  WarSpinnerEtaEstimator,
  WarSpinnerI18n,
  WarSpinnerMode,
  WarSpinnerPlacement,
  WarSpinnerRoleMode,
  WarSpinnerStage,
} from '@warlockcode/warui';
import { WAR_UI_CONFIG } from './war-ui-config.js';

type NativeSpinnerElement = HTMLElement & {
  type?: string;
  size?: string;
  variant?: string;
  color?: string;
  theme?: string;
  label?: string;
  labelPlacement?: string;
  labelPosition?: string;
  spinning?: boolean;
  active?: boolean;
  loading?: boolean;
  mode?: WarSpinnerMode;
  determinate?: boolean;
  value?: number;
  min?: number;
  max?: number;
  showValue?: boolean;
  cancelable?: boolean;
  cancelLabel?: string;
  decorative?: boolean;
  respectReducedMotion?: boolean;
  blockInteraction?: boolean;
  overlay?: boolean;
  fullscreen?: boolean;
  buttonMode?: boolean;
  labelWhileLoading?: WarSpinnerButtonLabelMode;
  preserveWidth?: boolean;
  placement?: WarSpinnerPlacement;
  roleMode?: WarSpinnerRoleMode;
  escalationSteps?: readonly WarSpinnerEscalationStep[];
  stages?: readonly WarSpinnerStage[];
  etaEstimator?: WarSpinnerEtaEstimator;
  locale?: string;
  i18n?: WarSpinnerI18n;
  destroy?: () => void;
};

/**
 * Standalone Angular `WarSpinnerComponent` (`ChangeDetectionStrategy.OnPush`)
 * with Signal inputs, zoneless compatibility, outside-`NgZone` DOM listener
 * management, `WAR_UI_CONFIG` tag routing, and deterministic `ngOnDestroy` cleanup.
 */
@Component({
  selector: 'war-spinner-angular',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display:contents' },
  template: `
    <span #projected style="display:contents">
      <ng-content select="[slot='artwork']"></ng-content>
      <ng-content select="[slot='indicator']"></ng-content>
      <ng-content select="[slot='label']"></ng-content>
      <ng-content></ng-content>
    </span>
  `,
})
export class WarSpinnerComponent implements OnInit, OnDestroy {
  readonly type = input<string>();
  readonly size = input<string>();
  readonly variant = input<string>();
  readonly color = input<string>();
  readonly theme = input<string>();
  readonly label = input<string>();
  readonly labelPlacement = input<string>();
  readonly labelPosition = input<string>();
  readonly spinning = input<boolean>();
  readonly active = input<boolean>();
  readonly loading = input<boolean>();
  readonly mode = input<WarSpinnerMode>();
  readonly determinate = input<boolean>();
  readonly value = input<number>();
  readonly min = input<number>();
  readonly max = input<number>();
  readonly showValue = input<boolean>();
  readonly cancelable = input<boolean>();
  readonly cancelLabel = input<string>();
  readonly decorative = input<boolean>();
  readonly respectReducedMotion = input<boolean>();
  readonly blockInteraction = input<boolean>();
  readonly overlay = input<boolean>();
  readonly fullscreen = input<boolean>();
  readonly buttonMode = input<boolean>();
  readonly labelWhileLoading = input<WarSpinnerButtonLabelMode>();
  readonly preserveWidth = input<boolean>();
  readonly placement = input<WarSpinnerPlacement>();
  readonly roleMode = input<WarSpinnerRoleMode>();
  readonly escalationSteps = input<readonly WarSpinnerEscalationStep[]>();
  readonly stages = input<readonly WarSpinnerStage[]>();
  readonly etaEstimator = input<WarSpinnerEtaEstimator>();
  readonly locale = input<string>();
  readonly i18n = input<WarSpinnerI18n>();

  readonly cancel = output<CustomEvent<WarSpinnerCancelDetail>>();
  readonly show = output<CustomEvent<unknown>>();
  readonly hide = output<CustomEvent<unknown>>();
  readonly timeoutEvent = output<CustomEvent<unknown>>();

  private readonly host = inject(
    ElementRef as unknown as ProviderToken<ElementRef<HTMLElement>>,
  );
  private readonly zone = inject(NgZone, { optional: true });
  private readonly config = inject(WAR_UI_CONFIG, { optional: true });
  private readonly projectedRef = viewChild<ElementRef<HTMLElement>>('projected');

  private element: NativeSpinnerElement | undefined;
  private cleanups: (() => void)[] = [];

  constructor() {
    effect(() => {
      this.syncInputs();
    });
  }

  ngOnInit(): void {
    const doc = this.host.nativeElement.ownerDocument;
    const prefix = this.config?.tagPrefix?.trim();
    const tag = prefix && prefix !== 'war' ? `${prefix}-spinner` : 'war-spinner';
    const element = doc.createElement(tag) as NativeSpinnerElement;
    this.element = element;

    const projected = this.projectedRef()?.nativeElement;
    if (projected) {
      while (projected.firstChild) {
        element.append(projected.firstChild);
      }
      projected.remove();
    }
    this.host.nativeElement.append(element);

    const bindListeners = (): void => {
      const listen = (
        eventName: string,
        handler: (event: Event) => void,
      ): void => {
        element.addEventListener(eventName, handler);
        this.cleanups.push(() => element.removeEventListener(eventName, handler));
      };
      const emitInZone = <T>(
        emitter: { emit(value: T): void },
        event: Event,
      ): void => {
        if (this.zone) {
          this.zone.run(() => emitter.emit(event as T));
        } else {
          emitter.emit(event as T);
        }
      };
      listen('war-cancel', (e) => emitInZone(this.cancel, e));
      listen('war-show', (e) => emitInZone(this.show, e));
      listen('war-hide', (e) => emitInZone(this.hide, e));
      listen('war-timeout', (e) => emitInZone(this.timeoutEvent, e));
    };

    if (this.zone) {
      this.zone.runOutsideAngular(bindListeners);
    } else {
      bindListeners();
    }

    this.syncInputs();
  }

  private syncInputs(): void {
    const el = this.element;
    if (!el) return;
    const cfg = this.config;

    const assign = <K extends keyof NativeSpinnerElement>(
      key: K,
      val: NativeSpinnerElement[K] | undefined,
    ): void => {
      if (val !== undefined) el[key] = val;
    };

    assign('type', this.type());
    assign('size', this.size() ?? cfg?.size);
    assign('variant', this.variant() ?? cfg?.variant);
    assign('color', this.color() ?? cfg?.color);
    assign('theme', this.theme());
    assign('label', this.label());
    assign('labelPlacement', this.labelPlacement());
    assign('labelPosition', this.labelPosition());
    assign('spinning', this.spinning());
    assign('active', this.active());
    assign('loading', this.loading());
    assign('mode', this.mode());
    assign('determinate', this.determinate());
    assign('value', this.value());
    assign('min', this.min());
    assign('max', this.max());
    assign('showValue', this.showValue());
    assign('cancelable', this.cancelable());
    assign('cancelLabel', this.cancelLabel());
    assign('decorative', this.decorative());
    assign(
      'respectReducedMotion',
      this.respectReducedMotion() ?? cfg?.respectReducedMotion,
    );
    assign('blockInteraction', this.blockInteraction());
    assign('overlay', this.overlay());
    assign('fullscreen', this.fullscreen());
    assign('buttonMode', this.buttonMode());
    assign('labelWhileLoading', this.labelWhileLoading());
    assign('preserveWidth', this.preserveWidth());
    assign('placement', this.placement());
    assign('roleMode', this.roleMode());
    assign('escalationSteps', this.escalationSteps());
    assign('stages', this.stages());
    assign('etaEstimator', this.etaEstimator());
    assign('locale', this.locale() ?? cfg?.locale);
    const mergedI18n =
      cfg?.i18n || this.i18n()
        ? ({ ...(cfg?.i18n ?? {}), ...(this.i18n() ?? {}) } as WarSpinnerI18n)
        : undefined;
    assign('i18n', mergedI18n);
  }

  ngOnDestroy(): void {
    for (const cleanup of this.cleanups) cleanup();
    this.cleanups = [];
    this.element?.destroy?.();
    this.element?.remove();
    this.element = undefined;
  }
}
