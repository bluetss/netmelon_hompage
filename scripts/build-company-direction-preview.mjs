// Explicit local review artifact only; never add to the Hosting build pipeline.
import {mkdir,readFile,writeFile} from 'node:fs/promises';
const out='dist/__design/direction';
await mkdir(out,{recursive:true});
const css=await readFile('docs/design/previews/refined-direction.css','utf8');
const sheets=(await readFile('dist/index.html','utf8')).match(/<link rel="stylesheet"[^>]+>/g).join('');
for(const locale of ['', 'en/'])for(const [name,path] of [['home','index.html'],['product','products/naepopquiz.html']]){
 const html=await readFile('dist/'+locale+path,'utf8');
 const lang=locale?'en':'ko';
 for(const variant of ['current','refined']){
  let page=html.replace('<head>','<head><meta name="robots" content="noindex,nofollow">');
  if(variant==='refined')page=page.replace('</head>','<style>'+css+'</style></head>');
  await writeFile(`${out}/${lang}-${name}-${variant}.html`,page);
 }
}
await writeFile(out+'/index.html',`<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex,nofollow"><title>회사 홈페이지 시각 비교안</title>${sheets}<style>
body{margin:0;background:var(--npq-color-surface);color:var(--npq-color-on-surface);font-family:var(--npq-font-family-base)}
.review{padding:16px;display:flex;flex-wrap:wrap;align-items:center;gap:12px;border-bottom:1px solid var(--npq-color-outline-variant)}
.review strong{font-size:var(--npq-type-title-medium-font-size)}.review label{display:flex;gap:8px;align-items:center;font-size:var(--npq-type-body-small-font-size)}
select,button{font:inherit;padding:8px 12px;border:1px solid var(--npq-color-outline-variant);border-radius:var(--npq-radius-button);background:var(--npq-color-surface-container-low);color:inherit;min-height:44px}
button[aria-pressed=true]{background:var(--npq-color-primary);color:var(--npq-color-on-surface)}
.stage{overflow:auto;padding:16px}iframe{display:block;margin:auto;width:100%;height:calc(100dvh - 150px);min-height:540px;border:1px solid var(--npq-color-outline-variant);background:var(--npq-color-surface-bright)}
</style></head><body><div class="review"><strong>시각 비교안 · 로컬 미리보기</strong><button data-variant="current" aria-pressed="false">현재</button><button data-variant="refined" aria-pressed="true">제안</button><label>화면<select id="page"><option value="home">메인</option><option value="product">앱 소개</option><option value="studio">스튜디오 소개</option></select></label><label>폭<select id="width"><option value="1440">데스크톱</option><option value="768">태블릿</option><option value="390">모바일</option></select></label><label>언어<select id="lang"><option value="ko">한국어</option><option value="en">English</option></select></label></div><div class="stage"><iframe title="회사 홈페이지 시각 비교" src="about:blank"></iframe></div><script>
let variant='refined';const frame=document.querySelector('iframe');
function update(){const page=document.querySelector('#page').value;const lang=document.querySelector('#lang').value;frame.style.maxWidth=document.querySelector('#width').value+'px';frame.src='/__design/direction/'+lang+'-'+(page==='home'?'home':'product')+'-'+variant+(page==='studio'?'#naepopquiz-studio':'');}
document.querySelectorAll('[data-variant]').forEach(b=>b.onclick=()=>{variant=b.dataset.variant;document.querySelectorAll('[data-variant]').forEach(n=>n.setAttribute('aria-pressed',String(n===b)));update()});document.querySelectorAll('select').forEach(s=>s.onchange=update);update();
</script></body></html>`);
console.log('Local visual comparison: http://127.0.0.1:4174/__design/direction/');
