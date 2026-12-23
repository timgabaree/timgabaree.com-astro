import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { TOPICS, validateForm } from '../worker/contact.ts';
import roles from '../src/data/engagements.json' with { type: 'json' };
const read = name => readFileSync(new URL('../'+name,import.meta.url),'utf8');

test('nine distinct engagements lead with the three permanent roles', () => {
  assert.equal(roles.length,9);
  assert.equal(new Set(roles.map(r=>r.slug)).size,9);
  assert.deepEqual(roles.filter(r=>r.group==='Permanent executive roles').map(r=>r.slug),['cio','coo','cto']);
  const guide=read('public/llms.txt'), sitemap=read('public/sitemap.xml');
  for(const r of roles){
    assert.match(r.slug,/^[a-z-]+$/);
    const url='https://timgabaree.com/executive-engagements/'+r.slug;
    assert.ok(guide.includes('('+url+')'));
    assert.ok(sitemap.includes('<loc>'+url+'</loc>'));
    assert.ok(sitemap.includes('/media/engagements/'+r.slug+'-1200x720.webp'));
  }
});

test('only registered engagement topics are accepted alongside existing inquiries', () => {
  const submit=topic=>validateForm(new URLSearchParams({topic,name:'Test',email:'example@example.invalid',message:'Local test only.'}));
  for(const r of roles){
    const topic='engagement-'+r.slug;
    assert.equal(TOPICS[topic],r.title);
    assert.equal(submit(topic).status,undefined);
  }
  for(const topic of ['other','executive-leadership','board-advisory','rge-solutions'])assert.equal(submit(topic).status,undefined);
  for(const topic of ['engagement-unknown','engagement-__proto__','constructor'])assert.equal(submit(topic).status,'invalid');
});

test('every illustrative plan has 30, 60 and 90 day decisions and a role-specific outcome', () => {
  for (const r of roles) {
    assert.deepEqual(r.milestones.slice(0,3).map(step=>step.when),['By day 30','By day 60','By day 90']);
    assert.ok(r.milestones.length >= 4);
    assert.ok(r.milestones.every(step=>step.title && step.detail));
    if (r.group==='Permanent executive roles') {
      assert.deepEqual(r.milestones.slice(3).map(step=>step.when),['After one year','Three to five years']);
    }
  }
});

test('each role introduces its own leadership and development approach before the example', () => {
  for (const field of ['lead','leadershipTitle','leadership','people']) {
    assert.ok(roles.every(role => role[field]?.trim()));
    assert.equal(new Set(roles.map(role => role[field])).size, roles.length);
  }
  const template = read('src/pages/executive-engagements/[slug].astro');
  assert.ok(template.indexOf('{r.lead}') >= 0);
  assert.ok(template.indexOf('{r.leadershipTitle}') > template.indexOf('{r.lead}'));
  assert.ok(template.indexOf('{r.leadership}') > template.indexOf('{r.leadershipTitle}'));
  assert.ok(template.indexOf('{r.people}') > template.indexOf('{r.leadership}'));
  assert.ok(template.indexOf('{r.intro}') > template.indexOf('{r.people}'));
});
