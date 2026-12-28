import { afterEach, describe, expect, it } from 'vitest';
import { createGrid, getRow } from './property-grid-test-utils.js';
import type { WarPropertyGrid } from './war-property-grid.js';

afterEach(() => {
  document.body.innerHTML = '';
});

const open = async (props: Partial<WarPropertyGrid> = {}) => {
  const value = { port: 8080, tls: false, password: 'old' };
  const grid = await createGrid({
    value,
    descriptors: {
      port: { label: 'Port', defaultValue: 80 },
      password: { editor: 'password' },
    },
    updateStrategy: 'mutate',
    showChangeSummary: true,
    ...props,
  });
  await grid.updateComplete;
  return { grid, value };
};

const change = async (grid: WarPropertyGrid) => {
  await grid.setValue('password', 'new');
  await grid.setValue('port', 8443);
  await grid.updateComplete;
};

const getEntries = (grid: WarPropertyGrid) => [
  ...grid.shadowRoot!.querySelectorAll<HTMLButtonElement>(
    '[part="summary-entry"]',
  ),
];

describe('war-property-grid: change summary', () => {
  it('lists the changes in row order and masks passwords', async () => {
    const { grid } = await open();
    await change(grid);
    const list = grid.getChangeSummary()!;
    expect(list.map((one) => one.path)).toEqual(['port', 'password']);
    expect(list[0]).toMatchObject({ previous: 8080, value: 8443 });
    expect(JSON.stringify(list)).not.toMatch(/old|new"/u);
    expect(getEntries(grid)[0]!.textContent).toContain('8443');
    expect(grid.shadowRoot!.innerHTML).not.toContain('>old<');
  });

  it('is a region, and says so when nothing changed', async () => {
    const { grid } = await open();
    const panel = grid.shadowRoot!.querySelector('[part="summary"]')!;
    expect(panel.getAttribute('aria-label')).toBe('Pending changes');
    expect(panel.textContent).toContain('No changes');
  });

  it('reverts from the panel and drops the entry', async () => {
    const { grid, value } = await open();
    await change(grid);
    grid
      .shadowRoot!.querySelector<HTMLButtonElement>('[part="summary-revert"]')!
      .click();
    await grid.updateComplete;
    expect(value.port).toBe(8080);
    expect(getEntries(grid)).toHaveLength(1);
  });

  it('goes to the row of an entry', async () => {
    const { grid } = await open();
    await change(grid);
    getEntries(grid)[0]!.click();
    await new Promise((done) => setTimeout(done, 20));
    expect(grid.shadowRoot!.activeElement).toBe(getRow(grid, 'port'));
  });

  it('compares with the default, in a popover with a formatter', async () => {
    const { grid } = await open({
      diffAgainst: 'default',
      changeSummaryPosition: 'popover',
      summaryFormatter: (one) => `${one.label} was ${one.previousText}`,
    });
    const review = grid.shadowRoot!.querySelector('[part="review"]')!;
    expect(review.textContent).toContain('1');
    expect(getEntries(grid)[0]!.textContent.trim()).toBe('Port was 80');
  });

  it('gives no list with a password inside, as data or as text', async () => {
    const grid = await createGrid({
      value: { users: [{ p: 'SECRET' }] },
      descriptors: {
        users: {
          type: 'array',
          items: { properties: { p: { editor: 'password' } } },
        },
      },
      showChangeSummary: true,
      summaryFormatter: (entry) => JSON.stringify(entry),
    });
    await grid.setValue('users', []);
    await grid.updateComplete;
    expect(getEntries(grid)).toHaveLength(1);
    expect(JSON.stringify(grid.getChangeSummary())).not.toContain('SECRET');
    expect(grid.shadowRoot!.innerHTML).not.toContain('SECRET');
  });
});
