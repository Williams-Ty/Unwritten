// Run with node lab/check.mjs. No credentials, network or live seasons.
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {Script} from 'node:vm';
import {fileURLToPath} from 'node:url';
const cwd=fileURLToPath(new URL('../',import.meta.url));
const scripts=[...readFileSync(cwd+'index.html','utf8').matchAll(/<script>([\s\S]*?)<\/script>/gi)];
if(!scripts.length)throw Error('No inline scripts');
for(const [,source] of scripts)new Script(source);
console.log(scripts.length,'inline scripts parsed');
for(const task of ['build-test','ledger-test','storyboard-test','review-cli-test','editor-test','publish-test','cinema-test','profile-test','publication-model','revision-test','arena-scope-test','career-test','equipment-test','draft-recovery-test','legacy-life-test','legacy-campaign-test','narrative-review-test','narrator-test']){
 const input=task.startsWith('nar')?'unwritten-engine.js':'index.html';
 const run=spawnSync(process.execPath,['lab/'+task+'.mjs',input],{cwd,stdio:'inherit'});
 if(run.status!==0)throw Error(task+' failed');
}
