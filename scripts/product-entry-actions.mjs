export function productEntryActions(file, html) {
  const en=file.startsWith('en/');
  const group='<div class="product-entry-actions"><div class="product-entry-buttons"><a class="story-link product-install-action" href="/install'+(en?'?lang=en':'')+'">'+(en?'Get the app':'앱 설치')+'</a><a class="story-link" data-app-homepage-link href="https://naepopquiz.com/">'+(en?'Experience on the web':'웹에서 경험하기')+'</a></div><figure class="product-install-qr"><img src="/images/qr_install.png" width="160" height="160" alt="'+(en?'QR code for installing Naepopquiz':'내팝퀴즈 설치 QR 코드')+'"></figure></div>';
  if(file.endsWith('products/naepopquiz.html')) {
    for(const studio of [false,true]) {
      const id=studio?'naepopquiz-studio':'naepopquiz-app';
      const tag=studio?'section':'article';
      const pattern=new RegExp('<'+tag+'[^>]*id="'+id+'"[\\s\\S]*?</'+tag+'>');
      const card=html.match(pattern)?.[0];
      if(!card)throw Error('Product card missing: '+id);
      const title=card.match(/<h[123][^>]*>([\s\S]*?)<\/h[123]>/)?.[1];
      const copy=card.match(/<p id="home-(?:app|studio)-copy">([\s\S]*?)<\/p>/)?.[1];
      const figure=card.match(/<figure[^>]*data-asset-id="[^"]+"[\s\S]*?<\/figure>/)?.[0] || '';
      const action=studio?'<a class="story-link product-studio-action" data-studio-entry href="https://naepopquiz.com/studio">'+(en?'Open Studio':'스튜디오 사용하기')+'</a>':group.match(/<a class="story-link product-install-action"[\s\S]*?<\/a>/)[0];
      const buttons='<div class="product-entry-buttons">'+action+'</div>';
      const heading=studio?'h2':'h1';
      const content='<div class="story-content product-card-content"><div class="product-card-copy"><'+heading+' id="home-'+(studio?'studio':'app')+'-title">'+title+'</'+heading+'><p id="home-'+(studio?'studio':'app')+'-copy">'+copy+'</p>'+buttons+'</div><div class="product-card-media">'+figure+'</div></div>';
      html=html.replace(card,card.replace(/(<(?:article|section)[^>]*>)[\s\S]*$/, '$1'+content+'</'+tag+'>'));
    }
  }
  if(file==='index.html'||file==='en/index.html') {
    const install=group.match(/<a class="story-link product-install-action"[\s\S]*?<\/a>/)[0];
    html=html.replace(/(<article class="story-section home-product-intro[\s\S]*?<p id="home-app-copy">.*?<\/p>)\s*(<a class="story-link"[^>]*>.*?<\/a>)/, '$1<div class="product-entry-buttons">'+install+'$2</div>');
  }
  if(file.endsWith('research.html')) html=html.replace(/(<section class="research-actions"[^>]*><h2>.*?<\/h2>)[\s\S]*?<\/section>/, '$1'+group+'</section>');
  return html.includes('product-install-action') ? addDialog(html,en) : html;
}

function addDialog(html,en) {
    const dialog='<dialog class="install-dialog" id="app-install-dialog" aria-labelledby="app-install-dialog-title"><div class="install-dialog-heading"><h2 id="app-install-dialog-title">'+(en?'Get Naepopquiz':'내팝퀴즈 설치')+'</h2><button class="install-dialog-back" type="button" autofocus>'+(en?'Go back':'돌아가기')+'</button></div><div class="product-entry-buttons"><a class="story-link product-install-action" href="https://apple.co/4ez9nji" target="_blank" rel="noopener noreferrer">App Store</a><a class="story-link product-install-action" href="https://play.google.com/store/apps/details?id=com.netmelon.naepopquiz" target="_blank" rel="noopener noreferrer">Google Play</a><a class="story-link" data-app-homepage-link href="https://naepopquiz.com/">'+(en?'Experience on the web':'웹에서 경험하기')+'</a></div><figure class="product-install-qr"><img src="/images/qr_install.png" width="160" height="160" alt="'+(en?'Naepopquiz installation QR':'내팝퀴즈 설치 QR 코드')+'"></figure></dialog>';
    html=html.replace('</body>',dialog+'<script src="/scripts/install-dialog.js" defer></script></body>');
  return html;
}

// Home and product move the existing content link between the header and the card.
export function addHeaderInstall(file,html) {
  if (!html.includes('class="site-header"') || /^(en\/)?(index|products\/naepopquiz)\.html$/.test(file)) return html;
  const en=file.startsWith('en/');
  const slot='<span class="install-origin"><a class="story-link product-install-action" href="/install'+(en?'?lang=en':'')+'">'+(en?'Get the app':'앱 설치')+'</a></span>';
  const result=html.replace(/<div class="download-menu">[\s\S]*?<\/div>\s*<\/div>/,slot);
  if(result===html) throw Error('Missing header download menu: '+file);
  return result.includes('id="app-install-dialog"') ? result : addDialog(result,en);
}
