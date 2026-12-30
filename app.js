(()=>{
'use strict';
// GitHub Pages não permite o cabeçalho frame-ancestors; impede uso do site dentro de outro.
if(window.top!==window.self){document.documentElement.classList.add('framed');return;}
const root=document.documentElement;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const year=$('#year');if(year)year.textContent=new Date().getFullYear();
const WA='https://wa.me/5561985154156?text=';
const store={get(){try{return localStorage.getItem('vyzo-motion')}catch(e){return null}},set(v){try{localStorage.setItem('vyzo-motion',v)}catch(e){}}};
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let motion=store.get()?store.get()==='on':!reduce.matches;
const fine=matchMedia('(pointer: fine)').matches;

/* Menu do celular */
const burger=$('.burger'),menu=$('#menu');
function setMenu(open){burger.setAttribute('aria-expanded',String(open));burger.setAttribute('aria-label',open?'Fechar menu':'Abrir menu');menu.classList.toggle('open',open)}
if(burger){
  burger.addEventListener('click',()=>setMenu(burger.getAttribute('aria-expanded')!=='true'));
  menu.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false)});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){setMenu(false);burger.focus()}});
}

/* Revelação com desfoque: uma vez só, e nada fica escondido sem JavaScript */
const reveals=$$('[data-reveal]');
const show=el=>el.classList.add('seen');
const io='IntersectionObserver' in window?new IntersectionObserver(list=>list.forEach(e=>{if(e.isIntersecting){show(e.target);io.unobserve(e.target)}}),{rootMargin:'0px 0px -12% 0px'}):null;
reveals.forEach(el=>{
  const i=[...el.parentElement.children].filter(c=>c.hasAttribute('data-reveal')).indexOf(el);
  el.style.setProperty('--d',Math.max(i,0)%4*110+'ms');
  if(io)io.observe(el);else show(el);
});
document.addEventListener('focusin',e=>{const el=e.target.closest('[data-reveal]');if(el)show(el)});

/* Inclinação 3D que acompanha o ponteiro */
if(fine)$$('[data-tilt]').forEach(el=>{
  el.addEventListener('pointermove',e=>{
    if(!motion)return;
    const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    el.style.setProperty('--ry',(x*10).toFixed(2)+'deg');el.style.setProperty('--rx',(-y*8).toFixed(2)+'deg');
    el.style.setProperty('--mx',((x+.5)*100).toFixed(1)+'%');el.style.setProperty('--my',((y+.5)*100).toFixed(1)+'%');
  });
  el.addEventListener('pointerleave',()=>{el.style.removeProperty('--rx');el.style.removeProperty('--ry')});
});

/* Efeitos ligados à rolagem */
const bar=$('.progress'),header=$('.top'),words=$$('.manifesto span'),manifesto=$('.manifesto'),steps=$('.steps'),links=$$('#menu a');
const sections=links.map(a=>$(a.getAttribute('href'))).filter(Boolean);
const clamp=v=>Math.max(0,Math.min(1,v));
let ticking=false;
function frame(){
  ticking=false;
  const h=innerHeight,max=root.scrollHeight-h;
  if(bar)bar.style.transform=`scaleX(${max>0?clamp(scrollY/max):0})`;
  if(header)header.classList.toggle('solid',scrollY>20);
  root.style.setProperty('--scroll',motion?Math.min(scrollY,900).toFixed(0):'0');
  if(manifesto){
    const r=manifesto.getBoundingClientRect(),p=clamp((h*.86-r.top)/(h*.5+r.height*.4));
    words.forEach((w,i)=>w.classList.toggle('lit',!motion||i<p*words.length));
  }
  if(steps){const r=steps.getBoundingClientRect();steps.style.setProperty('--fill',motion?clamp((h*.7-r.top)/r.height).toFixed(3):'1')}
  let active='';
  sections.forEach(s=>{if(s.getBoundingClientRect().top<h*.4)active='#'+s.id});
  links.forEach(a=>a.classList.toggle('active',a.getAttribute('href')===active));
}
const request=()=>{if(!ticking){ticking=true;requestAnimationFrame(frame)}};
addEventListener('scroll',request,{passive:true});addEventListener('resize',request,{passive:true});

