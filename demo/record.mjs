import assert from 'node:assert/strict';
import {writeFileSync, mkdirSync} from 'node:fs';
import {performance} from 'node:perf_hooks';
import {recordDemo} from './capture.mjs';
import {showCard} from './cards.mjs';

// Run against the exact built Cursor Clinic HTTP server, never mocked requests or injected data.
// Each glide identifies a real, visible app element. No product DOM or stylesheet is modified.
const base='http://127.0.0.1:4186', replay=base+'/?view=replay#comparison';
const before='27441228953952257', repeated='27441228953956353', next='27441228953956354';
const publicHash='9b71041103dca5b0d66144dd6f501a23dd8aeac865f37a904e78dcbe1b2942b5';
const sharedTx='https://horizon-testnet.stellar.org/transactions/'+publicHash;
const receipt=[];
mkdirSync('build',{recursive:true});
function note(id,info){receipt.push({id,utc:new Date().toISOString(),...info});writeFileSync('build/scene-assertions.json',JSON.stringify(receipt,null,2)+'\n');}
await recordDemo(async({page,plan,pointer,scene})=>{
 assert.equal(plan.baseUrl,base+'/');
 const sleep=ms=>page.waitForTimeout(ms);
 const at=async(t,start)=>{const remaining=t*1000-(performance.now()-start);if(remaining>0)await sleep(remaining)};
 const txt=async loc=>(await loc.textContent())?.trim();
 const badge=()=>page.locator('.provenance');
 const label=(s)=>page.getByText(s,{exact:true});
 const focus=async(loc,block='center')=>{await loc.evaluate((el,block)=>el.scrollIntoView({block,behavior:'smooth'}),block);await sleep(900);};
 const centerTop=async()=>{await page.locator('#comparison').evaluate(el=>el.scrollIntoView({block:'start',behavior:'smooth'}));await sleep(950)};
 const home=async()=>{await page.goto(base+'/');assert.equal(await txt(page.locator('h1')),'Cursor Clinic');};
 const captured=async()=>{await page.goto(replay);assert.equal(await txt(badge()),'Captured Testnet responses');};
 const sourceLinks=page.locator('#comparison .sources a');
 const left=page.locator('#older tbody tr').first(), right=page.locator('#last-completed tbody tr').first();
 const verifyRows=async()=>{
  const leftId=await left.getAttribute('data-operation'),rightId=await right.getAttribute('data-operation');
  const leftTag=await txt(left.locator('.marker')),rightTag=await txt(right.locator('.marker'));
  const olderLink=await left.locator('a').getAttribute('href'),laterLink=await right.locator('a').getAttribute('href');
  assert.deepEqual([leftId,rightId,leftTag,rightTag,olderLink,laterLink],[repeated,next,'Repeated · row 3','Starts at row 4',sharedTx,sharedTx]);
  return {leftId,rightId,leftTag,rightTag,sameSourceTransaction:olderLink===laterLink};
 };
 await scene('s0',async()=>{
  await showCard(page,'title',{project:'Cursor Clinic',claim:'Which operation comes back after a restart?'});
  assert.equal(await txt(page.locator('h1')),'Cursor Clinic');assert.match(await txt(page.locator('.claim')),/comes back/);note('s0',{title:true});
 },{reset:home});
 await scene('s1',async()=>{
  const start=performance.now();await home();assert.equal(await txt(badge()),'Captured Testnet responses');
  assert.equal(await page.locator('section').first().locator('tbody tr').count(),8);
  await at(3,start);await pointer.move(badge());await at(8,start);
  await pointer.move(label('Simulated reader stopped after row 3.'));await at(13,start);
  const stop=label('Simulated stop after row 3');await focus(stop);await pointer.move(stop);
  assert.equal(await stop.locator('xpath=ancestor::tr').getAttribute('data-operation'),repeated);
  note('s1',{mode:await txt(badge()),rows:8,simulatedStop:repeated});
 },{reset:home});
 await scene('s2',async()=>{
  const start=performance.now();const cursors=page.locator('.cursors');await focus(cursors,'center');
  const all=await cursors.locator('code').allTextContents();assert.deepEqual(all,[before,repeated]);
  const b=page.getByRole('button',{name:'Resume both'});await pointer.move(cursors.locator('code').first());
  await at(9,start);await pointer.move(cursors.locator('code').nth(1));await at(18,start);await pointer.move(b);
  assert.equal(await b.isVisible(),true);note('s2',{savedCursors:all});
 },{reset:home});
 await scene('s3',async()=>{
  const start=performance.now(),b=page.getByRole('button',{name:'Resume both'});await at(1,start);
  await Promise.all([page.waitForURL(u=>u.search==='?view=replay'),pointer.click(b)]);
  assert.equal(await txt(badge()),'Captured Testnet responses');
  const result=await verifyRows();assert((await txt(page.locator('#result-summary'))).includes(repeated));
  await centerTop();await at(5,start);await pointer.move(left.locator('th'));await at(11,start);
  await pointer.move(left.locator('.marker'));await at(17,start);await pointer.move(right.locator('th'));
  await at(22,start);await pointer.move(right.locator('.marker'));note('s3',{...result,mode:await txt(badge())});
 },{reset:home});
 await scene('s4',async()=>{
  const start=performance.now(),result=await verifyRows();await centerTop();
  await pointer.move(left.locator('a'));await at(5,start);await pointer.move(right.locator('a'));
  await at(10,start);await pointer.move(left.locator('th'));await at(14,start);await pointer.move(right.locator('th'));
  await at(18,start);await pointer.move(right.locator('.marker'));note('s4',result);
 },{reset:captured});
 await scene('s5',async()=>{
  const start=performance.now();await centerTop();
  const hrefs=await sourceLinks.evaluateAll(links=>links.map(a=>a.href));
  assert.equal(hrefs.length,3);assert.equal(new Set(hrefs).size,3);
  for (const u of hrefs){const url=new URL(u);assert.equal(url.origin,'https://horizon-testnet.stellar.org');assert.equal(url.pathname,'/ledgers/6389159/operations');}
  await at(3,start);await pointer.move(sourceLinks.nth(0));await at(6,start);await pointer.move(sourceLinks.nth(1));
  await at(9,start);await pointer.move(sourceLinks.nth(2));await at(12,start);await pointer.move(left.locator('a'));
  await at(16,start);const link=page.getByRole('link',{name:'Try live Testnet'});await focus(link);await pointer.move(link);
  assert.match(await txt(page.locator('footer')),/not a full ledger inventory or a reliability guarantee/);
  note('s5',{sourceRequests:hrefs.length,mode:await txt(badge()),secureFixedOrigin:true});
 },{reset:captured});
 await scene('s6',async()=>{
  const start=performance.now();const btn=page.getByRole('link',{name:'Try live Testnet'});await at(.8,start);
  const response=page.waitForResponse(r=>new URL(r.url()).search==='?view=replay&source=live'&&r.request().resourceType()==='document');
  await Promise.all([page.waitForURL(u=>u.search==='?view=replay&source=live'),pointer.click(btn)]);
  assert.equal((await response).status(),200);const mode=await txt(badge());let reason=null;
  if(mode==='Captured Testnet responses'){reason=await txt(page.locator('#fallback-reason'));assert.match(reason,/Showing the complete captured sample/);}
  else assert.equal(mode,'Live Testnet responses');
  const result=await verifyRows();await centerTop();await pointer.move(badge());
  await at(11,start);await pointer.move(sourceLinks.nth(0));await at(15,start);await pointer.move(sourceLinks.nth(1));
  await at(19,start);await pointer.move(sourceLinks.nth(2));await at(24,start);await pointer.move(left.locator('th'));await at(29,start);await pointer.move(badge());
  note('s6',{mode,reason,httpStatus:200,source:'real built server; no interception',...result});
 },{reset:async()=>{await captured();await focus(page.getByRole('link',{name:'Try live Testnet'}));}});
 await scene('s7',async()=>{
  await showCard(page,'outro',{repo:'https://github.com/vicarious-stack/cursor-clinic',track:'Private repository · Open track / developer tooling · Fixed sample, not a delivery guarantee'});
  assert.match(await txt(page.locator('.repo')),/vicarious-stack\/cursor-clinic$/);assert.match(await txt(page.locator('.track')),/Private repository/);
  assert.equal(await page.locator('.qr svg').count(),1);note('s7',{privateRepository:true,publicRelease:false});
 },{reset:home});
});

/* Notice for the vendored real-demo-video components only; not a project license.
MIT License

Copyright (c) 2026 Contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

*/
