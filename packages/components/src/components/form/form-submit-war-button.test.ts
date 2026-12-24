/** A war button stays the submitter when a submit is raised again. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import '../button/war-button.js';
import type { WarFormSubmitHandler } from './form-types.js';
import type { WarForm } from './war-form.js';
import { createMounted, getField, updateSettled } from './war-form-test-kit.js';

const BUTTON = 'type="submit" name="op" value="save" data-intent="save"';
const MARKUP = `<form id="f" action="/a"><input name="name" value="Ana" />
  <war-button ${BUTTON} formaction="/other" formmethod="post">Save</war-button>
  <war-button type="submit" data-intent="skip" formnovalidate>Skip</war-button></form>`;

type Updating = HTMLElement & { updateComplete: Promise<unknown> };

const settle = async () => {
  await new Promise((resolve) => setTimeout(resolve, 250));
  await updateSettled();
};

async function create(props: Partial<WarForm>, markup = MARKUP) {
  const element = await createMounted(props, markup);
  for (const button of document.querySelectorAll<Updating>('war-button'))
    await button.updateComplete;
  return element;
}

/** What the browser would send with: the button of the submit it gets. */
function watchSent() {
  const sent = vi.fn<(button: Record<string, string | null>) => void>();
  document.addEventListener('submit', listen);
  function listen(event: Event) {
    const button = (event as SubmitEvent).submitter;
    const read = (name: string) => button?.getAttribute(name) ?? null;
    sent({
      name: read('name'),
      value: read('value'),
      action: read('formaction'),
      method: read('formmethod'),
    });
    event.preventDefault();
    document.removeEventListener('submit', listen);
  }
  return sent;
}

const WITH = { name: 'op', value: 'save', action: '/other', method: 'post' };
const LATER = () =>
  new Promise<undefined>((resolve) => setTimeout(resolve, 20));

afterEach(() => {
  document.body.innerHTML = '';
});

describe('a war button raised again', () => {
  it.each([
    ['after async checks', { validators: { name: LATER } }],
    ['after onBeforeSubmit', { onBeforeSubmit: () => Promise.resolve(true) }],
  ])(
    'sends natively with its name and formaction, %s',
    async (_name, props: Partial<WarForm>) => {
      await create(props);
      const sent = watchSent();
      getField<HTMLElement>('war-button').click();
      await settle();
      expect(sent).toHaveBeenCalledWith(WITH);
    },
  );

  it('sends natively with them from submit(intent)', async () => {
    const element = await create({});
    const sent = watchSent();
    await element.submit('save');
    await settle();
    expect(sent).toHaveBeenCalledWith(WITH);
  });

  const invalid = { validators: { name: () => 'No' } };

  it('keeps formnovalidate after onBeforeSubmit', async () => {
    const onSubmit = vi.fn();
    await create({
      ...invalid,
      onSubmit,
      onBeforeSubmit: () => Promise.resolve(true),
    });
    getField<HTMLElement>('[data-intent="skip"]').click();
    await settle();
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('keeps formnovalidate from submit(intent)', async () => {
    const onSubmit = vi.fn();
    const element = await create({ ...invalid, onSubmit });
    void element.submit('skip');
    await settle();
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('is found outside the form it names', async () => {
    const onSubmit = vi.fn<WarFormSubmitHandler>();
    const element = await create(
      { onSubmit },
      `<form id="f"><input name="name" value="Ana" /></form>
       <war-button form="f" type="submit" data-intent="outside">Go</war-button>`,
    );
    void element.submit('outside');
    await settle();
    expect(onSubmit.mock.calls[0]![1].submitter).toBe(getField('war-button'));
  });
});
