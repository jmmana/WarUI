import { afterEach, describe, expect, it, vi } from 'vitest';
import { createGrid } from './property-grid-test-utils.js';
import { parseHelpHtml } from './help-sanitize.js';
import type { WarPropertyGrid } from './war-property-grid.js';

afterEach(() => {
  document.body.innerHTML = '';
});

const open = async (
  description: string,
  props: Partial<WarPropertyGrid> = {},
  extra: object = {},
) => {
  const grid = await createGrid({
    value: { width: 1 },
    descriptors: { width: { description, ...extra } },
    ...props,
  });
  await grid.focusProperty('width');
  await grid.updateComplete;
  return grid;
};

const getPanel = (grid: WarPropertyGrid) =>
  grid.renderRoot.querySelector<HTMLElement>('[part="description"]')!;

const HOSTILE = [
  '<script>window.hit=1</script>',
  '<img src=x onerror="window.hit=1">',
  '<IMG SRC=x OnErRoR=window.hit=1>',
  '<a href="javascript:window.hit=1">a</a>',
  '<a href="JaVaScRiPt:window.hit=1">a</a>',
  '<a href="java&#x09;script:window.hit=1">a</a>',
  '<a href="&#x6A;avascript:window.hit=1">a</a>',
  '<a href=" vbscript:x">a</a>',
  '<a href="data:text/html,<script>window.hit=1</script>">a</a>',
  '<img src="data:image/svg+xml,<svg onload=window.hit=1>">',
  '<svg onload="window.hit=1"><script>window.hit=1</script></svg>',
  '<math><mtext><img src=x onerror=window.hit=1></mtext></math>',
  '<p style="background:url(javascript:window.hit=1)">a</p>',
  '<style>*{display:none}</style>',
  '<iframe srcdoc="<script>parent.hit=1</script>"></iframe>',
  '<object data="x"></object><embed src="x">',
  '<form action="javascript:window.hit=1"><button>a</button></form>',
  '<div><scr<script>ipt>window.hit=1</script></div>',
  '<p><b><i>a</p></b></i><a href="#"><a href="javascript:1">b',
  '<noscript><p title="</noscript><img src=x onerror=window.hit=1>">',
  '<template><img src=x onerror=window.hit=1></template>',
  '<base href="//evil.test/"><meta http-equiv="refresh" content="0">',
  '<div id="x" name="y" class="z" part="p" slot="s" is="war-x">a</div>',
  '<custom-element onclick="window.hit=1">a</custom-element>',
];

const BAD_ELEMENTS =
  'script,style,iframe,object,embed,svg,math,form,button,base,meta,template,custom-element';

const assertSafe = (nodes: readonly Node[]) => {
  const box = document.createElement('div');
  box.append(...nodes);
  expect(box.querySelector(BAD_ELEMENTS)).toBeNull();
  for (const element of box.querySelectorAll('*'))
    for (const { name, value } of element.attributes) {
      expect(name).not.toMatch(/^on|^(style|id|name|class|is|part|slot)$/);
      expect(value.replace(/\s/g, '')).not.toMatch(
        /^(javascript|vbscript|data:text|data:image\/svg)/i,
      );
    }
};

