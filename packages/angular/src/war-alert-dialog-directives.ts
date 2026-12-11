import {
  Directive,
  ElementRef,
  type EmbeddedViewRef,
  type OnDestroy,
  TemplateRef,
  ViewContainerRef,
  afterNextRender,
  inject,
  input,
} from '@angular/core';

type DialogElement = HTMLElement & {
  open: boolean;
  show(): Promise<unknown>;
  warTriggerData?: unknown;
};

/** A `#ref` of the Angular wrapper, or the `war-alert-dialog` element. */
export type WarAlertDialogRef = object;

function elementOf(ref: WarAlertDialogRef): DialogElement | undefined {
  if (ref instanceof HTMLElement) return ref as DialogElement;
  return (
    ref as { control?: () => ElementRef<DialogElement> | undefined }
  ).control?.()?.nativeElement;
}

/**
 * `[warAlertDialogTrigger]="dialog"` opens the dialog on click. The trigger is
 * focused first, so focus returns to it when the dialog closes.
 */
@Directive({
  selector: '[warAlertDialogTrigger]',
  standalone: true,
  host: { 'aria-haspopup': 'dialog', '(click)': 'openDialog()' },
})
export class WarAlertDialogTriggerDirective {
  readonly dialog = input.required<WarAlertDialogRef>({
    alias: 'warAlertDialogTrigger',
  });
  /** Value handed to `*warAlertDialogContent="let data"`. */
  readonly data = input<unknown>(undefined, { alias: 'warAlertDialogData' });
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected openDialog(): void {
    const dialog = elementOf(this.dialog());
    if (!dialog) return;
    dialog.warTriggerData = this.data();
    this.host.nativeElement.focus();
    void dialog.show();
  }
}

/** Creates the template only while the surrounding dialog is open. */
@Directive()
export abstract class WarAlertDialogLazy implements OnDestroy {
  private readonly template = inject(TemplateRef<{ $implicit: unknown }>);
  private readonly container = inject(ViewContainerRef);
  private observer?: MutationObserver;
  private view?: EmbeddedViewRef<{ $implicit: unknown }>;

  constructor() {
    afterNextRender(() => {
      const anchor = this.container.element.nativeElement as Node;
      const dialog = anchor.parentElement?.closest(
        'war-alert-dialog',
      ) as DialogElement | null;
      if (!dialog) return;
      const sync = () => {
        if (!dialog.hasAttribute('open')) {
          this.container.clear();
          this.view = undefined;
        } else if (!this.view) {
          this.view = this.container.createEmbeddedView(this.template, {
            $implicit: dialog.warTriggerData,
          });
          this.view.detectChanges();
        }
      };
      this.observer = new MutationObserver(sync);
      this.observer.observe(dialog, { attributeFilter: ['open'] });
      sync();
    });
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}

@Directive({ selector: '[warAlertDialogContent]', standalone: true })
export class WarAlertDialogContentDirective extends WarAlertDialogLazy {}

@Directive({ selector: '[warAlertDialogFooter]', standalone: true })
export class WarAlertDialogFooterDirective extends WarAlertDialogLazy {}
