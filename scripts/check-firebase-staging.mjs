#!/usr/bin/env node
import { runInNewContext } from "node:vm";
import { readFile, readdir, stat } from "node:fs/promises";
import {checkMediaBindings,checkMediaFiles,checkRoomCovers} from './company-media-contract.mjs';
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");
const DIST = path.join(ROOT, "dist");
const expectedApiBase = String(process.env.COMPANY_PUBLIC_INTAKE_API_BASE || "").trim().replace(/\/+$/, "");
const expectedAppLandingOrigin = String(
  process.env.COMPANY_APP_LANDING_ORIGIN || "https://app-dev.naepopquiz.com",
).trim().replace(/\/+$/, "");
const forbiddenCoreApi = "https://naepopquiz-flask-server-djbccwoo6a-uc.a.run.app";

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function walk(directory, prefix = "") {
  const entries = [];
  for (const item of await readdir(directory, { withFileTypes: true })) {
    const relativePath = path.posix.join(prefix, item.name);
    if (item.isDirectory()) entries.push(...await walk(path.join(directory, item.name), relativePath));
    else entries.push(relativePath);
  }
  return entries;
}

assert((await stat(DIST)).isDirectory(), "dist/ is missing.");
const files = await walk(DIST);
for (const forbidden of ["CNAME", "firebase.json", ".firebaserc", "package.json"]) {
  assert(!files.includes(forbidden), `${forbidden} must not be deployed.`);
}
assert(!files.some((name) => name.endsWith(".template.html")), "Templates must not be deployed.");
assert(!files.some((name) => name.startsWith("scripts/") && ![
  "scripts/careers-en.js",
  "scripts/problem-intake.js",
  "scripts/ir-reply.js",
  "scripts/ir-phone.js",
  "scripts/ir-phone-license.txt",
  "scripts/ir-intake.js",
  "scripts/runtime-config.js",
  "scripts/site-shell.js",
  "scripts/theme.js",
].includes(name)), "Build or CMS scripts must not be deployed.");
for (const asset of ["scripts/ir-phone.js","scripts/ir-phone-license.txt","images/ir-flags.webp"]) {
  const source = await readFile(path.join(ROOT, asset));
  assert(source.length && source.equals(await readFile(path.join(DIST, asset))), "Invalid IR asset: " + asset);
}
assert(!files.some((name) => name.startsWith("data/") && name !== "data/careers.ko.json"), "CMS source data must not be deployed.");
assert(files.includes("sitemap.xml"), "staging artifact must include the generated sitemap.");
const sitemap = await readFile(path.join(DIST, "sitemap.xml"), "utf8");
const problemUrls = sitemap.match(/<loc>https:\/\/netmelonai\.com\/problems\/[^<]+<\/loc>/g) || [];
assert(problemUrls.length === 9, "staging sitemap must contain the nine canonical problem detail URLs.");

const robots = await readFile(path.join(DIST, "robots.txt"), "utf8");
assert(robots === "User-agent: *\nDisallow: /\nDisallow: /*$\n", "staging robots.txt must block crawling even with a CDN root Allow rule.");

const runtimeConfig = await readFile(path.join(DIST, "scripts", "runtime-config.js"), "utf8");
assert(runtimeConfig.includes(JSON.stringify(expectedApiBase)), "runtime config does not match the expected intake API.");

for (const relativePath of files.filter((name) => name.endsWith(".html") || name.endsWith(".js"))) {
  const source = await readFile(path.join(DIST, relativePath), "utf8");
  assert(!source.includes(forbiddenCoreApi), `${relativePath} contains the core production API.`);
}

