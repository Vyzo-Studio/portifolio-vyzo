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
  await page.locator('img').evaluateAll(async imgs=>{for(const i of imgs){i.loading='eager'}await Promise.all(imgs.filter(i=>!i.closest('[hidden]')).map(i=>i.decode()))});
  for(const src of await page.locator('img[src],script[src],link[rel=stylesheet][href^="styles"]').evaluateAll(n=>n.map(e=>e.getAttribute('src')||e.getAttribute('href'))))
   expect((await request.get(BASE+src)).ok(),src).toBeTruthy();
  expect(await page.locator('a[target=_blank]:not([rel~=noopener])').count()).toBe(0);
  expect(await page.locator('a[href^="#"]').evaluateAll(a=>a.filter(x=>!document.querySelector(x.getAttribute('href'))).length)).toBe(0);
  expect(await page.locator('[style],script:not([src])').count()).toBe(0);
  expect(problems).toEqual([]);
 });
}
test('destaque troca de projeto',async({page})=>{
 await page.goto(BASE);
 for(const id of ['luence','flabarber','nostalgia','academy','haus']){
  await page.locator(`[data-show=${id}]`).click();
  await expect(page.locator(`[data-slide=${id}]`)).toBeVisible();
  await expect(page.locator('[data-slide]:visible')).toHaveCount(1);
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
 test(`sem rolagem horizontal em ${width}px`,async({page})=>{
  await page.setViewportSize({width,height:800});
  for(const p of ['index.html','privacidade.html']){
   await page.goto(BASE+p);
   expect(await page.evaluate(()=>[...document.querySelectorAll('body *')].filter(e=>!e.closest('.tabs,.skip,[hidden]')&&e.getBoundingClientRect().right>innerWidth+1).length)).toBe(0);
  }
 });
}
test('nenhum segredo no que é publicado',()=>{
 for(const f of ['index.html','app.js','privacidade.html','termos.html','styles.css'])
  expect(fs.readFileSync(f,'utf8')).not.toMatch(/sb_(secret|publishable)_|service_role|eyJ[\w-]{20,}\.|AIza[\w-]{30}|gh[pousr]_\w{30}/);
});
