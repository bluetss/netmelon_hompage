// Explicit local operation, not a recurring CI/content fetch. Preserves source data.
import {execFileSync} from 'node:child_process';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const files=execFileSync('git',['ls-files','-z','*.html'],{encoding:'utf8'}).split('\0').filter(Boolean);
const snapshot=async()=>Object.fromEntries(await Promise.all(files.map(async file=>[file,createHash('sha256').update(await readFile(file)).digest('hex')])));
const generate=()=>{for(const name of ['build','build:english'])execFileSync('npm',['run',name],{stdio:'pipe'});};
generate();const first=await snapshot();generate();const second=await snapshot();
const changed=files.filter(file=>first[file]!==second[file]);
await writeFile('/tmp/company-generation-reproducibility.json',JSON.stringify({files:files.length,changed,hashes:second},null,2)+'\n');
if(changed.length)throw Error('Non-idempotent generation: '+changed.join(', '));
console.log(`Company source generation is idempotent: ${files.length} HTML files`);
