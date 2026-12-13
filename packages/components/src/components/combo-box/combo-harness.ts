import type { WarComboBox } from './war-combo-box.js';

/** What `getOptions()` reports for each visible option. */
export interface HarnessOption {
  label: string;
  selected: boolean;
  disabled: boolean;
  active: boolean;
}

const tick = (): Promise<void> => new Promise((r) => setTimeout(r, 0));

/**
 * High-level, async driver for a `war-combo-box`. It hides the shadow DOM, works in
 * any DOM test environment and never needs internal selectors in the test itself.
 */
export class WarComboBoxHarness {
  private constructor(readonly element: WarComboBox) {}

  /** Wraps the combo box found under `root` (or the element itself). */
  static find(
    root: ParentNode | WarComboBox,
    selector = 'war-combo-box',
  ): WarComboBoxHarness {
    const el =
      (root as Element).localName === 'war-combo-box'
        ? (root as WarComboBox)
        : root.querySelector<WarComboBox>(selector);
    if (!el) throw new Error(`No ${selector} found`);
    return new WarComboBoxHarness(el);
  }

  private get root(): ShadowRoot {
    const root = this.element.shadowRoot;
    if (!root) throw new Error('The combo box is not rendered yet');
    return root;
  }

  private async settle(): Promise<void> {
    await this.element.updateComplete;
    await tick();
    await this.element.updateComplete;
  }

  private input(): HTMLInputElement {
    return this.root.querySelector<HTMLInputElement>('[part=input]')!;
  }

  private rows(): HTMLElement[] {
    return [
      ...this.root.querySelectorAll<HTMLElement>(
        '[role=option], [role=treeitem], [role=row][part~=option]',
      ),
    ];
  }

  isOpen(): boolean {
    return this.input()?.getAttribute('aria-expanded') === 'true';
  }

  isDisabled(): boolean {
    return this.input()?.disabled === true;
  }

  async open(): Promise<void> {
    if (!this.isOpen()) this.element.show();
    await this.settle();
  }

  async close(): Promise<void> {
    if (this.isOpen()) this.element.hide();
    await this.settle();
  }

  /** Types text as a user would: sets the input and fires `input`. */
  async type(text: string): Promise<void> {
    await this.open();
    const input = this.input();
    input.value = text;
    input.dispatchEvent(
      new InputEvent('input', { bubbles: true, composed: true, data: text }),
    );
    await this.settle();
  }

  async clearInput(): Promise<void> {
    await this.type('');
  }

  getOptions(): HarnessOption[] {
    return this.rows().map((row) => ({
      label: (row.textContent ?? '').replace(/\s+/g, ' ').trim(),
      selected: row.getAttribute('aria-selected') === 'true',
      disabled: row.getAttribute('aria-disabled') === 'true',
      active: row.getAttribute('part')?.includes('option-active') === true,
    }));
  }

  getActiveOption(): string | undefined {
    return this.getOptions().find((o) => o.active)?.label;
  }

  async selectByLabel(label: string): Promise<void> {
    await this.open();
    const row = this.rows().find(
      (r) => (r.textContent ?? '').replace(/\s+/g, ' ').trim() === label,
    );
    if (!row) throw new Error(`No option labelled "${label}"`);
    row.click();
    await this.settle();
  }

  async selectByValue(value: unknown): Promise<void> {
    const label = this.element.labelOf(value);
    await this.selectByLabel(label);
  }

  /** Removes a selected value (multiple) or clears the field (single). */
  async deselect(label?: string): Promise<void> {
    if (this.element.multiple && label !== undefined) {
      const chip = [
        ...this.root.querySelectorAll<HTMLElement>('[part~=chip]'),
      ].find((c) =>
        (c.textContent ?? '')
          .replace(/[×✕x]\s*$/, '')
          .trim()
          .startsWith(label),
      );
      const remove = chip?.querySelector<HTMLElement>('[part=chip-remove]');
      if (!remove) throw new Error(`No selected chip "${label}"`);
      remove.click();
    } else {
      this.element.clear();
    }
    await this.settle();
  }

  getSelectedLabels(): string[] {
    const values = this.element.multiple
      ? [...this.element.selectedValues]
      : this.element.selectedValue == null
        ? []
        : [this.element.selectedValue];
    return values.map((v) => this.element.labelOf(v));
  }

  getErrorText(): string {
    return this.root.querySelector('[part=error]')?.textContent?.trim() ?? '';
  }
}
