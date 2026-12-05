import {
  Directive,
  ElementRef,
  type OnDestroy,
  type ProviderToken,
  effect,
  inject,
  input,
} from '@angular/core';
import { WAR_UI_CONFIG } from './war-ui-config.js';

type OverlaySpinnerElement = HTMLElement & {
  overlay: boolean;
  loading: boolean;
  blockInteraction: boolean;
  autoPositionParent: boolean;
  label: string;
  destroy?: () => void;
};

/**
 * Attribute directive (`[warLoadingOverlay]="isSaving()"`) that mounts a
 * container-scoped `<war-spinner overlay>` over the host element while active
 * and cleans up overlay DOM, `inert` locks, and host styles on teardown.
 */
@Directive({
  selector: '[warLoadingOverlay]',
  standalone: true,
})
export class WarLoadingOverlayDirective implements OnDestroy {
  readonly warLoadingOverlay = input<boolean>(false);
  readonly warLoadingLabel = input<string | undefined>(undefined);
  readonly warLoadingBlock = input<boolean>(true);

  private readonly host = inject(
    ElementRef as unknown as ProviderToken<ElementRef<HTMLElement>>,
  );
  private readonly config = inject(WAR_UI_CONFIG, { optional: true });
  private spinner: OverlaySpinnerElement | undefined;

  constructor() {
    effect(() => {
      const active = this.warLoadingOverlay();
      const label = this.warLoadingLabel();
      const block = this.warLoadingBlock();

      if (active) {
        const el = this.ensureSpinner();
        el.label = label ?? 'Loading';
        el.blockInteraction = block;
        el.loading = true;
      } else {
        this.teardown();
      }
    });
  }

  private ensureSpinner(): OverlaySpinnerElement {
    if (this.spinner) return this.spinner;
    const doc = this.host.nativeElement.ownerDocument;
    const prefix = this.config?.tagPrefix?.trim();
    const tag = prefix && prefix !== 'war' ? `${prefix}-spinner` : 'war-spinner';
    const spinner = doc.createElement(tag) as OverlaySpinnerElement;
    spinner.overlay = true;
    spinner.autoPositionParent = true;
    spinner.loading = true;
    spinner.blockInteraction = this.warLoadingBlock();
    spinner.label = this.warLoadingLabel() ?? 'Loading';
    this.host.nativeElement.append(spinner);
    this.spinner = spinner;
    return spinner;
  }

  private teardown(): void {
    const spinner = this.spinner;
    if (!spinner) return;
    this.spinner = undefined;
    spinner.loading = false;
    spinner.destroy?.();
    spinner.remove();
  }

  ngOnDestroy(): void {
    this.teardown();
  }
}
