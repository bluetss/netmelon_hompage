#!/usr/bin/env node
import {publishLanguages,languageBootstrap} from './build-site-locales.mjs';
import {technologies} from './company-technologies.mjs';
import {addHeaderInstall} from './product-entry-actions.mjs';
import {prepareDesign,composeDesign,composeProductJourney} from './company-staging-design.mjs';
import { optimizeSiteAssets } from './optimize-site-assets.mjs';
import { composeCompanyPage, composeUtilityShell, composeNotFound, annotateDocumentContent, elements, serializeLayoutSeed } from './company-layout.mjs';
import {loadCompanyContracts} from './company-contracts.mjs';
import {groupEvents} from './history-runtime.mjs';
import {generateResearch} from './company-research.mjs';
import {companyStagingRobots} from './company-staging-robots.mjs';
import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

await generateResearch();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");
const DIST = path.join(ROOT, "dist");
const comparison = process.argv.includes('--local-comparison');
const environment = String(process.env.COMPANY_SITE_ENV || "staging").trim();
const rawApiBase = String(process.env.COMPANY_PUBLIC_INTAKE_API_BASE || "").trim();
const apiBase = rawApiBase.replace(/\/+$/, "");
const hostBoundIntake = environment === "staging" && !comparison && !apiBase;
const appLandingOverride = String(process.env.COMPANY_APP_LANDING_ORIGIN || "").trim().replace(/\/+$/, "");
const sourceCommitOverride = String(process.env.COMPANY_SOURCE_COMMIT || "").trim().toLowerCase();
const WEB_ORIGINS_BY_ENVIRONMENT = Object.freeze({
  staging: Object.freeze({
    company: "https://company-dev.netmelonai.com",
    appLanding: "https://app-dev.naepopquiz.com",
    studio: "https://app-dev.naepopquiz.com",
  }),
});
const webOrigins = WEB_ORIGINS_BY_ENVIRONMENT[environment];

