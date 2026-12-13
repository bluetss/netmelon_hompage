import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const tokens=await readFile('styles/design-system.css','utf8');
const components=await readFile('styles/company-layout.css','utf8');
function rule(source,selector) {
  const start=source.indexOf(selector);
  assert.ok(start>=0,'Missing colour contract: '+selector);
  const open=source.indexOf('{',start),end=source.indexOf('}',open);
  assert.ok(end>open,'Incomplete colour rule');
  return Object.fromEntries([...source.slice(open+1,end).matchAll(/([\w-]+)\s*:\s*([^;{}]+);/g)].map(m=>[m[1],m[2].trim()]));
}
const base=rule(tokens,':root {');
const dark=rule(tokens,':root[data-theme="dark"] {');
const aliases=rule(components,':root {');
const lightAliases=rule(components,':root:not([data-theme="dark"]) {');
const primary=rule(components,'[data-company-page] [data-company-action="primary"] {');
const card=rule(components,'[data-company-page] [data-company-card] {');
const hover=rule(components,':root:not([data-theme="dark"]) [data-company-page] [data-company-layout] a');
function resolve(value,variables,seen=new Set()) {
  if(/^#[0-9a-f]{6}$/i.test(value))return value;
  const name=value?.match(/^var\((--[\w-]+)\)$/)?.[1];
  assert.ok(name&&!seen.has(name),'Unresolved or cyclic colour: '+value);
  return resolve(variables[name],variables,new Set([...seen,name]));
}
function luminance(hex) {
  const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4);
  return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722;
}
function contrast(foreground,background,variables) {
  const [a,b]=[foreground,background].map(v=>luminance(resolve(v,variables))).sort((a,b)=>a-b);
  return (b+.05)/(a+.05);
}
test('light primary keeps the brand background and meets normal-text AA',()=>{
  assert.equal(primary.background,'var(--npq-color-primary)');
  assert.ok(contrast(primary.color,primary.background,{...base,...aliases,...lightAliases})>=4.5);
});
test('dark primary keeps the App foreground binding and meets AA',()=>{
  assert.equal(aliases['--company-primary-action-foreground'],'var(--npq-color-on-primary)');
  assert.ok(contrast(primary.color,primary.background,{...base,...dark,...aliases})>=4.5);
});
test('light reference hover meets AA against the actual shared card background',()=>{
  assert.ok(contrast(hover.color,card.background,{...base,...aliases,...lightAliases})>=4.5);
});
