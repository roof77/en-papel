/* Lo que usan todas las páginas: claro u oscuro, volver a la portada como estaba y buscar en los índices. */
(function(){
'use strict';
const raiz=document.documentElement,boton=document.getElementById('modo');
const SOL='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="5" fill="currentColor"/><path stroke="currentColor" stroke-width="2.2" stroke-linecap="round" d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5"/></svg>';
const LUNA='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11z"/></svg>';
/* En una ventana privada, guardar puede fallar: el blog funciona igual. */
const guardado=(almacen,clave,valor)=>{try{if(valor===undefined)return window[almacen].getItem(clave);window[almacen].setItem(clave,valor)}catch(e){}return null};
const pintar=()=>{const oscuro=raiz.dataset.modo==='oscuro';boton.innerHTML=(oscuro?SOL:LUNA)+(oscuro?'Claro':'Oscuro')};
if(boton){
 boton.hidden=false;pintar();
 boton.addEventListener('click',()=>{raiz.dataset.modo=raiz.dataset.modo==='oscuro'?'claro':'oscuro';guardado('localStorage','enpapel-modo',raiz.dataset.modo);pintar()});
 matchMedia('(prefers-color-scheme:dark)').addEventListener('change',ev=>{if(!guardado('localStorage','enpapel-modo')){raiz.dataset.modo=ev.matches?'oscuro':'claro';pintar()}});
}
const volver=document.querySelector('.volver'),filtros=guardado('sessionStorage','enpapel-filtros');
if(volver&&filtros&&filtros[0]==='?')volver.href=raiz.dataset.base+filtros;

const buscador=document.getElementById('f-indice');
if(buscador){
 const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),filas=[...document.querySelectorAll('.indice li')].map(li=>[li,norm(li.textContent)]);
 buscador.parentNode.hidden=false;
 const buscar=()=>{
  const palabras=norm(buscador.value).split(/\s+/).filter(Boolean);let alguno=false;
  filas.forEach(([li,texto])=>{li.hidden=!palabras.every(p=>texto.includes(p));alguno=alguno||!li.hidden});
  document.querySelectorAll('.bloque').forEach(b=>{b.hidden=!b.querySelector('li:not([hidden])')});
  document.getElementById('sin-nada').hidden=alguno;
 };
 buscador.addEventListener('input',buscar);buscar();
}
})();
