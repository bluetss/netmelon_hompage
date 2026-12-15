import {createHash} from 'node:crypto';
import {studies,studyPage} from './company-art-studies.mjs';
import {screens} from './company-screen-gallery.mjs';
// Explicit local review artifact only; never add to the Hosting build pipeline.
import {cp,mkdir,copyFile,readFile,writeFile} from 'node:fs/promises';
import {directionArtwork} from './company-direction-art.mjs';
const out='dist/__design/direction';
await mkdir(out,{recursive:true});
await cp('images/language-flags',out+'/flags',{recursive:true});
const media='docs/design/previews/media/ko';
await mkdir(out+'/media/ko',{recursive:true});
await copyFile(media+'/places.webp',out+'/media/ko/places.webp');
await copyFile('docs/design/previews/gallery.js',out+'/gallery.js');
for(const key of Object.keys(screens)){
 for(const ext of ['webp','mp4']){
  await copyFile(media+'/'+key+'.'+ext,out+'/media/ko/'+key+'.'+ext);
 }
}
const artCSS=await readFile('docs/design/previews/studies.css','utf8');
const particles=await readFile('docs/design/previews/particles.js');
const version=createHash('sha256').update(particles).digest('hex').slice(0,12);
await writeFile(out+'/particles.js',particles);
const css=await readFile('docs/design/previews/refined-direction.css','utf8');
const sheet=await readFile('docs/design/previews/install-sheet.mjs');
const sheetVersion=createHash('sha256').update(sheet).digest('hex').slice(0,12);
await writeFile(out+'/install-sheet.js',sheet);
await copyFile('images/shared-icons/npq-brand.80fa4bff6cc8b32c.svg',out+'/npq-brand.svg');
const productCSS=await readFile('docs/design/previews/product-study.css','utf8');
const productJS=await readFile('docs/design/previews/product-study.js');
const productVersion=createHash('sha256').update(productJS).digest('hex').slice(0,12);
await writeFile(out+'/product-study.js',productJS);
const index=await readFile('dist/index.html','utf8');
if(index.includes('data-study="b"'))throw Error("Build the local comparison base with node scripts/build-firebase-dist.mjs --local-comparison first");
const sheets=index.match(/<link rel="stylesheet"[^>]+>/g).join('');
let appearance;
for(const tag of index.matchAll(/<script\b[^>]*src="(\/assets\/[^"]+)"[^>]*><\/script>/g)){
 if((await readFile('dist'+tag[1],'utf8')).startsWith('/* Shared web appearance behavior.')){
  appearance=tag[0];break;
 }
}
if(!appearance)throw Error('Shared appearance script missing');
const pages=[['home','index.html'],['product','products/naepopquiz.html'],
 ...['company','problems','research','careers','creators','ir','announcement'].map(name=>[name,name+'.html'])];
