import { chromium } from '@playwright/test';
const base = process.env.BASE;
const browser = await chromium.launch();
for (const scheme of ['light', 'dark']) {
  const page = await browser.newPage({
    viewport: { width: 1100, height: 800 },
    colorScheme: scheme,
  });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`${base}/components/grid/GRID-A02-F03/`, {
    waitUntil: 'networkidle',
  });
  await page.evaluate(
    (s) => document.documentElement.setAttribute('data-war-theme', s),
    scheme,
  );
  await page.locator('war-grid').first().waitFor();
  await page.evaluate(() => {
    const el = document.createElement('war-grid');
    el.id = 'probe';
    el.setAttribute('label', 'Orders');
    el.setAttribute('selection-mode', 'multiple');
    el.setAttribute('filterable', '');
    el.setAttribute('page-size', '8');
    el.setAttribute('height', '330');
    el.columns = [
      { id: 'id', field: 'id', header: 'Id', width: 70, pinned: 'left' },
      {
        id: 'customer',
        field: 'customer',
        header: 'Customer',
        width: 200,
        editable: true,
      },
      { id: 'city', field: 'city', header: 'City', width: 160 },
      {
        id: 'total',
        field: 'total',
        header: 'Total',
        width: 120,
        valueFormatter: (v) => '$' + Number(v).toFixed(2),
      },
      { id: 'status', field: 'status', header: 'Status', width: 140 },
    ];
    el.config = { getRowId: (r) => String(r.id) };
    el.rowData = Array.from({ length: 60 }, (_, i) => ({
      id: i + 1,
      customer: ['Acme', 'Globex', 'Initech', 'Umbrella'][i % 4] + ' ' + (i + 1),
      city: ['Lima', 'Quito', 'Bogota'][i % 3],
      total: (i * 37.5) % 900,
      status: i % 5 ? 'paid' : 'pending',
    }));
    document.querySelector('.wgd').prepend(el);
  });
  const probe = page.locator('#probe');
  await probe.getByRole('searchbox', { name: 'Filter City' }).fill('qui');
  await probe.getByRole('columnheader', { name: /Total/ }).click();
  await probe.getByRole('button', { name: 'Next page' }).click();
  await probe.locator('[data-row="1"] [data-col="2"]').click();
  await page.waitForTimeout(200);
  const info = await page.evaluate(() => {
    const el = document.querySelector('#probe');
    return {
      rows: el.querySelectorAll('.wg-body [role=row]').length,
      nav: el.querySelector('nav').textContent,
      page: el.pageIndex,
      count: el.api.getRowCount(),
      sel: el.api.getState().selection.rowIds,
      focus: document.activeElement?.className,
      w: el.getBoundingClientRect().width,
    };
  });
  console.log(scheme, JSON.stringify(info), errors.join('|'));
  await page.evaluate(() => { const el = document.querySelector('#probe'); document.body.prepend(el); window.scrollTo(0, 0); el.style.position = 'relative'; el.style.zIndex = '99999'; });
  await probe.screenshot({
    path: `/private/tmp/wt-n-grid-scratch/probe-${scheme}.png`,
  });
  await page.close();
}
await browser.close();
