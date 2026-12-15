// The list route owns all three panels. Hiding it must also hide guidance and technology.
const englishInfo = [
  ['Who we look for', [
    'Define problems independently and follow through to a solution.',
    'Consider the product, technology and user experience together.',
    'Build quickly, measure results and iterate.',
    'Aim for work that sets industry standards.',
    'Take on significant responsibility in a small team and share in its rewards.'
  ]],
  ['Compensation', [
    'We aim for industry-leading compensation.',
    'We offer meaningful stock options to early team members.',
    'We adjust compensation promptly to reflect performance and contributions.',
    'We aim to make this a defining experience in your career.'
  ]]
];
const englishTechnology = [
  ['Mobile App','Build Naepopquiz and its shadowing experience.','Flutter, Dart, Swift, Kotlin'],
  ['Web Studio','Build tools for creating and managing training content.','React, TypeScript, Vite, Firebase'],
  ['Backend','Handle content and quiz creation, authentication and API requests.','Python, Flask, REST API'],
  ['Data','Organize words, meanings, sentences, conversations and training records.','PostgreSQL, Cloud SQL, Firestore'],
  ['Cloud &amp; Storage','Manage infrastructure, storage and deployment.','Google Cloud Run, Firebase Storage, Docker'],
  ['AI &amp; Content','Integrate dialogue creation and editorial review into the product.','OpenAI API, LLM, Google ML Kit'],
  ['Quality &amp; Operations','Support stability, releases, error tracking and collaboration.','Firebase Crashlytics, Firebase Analytics, GitHub, Figma']
];

export function careerCards(html, list, en) {
  const shell=list.children[0];
  const info=shell.children.filter(node=>node.attrs.class==='list-info');
  const tech=shell.children.find(node=>node.attrs.id==='technology-section');
  if(!info.length || (!en && !tech))throw Error('Incomplete careers list');
  const positions=html.slice(shell.openEnd,info[0].start);
  const guide=info.map(node=>html.slice(node.start,node.end)).join('');
  const criteria=en?'<section class="list-info">'+englishInfo.map(([title,items])=>
    '<article class="info-card"><h2>'+title+'</h2><ul>'+items.map(item=>'<li>'+item+'</li>').join('')+'</ul></article>'
  ).join('')+'</section>':'';
  const technology=tech?html.slice(tech.start,tech.end):
    '<section class="technology-section" id="technology-section"><div class="technology-header"><h2>Technology at Netmelon</h2><p>Mobile, web, data, cloud and AI teams work together to build tools for speaking training.</p></div><div class="technology-grid">'+
    englishTechnology.map(([name,summary,tags])=>'<article class="technology-card"><h3>'+name+'</h3><p>'+summary+'</p><div class="tech-tag-list">'+tags.split(', ').map(tag=>'<span class="tech-tag">'+tag+'</span>').join('')+'</div></article>').join('')+'</div></section>';
  return html.slice(0,list.openEnd)+
    '<section class="career-openings"><div class="shell">'+positions+'</div></section>'+
    '<section class="career-guide"><h2>'+(en?'Hiring guide':'채용 안내')+'</h2>'+criteria+guide+'</section>'+
    technology+html.slice(list.endStart);
}
