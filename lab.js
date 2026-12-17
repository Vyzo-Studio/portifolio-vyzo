(() => {
'use strict';
const $=s=>document.querySelector(s);
const $$=s=>Array.from(document.querySelectorAll(s));
const rows=[
 ['D-101','Branding','Novo',900],['D-102','Web','Em andamento',2100],['D-103','Automação','Concluído',1500],['D-104','Web','Concluído',1800],['D-105','Branding','Em andamento',750],['D-106','Automação','Novo',1200]
];
const currency=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
function element(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e}
function render(){
 const filter=$('#status-filter').value;
 const selected=rows.filter(r=>filter==='todos'||r[2]===filter);
 $('#metric-count').textContent=selected.length;
 $('#metric-value').textContent=currency.format(selected.reduce((total,r)=>total+r[3],0));
 $('#metric-done').textContent=selected.filter(r=>r[2]==='Concluído').length;
 const tbody=$('#lab-rows');tbody.replaceChildren();
 for(const row of selected){const tr=element('tr');[row[0],row[1],row[2],currency.format(row[3])].forEach(v=>tr.append(element('td',v)));tbody.append(tr)}
 const chart=$('#lab-chart');chart.replaceChildren();
 for(const category of ['Branding','Web','Automação']){
  const count=selected.filter(r=>r[1]===category).length;
  const bar=element('div',undefined,'lab-bar-row'), track=element('div',undefined,'lab-bar-track'), fill=element('i');fill.style.width=(selected.length?count/selected.length*100:0)+'%';track.setAttribute('aria-hidden','true');track.append(fill);bar.append(element('span',category),track,element('strong',String(count)));chart.append(bar);
 }
}
$('#status-filter').addEventListener('change',render);render();
$('#flow-run').addEventListener('click',()=>{
 const type=$('#flow-type').value,priority=$('#flow-priority').checked;
 const teams={comercial:'Comercial',suporte:'Suporte técnico',financeiro:'Financeiro'};
 const out=$('#flow-output');out.replaceChildren(element('strong',teams[type]+' · '+(priority?'Prioridade alta':'Prioridade normal')),element('p','Entrada validada → '+(priority?'fila prioritária':'fila padrão')+' → encaminhamento para '+teams[type]+'. Nenhuma solicitação foi enviada.'));
});
function switches(selector,key,target){$$(selector).forEach(b=>b.addEventListener('click',()=>{$$(selector).forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))});$(target).dataset[key]=b.dataset[key]}))}
switches('[data-device].filter','device','#lab-preview');switches('[data-surface].filter','surface','#brand-preview');
})();
