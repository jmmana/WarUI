import type { MaskedInputHost } from './masked-input-host.js';
import type { WarMaskedInput } from './war-masked-input.js';

/** Executes neighbour for WarMaskedInput. */
export function neighbour(host: MaskedInputHost, offset: number): WarMaskedInput | undefined {
  const group = host.closest('[data-war-segments]') ?? host.parentElement;
  const all = Array.from(
    group?.querySelectorAll<WarMaskedInput>(host.localName) ?? [],
  );
  return all[all.indexOf(host as unknown as WarMaskedInput) + offset];
}

/** Executes feed for WarMaskedInput. */
export function feed(host: MaskedInputHost, input: HTMLInputElement): void {
  input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
}

/** Overwrites the next non-literal slot in overwrite edit mode. */
function applyOverwriteKey(host: MaskedInputHost, input: HTMLInputElement, key: string, start: number, take: () => void): void {
  const slots = host.slotsFor();
  let at = start;
  while (slots[at] && slots[at]!.literal !== undefined) at++;
  if (at >= input.value.length) return;
  take();
  input.setRangeText(key, at, at + 1, 'end');
  host.feed(input);
}

/** Executes onKey for WarMaskedInput. */
export function onKey(host: MaskedInputHost, event: KeyboardEvent): void {
  const input = event.target as HTMLInputElement;
  if (input.localName !== 'input' || event.isComposing) return;
  const start = input.selectionStart ?? 0;
  const end = input.selectionEnd ?? 0;
  const editable = !host.readonly && !host.disabled;
  const take = () => {
    event.preventDefault();
    event.stopPropagation();
  };
  if (event.key === 'Insert') {
    take();
    host.editMode = host.editMode === 'insert' ? 'overwrite' : 'insert';
    host.spoken = `${host.editMode} mode`;
    host.emit('mode-change', { mode: host.editMode });
  } else if (event.key === 'Escape' && host.escapeReverts) {
    take();
    host.setValue(host.committedText, { emit: true });
  } else if (
    host.stepKeys &&
    editable &&
    (event.key === 'ArrowUp' || event.key === 'ArrowDown')
  ) {
    if (host.stepGroup(input, start, event.key === 'ArrowUp' ? 1 : -1))
      take();
  } else if (event.key === 'Backspace' && editable && start === end) {
    if (!host.value) {
      if (host.autoAdvance) {
        take();
        host.neighbour(-1)?.focus();
      }
    } else if (
      host.rewrites &&
      start > 0 &&
      host.deleteBack(input, start, event.ctrlKey || event.altKey)
    )
      take();
  } else if (host.editMode === 'overwrite' && editable && event.key.length === 1 && !event.ctrlKey && !event.metaKey && start === end) {
    applyOverwriteKey(host, input, event.key, start, take);
  }
}

/** Executes deleteBack for WarMaskedInput. */
export function deleteBack(host: MaskedInputHost, input: HTMLInputElement, start: number, group: boolean,): boolean {
  const slots = host.slotsFor();
  if (!slots.length) return false;
  let at = start - 1;
  while (at >= 0 && slots[at]?.literal !== undefined) at--;
  if (at < 0) return true;
  let from = at;
  if (group)
    while (from > 0 && slots[from - 1]?.literal === undefined) from--;
  input.setRangeText(
    host.keepSlots ? host.placeholderChar.repeat(at + 1 - from) : '',
    from,
    at + 1,
    'start',
  );
  input.setSelectionRange(from, from);
  host.feed(input);
  input.setSelectionRange(from, from);
  return true;
}

/** Executes stepGroup for WarMaskedInput. */
export function stepGroup(host: MaskedInputHost, input: HTMLInputElement, caret: number, delta: number,): boolean {
  const slots = host.slotsFor();
  const range = slots[caret]?.range ?? slots[caret - 1]?.range;
  if (!range) return false;
  const from = slots.findIndex((slot) => slot.range === range);
  if (from > host.value.length) return false;
  const current = Number(
    host.value.slice(from, from + range.width) || range.min,
  );
  const span = range.max - range.min + 1;
  const next =
    ((((current - range.min + delta) % span) + span) % span) + range.min;
  const text = String(next).padStart(range.width, '0');
  input.setRangeText(
    text,
    from,
    Math.min(from + range.width, input.value.length),
  );
  host.feed(input);
  input.setSelectionRange(from, from + range.width);
  return true;
}

/** Executes onPaste for WarMaskedInput. */
export function onPaste(host: MaskedInputHost, event: ClipboardEvent): void {
  if (host.readonly || host.disabled) return;
  const pasted = event.clipboardData?.getData('text/plain') ?? '';
  host.emit('paste', {
    pasted,
    kept: host.run(host.clean(pasted)).display,
  });
}

/** Executes onCopy for WarMaskedInput. */
export function onCopy(host: MaskedInputHost, event: ClipboardEvent): void {
  const policy = host.copyPolicy || (host.secret ? 'none' : 'masked');
  const input = event.target as HTMLInputElement;
  if (policy === 'masked' || input.localName !== 'input') return;
  event.preventDefault();
  if (policy === 'none') {
    host.spoken = 'maskedInputCopyBlocked';
    return;
  }
  const start = input.selectionStart ?? 0;
  const end = input.selectionEnd ?? 0;
  const raw = host.run(host.value.slice(start, end)).raw;
  event.clipboardData?.setData('text/plain', raw);
  if (event.type === 'cut' && !host.readonly) {
    input.setRangeText('', start, end, 'start');
    host.feed(input);
  }
}
