// @vitest-environment node
import { nothing } from 'lit';
import { expect, it } from 'vitest';
import '../ssr.js';
import { renderToString } from '../test-support/ssr-test.js';
import { renderSvgTitle } from './svg-title.js';

const render = async (text: unknown) =>
  (await renderToString(renderSvgTitle(text))).replace(/<!--.*?-->/g, '');

it('writes values as a binding would', async () => {
  expect(await render(7)).toBe('<title>7</title>');
  expect(await render(0)).toBe('<title>0</title>');
  for (const empty of [null, undefined, nothing])
    expect(await render(empty)).toBe('<title></title>');
});