for (const relativePath of files.filter((name) => name.endsWith(".html"))) {
  const source = await readFile(path.join(DIST, relativePath), "utf8");
  if (source.includes('class="site-header"')) {
    // HTML serialized inside a script is not an additional rendered control.
    const markup = source.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
    const header = markup.match(/<header class="site-header"[\s\S]*?<\/header>/)?.[0] || '';
    assert((markup.match(/id="app-install-dialog"/g)||[]).length===1, relativePath+' requires one installation dialog');
    if(markup.includes('data-company-type="company"')) {
      assert((markup.match(/class="story-kicker"/g)||[]).length===4,relativePath+' requires one label per story');
      for(const key of ['mission','vision']){
        assert(markup.includes('<h2 class="story-title" id="company-detail-'+key+'"'),relativePath+' requires a published statement heading for '+key);
      }
    }
    const moving = /^(en\/)?index\.html$/.test(relativePath);
    if (!moving) {
      assert(header.includes('class="install-origin"') && header.includes('product-install-action') && !header.includes('download-menu'), relativePath+' must use the shared install button');
    }
    assert(!header.includes('data-theme-open'), `${relativePath} appearance must not be in the header.`);
    assert((markup.match(/data-theme-open/g) || []).length === 0, `${relativePath} must omit appearance links.`);
    assert(markup.includes('© Netmelon Inc. All rights reserved.'), `${relativePath} copyright missing.`);
  }
  if (!source.includes('id="ir-request-form"') && !source.includes('class="problem-application-form"')) continue;
  if (source.includes('class="problem-application-form"')) {
    const locale = relativePath.startsWith('en/') ? '/en' : '';
    if (relativePath.endsWith('problems.html')) {
      const cards = [...source.matchAll(/<details class="problem-card [^>]*id="([^"]+)"[^>]*>([\s\S]*?)<\/details>/g)];
      assert(cards.length, relativePath+' has no problem cards');
      for (const [,slug,body] of cards) {
        if (!body.includes('class="problem-application-form"')) continue;
        assert(body.includes(`class="problem-detail-link" href="${locale}/problems/${slug}"`), slug+' detail must open the corresponding problem');
        assert(body.includes(`aria-controls="problem-application-${slug}"`) && body.includes(`id="problem-application-${slug}"`), slug+' proposal toggle must target its own panel');
      }
    } else {
      assert(!source.includes('problem-detail-primary-action') && !source.includes('data-problem-application-toggle'), relativePath+' must not duplicate the proposal action');
      assert((source.match(/class="problem-intake-submit"/g)||[]).length === 1, relativePath+' needs one submit button');
      assert(!source.includes('class="problem-career-link"') || source.indexOf('class="problem-career-link"') > source.indexOf('class="problem-intake-submit"'), relativePath+' career action must follow the form');
    }
  }
  const prefix = "../".repeat(relativePath.split("/").length - 1);
  assert(source.includes(`<script src="${prefix}scripts/runtime-config.js"></script>`), `${relativePath} intake form is missing runtime config.`);
}

if (!expectedApiBase) {
  for (const hostname of ['company-dev.netmelonai.com', 'netmelonai.com', 'npq-company-dev.web.app', 'localhost']) {
    const window = {};
    runInNewContext(runtimeConfig, {location: {hostname}, window}, {timeout: 1000});
    const expected = hostname === 'company-dev.netmelonai.com' ? 'https://npq-public-intake-dwg6e75nqq-uc.a.run.app' : undefined;
    assert(window.__NPQ_PROBLEM_INTAKE_API_BASE__ === expected, 'Incorrect host-bound staging proposal endpoint');
    assert(window.__NPQ_IR_API_BASE__ === expected, 'Incorrect host-bound staging IR endpoint');
  }
}
const manifest = JSON.parse(await readFile(path.join(DIST, "release-manifest.json"), "utf8"));
const companyPrivacy = await readFile(path.join(DIST, "company-privacy.html"), "utf8");
const privacyContact = await readFile(path.join(DIST, "privacy-contact.html"), "utf8");
assert(companyPrivacy.includes('href="/privacy-contact"'), "Company privacy policy must link to its canonical contact page.");
assert(privacyContact.includes('href="/company-privacy"'), "Privacy contact page must link back to the company privacy policy.");
assert(manifest.schemaId === "npq.company_site_release.v1", "release manifest schema is invalid.");
assert(manifest.environment === "staging", "release manifest must target staging.");
assert(manifest.hostingSite === "npq-company-dev", "release manifest has the wrong hosting site.");
assert(manifest.stagingIrFallback === !expectedApiBase, "release manifest IR state is inconsistent.");
assert(manifest.publicIntakeConfigured === Boolean(expectedApiBase), "release manifest intake state is inconsistent.");
assert(manifest.origins?.company === "https://company-dev.netmelonai.com", "release manifest company origin is invalid.");
assert(manifest.origins?.appLanding === expectedAppLandingOrigin, "release manifest app landing origin is invalid.");
assert(manifest.origins?.studio === expectedAppLandingOrigin, "release manifest unified Studio origin is invalid.");

for (const relativePath of ["products/naepopquiz.html", "en/products/naepopquiz.html"]) {
  const source = await readFile(path.join(DIST, relativePath), "utf8");
  const pageContent=source.match(/<main\b[\s\S]*?<\/main>/)?.[0] || '';
  assert((source.match(/class="install-origin"/g)||[]).length===1 && !pageContent.includes("product-install-action") && !pageContent.includes('product-install-qr'), `${relativePath} must have one installation action with choices in the dialog.`);
  const studioLinks=[...pageContent.matchAll(/<a\b[^>]*data-studio-entry[^>]*href="([^"]+)"/g)];
  assert(studioLinks.length===1 && studioLinks[0][1]===expectedAppLandingOrigin+'/studio', `${relativePath} must expose the unified Studio entry.`);
  assert(/<h1\b[^>]*id="chapter-agent"/.test(pageContent), relativePath+' must have a semantic page title.');
  assert(!source.includes('id="home-hero-lines"') && source.includes('id="product-channel"'), `${relativePath} must contain product details without the company slogan.`);
}
for (const prefix of ['', 'en/']) {
  const home = await readFile(path.join(DIST, prefix, 'index.html'), 'utf8');
  assert(home.includes('id="home-hero-lines"') && home.includes('id="naepopquiz-studio"'), 'Home must preserve the company introduction and Studio feature.');
  const guide = await readFile(path.join(DIST, prefix, 'creators.html'), 'utf8');
  const article = guide.match(/<article class="creator-document"[^>]*>([\s\S]*?)<\/article>/)?.[1] ?? '';
  const actions = [...article.matchAll(/<a\b[^>]*class="creator-button[^"]*"[^>]*href="([^"]+)"/g)];
  const studio = expectedAppLandingOrigin + '/' + prefix + 'studio';
  assert(actions.length === 2 && actions[0][1] === studio &&
    actions[1][1] === 'mailto:creator@netmelonai.com?subject=Creator%20partnership', prefix + 'Creator actions must preserve locale, staging host and partnership address.');
  const helpPaths = new Set(['support', 'copyright', 'community-guidelines'].map(slug => '/' + prefix + slug));
  const helpLinks = [...article.matchAll(/<a\b[^>]*data-app-info-path="([^"]+)"[^>]*href="([^"]+)"/g)];
  assert(helpLinks.length === helpPaths.size && helpLinks.every(([, route, url]) => helpPaths.has(route) && url === expectedAppLandingOrigin + route) &&
    new Set(helpLinks.map(([, route]) => route)).size === helpPaths.size, prefix + 'Creator help must link to localized staging documents and support.');
}

for (const relativePath of files.filter((name) => name.endsWith(".html") || name.endsWith(".js"))) {
  const source = await readFile(path.join(DIST, relativePath), "utf8");
  assert(!source.includes('href="https://studio.naepopquiz.com'), `${relativePath} contains a production Studio navigation link.`);
  assert(!source.includes('href="https://studio-dev.naepopquiz.com'), `${relativePath} contains a retired Studio navigation link.`);
}

assert(!files.some(name => /\.(?:ttf|otf|woff2?)$/.test(name)), "Company pages must not publish downloadable fonts.");
for (const name of files.filter(name => name.endsWith('.css'))) {
  const css = await readFile(path.join(DIST, name), 'utf8');
  assert(!/@import\b|@font-face\b/.test(css), `${name} must be self-contained with no font download.`);
}
for (const name of files.filter(name => name.endsWith('.html'))) {
  const html = await readFile(path.join(DIST, name), 'utf8');
  assert((html.match(/rel="stylesheet"/g) || []).length <= 1, `${name} must request at most one stylesheet.`);
}
const expectedCovers = await checkMediaFiles(ROOT,DIST,files);

assert(!files.some(name=>name.startsWith('__design/')), 'Local comparison pages cannot ship.');
for(const prefix of ['', 'en/']) {
  const home = await readFile(path.join(DIST, prefix+'index.html'), 'utf8');
  const product = await readFile(path.join(DIST, prefix+'products/naepopquiz.html'), 'utf8');
  assert(home.includes('data-study="b"') && home.includes('id="app-preview"'), 'Missing selected home artwork');
  assert(product.includes('<main data-product-chapters ') && !product.includes('class="playback-art"'), 'Expected standalone chapters');
  assert((product.match(/class="product-chapter"/g)||[]).length===10 && !product.includes('id="product-platforms"'), 'Expected ten chapters without App and web');
  checkMediaBindings(home,product,prefix);
  checkRoomCovers(product,expectedCovers,prefix);
  for(const page of [home,product]){
    assert((page.match(/id="language-options"/g)||[]).length===(page===home?1:0), 'Language dialog belongs to the home tour only');
    const ids=[...page.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
    assert(new Set(ids).size===ids.length,'Duplicate IDs on '+prefix+' journey '+ids.filter((id,i)=>ids.indexOf(id)!==i));
    const order=['app','feed','studio','agent','languages'].map(key=>page.indexOf('id="naepopquiz-'+key+'"'));
    assert(page===product ? order.every(n=>n===-1) : order.every((n,i)=>n>(i?order[i-1]:page.indexOf('id="app-preview"'))),'Wrong product tour order');
  }
  for(const key of ['agent','channel','devices','watch','car','tablet','room','offline','controls','premium']){
    assert(product.includes('id="product-'+key+'"')&&!home.includes('id="product-'+key+'"'),'Product chapter '+key);
  }
  const carIndex=product.indexOf('id="product-car"');
  const tabletIndex=product.indexOf('id="product-tablet"');
  const roomIndex=product.indexOf('id="product-room"');
  assert(product.includes('class="story-link plan-subscribe" data-company-action="primary" href="'+expectedAppLandingOrigin+'/billing"'),"Expected the unified Premium billing route");
  assert(!product.includes('id="product-quiz"') && !product.includes("tablet-quiz") && carIndex<tabletIndex && tabletIndex<roomIndex && product.slice(tabletIndex,roomIndex).includes(prefix ? "study code" : "훈련 코드") && product.slice(tabletIndex,roomIndex).includes('data-clip="/media/ko/tablet-classroom.mp4"'),'Classroom demo must follow car playback and precede room overview');
  assert(['duo','duo-open','fold-cover','fold','tablet-classroom'].every(key=>product.includes('data-clip="/media/ko/'+key+'.mp4"')&&['webp','mp4'].every(ext=>files.includes('media/ko/'+key+'.'+ext))) && !home.includes('data-clip='),'Device video must reuse the app capture');
  assert(![home,product].some(html=>html.includes('/__design/')), 'Local comparison link in release');
  assert(home.includes('class="playback-art"') && !product.includes('record-sleeve') &&
    !files.includes('media/ko/places.webp'), 'Expected only the opening waveform');
  for(const key of ['feed','shadow','studio','agent','languages']) {
    if(key!=='languages')assert(home.includes('data-screen="'+key+'"'), 'Missing home screenshot: '+key);
    for(const ext of ['webp','mp4']){
      const media='media/ko/'+key+'.'+ext;
      assert(files.includes(media) && home.includes('/'+media), 'Missing product media: '+media);
    }
  }
}
console.log(`Firebase company staging artifact is valid (${files.length} files).`);
