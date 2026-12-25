import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const read=path=>readFile(new URL('../'+path,import.meta.url),'utf8');
const {domain}=JSON.parse(await read('WEBSITE-WORKFLOW/site.json'));
const policy=await read('public/robots.txt');
assert.equal(await read('dist-production/robots.txt'),policy);
const groups=policy.split(/\n\s*\n/);
for (const name of ['Google-Extended','*','GPTBot','ClaudeBot','CCBot']) {
  const matches=groups.filter(group=>group.split('\n').includes('User-agent: '+name));
  assert.equal(matches.length,1,name);
  const deny=matches[0].split('\n').includes('Disallow: /');
  if (name==='*'||name==='Google-Extended') {
    assert(!deny && matches[0].split('\n').includes('Allow: /'));
    if(domain==='rgesol.com')assert(matches[0].includes('Disallow: /contact-submit'));
  } else assert(deny);
}
if(process.argv.includes('--live')){
  const response=await fetch('https://'+domain+'/robots.txt',{redirect:'error',signal:AbortSignal.timeout(15000)});
  assert.equal(response.status,200);
  assert.equal((await response.text()).trim(),policy.trim(),'Unexpected crawler policy. Check Cloudflare Bot Preference Sync.');
}
console.log(domain+' crawler policy verified.');
