export interface DocsSpecInput {
  /** Docs route slug, for example `divider`. */
  slug: string;
  /** Custom element tag, for example `war-divider`. */
  tag: string;
  /** Example id, ARIA role and accessible name of the rendered element. */
  examples: readonly (readonly [id: string, role: string, name: string])[];
}

/** Returns the source of `e2e/docs-<slug>.spec.ts`, modelled on the WarButton spec. */
export function renderDocsSpec({ slug, tag, examples }: DocsSpecInput): string {
  if (
    !/^[a-z][a-z0-9-]*$/.test(slug) ||
    !/^[a-z][a-z0-9]*-[a-z0-9-]+$/.test(tag)
  )
    throw new Error(
      'slug and tag must be lowercase kebab-case, the tag with a dash',
    );
  const rows = examples
    .map(
      (entry) =>
        `  ${JSON.stringify(entry).replace(/,/g, ', ').replace(/"/g, "'")},`,
    )
    .join('\n');
  return `import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

const examples = [
${rows}
] as const;

for (const [id, role, name] of examples) {
  test(\`${tag} example \${id} renders and passes axe\`, async ({ page }) => {
    await page.goto(\`/components/${slug}/\${id}/\`);
    await expect(
      page
        .getByRole('region', { name: 'Live example' })
        .getByRole(role, { name }),
    ).toBeVisible();
    expect(
      (await new AxeBuilder({ page }).include('#preview').analyze()).violations,
    ).toEqual([]);
  });
}

test('the ${tag} API comes from the manifest', async ({ page }) => {
  await page.goto(\`/components/${slug}/\${examples[0][0]}/\`);
  await expect(
    page.getByRole('table', { name: '${tag} manifest' }),
  ).toBeVisible();
});
`;
}
