(()=>{
'use strict';
// GitHub Pages não permite o cabeçalho frame-ancestors; impede uso do site dentro de outro.
if(window.top!==window.self){document.documentElement.classList.add('framed');return;}
const $=s=>document.querySelector(s),$$=s=>document.querySelectorAll(s);
const year=$('#year');if(year)year.textContent=new Date().getFullYear();
$$('[data-show]').forEach(button=>button.addEventListener('click',()=>{
  $$('[data-show]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  $$('[data-slide]').forEach(f=>{f.hidden=f.dataset.slide!==button.dataset.show;});
}));
const form=$('#brief');
if(!form)return;
form.hidden=false;
form.addEventListener('submit',event=>{
  event.preventDefault();
  const fields=[...form.querySelectorAll('input,select,textarea')];
  const empty=fields.find(f=>!f.value.trim());
  const status=$('#sent');
  if(empty){empty.focus();status.textContent='Preencha os três campos para abrir o WhatsApp.';return;}
  const [name,type,idea]=fields.map(f=>f.value.trim());
  const text=`Olá, VYZO! Sou ${name}.\nPreciso de: ${type}.\n${idea}`;
  window.open('https://wa.me/5561985154156?text='+encodeURIComponent(text),'_blank','noopener,noreferrer');
  status.textContent='Confirme o envio na janela do WhatsApp. Se ela não abriu, libere pop-ups ou use o botão do topo.';
});
})();
