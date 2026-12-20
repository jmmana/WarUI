import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import {
  enableInstantTransitions,
  makeSheet,
  settle,
} from './__fixtures__/bottom-sheet-test-kit.js';

beforeAll(enableInstantTransitions);
afterEach(() => document.body.replaceChildren());

const query = (root: ParentNode, selector: string) =>
  root.querySelector<HTMLElement>(selector);

describe('war-bottom-sheet actions', () => {
  it('renders actions and emits the action event', async () => {
    const sheet = await makeSheet({
      actions: [
        { id: 'save', label: 'Save', primary: true },
        { id: 'skip', label: 'Skip' },
        { id: 'off', label: 'Off', disabled: true },
      ],
    });
    await sheet.openSheet();
    await settle(sheet);
    const root = sheet.shadowRoot!;
    const ids: string[] = [];
    const onAction = (event: Event) =>
      ids.push((event as CustomEvent<{ id: string }>).detail.id);
    sheet.addEventListener('war-action', onAction);
    query(root, '[data-action="save"]')!.click();
    query(root, '[data-action="off"]')!.click();
    expect(ids).toEqual(['save']);
    expect(
      (query(root, '[data-action="off"]') as HTMLButtonElement).disabled,
    ).toBe(true);
  });

  it('disables actions while pending and shows status', async () => {
    const sheet = await makeSheet({
      actions: [{ id: 'save', label: 'Save' }],
      pending: true,
    });
    await sheet.openSheet();
    await settle(sheet);
    const root = sheet.shadowRoot!;
    expect(query(root, '[role="status"]')).not.toBeNull();
    expect(
      (query(root, '[data-action="save"]') as HTMLButtonElement).disabled,
    ).toBe(true);
  });

  it('shows an error with a retry button', async () => {
    const sheet = await makeSheet({ error: 'Failed' });
    await sheet.openSheet();
    await settle(sheet);
    const alert = query(sheet.shadowRoot!, '[role="alert"]')!;
    expect(alert.textContent).toContain('Failed');
    let retries = 0;
    sheet.addEventListener('war-retry', () => retries++);
    alert.querySelector('button')!.click();
    expect(retries).toBe(1);
  });

  it('submits a linked form from an action', async () => {
    const form = document.createElement('form');
    form.id = 'f';
    let submitted = 0;
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      submitted++;
    });
    document.body.append(form);
    const sheet = await makeSheet({
      actions: [{ id: 'go', label: 'Go', form: 'f' }],
    });
    await sheet.openSheet();
    await settle(sheet);
    query(sheet.shadowRoot!, '[data-action="go"]')!.click();
    expect(submitted).toBe(1);
  });

  it('asks for confirmation before closing a dirty sheet', async () => {
    const sheet = await makeSheet({ dirty: true });
    await sheet.openSheet();
    await settle(sheet);
    const root = sheet.shadowRoot!;
    query(root, '[part="close-button"]')!.click();
    await settle(sheet);
    expect(sheet.open).toBe(true);
    query(root, '[data-keep]')!.click();
    await settle(sheet);
    expect(query(root, '[data-discard]')).toBeNull();
    query(root, '[part="close-button"]')!.click();
    await settle(sheet);
    query(root, '[data-discard]')!.click();
    await settle(sheet);
    expect(sheet.open).toBe(false);
    expect(sheet.dirty).toBe(false);
  });
});
