/** `documentTitlePrefix`: one owner of the page title for all the forms. */
import type { FormController } from './form-controller.js';
import type { WarFormErrors } from './form-types.js';

interface Owner {
  title: string;
  written: string;
  counts: Map<HTMLElement, string>;
}

const owners = new WeakMap<Document, Owner>();

/** Writes the prefix of the first form that asks, or takes it off. */
function setTitle(document: Document, owner: Owner): void {
  // The app may have written a title of its own meanwhile.
  if (document.title !== owner.written) owner.title = document.title;
  for (const host of owner.counts.keys())
    if (!host.isConnected) owner.counts.delete(host);
  const prefix = owner.counts.values().next().value ?? '';
  owner.written = `${prefix}${owner.title}`;
  document.title = owner.written;
  // As the page reads it back, so that it is known as ours.
  owner.written = document.title;
  if (!owner.counts.size) owners.delete(document);
}

/** A failed submit puts the prefix; a change keeps it in step. */
export function setTitlePrefix(
  form: FormController,
  errors: WarFormErrors,
  isSubmit = false,
): void {
  const { host } = form;
  const options = host.documentTitlePrefix;
  const document = host.ownerDocument;
  let owner = owners.get(document);
  if (!options?.enabled && !owner?.counts.has(host)) return;
  if (!owner?.counts.has(host) && !isSubmit) return;
  if (!owner) {
    owner = {
      title: document.title,
      written: document.title,
      counts: new Map(),
    };
    owners.set(document, owner);
  }
  const count = Object.keys(errors).length;
  if (count && options?.enabled) {
    const template = options.template ?? form.text('formTitlePrefix');
    owner.counts.set(host, template.replace('{count}', String(count)));
  } else if (!options?.enabled || options.restoreTitleOnValid !== false)
    owner.counts.delete(host);
  setTitle(document, owner);
}

/** A form that leaves the page takes its prefix with it. */
export function closeTitlePrefix(host: HTMLElement): void {
  const owner = owners.get(host.ownerDocument);
  if (!owner?.counts.delete(host)) return;
  setTitle(host.ownerDocument, owner);
}
