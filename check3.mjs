import { chromium } from '@playwright/test';
const b = await chromium.launch(); const page = await b.newPage({viewport:{width:1000,height:800}});
const errs=[]; page.on('pageerror',e=>errs.push(e.message));
const ids=process.argv.slice(2); const bad=[];
for (const arg of ids){ const [id,...clicks]=arg.split(':');
  await page.goto('http://localhost:5391/_check.html'); await page.waitForFunction(()=>window.run);
  const before=errs.length;
  await page.evaluate(i=>window.run('drawer','DRAW-'+i),id);
  for(const t of ['Open drawer',...clicks]){ await page.evaluate(t=>[...document.querySelectorAll('button')].find(b=>b.textContent===t)?.click(),t); await page.waitForTimeout(clicks.length||t?500:0); }
  if(errs.length>before) bad.push(id+' '+errs.at(-1));
  if(process.env.SHOW?.includes(id)) console.log(id, !(await page.evaluate(()=>document.querySelector('war-drawer')?.shadowRoot?.querySelector('.panel'))) ? 'NOPANEL '+errs.join() : await page.evaluate(()=>{const d=document.querySelector('war-drawer');const p=d.shadowRoot.querySelector('.panel').getBoundingClientRect();return [d.getAttribute('data-state'),d.mode,p.x|0,p.y|0,p.width|0,p.height|0,document.querySelector('[role=log]').textContent.split('\n').filter(l=>l&&!/state-change|before|open-change|size-change/.test(l)).join(' / ').slice(0,200)].join(' ')}));
}
console.log(ids.length,'checked; bad',bad); await b.close();
