import '@warlockcode/warui-themes/tokens.css';

export const metadata = { title: 'WarUI app router sample' };

export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
