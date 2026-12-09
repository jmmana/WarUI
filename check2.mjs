import { chromium } from '@playwright/test';
const b = await chromium.launch(); const page = await b.newPage({viewport:{width:1000,height:800}});
const errs=[]; page.on('pageerror',e=>errs.push(e.message));
async function load(id, open=true){ await page.goto('http://localhost:5391/_check.html'); await page.waitForFunction(()=>window.run); await page.evaluate(i=>window.run('drawer','DRAW-'+i),id); if(open){await page.getByRole('button',{name:'Open drawer'}).click(); await page.waitForTimeout(600);} }
const st=()=>page.evaluate(()=>{const d=document.querySelector('war-drawer');const p=d.shadowRoot.querySelector('.panel').getBoundingClientRect();return [d.getAttribute('data-state'),p.x|0,p.y|0,p.width|0,p.height|0,document.querySelector('[role=log]').textContent.split('\n').filter(l=>/swipe|snap|after-close|announced|landmark|close button|focused|aria/.test(l)).slice(-3).join(' / ').slice(-200)].join(' ')});
async function drag(x1,y1,x2,y2){await page.mouse.move(x1,y1);await page.mouse.down();await page.mouse.move(x2,y2,{steps:8});await page.waitForTimeout(150);await page.mouse.up();await page.waitForTimeout(700);}
await load('A04-F01'); await drag(750,400,980,400); console.log('F01',await st());
await load('A04-F04'); await drag(750,400,850,400); console.log('F04short',await st());
await load('A04-F14'); await drag(500,350,500,150); console.log('F14',await st());
await load('A04-F02',false); await drag(690,150,550,150); console.log('F02',await st());
await load('A04-F18',false); await drag(40,150,200,150); console.log('F18',await st());
await load('A04-F21'); await page.getByRole('button',{name:'Open child'}).click(); await page.waitForTimeout(600); await drag(850,500,990,500); console.log('F21', await page.evaluate(()=>[...document.querySelectorAll('war-drawer')].map(d=>d.open)));
await load('A08-F11'); console.log('F11',await st());
await load('A08-F17'); console.log('F17',await st());
await load('A08-F10',false); await page.keyboard.press('Alt+m'); console.log('F10', await page.evaluate(()=>document.activeElement.localName));
await load('A08-F07'); console.log('F07', await page.evaluate(()=>document.activeElement.localName));
console.log(errs); await b.close();
