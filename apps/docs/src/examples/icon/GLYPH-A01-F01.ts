import type { Example } from '../../lib/examples.js';

const NAMES = [
  'dashboard',
  'quote',
  'projects',
  'agents',
  'usage',
  'users',
  'settings',
  'providers',
  'models',
  'chevron-left',
  'chevron-right',
  'chevron-down',
  'bell',
  'globe',
  'token',
  'menu',
  'close',
  'download',
  'filter',
  'reset',
  'alert',
  'check',
  'clock',
  'ban',
  'x',
  'arrow-left',
  'arrow-right',
  'layers',
  'table',
  'lock',
  'sparkle',
  'search',
  'offline',
  'upload',
  'file',
  'chat',
  'eye',
  'eye-off',
  'logout',
];

const example: Example = {
  featureId: 'GLYPH-A01-F01',
  title: 'Core icon set',
  description:
    'Every built-in glyph in the text colour. Each one is its own module; the same drawings render as plain SVG with renderIconSvg or WarIconSvg.',
  expectedBehavior:
    'The icons follow the text colour and size; arrows, chevrons, chat and logout mirror in right-to-left text.',
  element: 'war-icon',
  status: 'stable',
  controls: [
    {
      name: 'size',
      label: 'Size',
      type: 'select',
      default: 'lg',
      options: [
        { value: 'sm', label: '16' },
        { value: 'md', label: '20' },
        { value: 'lg', label: '24' },
        { value: 'xl', label: '48' },
      ],
    },
    { name: 'rtl', label: 'Right to left', type: 'checkbox', default: false },
  ],
  sources: {
    html: '<script type="module">\n  import \'@warlockcode/warui/components/icon/war-icon\';\n  import \'@warlockcode/warui/components/icon/icons/search\';\n</script>\n<war-icon name="search" label="Search"></war-icon>',
    react:
      "import { WarIconSvg } from '@warlockcode/warui-react/icon-svg';\nimport { searchIcon } from '@warlockcode/warui/components/icon/icons/search';\n\n<WarIconSvg icon={searchIcon} size={18} label=\"Search\" />",
    angular:
      '<war-icon-angular name="search" label="Search"></war-icon-angular>',
    vue: '<WarIcon name="search" label="Search" />',
    blazor: '<WarIcon Name="search" Label="Search" />',
  },
  async render(target, values) {
    await import('@warlockcode/warui/components/icon/war-icon');
    const list = target.ownerDocument.createElement('ul');
    list.dir = values.rtl ? 'rtl' : 'ltr';
    list.style.cssText =
      'display:grid;grid-template-columns:repeat(auto-fill,minmax(8rem,1fr));gap:1rem;list-style:none;padding:0';
    const icons = NAMES.map((name) => {
      const item = target.ownerDocument.createElement('li');
      const icon = target.ownerDocument.createElement('war-icon');
      Object.assign(icon, { name, size: String(values.size) });
      item.style.cssText = 'display:flex;align-items:center;gap:.5rem';
      item.append(icon, name);
      list.append(item);
      return icon;
    });
    target.replaceChildren(list);
    await Promise.all(icons.map((icon) => icon.updateComplete));
  },
};

export default example;
