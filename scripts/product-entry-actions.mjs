export function productEntryActions(file, html) {
  const en=file.startsWith('en/');
  const group='<div class="product-entry-actions"><div class="product-entry-buttons"><a class="story-link product-install-action" href="/install'+(en?'?lang=en':'')+'">'+(en?'Get the app':'앱 설치')+'</a><a class="story-link" data-app-homepage-link href="https://naepopquiz.com/">'+(en?'Explore the web app':'웹 둘러보기')+'</a></div><figure class="product-install-qr"><img src="/images/qr_install.png" width="160" height="160" alt="'+(en?'QR code for installing Naepopquiz':'내팝퀴즈 설치 QR 코드')+'"><figcaption>'+(en?'Scan with your phone to install':'휴대폰으로 스캔해 설치하세요')+'</figcaption></figure></div>';
  if(file.endsWith('products/naepopquiz.html')) html=html.replace(/<a class="story-link" data-app-homepage-link[^>]*>.*?<\/a>/, group);
  if(file==='index.html'||file==='en/index.html') html=html.replace(/(<article class="story-section home-product-intro[\s\S]*?<p id="home-app-copy">.*?<\/p>)/, '$1'+group);
  if(file.endsWith('research.html')) html=html.replace(/(<section class="research-actions"[^>]*><h2>.*?<\/h2>)[\s\S]*?<\/section>/, '$1'+group+'</section>');
  return html;
}
