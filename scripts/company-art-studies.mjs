// Local studies. The marks are illustrations, never replacements for the wordmark.
export const studies=['a','b','c'];

function impression(){
 const strokes=Array.from({length:92},(_,i)=>{
  const r=175+i*1.65;
  const end=20+8*Math.sin(7*i)+5*Math.cos(i/3);
  return `<circle r="${r}" stroke-width="${i%7===0?.6:1.94}" stroke-dasharray="${r*(4.7+.003*end)} 3000" opacity="${.62+.36*Math.sin(i*2)**2}"/>`;
 }).join('');
 return `<svg viewBox="0 0 760 740" fill="none">
 <defs>
  <linearGradient id="ink" x1="0" y1="0" x2="0" y2="1">
   <stop stop-color="#00564B"/><stop offset=".58" stop-color="#00BFA5"/><stop offset="1" stop-color="#00BFA5" stop-opacity=".32"/>
  </linearGradient>
 </defs>
 <circle cx="449" cy="336" r="292" fill="#E6EEFA"/>
 <g transform="translate(404 354) rotate(136)" stroke="url(#ink)">${strokes}</g>
 <g transform="translate(328 422) rotate(-48) scale(.79)" stroke="#00564B" style="mix-blend-mode:multiply">${strokes}</g>
 <circle cx="355" cy="386" r="44" fill="#00BFA5"/>
 </svg>`;
}

function edition(){
 // Repeating cuts leave open counters between the two facing forms.
 return `<svg preserveAspectRatio="xMidYMid slice" viewBox="0 0 800 720" fill="currentColor">
 <path fill="#00BFA5" d="M0 0H800V720H0Z"/>
 <path fill="#00564B" d="M0 720V360L360 0H552L192 360V720Z"/>
 <path fill="#111722" d="M800 0V360L440 720H248L608 360V0Z"/>
 <path fill="#E6EEFA" d="M0 0H300L0 300ZM800 720H500L800 420Z"/>
 <circle cx="400" cy="360" r="88" fill="white"/>
 </svg>`;
}
export function studyPage(html,variant){
 if(!studies.includes(variant))throw Error('Unknown direction');
 const art=variant==='a'?impression():variant==='b'
  ?'<canvas width="1200" height="1080"></canvas>':edition();
 const script=variant==='b'?'<script defer src="/__design/direction/particles.js"></script>':'';
 if(variant==='b'){
  html=html.replace(/(<div class="product-entry-buttons"[^>]*>)([\s\S]*?)(<\/div>)/,
   (_,open,links,close)=>open+links.replace(/<a [^>]*href="\/__design\/direction\/(?:ko|en)-product-refined"[^>]*>[^<]*<\/a>/,'')+close);
 }
 return html.replace('<main ', '<main data-study="'+variant+'" ')
  .replace('</head>',script+'</head>')
  .replace(/<div class="voice" aria-hidden="true">[\s\S]*?<\/div>/,
    '<div class="study-art" aria-hidden="true">'+art+'</div>');
}