function previewLinks(html){
 return html.replace(/<header class="site-header"[\s\S]*?<\/header>/,header=>{
  for(const lang of ['ko','en']){
  const prefix=lang==='en'?'/en':'';
  for(const [name,path] of pages){
   const route=name==='home'?prefix||'/':prefix+'/'+path.slice(0,-5);
   header=header.replaceAll('href="'+route+'"','href="/__design/direction/'+lang+'-'+name+'-'+(name==='home'?'b':name==='product'?'a':'refined')+'"');
  }
  }
  return header;
 });
}
for(const locale of ['', 'en/'])for(const [name,path] of pages){
 const html=await readFile('dist/'+locale+path,'utf8');
 const lang=locale?'en':'ko';
 for(const variant of ['current','refined']){
  let page=html.replace('<head>','<head><meta name="robots" content="noindex,nofollow">');
  if(variant==='refined'){
   if(name==='home'||name==='product')page=directionArtwork(page,name,lang).replaceAll('/images/language-flags/',out.slice(4)+'/flags/');
   page=previewLinks(page);
   page=page.replace('</head>','<style>'+css+'</style></head>');
   if(page.includes('app-install-dialog')) page=page.replace('</head>', '<script type="module" src="/__design/direction/install-sheet.js?v='+sheetVersion+'"></script></head>');
   if(name==='product')for(const id of studies){
    let study=page.replace('<main ', '<main data-product-study="'+id+'" ')
      .replace('</head>','<style>'+productCSS+'</style></head>');
    if(id!=='b') study=study.replace('/direction/gallery.js','/direction/product-study.js?v='+productVersion);
    await writeFile(out+'/'+lang+'-product-'+id+'.html',study);
   }
   if(name==='home')for(const id of studies){
    const study=studyPage(page,id).replace("particles.js", "particles.js?v="+version).replace('</head>','<style>'+artCSS+'</style></head>');
    await writeFile(out+'/'+lang+'-home-'+id+'.html',study);
   }
  }
  await writeFile(`${out}/${lang}-${name}-${variant}.html`,page);
 }
}
await writeFile(out+'/index.html',`<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex,nofollow"><title>Netmelon 디자인 비교</title>${appearance}${sheets}<style>
body{margin:0;background:var(--npq-color-surface);color:var(--npq-color-on-surface);font-family:var(--npq-font-family-base)}
.review{padding:16px;display:flex;flex-wrap:wrap;align-items:center;gap:12px;border-bottom:0}
.review strong{font-size:var(--npq-type-title-medium-font-size)}.review label{display:flex;gap:8px;align-items:center;font-size:var(--npq-type-body-small-font-size)}
select,button{font:inherit;padding:8px 12px;border:1px solid var(--npq-color-outline-variant);border-radius:var(--npq-radius-button);background:var(--npq-color-surface-container-low);color:inherit;min-height:44px}
.review button[aria-pressed=true]{background:var(--npq-color-primary);color:var(--npq-color-on-primary)}
.stage{padding:16px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}.stage.single{grid-template-columns:minmax(0,1fr)}
.panel{min-width:0}.panel[hidden]{display:none}.panel h2{font-size:var(--npq-type-title-medium-font-size);margin:0 0 12px}.viewport{overflow:hidden;border:0;background:var(--npq-color-surface)}
iframe{display:block;border:0;transform-origin:top left;background:var(--npq-color-surface)}
@media(max-width:700px){.stage{grid-template-columns:minmax(0,1fr)}}
</style></head><body><div class="review"><strong>Netmelon</strong><button type="button" data-theme-open>화면 테마</button><label>시안<select id="study"><option value="a">A · 현대미술</option><option value="b" selected>B · 디지털 조형</option><option value="c">C · 에디토리얼</option><option value="refined">기존 파형</option></select></label><button data-variant="both" aria-pressed="false">나란히 비교</button><button data-variant="current" aria-pressed="false">현재 크게 보기</button><button data-variant="refined" aria-pressed="true">제안 크게 보기</button><label>화면<select id="page"><option value="home">메인</option><option value="company">회사소개</option><option value="product">앱 소개</option><option value="studio">스튜디오 소개</option></select></label><label>폭<select id="width"><option value="0">자동</option><option value="1440">데스크톱</option><option value="768">태블릿</option><option value="390">모바일</option></select></label><label>언어<select id="lang"><option value="ko">한국어</option><option value="en">English</option></select></label></div><div class="stage"><section class="panel" data-panel="current"><h2>현재</h2><div class="viewport"><iframe title="현재 밝은 배경" src="about:blank"></iframe></div></section><section class="panel" data-panel="refined"><h2>제안</h2><div class="viewport"><iframe title="제안" src="about:blank"></iframe></div></section></div><script>
let variant='refined';const frames=[...document.querySelectorAll('iframe')];
function resize(){const requested=Number(document.querySelector('#width').value);frames.forEach(frame=>{if(frame.closest('.panel').hidden)return;const box=frame.parentElement;const width=requested||Math.max(1,box.clientWidth);const scale=Math.min(1,(box.clientWidth)/width);frame.style.width=width+'px';const height=requested?900:Math.max(540,window.innerHeight-box.getBoundingClientRect().top-window.scrollY-16);frame.style.height=height+'px';frame.style.transform='scale('+scale+')';box.style.height=(height*scale)+'px';});}
const query=new URLSearchParams(location.search);
const picker=document.querySelector('#page');
if(query.get('page')==='product')picker.value='product';
const studyPicker=document.querySelector('#study');
const homeOptions=studyPicker.innerHTML;
let productMode=false;
function update(){const page=document.querySelector('#page').value;const lang=document.querySelector('#lang').value;const study=document.querySelector('#study');const isProduct=page==='product'||page==='studio';
if(isProduct!==productMode){
 productMode=isProduct;
 study.innerHTML=isProduct?'<option value="a">A · 고정 기기</option><option value="b">B · 중앙 카드</option><option value="c">C · 기능 목록</option><option value="refined">기존 좌우 교차</option>':homeOptions;
 if(isProduct&&['a','b','c'].includes(query.get('study')))study.value=query.get('study');
}
study.disabled=(!isProduct&&page!=='home')||variant==='current';document.querySelector('.stage').classList.toggle('single',variant!=='both');frames.forEach(frame=>{const panel=frame.closest('.panel');panel.hidden=variant!=='both'&&panel.dataset.panel!==variant;if(panel.hidden){frame.src='about:blank';return}const direction=panel.dataset.panel==='refined'&&(page==='home'||isProduct)?study.value:panel.dataset.panel;frame.src='/__design/direction/'+lang+'-'+(page==='studio'?'product':page)+'-'+direction+(page==='studio'?'#naepopquiz-studio':'');});resize();}
document.querySelectorAll('[data-variant]').forEach(b=>b.onclick=()=>{variant=b.dataset.variant;document.querySelectorAll('[data-variant]').forEach(n=>n.setAttribute('aria-pressed',String(n===b)));update()});document.querySelectorAll('select').forEach(s=>s.onchange=update);window.addEventListener('resize',resize);new ResizeObserver(resize).observe(document.querySelector('.stage'));update();
</script></body></html>`);
console.log('Local visual comparison: http://127.0.0.1:4174/__design/direction/');
