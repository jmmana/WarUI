// Printing from a hidden frame; loaded on the first print.
/** Prints an HTML document from a hidden frame. */
export function openPrintDocument(html: string): void {
  const frame = document.createElement('iframe');
  frame.setAttribute('aria-hidden', 'true');
  frame.style.cssText = 'position:fixed;width:0;height:0;border:0';
  document.body.append(frame);
  const page = frame.contentDocument!;
  page.open();
  page.write(html);
  page.close();
  frame.contentWindow?.print();
  setTimeout(() => frame.remove(), 1000);
}

/** Prints page frames from a hidden frame; each page breaks after itself and never inside. */
export function openPrintPages(
  pages: { svg: string; caption: string }[],
  title: string,
): void {
  const frame = document.createElement('iframe');
  frame.setAttribute('aria-hidden', 'true');
  frame.style.cssText = 'position:fixed;width:0;height:0;border:0';
  document.body.append(frame);
  const page = frame.contentDocument!;
  page.title = title;
  const sheet = page.createElement('style');
  sheet.textContent =
    '.page{break-inside:avoid;break-after:page}.page:last-child{break-after:auto}.page svg{max-width:100%;height:auto}';
  page.head.append(sheet);
  for (const item of pages) {
    const holder = page.createElement('section');
    holder.className = 'page';
    holder.append(
      page.importNode(
        new DOMParser().parseFromString(item.svg, 'image/svg+xml')
          .documentElement,
        true,
      ),
    );
    const caption = page.createElement('p');
    caption.textContent = item.caption;
    holder.append(caption);
    page.body.append(holder);
  }
  frame.contentWindow?.print();
  setTimeout(() => frame.remove(), 1000);
}
