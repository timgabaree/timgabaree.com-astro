import {test} from 'node:test';
import assert from 'node:assert/strict';
import {agents} from '../worker/agents.ts';
import {toolsFor} from '../public/js/agent-tools.js';
import {GET} from '../src/pages/agent-catalog.json.js';
const catalog=await GET().json();
const tools=toolsFor(catalog);
const call=(name,params)=>tools.find(t=>t.name===name).execute(params);
const assets={fetch:async()=>Response.json(catalog)};
const origin=catalog.origin;
test('catalog exposes only supported public entries, human-reviewed drafts and valid details',()=>{
  assert.equal(catalog.items.length,9);
  assert.equal(tools.length,5);
  assert.equal(new Set(catalog.items.map(s=>s.id)).size,9);
  for(const {id,contact,url} of catalog.items){
    const note=call('prepare_inquiry',{id});
    assert(note.requiresHumanReview && note.contact===contact);
    assert.equal(new URL(contact).origin,origin);
    assert.equal(call('get_engagement_details',{id}).url,url);
  }
  assert.throws(()=>call('prepare_inquiry',{id:'unknown'}));
  assert.throws(()=>call('prepare_inquiry',{id:catalog.items[0].id,send:true}));
  if(catalog.records){
    assert(!/segments|rights_review|transcriptText/.test(JSON.stringify(catalog.records)));
    for(const row of catalog.records)assert.equal(call('get_source',{record:row.id}).title,row.title);
  }
});
test('public discovery is read only, same-origin and excludes local A2A on deployed sites',async()=>{
  const run=(path,init)=>agents(new Request(origin+path,init),assets,false);
  assert.equal(await run('/.well-known/agent-card.json'),undefined);
  assert.equal(await run('/a2a/message:send'),undefined);
  assert.equal(await run('/contact-submit'),undefined);
  assert.equal((await run('/mcp')).status,405);
  assert.equal((await run('/mcp',{method:'POST',headers:{origin:'https://example.org'}})).status,403);
  assert.equal((await run('/mcp',{method:'POST',body:'text'})).status,415);
  const manifest=await (await run('/agent-tools.json')).json();
  assert.equal(manifest.tools.length,tools.length);
  assert(manifest.tools.every(t=>t.annotations.readOnlyHint&&!t.annotations.destructiveHint));
});
test('WebMCP registers matching browser tools and returns structured results',async()=>{
  const stub={document:{},navigator:{},window:{addEventListener(){}}};
  for(const [key,value] of Object.entries(stub))Object.defineProperty(globalThis,key,{value,configurable:true});
  const {register}=await import('../public/js/webmcp.js');
  const available=[];
  await register({registerTool(t){available.push(t)}},catalog,new AbortController().signal);
  assert.deepEqual(available.map(t=>t.name),tools.map(t=>t.name));
  assert.equal((await available[0].execute({})).items.length,9);
  assert((await available[1].execute({id:'unknown'})).error);
});
test('permanent roles remain first and offer three distinct 90-day plans',()=>{
  assert.deepEqual(catalog.items.slice(0,3).map(x=>x.id),['cio','coo','cto']);
  for(const id of ['cio','coo','cto'])assert.equal(call('match_engagements',{query:id}).matches[0].id,id);
  const {roles}=call('compare_roles',{first:'cio',second:'cto'});
  assert(roles.every(role=>role.first90Days.length===3));
  assert.notDeepEqual(roles[0].first90Days,roles[1].first90Days);
});

test('the visible source list supplies direct sources and inquiry drafts retain their public page',async()=>{
  const {default:guide}=await import('../src/data/agent-examples.json',{with:{type:'json'}});
  const urls=new Set([...catalog.items,...(catalog.records||[]),...(catalog.engagements||[])].flatMap(row=>Object.values(row)));
  for(const [label,url] of guide.sourceLinks)assert(label && urls.has(url),url);
  for(const item of catalog.items)assert.equal(call('prepare_inquiry',{id:item.id}).url,item.url);
});
