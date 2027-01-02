// Usage: node fresh-start-test.cjs <app folder>
// Real strength.html and tracker/index.html in Chromium, fixed clock, made-up records,
// simulated Sheet. Nothing reaches the internet, the real Sheet or a real phone.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const dir=path.resolve(process.argv[2]||'.'),read=f=>fs.readFileSync(path.join(dir,f),'utf8');
const KEY='gqStrengthRebuild1',BASE='https://joshua5967-ctrl.github.io/joshua-gym-quest/',HOOK='https://script.google.com/macros/s/TEST_ONLY/exec';
const T=s=>Date.parse(s+':00+08:00'),START=T('2027-01-02T09:05');
const set=(id,number,kg,rpe,o={})=>({id,name:{'SR1-A1':'Leg press','SR1-A2':'Incline dumbbell press'}[id],rest:90,unit:'reps',each:id==='SR1-A2',date:'2027-01-02',day:0,week:1,cap:6,target:2,goal:12,number,kg,reps:id==='SR1-A1'?12:10,rpe,joint:'Good',at:START+number*60000,...o});
const logs2=[set('SR1-A1',1,90,8,{attempt:true}),set('SR1-A1',2,90,7,{attempt:true}),set('SR1-A2',1,40,7),set('SR1-A2',2,40,7)];
const ses=o=>({date:'2027-01-02',day:0,week:1,at:START,warmed:START+360000,moves:null,...o});
const state=o=>({plans:[[],[],[]],logs:logs2,checks:[{date:'2027-01-02',day:0,at:START,name:'Check-in',note:'No symptoms'}],session:ses({cool:START+3180000,end:START+3540000}),lastStart:START,...o});
const anchor=['A5','A6','A7'].flatMap(e=>[1,2,3].map(n=>({Date:'2026-12-12T16:00:00.000Z',Week:'Week 1',Day:'Day A',Exercise_ID:e,Exercise:'Old',Set_Num:n,Weight_kg:40,Reps:12,RPE:8,Joint_Feel:'Good',Set_ID:'2026-12-13|'+e+'|S'+n})));
const row=p=>({Date:new Date(T(p.date+'T00:00')).toISOString(),Week:p.week,Day:p.day,Exercise_ID:p.exId,Exercise:p.exercise,Set_Num:p.setNum,Weight_kg:p.weightKg,Reps:p.reps,RPE:p.rpe,Joint_Feel:p.jointFeel,Tempo_Note:'2001-02-28T16:00:00.000Z',Notes:p.notes,Set_ID:p.setId});
let browser,pass=0,fail=0;
async function open(now,data,{quota=false,page='strength.html'}={}){
 const c=await browser.newContext({timezoneId:'Asia/Kuala_Lumpur',serviceWorkers:'block',viewport:{width:390,height:844}}),posts=[],errors=[],sheet=[...anchor];
 const cors={'access-control-allow-origin':'*'},json=x=>({contentType:'application/json',headers:cors,body:JSON.stringify(x)});
 await c.route('**/*',r=>{const u=r.request().url();
  if(u===BASE+page)return r.fulfill({contentType:'text/html',body:read(page)});
  if(u===BASE+'blank.html')return r.fulfill({contentType:'text/html',body:'<p>other tab'});
  if(u===HOOK){if(r.request().method()==='GET')return r.fulfill(json({status:'ok',workoutLog:sheet,bodyCheckIn:[{Date:'2026-12-12T16:00:00.000Z',Bodyweight_kg:1,Cardio_Mins:12}]}));
   const p=JSON.parse(r.request().postData());posts.push(p);sheet.push(row(p));return r.fulfill(json({status:'ok',setId:p.setId}))}
  return r.abort()});
 const p=await c.newPage();p.setDefaultTimeout(5000);p.on('pageerror',e=>errors.push(e.message));await p.clock.install({time:T(now)});
 await p.addInitScript(([k,d,h,q])=>{window.Chart=class{destroy(){}};if(!localStorage.getItem('seeded')){localStorage.setItem('seeded','1');if(d&&!localStorage.getItem(k))localStorage.setItem(k,d);localStorage.setItem('joshua_gym_state_v1',JSON.stringify({webhookUrl:h,todayLogs:{'2026-12-13':{A1:[{kg:82.5,reps:10,rpe:9,joint:'Good'}]}}}))}
  if(q){const f=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k.includes('_before_'))throw Error('full');return f.call(this,k,v)}}},[KEY,data&&JSON.stringify(data),HOOK,quota]);
 // moves must match the programme, so fill them from the page itself first
 if(data?.session&&!data.session.moves){const q=await c.newPage();await q.goto(BASE+page);await q.evaluate(([k,d])=>{d.session.moves=program[0].map(p=>({...p,goal:p.reps,sets:2,kg:p.inc?'':0,hint:''}));Object.keys(localStorage).filter(x=>x.includes('_before_')).forEach(x=>localStorage.removeItem(x));localStorage.setItem(k,JSON.stringify(d))},[KEY,data]);await q.close()}
 await p.goto(BASE+page);if(page==='strength.html')await p.waitForFunction(()=>!syncing);
 const store=()=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage)));
 return {p,c,posts,sheet,errors,store,saved:async()=>JSON.parse((await store())[KEY]),backups:async()=>Object.entries(await store()).filter(([k])=>k.startsWith(KEY+'_before_')).map(([,v])=>JSON.parse(v)),click:a=>p.click(`[data-a="${a}"]`),dlg:async()=>(await p.locator('dialog').innerText()).replace(/\s+/g,' ')}
}
async function test(name,now,data,fn,o){const a=await open(now,data,o);try{await fn(a);assert.deepEqual(a.errors.filter(e=>!/Chart|tailwind/.test(e)),[]);pass++;console.log('PASS '+name)}catch(e){fail++;console.log('FAIL '+name+'\n     '+e.message.split('\n').slice(0,8).join(' '))}await a.c.close()}
(async()=>{
 browser=await chromium.launch();
 await test('old records stop counting, and one exact backup is kept','2027-01-04T09:30',state(),async a=>{
  const s=await a.saved(),b=await a.backups();assert.equal(s.logs.length,0);assert.equal(s.checks.length,0);assert.equal(s.session,null);
  assert.equal(b.length,1);assert.deepEqual(b[0].logs,logs2);await a.click('history');assert.match(await a.dlg(),/0 \/ 18 sessions/)});
 await test('first suggestion after fresh start is 70 kg, Week 1, two sets','2027-01-04T09:30',state(),async a=>{
  await a.click('day0');await a.click('ready');await a.click('start');await a.click('warm');await a.p.waitForSelector('#kg');
  assert.equal(await a.p.inputValue('#kg'),'');assert.match(await a.p.locator('.load-advice').innerText(),/70 kg total added plates/);assert.match(await a.p.locator('#content').innerText(),/W1[\s\S]*SET 1 OF 2/i)});
 await test('48-hour rest still applies after the fresh start','2027-01-03T09:00',state(),async a=>{
  assert.equal((await a.saved()).lastStart,START);await a.click('day1');await a.click('ready');assert.match(await a.dlg(),/Leave 48 hours/)});
 await test('rest rule survives even if the start time was missing','2027-01-03T09:00',state({lastStart:undefined}),async a=>assert.equal((await a.saved()).lastStart,START));
 await test('unsent 2 January sets never reach the Sheet','2027-01-04T09:30',state(),async a=>{await a.click('sync');await a.p.waitForFunction(()=>!syncing);assert.match(await a.dlg(),/0 Strength Rebuild sets/);assert.equal(a.posts.length,0)});
 await test('sync connection is kept, and a new set is sent and verified','2027-01-04T09:30',state(),async a=>{
  const before=await a.store();assert.match(before.joshua_gym_state_v1,/TEST_ONLY/);
  await a.click('day0');await a.click('ready');await a.click('start');await a.click('warm');await a.p.waitForSelector('#kg');await a.p.clock.runFor(1000);
  await a.p.fill('#kg','70');await a.click('r6');await a.click('log');await a.p.waitForFunction(()=>data.logs.length===1);await a.click('cool');await a.click('finish');await a.p.waitForFunction(()=>data.session.end);
  await a.click('sync');await a.p.waitForFunction(()=>!syncing);assert.match(await a.dlg(),/1 Strength Rebuild sets in your Sheet. All local sets verified/);assert.deepEqual(a.posts.map(x=>x.setId),['2027-01-04|SR1-A1|S1'])});
 {const n=set('SR1-A1',1,70,6,{date:'2027-01-05',at:T('2027-01-05T09:20')});
 await test('sets from 3 January on are kept when older ones are moved','2027-01-08T09:00',state({logs:[...logs2,n],session:null,lastStart:T('2027-01-05T09:00')}),async a=>{assert.deepEqual((await a.saved()).logs,[n])});
 await test('runs once: reopening makes no second backup and keeps new sets','2027-01-08T09:00',state({logs:[...logs2,n],session:null}),async a=>{await a.p.reload();await a.p.reload();assert.equal((await a.backups()).length,1);assert.equal((await a.saved()).logs.length,1)})}
 await test('if the backup cannot be saved, nothing is removed and nothing is sent','2027-01-04T09:30',state(),async a=>{
  assert.deepEqual((await a.saved()).logs,logs2);assert.match(await a.p.locator('#err').innerText(),/Nothing was removed/);await a.click('sync');assert.equal(a.posts.length,0)},{quota:true});
 await test('a session still running is not cut off','2027-01-02T09:30',state({session:ses({})}),async a=>{assert.equal((await a.saved()).logs.length,4);assert.equal((await a.backups()).length,0)});
 await test('new phone with no records: no backup, no change','2027-01-04T09:30',null,async a=>{assert.equal((await a.backups()).length,0);assert.deepEqual(a.errors,[])});
 await test('at 53 min the app says why lifting ended; 59-min limit unchanged','2027-01-04T09:00',null,async a=>{
  await a.click('day0');await a.click('ready');await a.click('start');await a.click('warm');await a.p.waitForSelector('#kg');
  const go=async m=>{await a.p.clock.setSystemTime(T('2027-01-04T09:00')+m*60000+2000);await a.p.clock.runFor(1500)};
  await go(52);assert.equal(await a.p.locator('#kg').count(),1);await go(53);await a.p.waitForSelector('text=Lifting ends at 53 min');assert.equal(await a.p.locator('#kg').count(),0);
  await go(59);await a.p.waitForSelector('text=Time limit reached')});
 await test('tracker: old Sheet rows are not counted, new ones are, on the right date','2027-01-04T12:00',null,async a=>{
  a.sheet.push(row({date:'2027-01-02',week:'Rebuild 1',day:'SR1-A',exId:'SR1-A1',exercise:'Leg press',setNum:1,weightKg:90,reps:12,rpe:8,jointFeel:'Good'}),row({date:'2027-01-03',week:'Rebuild 1',day:'SR1-A',exId:'SR1-A1',exercise:'Leg press',setNum:1,weightKg:70,reps:12,rpe:6,jointFeel:'Good'}));
  await a.p.evaluate(()=>{state.webhookUrl='https://script.google.com/macros/s/TEST_ONLY/exec';return pullFromSheet()});
  assert.equal(await a.p.evaluate(()=>document.getElementById('kpiSets').textContent),'1');
  const t=await a.p.evaluate(()=>{renderWorkoutLog();return document.getElementById('workoutLogBody').textContent});assert.match(t,/2027-01-03/);assert.doesNotMatch(t,/2026-12|2027-01-02/);
  assert.equal(await a.p.evaluate(()=>state.workoutLog.length),11,'old rows stay stored')},{page:'tracker/index.html'});
 // Codex review findings on c3dc2dc.
 await test('deferred fresh start: runs once the session ends, before sync, sending nothing old','2027-01-02T09:30',state({session:ses({})}),async a=>{
  await a.click('cool');await a.p.waitForSelector('[data-a=finish]');await a.click('finish');await a.p.waitForFunction(()=>data.session===null||data.session.end);
  await a.click('sync');await a.p.waitForTimeout(300);await a.p.clock.runFor(2500);await a.p.waitForFunction(()=>!syncing);
  assert.equal(a.posts.length,0);assert.equal((await a.saved()).logs.length,0);assert.deepEqual((await a.backups()).map(b=>b.logs.length),[4])});
 await test('deferred fresh start: also runs when the time limit passes with the page open','2027-01-02T09:30',state({session:ses({})}),async a=>{
  await a.p.clock.setSystemTime(T('2027-01-02T10:06'));await a.p.clock.runFor(2500);await a.p.waitForFunction(()=>!syncing&&data.logs.length===0);assert.equal((await a.backups()).length,1);assert.equal((await a.saved()).lastStart,START)});
 await test('another tab saving at the same moment: the new set is not lost','2027-01-08T09:00',null,async a=>{
  const q=await a.c.newPage();await q.goto(BASE+'blank.html');
  await q.evaluate(k=>new Promise(ok=>navigator.locks.request(k,()=>{ok();return new Promise(r=>window.release=r)})),KEY);
  const before=state({session:null}),n=set('SR1-A1',1,70,6,{date:'2027-01-05',at:T('2027-01-05T09:20')});
  await a.p.evaluate(([k,d])=>localStorage.setItem(k,JSON.stringify(d)),[KEY,before]);await a.p.reload();await a.p.waitForTimeout(300);
  assert.equal((await a.saved()).logs.length,4,'must wait for the other tab');
  await q.evaluate(([k,d])=>localStorage.setItem(k,JSON.stringify(d)),[KEY,{...before,logs:[...before.logs,n]}]);await q.evaluate(()=>window.release());
  await a.p.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).logs.length===1,KEY);assert.deepEqual((await a.saved()).logs,[n])});
 await test('tracker: rows saved one day early by the old version are corrected once','2027-01-04T12:00',null,async a=>{
  a.sheet.push(row({date:'2027-01-03',week:'Rebuild 1',day:'SR1-A',exId:'SR1-A1',exercise:'Leg press',setNum:1,weightKg:70,reps:12,rpe:6,jointFeel:'Good'}));
  await a.p.evaluate(h=>localStorage.setItem('joshua_gym_canvas_v1',JSON.stringify({webhookUrl:h,pendingSync:[],bodyCheckIn:[],workoutLog:[{date:'2027-01-02',day:'SR1-A',exId:'SR1-A1',exercise:'Leg press',setNum:1,weightKg:70,reps:12,rpe:6,jointFeel:'Good'}]})),HOOK);
  await a.p.reload();await a.p.waitForFunction(()=>document.getElementById('kpiSets').textContent==='1')},{page:'tracker/index.html'});
 await test('tracker: a set entered during the automatic refresh is kept','2027-01-04T12:00',null,async a=>{
  await a.p.evaluate(h=>localStorage.setItem('joshua_gym_canvas_v1',JSON.stringify({webhookUrl:h,pendingSync:[],bodyCheckIn:[],workoutLog:[{date:'2027-01-02',exId:'A1',setNum:1,weightKg:70,reps:12,rpe:6,jointFeel:'Good'}]})),HOOK);
  let go;const wait=new Promise(r=>go=r);await a.p.route(HOOK,async r=>{await wait;return r.fallback()});
  await a.p.reload();await a.p.waitForFunction(()=>state.workoutLog.length>0);
  await a.p.evaluate(()=>{state.workoutLog.push({date:'2027-01-04',exId:'A2',setNum:1,weightKg:15,reps:10,rpe:6,jointFeel:'Good'});saveState()});
  const done=a.p.waitForResponse(HOOK);go();await done;await a.p.waitForTimeout(300);
  assert(await a.p.evaluate(()=>state.workoutLog.some(r=>r.date==='2027-01-04')));assert(!await a.p.evaluate(()=>state.sheetDaysFixed))},{page:'tracker/index.html'});
 await browser.close();console.log(pass+' passed, '+fail+' failed (real pages in Chromium; made-up records; simulated Sheet; no real phone, Sheet or network)');process.exitCode=fail?1:0
})();