if (environment !== "staging") {
  throw new Error("Firebase company build only supports COMPANY_SITE_ENV=staging.");
}
if (!webOrigins) throw new Error(`No web origin matrix is registered for ${environment}.`);
if (appLandingOverride && !/^https:\/\/(?:app-dev\.naepopquiz\.com|npq-landing-dev--[a-z0-9-]+\.web\.app)$/.test(appLandingOverride)) {
  throw new Error("COMPANY_APP_LANDING_ORIGIN must be the staging app site or one of its Firebase Preview channels.");
}
if (sourceCommitOverride && !/^[0-9a-f]{40}$/.test(sourceCommitOverride)) {
  throw new Error("COMPANY_SOURCE_COMMIT must be an exact 40-character Git SHA.");
}
const resolvedWebOrigins = Object.freeze({
  ...webOrigins,
  appLanding: appLandingOverride || webOrigins.appLanding,
  studio: appLandingOverride || webOrigins.appLanding,
});
if (apiBase && !/^https:\/\/[^/]+(?:\/[^?#]*)?$/.test(apiBase)) {
  throw new Error("COMPANY_PUBLIC_INTAKE_API_BASE must be an absolute HTTPS URL.");
}

const topLevelFiles = [
  "announcement.html",
  "research.html",
  "documents.html",
  "app-ads.txt",
  "careers.html",
  "company-privacy.html",
  "company.html",
  "creators.html",
  "data-deletion.html",
  "data-deletion.json",
  "favicon.ico",
  "google0b0380466173a565.html",
  "index.html",
  "install.html",
  "ir.html",
  "naver06243b8eb7a75493dc79247ee6d73c01.html",
  "privacy-contact.html",
  "privacy.html",
  "privacy.json",
  "problems.html",
  "sitemap.xml",
  "terms.html",
  "terms_of_service.json",
  "translations.json",
];
const htmlDirectories = ["announcements", "en", "problems"];
const runtimeScripts = ["company-story.mjs", "company-profile.mjs", "history-runtime.mjs", "research-runtime.mjs", "research-view.mjs", "company-content-row.mjs", "card-stack.js", "career-intake.js", "careers-en.js", "careers-ko.js", "creator-guide.js", "install-dialog.js", "ir-reply.js", "ir-intake.js", "problem-intake.js", "site-shell.js", "theme.js"];

async function copyFile(relativePath) {
  const source = path.join(ROOT, relativePath);
  const target = path.join(DIST, relativePath);
  await mkdir(path.dirname(target), { recursive: true });
  await cp(source, target);
}

async function copyHtmlDirectory(directory) {
  const names = await readdir(path.join(ROOT, directory), { withFileTypes: true });
  for (const item of names) {
    if (item.isFile() && item.name.endsWith(".html")) {
      await copyFile(path.join(directory, item.name));
    } else if (item.isDirectory()) {
      await copyHtmlDirectory(path.join(directory, item.name));
    }
  }
}

async function readJson(relativePath) {
  try {
    return JSON.parse(await readFile(path.join(ROOT, relativePath), "utf8"));
  } catch {
    return {};
  }
}

function gitValue(args, fallback) {
  try {
    return execFileSync("git", args, { cwd: ROOT, encoding: "utf8" }).trim() || fallback;
  } catch {
    return fallback;
  }
}

async function injectRuntimeConfig(relativePath) {
  const target = path.join(DIST, relativePath);
  let html = await readFile(target, "utf8");
  const depth = relativePath.split(path.sep).length - 1;
  const prefix = "../".repeat(depth);
  const runtimeTag = `<script src="${prefix}scripts/runtime-config.js"></script>`;
  if (!html.includes(runtimeTag)) {
    if (!html.includes("</head>")) throw new Error(`${relativePath} is missing </head>.`);
    html = html.replace("</head>", `  ${runtimeTag}\n</head>`);
  }
  html = html.replaceAll(/data-api-base="[^"]*"/g, `data-api-base="${apiBase}"`);
  await writeFile(target, html, "utf8");
}

async function listHtmlFiles(directory = DIST, prefix = "") {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const relativePath = path.join(prefix, entry.name);
    if (entry.isDirectory()) {
      files.push(...await listHtmlFiles(path.join(directory, entry.name), relativePath));
    } else if (entry.isFile() && entry.name.endsWith(".html")) {
      files.push(relativePath);
    }
  }
  return files;
}

async function injectPublicLinks(relativePath) {
  const target = path.join(DIST, relativePath);
  let html = await readFile(target, "utf8");
  if (relativePath==='en/company-privacy.html') {
    const header=/<header class="site-header"[\s\S]*?<\/header>/;
    const language=html.match(/<a class="lang-link"[^>]+>[^<]+<\/a>/)[0];
    html=html.replace(header,englishShell.match(header)[0].replace(/<a class="lang-link"[^>]+>[^<]+<\/a>/,language));
  }
  html = addHeaderInstall(relativePath,html);
  const footerShell=await readFile(path.join(ROOT,relativePath.startsWith('en/')?'en/index.html':'index.html'),'utf8');
  const sharedFooter=footerShell.match(/<footer class="site-footer"[\s\S]*?<\/footer>/)?.[0];
  if(sharedFooter)html=html.replace(/<footer\b[\s\S]*?<\/footer>/,()=>sharedFooter);

  if (html.includes('class="site-header"')) {
    const themeHash = createHash('sha256').update(await readFile(path.join(ROOT, 'scripts/theme.js'))).digest('hex').slice(0, 16);
    if (!html.includes('src="/scripts/theme.js')) html = html.replace('<head>', `<head>\n  <script src="/scripts/theme.js?v=${themeHash}"></script>`);
    const label = /<html[^>]*lang="en"/.test(html) ? 'Theme' : '화면 테마';
    // Include legacy/detail shells while keeping every header free of appearance controls.
    html = html.replace(/<button\b[^>]*\bdata-theme-open\b[^>]*>[\s\S]*?<\/button>/g, '')
      .replace(/\s*<div class="shell footer-appearance">\s*<\/div>/g, '');

  }
  html = html.replace(
    /(<a\b[^>]*\bdata-app-homepage-link\b[^>]*\bhref=")[^"]*(")/g,
    `$1${resolvedWebOrigins.appLanding}/$2`,
  );
  html = html.replace(
    /(<a\b[^>]*\bdata-app-info-path="((?:\/en)?\/(?:about|help|policies|support|copyright|community-guidelines))"[^>]*\bhref=")[^"]*(")/g,
    (_match, start, route, end) => `${start}${resolvedWebOrigins.appLanding}${route}${end}`,
  );
  html = html.replace(
    /(<a\b[^>]*\bhref=")(?:https:\/\/studio\.naepopquiz\.com\/?|https:\/\/naepopquiz\.com\/(en\/)?studio\/?)"/g,
    (_, start, locale = '') => `${start}${resolvedWebOrigins.studio}/${locale}studio"`,
  );
  await writeFile(target, html, "utf8");
}

execFileSync(process.execPath, [path.join(ROOT, 'scripts/sync-app-brand.mjs'), '--check'], {cwd: ROOT, stdio: 'inherit'});
await rm(DIST, { recursive: true, force: true });
await mkdir(DIST, { recursive: true });

for (const relativePath of topLevelFiles) await copyFile(relativePath);
for(const relativePath of ['privacy.json','terms_of_service.json','data-deletion.json']) {
  const target=path.join(DIST,relativePath);
  const document=JSON.parse(await readFile(target,'utf8'));
  for(const entry of Object.values(document))if(typeof entry?.content==='string')entry.content=annotateDocumentContent(entry.content);
  await writeFile(target,JSON.stringify(document,null,2)+'\n');
}
for (const directory of htmlDirectories) await copyHtmlDirectory(directory);
await cp(path.join(ROOT, "images"), path.join(DIST, "images"), { recursive: true });
await cp(path.join(ROOT, "styles"), path.join(DIST, "styles"), { recursive: true });
await mkdir(path.join(DIST, "scripts"), { recursive: true });
for (const script of runtimeScripts) await copyFile(path.join("scripts", script));
await copyFile(path.join("data", "careers.ko.json"));


await writeFile(
  path.join(DIST, "scripts", "runtime-config.js"),
  `window.__NPQ_PUBLIC_INTAKE_API_BASE__ = ${JSON.stringify(apiBase)};\n` +
  (hostBoundIntake ? 'if (location.hostname === "company-dev.netmelonai.com") {\n' +
    '  window.__NPQ_PROBLEM_INTAKE_API_BASE__ = "https://npq-public-intake-dwg6e75nqq-uc.a.run.app";\n' +
    '  window.__NPQ_IR_API_BASE__ = window.__NPQ_PROBLEM_INTAKE_API_BASE__;\n}\n' : ''),
  "utf8",
);

const {splitProductPages} = await import('./split-product-pages.mjs');
await splitProductPages(DIST);
const referenceShell = await readFile(path.join(DIST, 'index.html'), 'utf8');
const englishShell = await readFile(path.join(DIST, 'en/index.html'), 'utf8');
await writeFile(path.join(DIST, '404.html'), composeNotFound(referenceShell), 'utf8');
await writeFile(path.join(DIST, 'en/404.html'), composeNotFound(englishShell, true), 'utf8');
for (const utility of ['install.html', 'data-deletion.html']) {
  const target = path.join(DIST, utility);
  const source = (await readFile(target, 'utf8'))
    .replace("fetchJsonData('data-deletion.json')", "fetchJsonData('/data-deletion.json')")
    .replace("fetchJsonData('translations.json')", "fetchJsonData('/translations.json')")
    .replaceAll("urlParams.get('lang') === 'en'", "(urlParams.get('lang') === 'en' || location.pathname.startsWith('/en/'))")
    .replace("new URLSearchParams(location.search).get('lang') === 'en'", "(new URLSearchParams(location.search).get('lang') === 'en' || location.pathname.startsWith('/en/'))");
  const route = utility.replace(/\.html$/, '');
  const ko = composeUtilityShell(source, referenceShell)
    .replace(/(<a class="lang-link" href=")[^"]+/, '$1/en/' + route)
    .replace('</head>', `<script>if(new URLSearchParams(location.search).get('lang')==='en')location.replace('/en/${route}'+location.search)</script></head>`);
  const en = composeUtilityShell(source.replace('휴대폰으로 QR 코드를 스캔하거나 앱스토어를 선택하세요.', 'Scan the QR code with your phone or choose an app store.').replace('<html lang="ko">', '<html lang="en">'), englishShell)
    .replace(/(<a class="lang-link" href=")[^"]+/, '$1/' + route);
  await writeFile(target, ko, 'utf8');
  await writeFile(path.join(DIST, 'en', utility), en, 'utf8');
}
const localeScript = await publishLanguages(ROOT,DIST);
await copyFile("scripts/site-locales.js");
const htmlFiles = await listHtmlFiles();
const publishedFiles = new Set(htmlFiles);
const layoutPages = [];
const contracts=await loadCompanyContracts();
for (const relativePath of htmlFiles) {
  const html = await readFile(path.join(DIST, relativePath), "utf8");
  if (html.includes('id="ir-request-form"') || html.includes('class="problem-application-form"')) {
    await injectRuntimeConfig(relativePath);
  }
  if (['company.html','en/company.html'].includes(relativePath)) {
    const locale=relativePath.startsWith('en/')?'en':'ko';
    const snapshot=await readJson('data/company-source.'+locale+'.json');
    const published=Date.parse(snapshot.publishedAt);
    if(!Number.isFinite(published))throw Error('Missing company publication time');
    const profile=html.replace('id="company-freedom-statement"',`id="company-freedom-statement" data-published="${published}"`);
    await writeFile(path.join(DIST, relativePath), profile.replace('</body>', '<script type="module" src="/scripts/company-story.mjs"></script><script type="module" src="/scripts/company-profile.mjs"></script><script type="module" src="/scripts/history-runtime.mjs"></script></body>'));
  }
  if(['research.html','en/research.html'].includes(relativePath)) {
    const researchTarget=path.join(DIST,relativePath);
    let html=await readFile(researchTarget,'utf8');
    html=html.replace('</body>','<script type="module" src="/scripts/research-runtime.mjs"></script></body>');
    await writeFile(researchTarget,html);
  }
  await injectPublicLinks(relativePath);
  const target = path.join(DIST, relativePath);
  if(['data-deletion.html','en/data-deletion.html'].includes(relativePath)) {
    let source=await readFile(target,'utf8');
    const find=node=>node.attrs?.id==='policy-content'?node:node.children.map(find).find(Boolean);
    const body=find(elements(source));
    if(!body)throw Error('Data deletion document target missing');
    const documents=JSON.parse(await readFile(path.join(DIST,'data-deletion.json'),'utf8'));
    source=source.slice(0,body.openEnd)+documents[relativePath.startsWith('en/')?'en':'ko'].content+source.slice(body.endStart);
    await writeFile(target,source);
  }
  const contract=contracts.pages.get(relativePath);
  if(!contract&&!/^(google|naver)[\w-]+\.html$/.test(relativePath))throw Error(`Page contract missing: ${relativePath}`);
  let pageSource = await readFile(target, 'utf8');
  if (relativePath === 'careers.html') {
    // Build-owned public snapshot supplies geometry, never a successful live result.
    const snapshot = JSON.parse(await readFile(path.join(ROOT, 'data/careers.ko.json'), 'utf8'));
    const fields = ['id','slug','status','previewIntake','title','mission','team','employmentType','techStack','requiredStack','toolStack','preferredStack','experienceTags','technicalChallenges'];
    const seed = serializeLayoutSeed({...snapshot,jobs:(snapshot.jobs || []).map(job => Object.fromEntries(fields.filter(key => key in job).map(key => [key,job[key]])))});
    pageSource = pageSource.replace('</head>', `<script type="application/json" id="company-technology">${JSON.stringify(technologies("ko"))}</script><script type="application/json" id="careers-layout-seed">${seed}</script></head>`);
  }
  const page = composeCompanyPage(pageSource, relativePath, publishedFiles, contract);
  if (!comparison) composeDesign(page);
  if (['company.html','en/company.html'].includes(relativePath)) {
    const lang = relativePath.startsWith('en/') ? 'en' : 'ko';
    const prior = await readJson('data/company-history.'+lang+'.json');
    const escape = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
    const rows = groupEvents(prior,lang).map(([year,events],i) =>
      '<li style="--history-delay:'+Math.min(i,5)*80+'ms"><time class="year">'+year+'</time><div class="history-events">'+
      events.map(e=>'<p>'+escape(e.text)+'</p>').join('')+'</div></li>').join('');
    page.html = page.html.replace('</body>',()=>'<template id="prior-history">'+rows+'</template></body>');
  }
  if (page.html.includes('class="lang-link"')) page.html = page.html.replace("</head>", languageBootstrap(localeScript)+"</head>").replace("</body>", localeScript + "</body>");
  await writeFile(target, page.html, 'utf8');
  layoutPages.push({...page, html: undefined, contract});
}
for(const route of contracts.pages.keys())if(!publishedFiles.has(route))throw Error(`Contract has no published screen: ${route}`);
if (!comparison) await composeProductJourney(DIST,layoutPages,resolvedWebOrigins.studio);
await writeFile(path.join(DIST, 'layout-manifest.json'), JSON.stringify(layoutPages, null, 2) + '\n');

await writeFile(
  path.join(DIST, "robots.txt"),
  companyStagingRobots,
  "utf8",
);

if (!comparison) await prepareDesign(ROOT,DIST);
const assetOptimization = await optimizeSiteAssets(DIST, htmlFiles);
await copyFile('images/language-flags/LICENSE.txt');
for (const asset of ['scripts/ir-phone.js','scripts/ir-phone-license.txt','images/ir-flags.webp']) await copyFile(asset);
// Hosting serves the root 404 for every unknown path. Reuse the already optimized
// English shell in place, preserving the missing URL and its real HTTP 404 status.
const englishError = await readFile(path.join(DIST, 'en/404.html'), 'utf8');
const errorFragments = {
  '.site-header': englishError.match(/<header class="site-header"[\s\S]*?<\/header>/)?.[0],
  main: englishError.match(/<main\b[\s\S]*?<\/main>/)?.[0],
  '.site-footer': englishError.match(/<footer class="site-footer"[\s\S]*?<\/footer>/)?.[0],
};
if (Object.values(errorFragments).some(value => !value)) throw Error('Localized 404 shell missing');
const errorScript = `<script>if(location.pathname.startsWith('/en/')){document.documentElement.lang='en';document.title='Page not found | Netmelon';for(const [selector,html] of Object.entries(${JSON.stringify(errorFragments).replaceAll('<', '\\u003c')}))document.querySelector(selector).outerHTML=html}</script>`;
const rootError = path.join(DIST, '404.html');
await writeFile(rootError, (await readFile(rootError, 'utf8')).replace('</body>', errorScript + '</body>'), 'utf8');

const companySource = await readJson("data/company-source.ko.json");
const openProblems = await readJson("data/company-open-problems.ko.json");
const publisherProfile = await readJson("data/publisher-legal-profile.json");
const manifest = {
  schemaId: "npq.company_site_release.v1",
  environment,
  hostingSite: "npq-company-dev",
  sourceCommit: sourceCommitOverride || gitValue(["rev-parse", "HEAD"], "unknown"),
  sourceDirty: Boolean(gitValue(["status", "--porcelain"], "")),
  builtAt: new Date().toISOString(),
  stagingProposalFallback: hostBoundIntake,
  stagingIrFallback: hostBoundIntake,
  publicIntakeConfigured: Boolean(apiBase),
  origins: resolvedWebOrigins,
  assetOptimization,
  cms: {
    companySourceVersion: companySource.sourceVersionId || companySource.version || null,
    companySourceHash: companySource.sourceHash || null,
    openProblemsVersion: openProblems.sourceVersionId || null,
    openProblemsHash: openProblems.sourceHash || null,
    publisherProfileVersion: publisherProfile.version || publisherProfile.sourceVersionId || null,
  },
};
await writeFile(
  path.join(DIST, "release-manifest.json"),
  `${JSON.stringify(manifest, null, 2)}\n`,
  "utf8",
);

console.log(`Built Firebase company staging artifact at ${DIST}`);
console.log(`Public intake: ${apiBase || (hostBoundIntake ? "company-dev only (IR and proposals)" : "disabled")}`);
