// Usage: node sync-tempo-test.cjs <folder containing strength.html and index.html>
// Runs the real strength.html in Chromium at its real address, with every request
// intercepted. The "Sheet" is in memory and runs the Apps Script copy from index.html.
// Nothing reaches the internet, the real Sheet or a real phone.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const dir=path.resolve(process.argv[2]||'.'),KEY='gqStrengthRebuild1';
const ORIGIN='https://joshua5967-ctrl.github.io',HOOK='https://script.google.com/macros/s/TEST_ONLY/exec';
const html=fs.readFileSync(path.join(dir,'strength.html'),'utf8');
const gas=fs.readFileSync(path.join(dir,'index.html'),'utf8').match(/\/\*\* @OnlyCurrentDoc \*\/[\s\S]*?\n}(?=`|\s*<\/)/)[0];
const HEAD=['Timestamp','Date','Week','Day','Exercise_ID','Exercise','Set_Num','Weight_kg','Reps','Volume_kg','RPE','Joint_Feel','Tempo_Note','Notes','Set_ID'];
const klMidnight=(y,m,d)=>new Date(Date.UTC(y,m-1,d)-28800000);

// Mimics how Google Sheets reads typed text: 2027-01-02 and 3-1-1 become dates.
function sheet(plainTempo=false){
 const rows=[HEAD.slice()];
 const coerce=(v,c)=>{
  if(typeof v!=='string'||(plainTempo&&c===12))return v;
  let m=v.match(/^(\d{4})-(\d\d)-(\d\d)$/);if(m)return klMidnight(+m[1],+m[2],+m[3]);
  m=v.match(/^(\d{1,2})-(\d{1,2})-(\d{1,2})$/);if(m)return klMidnight(2000+ +m[3],+m[1],+m[2]);
  return v};
 const sh={getLastRow:()=>rows.length,
  appendRow:r=>{rows.push(r.map(coerce))},
  getDataRange:()=>({getValues:()=>rows.map(r=>r.slice())}),
  getRange:(r,c,n=1,w=1)=>({getValue:()=>rows[r-1][c-1],setValue:v=>{rows[r-1][c-1]=v},
   getValues:()=>rows.slice(r-1,r-1+n).map(x=>x.slice(c-1,c-1+w))})};
 const ctx=vm.createContext({Date,JSON,
  LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})},
  Session:{getScriptTimeZone:()=>'Asia/Kuala_Lumpur'},
  Utilities:{formatDate:d=>d.toLocaleDateString('sv-SE',{timeZone:'Asia/Kuala_Lumpur'})},
  SpreadsheetApp:{getActiveSpreadsheet:()=>({getSheetByName:n=>n==='Workout_Log'?sh:null})},
  ContentService:{MimeType:{JSON:1},createTextOutput:t=>({t,setMimeType(){return this}})}});
 vm.runInContext(gas,ctx);
 // Earlier workout IDs the app uses to recognise the right Sheet.
 for(const e of ['A5','A6','A7'])for(const n of [1,2,3])sh.appendRow([new Date(),'2026-12-13','Week 1','Day A',e,'Old',n,40,12,480,8,'Good','3-1-1 Controlled','','2026-12-13|'+e+'|S'+n]);
 return {rows,posts:0,loseReply:false,
  get(){return ctx.doGet().t},post(b){this.posts++;return ctx.doPost({postData:{contents:b}}).t},
  today(){return rows.filter(r=>String(r[14]).startsWith('2027-01-02'))}};
}
const moves=[['SR1-A1','Leg press',60,12,'reps',0,120],['SR1-A2','Incline dumbbell press',15,10,'reps',1,90],['SR1-A3','Seated cable row',40,10,'reps',0,90],
 ['SR1-A4','Seated leg curl',30,12,'reps',0,75],['SR1-A5','Dumbbell lateral raise',5,12,'reps',1,60],['SR1-A6','Rope triceps pushdown',25,12,'reps',0,60],['SR1-A7','Dead bug',0,8,'per side',0,45]];
const T0=Date.parse('2027-01-02T09:05:00+08:00');
function logs(){return moves.flatMap(([id,name,kg,reps,unit,each,rest],i)=>[1,2].map(number=>({id,name,rest,unit,each:!!each,date:'2027-01-02',day:0,week:1,cap:6,target:2,goal:reps,number,kg,reps,rpe:6,joint:'Good',at:T0+(i*2+number)*1000})))}
const state=l=>({plans:[[],[],[]],logs:l,session:null,lastStart:T0,checks:[{date:'2027-01-02',day:0,at:T0+3e6,name:'Workout finished',note:'50:00 total',complete:true}]});
const row=(l,over={})=>{const r=[new Date(),l.date,'Rebuild 1','SR1-A',l.id,l.name,l.number,l.kg,l.reps,l.kg*l.reps,l.rpe,l.joint,'3-1-1',l.unit+(l.each?' · kg each':''),l.date+'|'+l.id+'|S'+l.number];for(const k in over)r[HEAD.indexOf(k)]=over[k];return r};

let browser;
async function open(s,data){
 const c=await browser.newContext({timezoneId:'Asia/Kuala_Lumpur',serviceWorkers:'block'}),outside=[];
 const cors={'access-control-allow-origin':'*'};
 await c.route('**/*',async r=>{const u=r.request().url();
  if(u===ORIGIN+'/joshua-gym-quest/strength.html')return r.fulfill({contentType:'text/html',body:html});
  if(u===HOOK){
   if(r.request().method()==='GET')return r.fulfill({contentType:'application/json',headers:cors,body:s.get()});
   const reply=s.post(r.request().postData());
   if(s.loseReply){s.loseReply=false;return r.abort()}
   return r.fulfill({contentType:'application/json',headers:cors,body:reply})}
  if(!u.endsWith('/favicon.ico'))outside.push(u);return r.abort()});
 const p=await c.newPage();
 await p.addInitScript(([k,d,h])=>{if(!localStorage.getItem(k)){localStorage.setItem(k,d);localStorage.setItem('joshua_gym_state_v1',JSON.stringify({webhookUrl:h}))}},[KEY,JSON.stringify(data),HOOK]);
 await p.goto(ORIGIN+'/joshua-gym-quest/strength.html');
 const settle=async()=>{await p.waitForFunction(()=>!syncing&&document.querySelector('dialog').open);return (await p.locator('dialog').innerText()).replace(/\s+/g,' ')};
 return {p,outside,
  async sync(){await p.evaluate(()=>document.querySelector('dialog').close());await p.click('[data-a=sync]');return settle()},
  async retry(){await p.click('[data-a=retry]');return settle()},
  saved:()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),KEY),close:()=>c.close()};
}
const strip=d=>{const c=structuredClone(d);delete c.plans;c.logs.forEach(l=>{delete l.sent;delete l.attempt});return c};
let pass=0,fail=0;
async function test(name,s,data,fn){
 const a=await open(s,data);
 try{await fn(a,s);assert.deepEqual(a.outside,[],'unexpected request');
  assert.deepEqual(strip(await a.saved()),strip(data),'saved workout data changed');
  pass++;console.log('PASS '+name)}catch(e){fail++;console.log('FAIL '+name+'\n     '+e.message.split('\n').slice(0,6).join(' '))}
 await a.close();
}
const VERIFIED=/All local sets verified/,CONFLICT=/Conflicting row/;
const seeded=(...r)=>{const s=sheet();r.forEach(x=>s.rows.push(x));return s};
const asDate=(...a)=>({Tempo_Note:klMidnight(...a),Date:klMidnight(2027,1,2)});

(async()=>{
 browser=await chromium.launch();
 await test('reply carries 3-1-1 as the same date the live Sheet holds',sheet(),state(logs().slice(0,1)),async(a,s)=>{
  await a.sync();assert.equal(JSON.parse(s.get()).workoutLog.at(-1).Tempo_Note,'2001-02-28T16:00:00.000Z')});
 {const l=logs();l[0].attempt=l[1].attempt=true;
 await test('2 Jan case: two rows already in Sheet, twelve on phone; all 14 verified once',seeded(row(l[0],asDate(2001,3,1)),row(l[1],asDate(2001,3,1))),state(l),async(a,s)=>{
  const m=await a.sync(),d=await a.saved();console.log('     app says: '+m+' | rows in Sheet '+s.today().length+', posted '+s.posts+', marked verified '+d.logs.filter(x=>x.sent).length);
  assert.match(m,VERIFIED);assert.equal(s.today().length,14);assert.equal(s.posts,12);assert(d.logs.every(x=>x.sent));
  assert.match(await a.sync(),VERIFIED);assert.equal(s.posts,12,'second sync must send nothing')})}
 await test('fresh workout: 14 sets sent once each',sheet(),state(logs()),async(a,s)=>{assert.match(await a.sync(),VERIFIED);assert.equal(s.posts,14);assert.equal(s.today().length,14)});
 await test('plain-text tempo column also verifies',sheet(true),state(logs()),async(a,s)=>{assert.match(await a.sync(),VERIFIED);assert.equal(s.today().length,14)});
 {const s=sheet();s.loseReply=true;
 await test('lost reply after the Sheet saved: no duplicate on next sync',s,state(logs().slice(0,3)),async(a,s)=>{
  assert.doesNotMatch(await a.sync(),VERIFIED);assert.match(await a.sync(),VERIFIED);assert.equal(s.today().length,3)})}
 {const l=logs().slice(0,2);l[0].attempt=true;
 await test('attempted but absent set: asks first, retry adds one row',sheet(),state(l),async(a,s)=>{
  assert.match(await a.sync(),/is absent/);assert.equal(s.today().length,1);assert.match(await a.retry(),VERIFIED);assert.equal(s.today().length,2)})}
 const one=()=>logs().slice(0,1);
 for(const [n,o] of [['different weight',{...asDate(2001,3,1),Weight_kg:81}],['different reps',{...asDate(2001,3,1),Reps:11}],['a different tempo date',asDate(2001,3,2)],['tempo 4-1-1',asDate(2001,4,1)],['blank tempo',{Tempo_Note:''}],['other tempo text',{Tempo_Note:'3-1-1 Controlled'}]])
  await test('real mismatch still stops: '+n,seeded(row(one()[0],o)),state(one()),async(a,s)=>{assert.match(await a.sync(),CONFLICT);assert.equal(s.posts,0);assert(!(await a.saved()).logs[0].sent)});
 await test('duplicate rows in Sheet still stop',seeded(row(one()[0],asDate(2001,3,1)),row(one()[0],asDate(2001,3,1))),state(one()),async(a,s)=>{assert.match(await a.sync(),CONFLICT);assert.equal(s.posts,0)});
 {const plank={id:'SR1-B8',name:'Modified side plank',rest:45,unit:'sec/side',each:false,date:'2027-01-02',day:1,week:1,cap:6,target:2,goal:20,number:1,kg:0,reps:20,rpe:5,joint:'Good',at:T0};
 const r=row(plank,{Day:'SR1-B',...asDate(2001,3,1)});
 await test('plank (tempo Hold) does not accept the date',seeded(r),state([plank]),async(a)=>assert.match(await a.sync(),CONFLICT))}
 {const s=sheet();s.rows.splice(1,1);
 await test('wrong Sheet: nothing is sent',s,state(logs()),async(a,s)=>{assert.match(await a.sync(),/does not match/);assert.equal(s.posts,0)})}
 await browser.close();
 console.log(pass+' passed, '+fail+' failed (real page in Chromium; simulated Sheet; no real phone, Sheet or network)');
 process.exitCode=fail?1:0;
})();
