const {test,expect}=require('@playwright/test');
const base=process.env.VYZO_BASE_URL||'http://127.0.0.1:4173/';
const path=require('node:path');const fs=require('node:fs');
test.beforeEach(async ({page})=>{await page.emulateMedia({reducedMotion:'reduce'});});
test('oito categorias, detalhes, CTA contextual e FAQ',async({page})=>{
 await page.goto(base);
 const cards=page.locator('.service-card');await expect(cards).toHaveCount(8);
 const titles=await cards.locator('h3').allTextContents();
 expect(titles).toEqual(['Branding & Identidade Visual','Design & Direção Criativa','Web Design & UI/UX','Software & Sistemas Digitais','Inteligência Artificial','Automação & Integrações','Marketing & Estratégia Comercial','Fashion & Apparel Design']);
 await page.locator('.services-dot').last().click();await cards.last().locator('.service-more').click();
 await expect(page.locator('#service-detail')).toContainText('Fashion & Apparel');
 await page.locator('#service-detail').getByRole('button',{name:'Planejar este projeto'}).click();
 await expect(page.locator('#project-type')).toHaveValue('Design de vestuário');
 const question=page.locator('#faq details').first();await question.locator('summary').click();await expect(question).toHaveAttribute('open','');
 const solution=page.locator('#solucoes details').nth(2);await solution.locator('summary').click();await solution.locator('a').click();await expect(page.locator('#project-type')).toHaveValue('Automação');
});
test('mobile menu, navegação e retorno do foco',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto(base);
 const menu=page.locator('#menu-toggle');await menu.click();await expect(page.locator('#mobile-menu')).toBeVisible();
 await page.keyboard.press('Escape');await expect(page.locator('#mobile-menu')).toBeHidden();await expect(menu).toBeFocused();
 await menu.click();await page.locator('#mobile-menu a[href="#servicos"]').click();await expect(page.locator('#mobile-menu')).toBeHidden();await expect(page).toHaveURL(/#servicos/);
 await page.locator('.project-media').first().click();await expect(page.locator('#case-modal')).toBeVisible();await expect(page.locator('#modal-close')).toBeFocused();await page.keyboard.press('Escape');await expect(page.locator('#case-modal')).toBeHidden();await expect(page.locator('.project-media').first()).toBeFocused();
});
test('case compartilhável, galeria, foco, projeto relacionado e CTA',async({page})=>{
 await page.goto(base+'?projeto=vyzo-site');await expect(page.locator('#modal-title')).toBeVisible();await expect(page.locator('.case-story')).toContainText('Implementação');
 await expect(page.locator('main')).toHaveAttribute('inert','');
 const thumb=page.locator('.modal-gallery button').last();await thumb.click();await expect(page.locator('.modal-hero img')).toHaveAttribute('src',/vyzo-logo/);
 await expect(page.locator('.modal-hero img')).toHaveJSProperty('complete',true);
 await page.locator('.related-links button').last().click();await expect(page.locator('#modal-title')).toBeVisible();await expect(page).not.toHaveURL(/projeto=vyzo-site/);
 await page.getByRole('button',{name:'Solicitar projeto semelhante'}).click();await expect(page.locator('#case-modal')).toBeHidden();await expect(page.locator('#project-type')).not.toHaveValue('');
});
test('briefing: erros, contexto, extras, revisão, cópia e invalidação',async({page})=>{
 await page.goto(base);await page.locator('.form-submit').click();await expect(page.locator('#client-name')).toHaveAttribute('aria-invalid','true');await expect(page.locator('#client-name')).toBeFocused();
 await page.locator('#client-name').fill('Pessoa QA');await page.locator('#client-contact').fill('@teste_qa');await page.locator('#project-type').selectOption('Automação');await page.locator('#planner-extra summary').click();await expect(page.locator('#context-label')).toContainText('tarefas manuais');await page.locator('[name=channel]').selectOption('Instagram');await page.locator('[name=objective]').selectOption('Organizar processos');await page.locator('[name=extraService]').first().check();await page.locator('#context-answer').fill('Processo de triagem manual');await page.locator('#project-description').fill('Preciso organizar meus processos de atendimento.');await page.locator('.form-submit').click();await expect(page.locator('#form-feedback')).toBeVisible();await expect(page.locator('#brief-preview')).toHaveValue(/Serviços complementares/);
 await page.locator('#brief-preview').fill('Resumo editado para QA');await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.__qaCopied=text}}}));await page.locator('#copy-brief').click();await expect.poll(()=>page.evaluate(()=>window.__qaCopied)).toBe('Resumo editado para QA');await expect(page.locator('#copy-brief')).toContainText('Copiado');await expect(page.locator('#open-direct')).toHaveAttribute('href','https://ig.me/m/vyzo_std');
 await page.locator('#project-description').fill('Novo contexto atualizado para o teste.');await expect(page.locator('#form-feedback')).toBeHidden();await page.locator('.form-submit').click();await expect(page.locator('#brief-preview')).toHaveValue(/Novo contexto atualizado/);
});
test('Lab: filtro calcula indicadores, regra determinística, UI e marca',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(base+'lab.html');
 await expect(page.locator('#lab-rows tr')).toHaveCount(6);await expect(page.locator('#metric-count')).toHaveText('6');await page.locator('#status-filter').selectOption('Concluído');await expect(page.locator('#lab-rows tr')).toHaveCount(2);await expect(page.locator('#metric-done')).toHaveText('2');
 await page.locator('#flow-type').selectOption('suporte');await page.locator('#flow-priority').check();await page.locator('#flow-run').click();await expect(page.locator('#flow-output')).toContainText('Suporte técnico · Prioridade alta');await expect(page.locator('#flow-output')).toContainText('Nenhuma solicitação foi enviada');
 await page.locator('button[data-device=mobile]').click();await expect(page.locator('#lab-preview')).toHaveAttribute('data-device','mobile');await page.locator('button[data-surface=azul]').click();await expect(page.locator('#brand-preview')).toHaveAttribute('data-surface','azul');expect(errors).toEqual([]);
});
test('movimento reduzido, assets, links locais e sem erros de página',async({page,request})=>{
 const errors=[];const failures=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)failures.push(r.url())});await page.goto(base);
 await expect(page.locator('html')).toHaveAttribute('data-cinema-mode','reduced');expect(await page.locator('.ticker-track').evaluate(e=>getComputedStyle(e).animationName)).toBe('none');
 await page.evaluate(async()=>{for(const img of document.images)img.loading='eager';await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})))});
 expect(await page.locator('img').evaluateAll(imgs=>imgs.filter(i=>!i.complete||!i.naturalWidth).map(i=>i.src))).toEqual([]);
 const internal=await page.locator('a[href]').evaluateAll(links=>[...new Set(links.map(a=>a.getAttribute('href')).filter(x=>x&&!x.startsWith('http')&&!x.startsWith('#')))]);
 for(const href of internal){const r=await request.get(new URL(href,base).href);expect(r.status(),href).toBe(200)}
 const anchors=await page.locator('a[href^="#"]').evaluateAll(links=>links.filter(a=>!document.getElementById(a.hash.substring(1))).map(a=>a.hash));expect(anchors).toEqual([]);
 expect(errors).toEqual([]);expect(failures).toEqual([]);
});
for(const [width,height] of [[320,620],[390,844],[412,915],[820,1180],[844,390],[1024,768],[1440,900],[1920,1080]]){
 test('Lab e modal responsivos '+width+'×'+height,async({page})=>{
  await page.setViewportSize({width,height});await page.goto(base+'lab.html');await expect(page.locator('#metric-count')).toHaveText('6');expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+2);
  await page.goto(base+'?projeto=vyzo-brand');await expect(page.locator('#modal-close')).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+2);
  const r=await page.locator('.modal').boundingBox();expect(r.height).toBeLessThanOrEqual(height+1);expect(r.width).toBeLessThanOrEqual(width+1);await page.keyboard.press('Escape');await expect(page.locator('#case-modal')).toBeHidden();
 });
}
test('capturas visuais e métricas observáveis',async({browser,browserName},testInfo)=>{
 test.setTimeout(120000);
 const dir=path.join('evidence',testInfo.project.name);fs.mkdirSync(dir,{recursive:true});
 for(const [width,height] of [[1440,900],[390,844]]){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
  for(const [label,url] of [['V6',base],['Lab',base+'lab.html'],...(process.env.VYZO_BASELINE_URL?[['V5',process.env.VYZO_BASELINE_URL]]:[])]){
   await page.goto(url,{waitUntil:'load'});await page.evaluate(async()=>{for(const i of document.images)i.loading='eager';await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})));await document.fonts.ready});
   await page.screenshot({path:path.join(dir,label+'-'+width+'.jpg'),fullPage:true,type:'jpeg',quality:85,animations:'disabled'});
   const metrics=await page.evaluate(()=>{const n=performance.getEntriesByType('navigation')[0];return {domContentLoadedMs:Math.round(n.domContentLoadedEventEnd),loadMs:Math.round(n.loadEventEnd),transferBytes:n.transferSize,resourceCount:performance.getEntriesByType('resource').length,scrollWidth:document.documentElement.scrollWidth}});
   fs.writeFileSync(path.join(dir,label+'-'+width+'.json'),JSON.stringify(metrics,null,2));
  }
  await page.goto(base+'?projeto=vyzo-brand');await expect(page.locator('#case-modal')).toBeVisible();await page.screenshot({path:path.join(dir,'modal-'+width+'.jpg'),type:'jpeg',quality:85});await page.close();
 }
});
