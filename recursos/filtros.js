/* Qué libros salen con cada filtro. No toca la página, para poder probarlo aparte. */
var Filtros=(function(){
'use strict';
var CAMPOS=['q','tipo','autor','editorial','dueno','lectura','idioma','ocultar','orden'],FRANJA=10,POCOS=100,FRANJA_POCOS=3,EN_FRANJA=18;
var norm=function(s){return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()};
var cmp=typeof Intl==='undefined'?function(a,b){return a<b?-1:a>b?1:0}:new Intl.Collator('es',{numeric:true,sensitivity:'base'}).compare;
var sinArticulo=function(s){return norm(s).replace(/^[^a-z0-9]+/,'').replace(/^(el|la|los|las|the) /,'').replace(/^[^a-z0-9]+/,'')||norm(s)};
var apellido=function(s){return norm(s).split(' ').pop()};

/* De libros.json a libros con sus nombres. */
function preparar(datos){
 var de=function(lista,i){return i===undefined?'':datos[lista][i]};
 return datos.libros.map(function(l){
  var autores=l.a.map(function(i){return datos.autores[i]}),leido=l.l||'';
  var b={n:l.n,d:l.d,t:l.t,autores:autores,editorial:de('editoriales',l.e),idioma:de('idiomas',l.i),serie:l.s||'',tipo:l.k||'',dueno:l.o||'',anno:l.y||null,
   generos:l.g.map(function(i){return datos.generos[i][0]}),m:leido.indexOf('m')>=0,g:leido.indexOf('g')>=0,fuera:!!l.x,p:l.p||null};
  b.texto=norm([b.t].concat(autores,b.serie,b.editorial).join(' '));
  b.porTitulo=sinArticulo(b.t);b.porAutor=autores.length?apellido(autores[0])+' '+norm(autores[0]):'';
  return b;
 });
}

/* Los filtros están en la dirección de la página. */
function leer(busqueda){
 var estado={generos:[],todos:false};
 CAMPOS.forEach(function(c){estado[c]=''});
 String(busqueda||'').replace(/^\?/,'').split('&').forEach(function(par){
  var i=par.indexOf('='),clave=i<0?par:par.slice(0,i),valor='';
  try{valor=decodeURIComponent((i<0?'':par.slice(i+1)).replace(/\+/g,' '))}catch(e){return}
  if(!valor)return;
  if(clave==='genero'){if(estado.generos.indexOf(valor)<0)estado.generos.push(valor)}
  else if(clave==='modo')estado.todos=valor==='todos';
  else if(CAMPOS.indexOf(clave)>=0)estado[clave]=valor;
 });
 return estado;
}
function escribir(estado){
 var partes=CAMPOS.filter(function(c){return estado[c]&&(c!=='q'||estado.q.trim())}).map(function(c){return c+'='+encodeURIComponent(estado[c])});
 estado.generos.forEach(function(g){partes.push('genero='+encodeURIComponent(g))});
 if(estado.todos)partes.push('modo=todos');
 return partes.length?'?'+partes.join('&'):'';
}
function cuantos(estado){
 return CAMPOS.filter(function(c){return c!=='orden'&&estado[c]&&(c!=='q'||estado.q.trim())}).length+estado.generos.length;
}

var LECTURA={mapache:function(b){return b.m},gaviota:function(b){return b.g},'los-dos':function(b){return b.m&&b.g},nadie:function(b){return !b.m&&!b.g},
 'pendiente-mapache':function(b){return !b.m},'pendiente-gaviota':function(b){return !b.g}};
/* Todos los filtros menos los géneros. */
function pasa(b,e){
 return norm(e.q).split(/\s+/).every(function(p){return b.texto.indexOf(p)>=0})&&(!e.tipo||b.tipo===e.tipo)&&(!e.autor||b.autores.indexOf(e.autor)>=0)
  &&(!e.editorial||b.editorial===e.editorial)&&(!e.dueno||b.dueno===e.dueno)&&(!e.idioma||b.idioma===e.idioma)
  &&(!e.lectura||!!LECTURA[e.lectura]&&LECTURA[e.lectura](b))&&(!e.ocultar||!b.fuera);
}
function pasaGeneros(b,e){
 var tiene=function(g){return b.generos.indexOf(g)>=0};
 return !e.generos.length||(e.todos?e.generos.every(tiene):e.generos.some(tiene));
}
function contar(libros){
 var cuenta=new Map();
 libros.forEach(function(b){b.generos.forEach(function(g){cuenta.set(g,(cuenta.get(g)||0)+1)})});
 return cuenta;
}
/* Los libros que salen y, por género, cuántos quedarían con los demás filtros puestos. */
function elegir(libros,e){
 var base=libros.filter(function(b){return pasa(b,e)}),lista=base.filter(function(b){return pasaGeneros(b,e)});
 return {libros:ordenar(lista,e.orden),cuenta:contar(e.todos?lista:base)};
}
/* Los que no tienen el dato, al final. */
function ordenar(libros,orden){
 var dato={autor:function(b){return b.porAutor},anno:function(b){return b.anno},ultimos:function(b){return -b.n}}[orden]||function(b){return b.porTitulo};
 return libros.slice().sort(function(a,b){
  var x=dato(a),y=dato(b),fx=x===null||x==='',fy=y===null||y==='';
  return fx-fy||(fx?0:typeof x==='number'?x-y:cmp(x,y))||cmp(a.porTitulo,b.porTitulo)||a.n-b.n;
 });
}
/* Cómo se reparten en franjas. `total` es lo que se ve al elegir ese género. */
function franjas(libros,e){
 if(e.generos.length===1||(e.generos.length&&e.todos))return [{generos:e.generos,libros:libros,total:libros.length,entera:true}];
 var cuenta=contar(libros),de=function(g,suyos){return {generos:[g],libros:suyos,total:cuenta.get(g),entera:false}};
 if(e.generos.length)return e.generos.filter(function(g){return cuenta.get(g)}).map(function(g){return de(g,libros.filter(function(b){return b.generos.indexOf(g)>=0}))});
 var grupos=new Map(),otras=[];
 libros.forEach(function(b){if(b.generos.length){if(!grupos.has(b.generos[0]))grupos.set(b.generos[0],[]);grupos.get(b.generos[0]).push(b)}});
 var primeros=Array.from(grupos.keys()).sort(function(a,b){return grupos.get(b).length-grupos.get(a).length||cmp(a,b)})
  .filter(function(g){return grupos.get(g).length>=(libros.length>POCOS?FRANJA:FRANJA_POCOS)});
 otras=libros.filter(function(b){return !b.generos.length||primeros.indexOf(b.generos[0])<0});
 var filas=primeros.map(function(g){return de(g,grupos.get(g))});
 if(otras.length)filas.push({generos:[],libros:otras,total:otras.length,entera:false});
 return filas;
}
return {preparar:preparar,leer:leer,escribir:escribir,cuantos:cuantos,elegir:elegir,franjas:franjas,contar:contar,norm:norm,cmp:cmp,EN_FRANJA:EN_FRANJA};
})();
