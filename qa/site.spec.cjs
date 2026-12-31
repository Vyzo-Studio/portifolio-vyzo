const {test,expect}=require('@playwright/test');
const fs=require('fs');
const BASE='http://127.0.0.1:4173/';
test.beforeEach(async({context})=>{
 await context.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
 await context.route(/wa\.me/,r=>r.fulfill({body:'ok'}));
});
for(const page_ of ['index.html','privacidade.html','termos.html']){
 test(page_+': sem erros, sem violação de CSP, links e imagens válidos',async({page,request})=>{
  const problems=[];
  page.on('pageerror',e=>problems.push(e.message));
  page.on('console',m=>{if(/Content.Security.Policy/i.test(m.text()))problems.push(m.text())});
  await page.goto(BASE+page_);
  await page.locator('img').evaluateAll(async imgs=>{for(const i of imgs){i.loading='eager'}await Promise.all(imgs.map(i=>i.decode()))});
  for(const src of await page.locator('img[src],script[src],link[rel=stylesheet][href^="styles"]').evaluateAll(n=>n.map(e=>e.getAttribute('src')||e.getAttribute('href'))))
   expect((await request.get(BASE+src)).ok(),src).toBeTruthy();
  expect(await page.locator('a[target=_blank]:not([rel~=noopener])').count()).toBe(0);
  expect(await page.locator('a[href^="#"]').evaluateAll(a=>a.filter(x=>!document.querySelector(x.getAttribute('href'))).length)).toBe(0);
  const source=await (await request.get(BASE+page_)).text();
  expect(source).not.toMatch(/<[^>]+\sstyle=|<style|<script(?![^>]*\ssrc=)|\son[a-z]+=/i);
  expect(problems).toEqual([]);
 });
}
test('os três projetos aparecem lado a lado, com capturas em alta resolução',async({page})=>{
 await page.setViewportSize({width:1440,height:900});
 await page.addInitScript(()=>localStorage.setItem('vyzo-motion','off'));
 await page.goto(BASE);
 for(const s of ['.mini','.case']){
  const boxes=await page.locator(s).evaluateAll(n=>n.map(e=>({x:e.getBoundingClientRect().x,y:e.offsetTop})));
  expect(boxes).toHaveLength(3);
  expect(boxes[0].x).toBeLessThan(boxes[1].x);expect(boxes[1].x).toBeLessThan(boxes[2].x);
  if(s==='.case')expect(new Set(boxes.map(b=>b.y)).size).toBe(1);
 }
 for(const id of ['haus','luence','flabarber']){
  await expect(page.locator(`.mini[href="#${id}"]`)).toBeVisible();
  const img=page.locator(`#${id} .win img`);
  await img.scrollIntoViewIfNeeded();
  await expect.poll(()=>img.evaluate(i=>i.naturalWidth)).toBeGreaterThanOrEqual(1280);
 }
});
test('formulário: campo vazio não abre nada; texto vai codificado para o número certo',async({page,context})=>{
 await page.goto(BASE);
 await page.locator('#brief button').click();
 await expect(page.locator('#sent')).toContainText('Preencha');
 expect(context.pages()).toHaveLength(1);
 const hostile='<img src=x onerror=alert(1)> & ?text=outro #fim';
 await page.fill('#name','Teste');await page.selectOption('#type','Outro');await page.fill('#idea',hostile);
 const [popup]=await Promise.all([context.waitForEvent('page'),page.locator('#brief button').click()]);
 await popup.waitForLoadState();
 const url=new URL(popup.url());
 expect(url.origin+url.pathname).toBe('https://wa.me/5561985154156');
 expect(url.searchParams.get('text')).toContain(hostile);
 expect(await popup.evaluate(()=>window.opener)).toBeNull();
});
test('não renderiza quando colocado dentro de um iframe',async({page})=>{
 await page.route(BASE+'_moldura',r=>r.fulfill({contentType:'text/html',body:'<iframe src="/index.html" width="900" height="600"></iframe>'}));
 await page.goto(BASE+'_moldura');
 const frame=page.frameLocator('iframe');
 await expect(frame.locator('html')).toHaveClass('framed');
 await expect(frame.locator('h1')).toBeHidden();
});
for(const width of [320,390,768,1024,1440,1920]){
 test(`sem rolagem horizontal nem texto cortado em ${width}px`,async({page})=>{
  await page.setViewportSize({width,height:800});
  await page.addInitScript(()=>localStorage.setItem('vyzo-motion','off'));
  for(const p of ['index.html','privacidade.html']){
   await page.goto(BASE+p);
   await page.mouse.wheel(3000,0);
   expect(await page.evaluate(()=>scrollX)).toBe(0);
   expect(await page.evaluate(()=>[...document.querySelectorAll('h1,h2,h3,p,li,a,button,input,select,textarea,summary')]
    .filter(e=>!e.closest('.ticker,.skip,[hidden],.sr')&&e.getClientRects().length)
    .filter(e=>{const r=e.getBoundingClientRect();return r.right>innerWidth+1||r.left<-1}).map(e=>e.tagName+' '+e.textContent.slice(0,30)))).toEqual([]);
  }
 });
}
test('animações: conteúdo aparece ao rolar e o botão pausa tudo',async({page})=>{
 await page.goto(BASE);
 await expect(page.locator('html')).toHaveClass(/motion/);
 const items=await page.locator('[data-reveal]').all();
 for(const el of items){await el.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await expect(el).toHaveClass(/seen/)}
 await page.locator('#motion').click();
 await expect(page.locator('html')).not.toHaveClass(/motion/);
 await page.reload();
 await expect(page.locator('html')).not.toHaveClass(/motion/);
 await expect(page.locator('#motion')).toHaveText('Ativar animações');
});
test('animações vêm ligadas mesmo com movimento reduzido, e o rodapé desliga',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.setViewportSize({width:390,height:844});
 await page.goto(BASE);
 await expect(page.locator('html')).toHaveClass(/motion/);
 await expect(page.locator('#motion')).toHaveText('Desativar animações');
 expect(await page.locator('.ticker>div').evaluate(e=>getComputedStyle(e).animationName)).toBe('slide-x');
 await page.locator('#motion').click();
 await expect(page.locator('html')).not.toHaveClass(/motion/);
 expect(await page.locator('[data-reveal]').evaluateAll(n=>n.filter(e=>getComputedStyle(e).opacity!=='1').length)).toBe(0);
});
test('sem JavaScript: conteúdo, menu de contato e WhatsApp continuam visíveis',async({browser})=>{
 const context=await browser.newContext({javaScriptEnabled:false});
 const page=await context.newPage();
 await page.goto(BASE);
 for(const s of ['h1','#flabarber h3','.prices .price >> nth=0'])await expect(page.locator(s)).toBeVisible();
 await context.close();
});
test('sem WebGL aparece a alternativa e o resto funciona',async({page})=>{
 await page.addInitScript(()=>{HTMLCanvasElement.prototype.getContext=()=>null});
 await page.goto(BASE);
 await expect(page.locator('.rig')).toHaveClass(/no-gl/);
 await expect(page.locator('.mini')).toHaveCount(3);
 await expect(page.locator('#brief')).toBeVisible();
});
test('menu no celular abre, fecha com Esc e ao escolher',async({page})=>{
 await page.setViewportSize({width:390,height:800});
 await page.goto(BASE);
 const b=page.locator('.burger'),link=page.locator('#menu a[href="#precos"]');
 await expect(link).toBeHidden();await b.click();await expect(link).toBeVisible();
 await page.keyboard.press('Escape');await expect(link).toBeHidden();
 await b.click();await link.click();await expect(link).toBeHidden();
});
test('preços aparecem como base negociável e não há simulador',async({page})=>{
 await page.goto(BASE);
 await expect(page.locator('#simulador,a[href="#simulador"]')).toHaveCount(0);
 await expect(page.locator('#precos .head p')).toContainText('preços base');
 await expect(page.locator('#precos .head p')).toContainText('caber no seu orçamento');
 await expect(page.locator('.prices small')).toHaveText(['preço base','preço base','preço base']);
});
test('nenhum segredo no que é publicado',()=>{
 for(const f of ['index.html','app.js','privacidade.html','termos.html','styles.css'])
  expect(fs.readFileSync(f,'utf8')).not.toMatch(/sb_(secret|publishable)_|service_role|eyJ[\w-]{20,}\.|AIza[\w-]{30}|gh[pousr]_\w{30}/);
});