/* Anel 3D desenhado em WebGL, sem bibliotecas */
const orb=(()=>{
  const canvas=$('#orb');if(!canvas)return null;
  const gl=canvas.getContext('webgl',{premultipliedAlpha:true,antialias:false});
  const fail=()=>{canvas.parentElement.classList.add('no-gl');return null};
  if(!gl)return fail();
  const vs='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const fs=`precision highp float;
  uniform float t,size;uniform vec2 m;
  mat2 R(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
  float map(vec3 p){
    p.yz*=R(1.05+m.y*.35);p.xz*=R(.35+m.x*.5+sin(t*.23)*.35);p.xy*=R(t*.12);
    float a=atan(p.z,p.x);vec2 q=vec2(length(p.xz)-1.22,p.y);q*=R(a*1.5+t*.55);
    vec2 d=abs(q)-vec2(.25,.07);return (length(max(d,0.))+min(max(d.x,d.y),0.)-.09)*.6;
  }
  vec3 normal(vec3 p){vec2 e=vec2(.002,-.002);return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));}
  void main(){
    vec2 uv=(gl_FragCoord.xy*2.-size)/size;
    vec3 ro=vec3(0.,0.,4.4),rd=normalize(vec3(uv,-2.55));
    float z=2.2,glow=0.;bool hit=false;
    for(int i=0;i<72;i++){float d=map(ro+rd*z);glow+=.012*exp(-d*11.);if(d<.0015){hit=true;break;}z+=d;if(z>7.)break;}
    vec3 violet=vec3(.56,.22,1.),blue=vec3(.16,.46,1.);
    vec3 col=violet*glow*.55;float a=glow*.45;
    if(hit){
      vec3 p=ro+rd*z,n=normal(p),r=reflect(rd,n);
      float fres=pow(1.-max(dot(n,-rd),0.),2.5),diff=max(dot(n,normalize(vec3(-.5,.8,.6))),0.);
      vec3 base=mix(violet,blue,.5+.5*sin(n.x*2.2+n.y*1.4+t*.4));
      float band=pow(max(0.,sin(r.y*4.+r.x*2.)),12.),spec=pow(max(dot(r,normalize(vec3(.4,.7,.6))),0.),36.);
      col=base*(.12+.75*diff)+vec3(.75,.62,1.)*fres*.9+vec3(.6,.75,1.)*band*.5+spec;a=1.;
    }
    a=clamp(a,0.,1.);gl_FragColor=vec4(min(col,1.)*a,a);
  }`;
  const prog=gl.createProgram();
  for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
    const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))return fail();
    gl.attachShader(prog,sh);
  }
  gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))return fail();
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const loc=gl.getAttribLocation(prog,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  const ut=gl.getUniformLocation(prog,'t'),us=gl.getUniformLocation(prog,'size'),um=gl.getUniformLocation(prog,'m');
  let cap=560,slow=0,visible=true,raf=0,time=2.4,last=0,mx=0,my=0,tx=0,ty=0;
  function draw(){
    const px=Math.min(cap,Math.round(canvas.clientWidth*Math.min(devicePixelRatio||1,1.25)));
    if(!px)return;
    if(canvas.width!==px){canvas.width=canvas.height=px;gl.viewport(0,0,px,px)}
    gl.uniform1f(ut,time);gl.uniform1f(us,px);gl.uniform2f(um,mx,my);gl.drawArrays(gl.TRIANGLES,0,3);
  }
  function loop(now){
    raf=0;if(!motion||!visible||document.hidden)return;
    if(now-last>=30){if(last&&now-last<400){slow=now-last>55?slow+1:Math.max(0,slow-1);if(slow>20&&cap>240){cap-=80;slow=0}}time+=Math.min(now-last,60)/1000;last=now;mx+=(tx-mx)*.08;my+=(ty-my)*.08;draw()}
    raf=requestAnimationFrame(loop);
  }
  const start=()=>{if(motion&&!raf)raf=requestAnimationFrame(loop);else if(!motion)draw()};
  addEventListener('pointermove',e=>{tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5},{passive:true});
  addEventListener('resize',()=>draw(),{passive:true});
  document.addEventListener('visibilitychange',start);
  canvas.addEventListener('webglcontextlost',fail);
  if('IntersectionObserver' in window)new IntersectionObserver(es=>{visible=es[0].isIntersecting;start()}).observe(canvas);
  draw();
  return {start};
})();

/* Botão de animações */
const toggle=$('#motion');
function applyMotion(){
  root.classList.toggle('motion',motion);
  if(toggle){toggle.hidden=false;toggle.textContent=motion?'Pausar animações':'Ativar animações'}
  if(orb)orb.start();
  request();
}
if(toggle)toggle.addEventListener('click',()=>{motion=!motion;store.set(motion?'on':'off');if(motion)reveals.forEach(show);applyMotion()});
applyMotion();

/* Simulador: o texto digitado só entra como texto, nunca como HTML */
const device=$('#device');
if(device){
  const KINDS={barber:['Barbearia','Seu próximo corte começa aqui','Agendar horário',['Corte','Barba','Combo']],
    nail:['Unhas','Unhas que são a sua cara','Marcar pelo WhatsApp',['Alongamento','Blindagem','Manicure']],
    food:['Comida','Peça o seu sem sair de casa','Fazer pedido',['Lanches','Porções','Bebidas']],
    store:['Loja','Novidades toda semana','Ver produtos',['Destaques','Ofertas','Coleção']]};
  const TONES={violet:'violeta',red:'vermelho',gold:'dourado',green:'verde'};
  let kind='barber',tone='violet';
  const input=$('#sim-name'),send=$('#sim-send');
  function paint(flip){
    const [label,title,cta,list]=KINDS[kind],name=input.value.trim();
    $('#d-name').textContent=name||'Seu negócio';$('#d-title').textContent=title;$('#d-cta').textContent=cta;
    $$('#d-list li').forEach((li,i)=>li.textContent=list[i]);
    device.className='device tone-'+tone+' kind-'+kind;
    if(flip&&motion&&device.animate)device.animate([{transform:'rotateY(-28deg) scale(.96)',filter:'blur(8px)'},{transform:'rotateY(0) scale(1)',filter:'blur(0)'}],{duration:550,easing:'cubic-bezier(.2,.8,.2,1)'});
    send.href=WA+encodeURIComponent(`Olá, VYZO! Testei o simulador do site.\nNegócio: ${name||'(ainda sem nome)'}\nRamo: ${label}\nCor: ${TONES[tone]}`);
  }
  input.addEventListener('input',()=>paint(false));
  for(const [attr,set] of [['data-kind',v=>kind=v],['data-tone',v=>tone=v]])
    $$(`[${attr}]`).forEach(b=>b.addEventListener('click',()=>{set(b.getAttribute(attr));$$(`[${attr}]`).forEach(o=>o.setAttribute('aria-pressed',String(o===b)));paint(true)}));
  paint(false);
}

/* Formulário: abre o WhatsApp com a mensagem pronta */
const form=$('#brief');
if(form){
  form.hidden=false;
  form.addEventListener('submit',event=>{
    event.preventDefault();
    const fields=$$('input,select,textarea',form);
    const empty=fields.find(f=>!f.value.trim()),status=$('#sent');
    if(empty){empty.focus();status.textContent='Preencha os três campos para abrir o WhatsApp.';return;}
    const [name,type,idea]=fields.map(f=>f.value.trim());
    window.open(WA+encodeURIComponent(`Olá, VYZO! Sou ${name}.\nPreciso de: ${type}.\n${idea}`),'_blank','noopener,noreferrer');
    status.textContent='Confirme o envio na janela do WhatsApp. Se ela não abriu, libere pop-ups ou use o botão do topo.';
  });
}
})();
