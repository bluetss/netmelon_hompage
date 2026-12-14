import {studies,studyPage} from './company-art-studies.mjs';
import {screens} from './company-screen-gallery.mjs';
// Explicit local review artifact only; never add to the Hosting build pipeline.
import {mkdir,copyFile,readFile,writeFile} from 'node:fs/promises';
import {directionArtwork} from './company-direction-art.mjs';
const out='dist/__design/direction';
await mkdir(out,{recursive:true});
const media='docs/design/previews/media/ko';
await mkdir(out+'/media/ko',{recursive:true});
await copyFile('docs/design/previews/gallery.js',out+'/gallery.js');
for(const key of Object.keys(screens)){
 for(const ext of ['webp','mp4']){
  await copyFile(media+'/'+key+'.'+ext,out+'/media/ko/'+key+'.'+ext);
 }
}
const artCSS=await readFile('docs/design/previews/studies.css','utf8');
await copyFile('docs/design/previews/particles.js',out+'/particles.js');
const css=await readFile('docs/design/previews/refined-direction.css','utf8');
const sheets=(await readFile('dist/index.html','utf8')).match(/<link rel="stylesheet"[^>]+>/g).join('');
for(const locale of ['', 'en/'])for(const [name,path] of [['home','index.html'],['company','company.html'],['product','products/naepopquiz.html']]){
 const html=await readFile('dist/'+locale+path,'utf8');
 const lang=locale?'en':'ko';
 for(const variant of ['current','refined']){
  let page=html.replace('<html ', '<html data-theme="light" style="color-scheme:only light" ').replace('<head>','<head><meta name="robots" content="noindex,nofollow">');
  // Review documents are always light. Never change the saved product preference.
  for(const match of page.matchAll(/<script\b[^>]*src="(\/assets\/[^\"]+)"[^>]*><\/script>/g)){
   const source=await readFile('dist'+match[1],'utf8');
   if(source.startsWith('/* Shared web appearance behavior.'))page=page.replace(match[0],'');
  }
  if(variant==='refined'){
   page=directionArtwork(page,name,lang);
   page=page.replace('</head>','<style>'+css+'</style></head>');
   if(name==='home')for(const id of studies){
    const study=studyPage(page,id).replace('</head>','<style>'+artCSS+'</style></head>');
    await writeFile(out+'/'+lang+'-home-'+id+'.html',study);
   }
  }
  await writeFile(`${out}/${lang}-${name}-${variant}.html`,page);
 }
}
await writeFile(out+'/index.html',`<!doctype html><html lang="ko" data-theme="light" style="color-scheme:only light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex,nofollow"><title>밝은 배경 시각 비교안</title>${sheets}<style>
body{margin:0;background:var(--npq-color-surface);color:var(--npq-color-on-surface);font-family:var(--npq-font-family-base)}
.review{padding:16px;display:flex;flex-wrap:wrap;align-items:center;gap:12px;border-bottom:1px solid var(--npq-color-outline-variant)}
.review strong{font-size:var(--npq-type-title-medium-font-size)}.review label{display:flex;gap:8px;align-items:center;font-size:var(--npq-type-body-small-font-size)}
select,button{font:inherit;padding:8px 12px;border:1px solid var(--npq-color-outline-variant);border-radius:var(--npq-radius-button);background:var(--npq-color-surface-container-low);color:inherit;min-height:44px}
button[aria-pressed=true]{background:var(--npq-color-primary);color:var(--npq-color-on-surface)}
.stage{padding:16px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}.stage.single{grid-template-columns:minmax(0,1fr)}
.panel{min-width:0}.panel[hidden]{display:none}.panel h2{font-size:var(--npq-type-title-medium-font-size);margin:0 0 12px}.viewport{overflow:hidden;border:1px solid var(--npq-color-outline-variant);background:var(--npq-color-surface-bright)}
iframe{display:block;border:0;transform-origin:top left;background:var(--npq-color-surface-bright)}
@media(max-width:700px){.stage{grid-template-columns:minmax(0,1fr)}}
</style></head><body><div class="review"><strong>Netmelon</strong><label>시안<select id="study"><option value="a">A · 현대미술</option><option value="b">B · 디지털 조형</option><option value="c">C · 에디토리얼</option><option value="refined">기존 파형</option></select></label><button data-variant="both" aria-pressed="false">나란히 비교</button><button data-variant="current" aria-pressed="false">현재 크게 보기</button><button data-variant="refined" aria-pressed="true">제안 크게 보기</button><label>화면<select id="page"><option value="home">메인</option><option value="company">회사소개</option><option value="product">앱 소개</option><option value="studio">스튜디오 소개</option></select></label><label>폭<select id="width"><option value="0">자동</option><option value="1440">데스크톱</option><option value="768">태블릿</option><option value="390">모바일</option></select></label><label>언어<select id="lang"><option value="ko">한국어</option><option value="en">English</option></select></label></div><div class="stage"><section class="panel" data-panel="current"><h2>현재</h2><div class="viewport"><iframe title="현재 밝은 배경" src="about:blank"></iframe></div></section><section class="panel" data-panel="refined"><h2>제안</h2><div class="viewport"><iframe title="제안" src="about:blank"></iframe></div></section></div><script>
let variant='refined';const frames=[...document.querySelectorAll('iframe')];
function resize(){const requested=Number(document.querySelector('#width').value);frames.forEach(frame=>{if(frame.closest('.panel').hidden)return;const box=frame.parentElement;const width=requested||Math.max(1,box.clientWidth-2);const scale=Math.min(1,(box.clientWidth-2)/width);frame.style.width=width+'px';const height=requested?900:Math.max(540,window.innerHeight-box.getBoundingClientRect().top-window.scrollY-16);frame.style.height=height+'px';frame.style.transform='scale('+scale+')';box.style.height=(height*scale)+'px';});}
function update(){const page=document.querySelector('#page').value;const lang=document.querySelector('#lang').value;const study=document.querySelector('#study');study.disabled=page!=='home'||variant==='current';document.querySelector('.stage').classList.toggle('single',variant!=='both');frames.forEach(frame=>{const panel=frame.closest('.panel');panel.hidden=variant!=='both'&&panel.dataset.panel!==variant;if(panel.hidden){frame.src='about:blank';return}const direction=panel.dataset.panel==='refined'&&page==='home'?study.value:panel.dataset.panel;frame.src='/__design/direction/'+lang+'-'+(page==='studio'?'product':page)+'-'+direction+(page==='studio'?'#naepopquiz-studio':'');});resize();}
document.querySelectorAll('[data-variant]').forEach(b=>b.onclick=()=>{variant=b.dataset.variant;document.querySelectorAll('[data-variant]').forEach(n=>n.setAttribute('aria-pressed',String(n===b)));update()});document.querySelectorAll('select').forEach(s=>s.onchange=update);window.addEventListener('resize',resize);new ResizeObserver(resize).observe(document.querySelector('.stage'));update();
</script></body></html>`);
console.log('Local visual comparison: http://127.0.0.1:4174/__design/direction/');
