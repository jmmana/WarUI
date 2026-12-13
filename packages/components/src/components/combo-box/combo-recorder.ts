import type { WarComboBox } from './war-combo-box.js';

export type RecordedStep =
  | { kind: 'open' }
  | { kind: 'close' }
  | { kind: 'type'; text: string }
  | { kind: 'select'; label: string }
  | { kind: 'deselect'; label: string }
  | { kind: 'clear' };

export type RecorderTarget = 'harness' | 'page-object';
export type AssertionStyle = 'final' | 'each';

const label = (el: Element): string =>
  (el.textContent ?? '').replace(/\s+/g, ' ').trim();

/** Turns what a person does in the live demo into a list of steps. */
export class ComboRecorder {
  steps: RecordedStep[] = [];
  recording = false;
  private off: (() => void) | undefined;

  constructor(private readonly box: WarComboBox) {}

  start(): void {
    if (this.recording) return;
    this.recording = true;
    const root = this.box.shadowRoot!;
    const onInput = (e: Event) => {
      const input = e.target as HTMLInputElement;
      if (!(input instanceof HTMLInputElement)) return;
      const last = this.steps.at(-1);
      if (last?.kind === 'type') last.text = input.value;
      else this.steps.push({ kind: 'type', text: input.value });
    };
    const onClick = (e: Event) => {
      const t = e.target as HTMLElement;
      const option = t.closest('[role=option], [role=treeitem]');
      if (option) {
        this.steps.push({ kind: 'select', label: label(option) });
        return;
      }
      const chip = t.closest('[part~=chip-remove]');
      if (chip) {
        const text = label(chip.closest('[part~=chip]') ?? chip).replace(
          /\s*[×✕x]$/,
          '',
        );
        this.steps.push({ kind: 'deselect', label: text });
        return;
      }
      if (t.closest('[part=clear]')) this.steps.push({ kind: 'clear' });
      else if (t.closest('[part=toggle]'))
        this.steps.push({
          kind: root.querySelector('[part=listbox]')?.hasAttribute('hidden')
            ? 'open'
            : 'close',
        });
    };
    root.addEventListener('input', onInput);
    root.addEventListener('click', onClick, true);
    this.off = () => {
      root.removeEventListener('input', onInput);
      root.removeEventListener('click', onClick, true);
    };
  }

  stop(): void {
    this.off?.();
    this.off = undefined;
    this.recording = false;
  }

  remove(index: number): void {
    this.steps.splice(index, 1);
  }

  move(index: number, to: number): void {
    const [step] = this.steps.splice(index, 1);
    if (step) this.steps.splice(to, 0, step);
  }

  /** The recorded steps as test code, with assertions on the resulting state. */
  generate(target: RecorderTarget, style: AssertionStyle): string {
    const q = JSON.stringify;
    const call = (s: RecordedStep): string => {
      switch (s.kind) {
        case 'open':
          return 'await combo.open();';
        case 'close':
          return 'await combo.close();';
        case 'type':
          return `await combo.type(${q(s.text)});`;
        case 'select':
          return `await combo.selectByLabel(${q(s.label)});`;
        case 'deselect':
          return target === 'harness'
            ? `await combo.deselect(${q(s.label)});`
            : `// deselect ${q(s.label)} by its chip remove button`;
        default:
          return target === 'harness'
            ? 'await combo.clearInput();'
            : "await combo.type('');";
      }
    };
    const selected = this.box.multiple
      ? [...this.box.selectedValues]
      : this.box.selectedValue == null
        ? []
        : [this.box.selectedValue];
    const labels = selected.map((v) => this.box.labelOf(v));
    const check = `expect(${target === 'harness' ? 'combo.getSelectedLabels()' : 'await combo.getSelectedLabels()'}).toEqual(${q(labels)});`;
    const body = this.steps
      .flatMap((s, i) =>
        style === 'each' && (s.kind === 'select' || s.kind === 'deselect')
          ? [call(s), `// state after step ${i + 1}`, check]
          : [call(s)],
      )
      .join('\n  ');
    const setup =
      target === 'harness'
        ? 'const combo = WarComboBoxHarness.find(document.body);'
        : "const combo = new WarComboBoxPage(driver, 'country');";
    return `it('replays the recorded session', async () => {\n  ${setup}\n  ${body}\n  ${style === 'final' ? check : ''}\n});`;
  }
}
