const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function contentRowBody({title,description,meta=[],href,titleTag='h3',descriptionClass=''}) {
 if(!['h2','h3'].includes(titleTag))throw Error('Unsupported row heading');
 if(href){const url=new URL(href,'https://company.invalid');if(!['http:','https:'].includes(url.protocol))throw Error('Invalid row link');}
 const heading=href?`<a href="${escape(href)}">${escape(title)}</a>`:escape(title);
 const metadata=meta.filter(Boolean).map(value=>typeof value==='string'?`<span>${escape(value)}</span>`:value.dateTime?`<time datetime="${escape(value.dateTime)}">${escape(value.text)}</time>`:`<span class="${escape(value.className||'')}">${escape(value.text)}</span>`).join('');
 return `<div class="company-row-main"><${titleTag} data-company-component="item-title" class="company-row-title">${heading}</${titleTag}><p data-company-component="body" class="company-row-description ${escape(descriptionClass)}">${escape(description)}</p></div>${metadata?`<div class="company-row-meta">${metadata}</div>`:''}`;
}
