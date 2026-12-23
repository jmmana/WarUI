import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import type { WarCheckboxGroupFields, WarCheckboxGroupOption } from './checkbox-group-types.js';

/** Private state shared by every part of the checkbox group. */
export abstract class CheckboxGroupBaseState extends WarElement {
  private readonly localize = new LocalizeController(this);

  private page = 0;

  private visibleOnScreen = false;

  private visibility?: IntersectionObserver;

  private resize?: ResizeObserver;

  private renderCount = 0;

  private renderStart = 0;

  private lastRenderMs = 0;

  private renderFailure = false;

  private readonly lastGoodCustom = new Map<unknown, unknown>();


  private log: string[] = [];

  private selectedSet = new Set<unknown>();

  private renderedTotal = 0;

  private readonly internals =
    typeof this.attachInternals === 'function'
      ? this.attachInternals()
      : undefined;

  private internalValue: readonly unknown[] = [];

  private selectionTouched = false;

  private loader?: () => Promise<readonly unknown[]>;

  private rangeAnchor?: unknown;

  private shiftClick = false;

  private expanded = false;

  private touchedState = false;

  private validationRun = 0;

  private typeahead = '';

  private typeaheadTimer?: ReturnType<typeof setTimeout>;

  private announcementTimer?: ReturnType<typeof setTimeout>;

  private pendingAnnouncement = '';

  private missingNameReported = false;

  private limitError?: string;

  private renderedOptionIndex = 0;

  private normalizeCache?: {
    options: readonly unknown[];
    adapter?: (data: unknown) => readonly unknown[];
    fields: WarCheckboxGroupFields;
    normalized: WarCheckboxGroupOption[];
  };
}
