/**
 * Errors a reader cannot see (FORM-A05-F21): fields in `<details>`, tab panels
 * and elements with `data-war-section`, opened before the focus goes there.
 */
import { devWarn } from '../../base/dev-warn.js';
import type { FormController } from './form-controller.js';

/** Opens a section of the page's own; the focus waits for what it returns. */
export type WarFormRevealSection = (section: HTMLElement) => unknown;

export const SECTIONS = 'details, [data-war-section], [role="tabpanel"]';

/** The sections around an element, inside the form, the outermost first. */
export function getSections(
  form: FormController,
  element: Element,
): HTMLElement[] {
  const found: HTMLElement[] = [];
  for (
    let at = element.closest<HTMLElement>(SECTIONS);
    at && form.host.contains(at);
    at = at.parentElement?.closest<HTMLElement>(SECTIONS) ?? null
  )
    found.unshift(at);
  return found;
}

/** What names a section: its summary, its tab or a header given by name. */
export function getSectionHeader(
  form: FormController,
  section: HTMLElement,
): HTMLElement | null {
  if (section.localName === 'details')
    return section.querySelector<HTMLElement>(':scope > summary');
  const name = section.dataset['warSection'];
  const own =
    name &&
    form.host.querySelector<HTMLElement>(
      `[data-war-section-header="${CSS.escape(name)}"]`,
    );
  if (own) return own;
  const id = section.getAttribute('aria-labelledby')?.split(' ')[0];
  const root = section.getRootNode() as Document;
  return id ? root.getElementById(id) : null;
}

const isShut = (section: HTMLElement): boolean =>
  section.hasAttribute('hidden') ||
  section.ownerDocument.defaultView?.getComputedStyle(section).display ===
    'none';

/** Opens what the page's own elements know how to open. */
function openSection(form: FormController, section: HTMLElement): void {
  if (section.localName === 'details') section.setAttribute('open', '');
  else if (isShut(section)) {
    const header = getSectionHeader(form, section);
    if (header?.getAttribute('role') === 'tab') header.click();
  }
}

/** The longest the focus waits for a section to stop moving, in ms. */
const LIMIT = 1000;

/** The running animations of a section that end; a paused one never would. */
const getMoving = (section: HTMLElement): Promise<unknown>[] =>
  (section.getAnimations?.() ?? [])
    .filter(
      (one) =>
        one.playState === 'running' &&
        one.effect?.getTiming().iterations !== Infinity,
    )
    .map((one) => one.finished.catch(() => undefined));

/** Waits for a section to stop moving, though not for ever. */
async function handleMoving(section: HTMLElement): Promise<void> {
  const moving = getMoving(section);
  if (!moving.length) return;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const limit = new Promise((done) => (timer = setTimeout(done, LIMIT)));
  await Promise.race([Promise.all(moving), limit]);
  clearTimeout(timer);
}

/** True when a section can be shown: by the browser, its tab or the page. */
export function isOpenable(
  form: FormController,
  section: HTMLElement,
): boolean {
  if (form.host.revealOnFocus === false) return false;
  if (section.localName === 'details' || form.host.revealSection) return true;
  return getSectionHeader(form, section)?.getAttribute('role') === 'tab';
}

/** One section after the other; a hook that fails stops nothing. */
async function handleSections(
  form: FormController,
  sections: readonly HTMLElement[],
): Promise<void> {
  for (const section of sections) {
    openSection(form, section);
    try {
      await form.host.revealSection?.(section);
    } catch (error) {
      devWarn('war-form', `revealSection failed: ${String(error)}`);
    }
    await handleMoving(section);
  }
}

/**
 * Shows an element before it takes the focus. A promise when there is something
 * to wait for, so the focus stays immediate otherwise.
 */
export function handleReveal(
  form: FormController,
  element: Element,
): Promise<void> | undefined {
  if (form.host.revealOnFocus === false) return;
  const sections = getSections(form, element);
  if (form.host.revealSection && sections.length)
    return handleSections(form, sections);
  for (const section of sections) openSection(form, section);
  if (sections.some((section) => getMoving(section).length))
    return handleSections(form, sections);
  return;
}