describe('war-property-grid: help content', () => {
  it('PROP-A18-F10 takes nothing that runs out of hostile HTML', () => {
    const tags = BAD_ELEMENTS.split(',');
    const anyRule = {
      allowedTags: [...tags, 'a', 'img', 'p', 'div'],
      allowedAttributes: [
        'href',
        'src',
        'style',
        'onerror',
        'onclick',
        'onload',
        'id',
        'srcdoc',
      ],
    };
    for (const source of HOSTILE) {
      assertSafe(parseHelpHtml(source).nodes);
      // A sanitizer of the app replaces the lists: the floor alone.
      assertSafe(parseHelpHtml(source, { sanitizer: (text) => text }).nodes);
      assertSafe(parseHelpHtml(source, anyRule).nodes);
      assertSafe(
        parseHelpHtml('', { sanitizer: () => source, ...anyRule }).nodes,
      );
    }
  });

  it('PROP-A18-F10 keeps the structure of allowed HTML', () => {
    const { nodes, removed } = parseHelpHtml(
      '<ul><li><b>a</b></li></ul><img src="/a.png" alt="A" onload="x">',
    );
    const box = document.createElement('div');
    box.append(...nodes);
    expect(box.innerHTML).toBe(
      '<ul><li><b>a</b></li></ul><img src="/a.png" alt="A">',
    );
    expect(removed).toEqual(['img@onload']);
  });

  it('PROP-A18-F10 gives text when the sanitizer fails', () => {
    const { nodes } = parseHelpHtml('<b>a</b>', {
      sanitizer: () => {
        throw new Error('no');
      },
    });
    expect(nodes.map((node) => node.textContent)).toEqual(['<b>a</b>']);
    expect(nodes[0]!.nodeType).toBe(Node.TEXT_NODE);
  });

  it('PROP-A18-F10 shows markup as text unless HTML is allowed', async () => {
    const grid = await open('<b>bold</b>');
    expect(getPanel(grid).querySelector('b')).toBeNull();
    expect(getPanel(grid).textContent).toContain('<b>bold</b>');
  });

  it('PROP-A18-F10 reports what it removed, once', async () => {
    const log = vi.fn();
    const grid = await open('<b>a</b><script>1</script>');
    grid.addEventListener('war-content-sanitized', (event) => {
      log((event as CustomEvent<unknown>).detail);
    });
    grid.help = { allowHtml: true };
    await grid.updateComplete;
    grid.requestUpdate();
    await grid.updateComplete;
    await Promise.resolve();
    expect(getPanel(grid).querySelector('b')!.textContent).toBe('a');
    expect(getPanel(grid).querySelector('script')).toBeNull();
    expect(log.mock.calls).toEqual([[{ path: 'width', removed: ['script'] }]]);
  });

  it('PROP-A18-F11 applies the link rules to HTML links', async () => {
    const grid = await open(
      '<p><a href="https://a.test/" target="_top" rel="opener">in</a> <a href="https://b.test/"><b>no</b></a></p>',
      {
        help: {
          allowHtml: true,
          allowedAttributes: ['href', 'target', 'rel'],
          links: {
            allowedDomains: ['a.test'],
          },
        },
      },
    );
    const log = vi.fn();
    grid.addEventListener('war-help-link-click', (event) => {
      log((event as CustomEvent<unknown>).detail);
      event.preventDefault();
    });
    const [link, ...others] = getPanel(grid).querySelectorAll('a');
    expect(others).toEqual([]);
    expect(link!.target).toBe('_blank');
    expect(link!.rel).toBe('noopener noreferrer');
    expect(link!.textContent).toContain('(opens in new tab)');
    expect(
      getPanel(grid).querySelector('[part="blocked-link"] b'),
    ).not.toBeNull();
    link!.click();
    expect(log).toHaveBeenCalledOnce();
  });

  it('PROP-A18-F09 renders the features turned on', async () => {
    const source = '# Title\n\n- one `px`\n    - two\n\n```\n<a>\n```';
    const grid = await open(source, {
      help: {
        format: 'markdown',
        markdownFeatures: ['code', 'lists', 'headings', 'codeBlocks'],
      },
    });
    const panel = getPanel(grid);
    expect(
      panel.querySelector('[role="heading"]')!.ariaLevel ??
        panel.querySelector('[role="heading"]')!.getAttribute('aria-level'),
    ).toBe('4');
    expect(panel.querySelector('ul ul li')!.textContent.trim()).toBe('two');
    expect(panel.querySelector('li code')!.textContent).toBe('px');
    expect(panel.querySelector('pre code')!.textContent).toBe('<a>');
  });

  it('PROP-A18-F09 leaves disabled syntax as written', async () => {
    const source = '# Title\n- a **b**';
    const grid = await open(source, {
      help: { format: 'markdown', markdownFeatures: [] },
    });
    expect(getPanel(grid).querySelector('ul, strong')).toBeNull();
    expect(getPanel(grid).textContent).toContain(source);
  });

  it('PROP-A18-F11 marks, limits and announces links', async () => {
    const grid = await open(
      '[in](/a) [out](https://docs.a.test/x) [no](https://b.test/) [js](javascript:x)',
      {
        help: {
          format: 'markdown',
          links: {
            allowedDomains: ['a.test', location.hostname],
            externalIndicator: true,
          },
        },
      },
    );
    const links = [...getPanel(grid).querySelectorAll('a')];
    expect(links.map((a) => a.getAttribute('href'))).toEqual([
      '/a',
      'https://docs.a.test/x',
    ]);
    expect(links[0]!.target).toBe('_self');
    expect(links[1]!.rel).toBe('noopener noreferrer');
    expect(links[1]!.textContent).toContain('(opens in new tab)');
    expect(
      getPanel(grid).querySelector<HTMLElement>('[part="blocked-link"]')!.title,
    ).toBe('https://b.test/');
    expect(getPanel(grid).textContent).toContain('js');
  });

  it('PROP-A18-F11 lets the app cancel a click', async () => {
    const grid = await open('[a](https://a.test/)', {
      help: { format: 'markdown' },
    });
    const log = vi.fn();
    grid.addEventListener('war-help-link-click', (event) => {
      log((event as CustomEvent).detail);
      event.preventDefault();
    });
    const click = new MouseEvent('click', { bubbles: true, cancelable: true });
    getPanel(grid).querySelector('a')!.dispatchEvent(click);
    expect(click.defaultPrevented).toBe(true);
    expect(log).toHaveBeenCalledWith({
      url: 'https://a.test/',
      path: 'width',
    });
  });

  it('PROP-A18-F12 links the documentation of a property', async () => {
    const grid = await open('x', {
      help: { docUrlBuilder: ({ id }) => `/docs/${id}` },
    });
    const getLink = () =>
      getPanel(grid).querySelector('[part="learn-more"] a')!;
    expect(getLink().getAttribute('href')).toBe('/docs/width');
    expect(getLink().textContent).toContain('Learn more');
    expect(getLink().textContent).toContain('(Width)');
    grid.descriptors = { width: { docUrl: 'javascript:x' } };
    await grid.updateComplete;
    expect(getPanel(grid).querySelector('a')).toBeNull();
  });
});
