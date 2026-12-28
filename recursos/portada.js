/* La portada: pinta los filtros y las franjas con lo que decide filtros.js. */
(function(){
'use strict';
const F=Filtros,DE_GOLPE=48,PRIMEROS=12,$=s=>document.querySelector(s),base=document.documentElement.dataset.base;
const e=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const principal=$('#contenido'),caja=$('#portada'),res=$('#res'),listas=[...document.querySelectorAll('select[data-k]')],ocultar=$('[data-k=ocultar]');
let libros=[],color=new Map(),generos=[],primeros=[],estado=F.leer(''),abierto=false,todosG=false,buscaG='',hasta=DE_GOLPE,otras=false;

/* ---- Piezas ---- */
const clase=g=>'c'+(color.get(g)||0);
const corta=(t,n)=>t.length>n?t.slice(0,n).replace(/\s\S*$/,'')+'…':t;
const tapa=b=>{
 if(!b.p)return`<span class="tapa dibujada" aria-hidden="true"><b class="${b.t.length>58?'l':b.t.length>24?'m':''}">${e(corta(b.t,78))}</b>${b.autores.length?`<i>${e(b.autores[0])}</i>`:''}</span>`;
 const ruta=`${base}img/${b.d}`,doble=b.p[0]>300?` srcset="${ruta}-300.webp 300w, ${ruta}-600.webp ${b.p[0]}w" sizes="160px"`:'';
 return`<span class="tapa"><img src="${ruta}-300.webp"${doble} width="${b.p[0]}" height="${b.p[1]}" alt="" loading="lazy" decoding="async"></span>`;
};
const medidas=b=>{const r=b.p?b.p[1]/b.p[0]:1.5;return`--r:${r.toFixed(3)};--w:${Math.min(100,150/r).toFixed(1)}%`};
const libro=(b,enRed)=>`<li style="${medidas(b)}"><a${b.fuera?' class="no"':''} href="${base}${b.d}/">${enRed?`<span class="hueco">${tapa(b)}</span>`:tapa(b)}<b>${e(b.t)}</b>${b.autores.length?`<span>${e(b.autores[0])}</span>`:''}${b.fuera?'<span class="fuera">Ya no está en casa</span>':''}</a></li>`;
const red=lista=>`<ul class="red">${lista.slice(0,hasta).map(b=>libro(b,true)).join('')}</ul>${lista.length>hasta?`<button type="button" id="mas48">Ver ${Math.min(DE_GOLPE,lista.length-hasta)} más</button>`:''}`;
const FLECHAS=nombre=>`<span class="mueve"><button type="button" data-mueve="-1" aria-label="Anteriores de ${e(nombre)}">‹</button><button type="button" data-mueve="1" aria-label="Siguientes de ${e(nombre)}">›</button></span>`;
const franja=f=>{
 const g=f.generos,nombre=g.length?(f.entera?g.join(' y '):g[0]):'Otros libros',entera=f.entera||(!g.length&&otras);
 const ver=!entera&&f.total>Math.min(f.libros.length,F.EN_FRANJA)?`<button type="button" ${g.length?`data-solo="${e(g[0])}"`:'data-otras="1"'}>Ver los ${f.total}</button>`:'';
 return`<section class="franja ${clase(g[0])}"><div class="w"><div class="rotulo"><h2>${e(nombre)}</h2>${ver}${entera?'':FLECHAS(nombre)}</div>${entera?red(f.libros):`<ul class="tira">${f.libros.slice(0,F.EN_FRANJA).map(b=>libro(b)).join('')}</ul>`}</div></section>`;
};

/* ---- Filtros ---- */
function pintarGeneros(cuenta){
 const foco=document.activeElement,fila=$('#gen'),lista=$('#glista'),sube=lista.scrollTop,corre=fila.scrollLeft,q=F.norm(buscaG.trim());
 const conFoco=foco&&foco.dataset&&foco.dataset.g?[foco.closest('#gen,#glista'),foco.dataset.g]:null;
 const boton=(g,conCuenta)=>{const on=estado.generos.includes(g),n=cuenta.get(g)||0;
  return`<button type="button" data-g="${e(g)}" aria-pressed="${on}"${!on&&!n?' disabled':''}>${e(g)}${conCuenta?`<small>${n}</small>`:''}</button>`};
 const vivos=generos.filter(g=>cuenta.get(g)||estado.generos.includes(g));
 fila.innerHTML=`<button type="button" class="todos" id="gtodos" aria-controls="panel" aria-expanded="${todosG}">${todosG?'Cerrar':'Géneros'}</button>`
  +[...estado.generos.filter(g=>!primeros.includes(g)),...primeros].map(g=>boton(g)).join('');
 fila.scrollLeft=corre;
 $('#panel').hidden=!todosG;
 if(todosG){lista.innerHTML=vivos.filter(g=>!q||F.norm(g).includes(q)).map(g=>boton(g,true)).join('')||'<p>No hay ningún género con ese nombre y estos filtros.</p>';lista.scrollTop=sube}
 if(conFoco&&!foco.isConnected){
  const igual=[conFoco[0],fila].map(c=>c&&[...c.querySelectorAll('[data-g]')].find(b=>b.dataset.g===conFoco[1])).find(Boolean);
  (igual||$('#gtodos')).focus({preventScroll:true});
 }
}
/* Sin flechas en las franjas que caben enteras. */
function mirarFlechas(){
 res.querySelectorAll('.tira').forEach(u=>{u.closest('section').querySelector('.mueve').hidden=u.scrollWidth<=u.clientWidth});
}
function pintar(){
 const {libros:lista,cuenta}=F.elegir(libros,estado),n=F.cuantos(estado);
 listas.forEach(s=>{s.value=estado[s.dataset.k];s.classList.toggle('on',!!estado[s.dataset.k]&&s.dataset.k!=='orden')});
 if($('#f-q').value.trim()!==estado.q.trim())$('#f-q').value=estado.q;
 ocultar.checked=!!estado.ocultar;
 pintarGeneros(cuenta);
 document.querySelectorAll('[data-modog]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.modog==='todos')===estado.todos));
 $('#gmodo').hidden=estado.generos.length<2;
 $('#cuenta').textContent=n?`${lista.length} de ${libros.length} libros`:`${libros.length} libros`;
 $('#quitar').hidden=!n;
 $('#bmas').textContent=(abierto?'Cerrar':'Filtros')+(n?` (${n})`:'');
 $('#bmas').setAttribute('aria-expanded',abierto);
 document.querySelectorAll('.mas').forEach(x=>x.classList.toggle('abierto',abierto));
 res.innerHTML=lista.length?F.franjas(lista,estado).map(franja).join(''):`<div class="w nada">Ningún libro cumple todo eso a la vez. <button type="button" data-quitar="1">Quitar filtros</button></div>`;
 mirarFlechas();
}
/* La dirección dice siempre lo que se ve. Con `nuevo`, el botón de atrás deshace el cambio. */
function cambiar(nuevo){
 hasta=DE_GOLPE;otras=false;
 const direccion=base+F.escribir(estado);
 if(direccion!==location.pathname+location.search)history[nuevo?'pushState':'replaceState'](null,'',direccion);
 pintar();
}
const conGenero=g=>estado.generos.includes(g)?estado.generos.filter(x=>x!==g):[...estado.generos,g];
const arriba=()=>$('#cuenta').scrollIntoView({block:'start'});

caja.addEventListener('change',ev=>{
 const k=ev.target.dataset.k;if(!k)return;
 estado[k]=ev.target.type==='checkbox'?(ev.target.checked?'1':''):ev.target.value;cambiar(true);
});
$('#f-q').addEventListener('input',ev=>{estado.q=ev.target.value;cambiar(false)});
$('#f-gq').addEventListener('input',ev=>{buscaG=ev.target.value;pintar()});
caja.addEventListener('click',ev=>{
 const b=ev.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.g){estado.generos=conGenero(d.g);cambiar(true)}
 else if(d.modog!==undefined){estado.todos=d.modog==='todos';cambiar(true)}
 else if(b.id==='quitar'||d.quitar){const orden=estado.orden;estado=F.leer('');estado.orden=orden;cambiar(true);$('#f-q').focus({preventScroll:true})}
 else if(d.solo){estado.generos=[d.solo];cambiar(true);arriba()}
 else if(d.otras){otras=true;pintar();const enlace=res.querySelector('.franja:last-child .red a');if(enlace)enlace.focus({preventScroll:true})}
 else if(d.mueve){const u=b.closest('section').querySelector('ul');u.scrollBy({left:d.mueve*u.clientWidth*.8,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
 else if(b.id==='gtodos'){todosG=!todosG;buscaG=$('#f-gq').value='';pintar();$('#gtodos').focus({preventScroll:true})}
 else if(b.id==='mas48'){const n=hasta;hasta+=DE_GOLPE;pintar();const enlace=res.querySelectorAll('.red li a')[n];if(enlace)enlace.focus({preventScroll:true})}
 else if(b.id==='bmas'){abierto=!abierto;pintar()}
});
addEventListener('resize',mirarFlechas);
addEventListener('popstate',()=>{estado=F.leer(location.search);hasta=DE_GOLPE;otras=false;pintar()});

/* ---- Al volver de un libro, todo como estaba ---- */
const memoria=(clave,valor)=>{try{if(valor===undefined)return sessionStorage.getItem(clave);sessionStorage.setItem(clave,valor)}catch(err){}return null};
addEventListener('pagehide',()=>{memoria('enpapel-filtros',location.search||'?');memoria('enpapel-lugar',JSON.stringify([location.search,scrollY,hasta,otras]))});
function recuperarLugar(){
 let lugar;try{lugar=JSON.parse(memoria('enpapel-lugar'))}catch(err){}
 const entrada=performance.getEntriesByType('navigation')[0],vuelve=(entrada&&entrada.type!=='navigate')||document.referrer.startsWith(location.origin+base);
 return vuelve&&lugar&&lugar[0]===location.search?lugar:null;
}

const opciones=(k,valores)=>{
 const cuenta=new Map();valores.forEach(v=>{if(v)cuenta.set(v,(cuenta.get(v)||0)+1)});
 $(`select[data-k=${k}]`).insertAdjacentHTML('beforeend',[...cuenta.keys()].sort(F.cmp).map(v=>`<option value="${e(v)}">${e(v)} (${cuenta.get(v)})</option>`).join(''));
};
fetch(principal.dataset.datos).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(datos=>{
 libros=F.preparar(datos);color=new Map(datos.generos);
 const total=F.contar(libros);
 generos=[...total.keys()].sort(F.cmp);
 primeros=[...generos].sort((a,b)=>total.get(b)-total.get(a)||F.cmp(a,b)).slice(0,PRIMEROS);
 opciones('autor',libros.flatMap(b=>[...new Set(b.autores)]));opciones('editorial',libros.map(b=>b.editorial));opciones('idioma',libros.map(b=>b.idioma));
 estado=F.leer(location.search);
 const lugar=recuperarLugar();
 if(lugar){hasta=lugar[2];otras=lugar[3]}
 caja.hidden=false;pintar();
 if(lugar)scrollTo(0,lugar[1]);
}).catch(()=>{$('#fallo').hidden=false});
})();
