import { afterEach, expect, test } from 'vitest';
import {
  emptyStateDataAdapter,
  emptyStateListAdapter,
  registerEmptyState,
} from './framework.js';
import { interactWithEmptyState, setEmptyStateData } from './testing.js';
import {
  WarEmptyState,
  type WarEmptyStateEventMap,
} from './war-empty-state.js';

afterEach(() => document.body.replaceChildren());

test('reflects tone and works after cloning and moving', async () => {
  const tag = registerEmptyState({ prefix: 'integration' });
  const legacy = document.createElement(tag);
  legacy.setAttribute('type', 'first-use');
  legacy.setAttribute('tone', 'warning');
  document.body.append(legacy);
  const view = legacy as WarEmptyState;
  expect(view).toBeInstanceOf(WarEmptyState);
  await view.updateComplete;
  expect(view.tone).toBe('warning');

  view.tone = 'success';
  await view.updateComplete;
  expect(view.getAttribute('tone')).toBe('success');
  const clone = view.cloneNode(true) as WarEmptyState;
  const other = document.createElement('section');
  document.body.append(other);
  other.append(view, clone);
  await clone.updateComplete;

  const events: WarEmptyStateEventMap['war-action'][] = [];
  other.addEventListener('war-action', (event) => events.push(event));
  const action = document.createElement('button');
  action.slot = 'actions';
  action.textContent = 'Create report';
  clone.append(action);
  action.click();

  expect(events).toHaveLength(1);
  expect(events[0]).toMatchObject({
    composed: true,
    bubbles: true,
    detail: { action: 'custom', source: 'user' },
  });
  expect(registerEmptyState({ prefix: 'integration' })).toBe(legacy.localName);
});

test('adapts nullable lists and preserves metadata when updating a nested model', () => {
  const list = emptyStateListAdapter<number>();
  expect(list.toModel(null)).toEqual({});
  expect(list.fromModel({}, null)).toBeNull();
  expect(list.fromModel(list.toModel([1]), [])).toEqual([1]);
  const original = {
    cursor: 'next',
    response: { rows: [1] as readonly number[] },
  };
  const nested = emptyStateDataAdapter(
    (data: typeof original) => data.response.rows,
    (data, rows) => ({ ...data, response: { rows } }),
  );
  expect(nested.fromModel(nested.toModel(original), original)).toEqual(
    original,
  );
  expect(nested.fromModel({ items: [] }, original)).toEqual({
    cursor: 'next',
    response: { rows: [] },
  });
  expect(original.response.rows).toEqual([1]);
});

test('sets data and activates the named host action using public APIs', async () => {
  const view = document.createElement('war-empty-state');
  const action = document.createElement('button');
  action.slot = 'actions';
  action.textContent = 'Clear search';
  view.append(action);
  document.body.append(view);
  await setEmptyStateData(view, { items: [], filtered: true });
  expect(view.dataset.state).toBe('no-results');
  expect(interactWithEmptyState(view, action)).toMatchObject({
    action: 'custom',
  });
  await setEmptyStateData(view, { items: [1] });
  expect(view.dataset.state).toBe('filled');
});
