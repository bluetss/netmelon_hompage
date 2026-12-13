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
      const title=card.match(/<h[23][^>]*>([\s\S]*?)<\/h[23]>/)?.[1];
      const copy=card.match(/<p id="home-(?:app|studio)-copy">([\s\S]*?)<\/p>/)?.[1];
      const figure=card.match(/<figure[^>]*data-asset-id="[^"]+"[\s\S]*?<\/figure>/)?.[0] || '';
      const actions=studio ? group.replace('data-app-homepage-link href="https://naepopquiz.com/"', 'data-studio-entry href="https://naepopquiz.com/studio"').replace(en?'Experience on the web':'웹에서 경험하기',en?'Open Studio':'스튜디오 사용하기') : group;
      let buttons=actions.match(/<div class="product-entry-buttons">[\s\S]*?<\/div>/)[0];
      const qr=actions.match(/<figure class="product-install-qr">[\s\S]*?<\/figure>/)[0];
      const guide=studio?'<a class="story-link product-creator-action" href="/'+(en?'en/':'')+'creators">'+(en?'Creator guide':'크리에이터 활용 안내')+'</a>':'';
      if(guide)buttons=buttons.replace('</div>',guide+'</div>');
      const content='<div class="story-content product-card-content"><div class="product-card-copy"><h2 id="home-'+(studio?'studio':'app')+'-title">'+title+'</h2><p id="home-'+(studio?'studio':'app')+'-copy">'+copy+'</p>'+buttons+'<aside class="product-card-install">'+qr+'</aside></div><div class="product-card-media">'+figure+'</div></div>';
      html=html.replace(card,card.replace(/(<(?:article|section)[^>]*>)[\s\S]*$/, '$1'+content+'</'+tag+'>'));
    }
  }
  if(file==='index.html'||file==='en/index.html') html=html.replace(/(<article class="story-section home-product-intro[\s\S]*?<p id="home-app-copy">.*?<\/p>)/, '$1'+group);
  if(file.endsWith('research.html')) html=html.replace(/(<section class="research-actions"[^>]*><h2>.*?<\/h2>)[\s\S]*?<\/section>/, '$1'+group+'</section>');
  return html;
}
