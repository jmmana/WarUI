import { createElement as h } from 'react';
import '@warlockcode/warui-themes/tokens.css';

export const metadata = { title: 'WarUI app router sample' };

export default function Layout({ children }) {
  return h('html', { lang: 'en' }, h('body', null, children));
}
