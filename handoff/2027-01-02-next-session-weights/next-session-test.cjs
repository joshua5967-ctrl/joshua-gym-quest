// Usage: node next-session-test.cjs <folder containing strength.html>
// Runs the real strength.html in Chromium with a fixed clock and made-up history.
// Every network request is blocked. No real phone, Sheet or saved workout is used.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const html=fs.readFileSync(path.join(path.resolve(process.argv[2]||'.'),'strength.html'),'utf8');
const KEY='gqStrengthRebuild1',URL='https://preview.invalid/strength.html';
const at=(d,t='09:00')=>Date.parse(d+'T'+t+':00+08:00');
let browser;
// days: [{d:date, day:0-2, week, cap, complete, sets:{id:[[kg,reps,rpe,joint],...]}}]
async function open(days,now){
 const c=await browser.newContext({timezoneId:'Asia/Kuala_Lumpur',serviceWorkers:'block',viewport:{width:390,height:844}}),errors=[];
 await c.route('**/*',r=>r.request().url()===URL?r.fulfill({contentType:'text/html',body:html}):r.abort());
 const p=await c.newPage();p.setDefaultTimeout(5000);p.on('pageerror',e=>errors.push(e.message));
 await p.clock.install({time:at(now)});
 await p.goto(URL);
 const moves=await p.evaluate(()=>allMoves);
 const logs=[],checks=[];
 for(const x of days){let n=0;
  for(const [id,sets] of Object.entries(x.sets))sets.forEach(([kg,reps,rpe,joint='Good'],i)=>{const m=moves.find(m=>m.id===id);
   logs.push({...m,hint:'',sets:sets.length,date:x.d,at:at(x.d)+(++n)*60000,day:x.day??0,week:x.week??1,cap:x.cap??6,target:x.target??sets.length,goal:x.goal??m.reps,number:i+1,kg,reps,rpe,joint,sent:true})});
  checks.push({date:x.d,day:x.day??0,at:at(x.d)+3e6,name:'Workout finished',note:'50:00 total',complete:x.complete??true})}
 const saved=JSON.stringify({plans:[[],[],[]],logs,checks,session:null,lastStart:days.length?at(days.at(-1).d):0});
 await p.evaluate(([k,v])=>localStorage.setItem(k,v),[KEY,saved]);await p.reload();
 const click=a=>p.click(`[data-a="${a}"]`);
 return {p,errors,moves,saved,click,
  plan:(day=0)=>p.evaluate(d=>targets(d).map(({id,kg,sets,goal,hint})=>({id,kg,sets,goal,hint})),day),
  async lift(day=0,i=0){await click('day'+day);await click('ready');await click('start');await click('warm');await p.waitForSelector('#kg');if(i){await click('pick');await click('use'+i)}},
  box:()=>p.inputValue('#kg'),panel:async()=>await p.locator('.load-advice').count()?(await p.locator('.load-advice').innerText()).replace(/\s+/g,' '):'(no panel)',
  async log(kg,rpe,reps){await p.clock.runFor(1000);await p.fill('#kg',String(kg));if(reps)await p.fill('#reps',String(reps));await click('r'+rpe);const n=(await this.raw()).logs.length;await click('log');await p.waitForFunction(([k,n])=>JSON.parse(localStorage.getItem(k)).logs.length>n,[KEY,n])},
  raw:()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),KEY),close:()=>c.close()}
}
let pass=0,fail=0;
async function test(name,days,now,fn){
 const a=await open(days,now);
 try{await fn(a);assert.deepEqual(a.errors,[]);
  const before=JSON.parse(a.saved).logs,after=(await a.raw()).logs.slice(0,before.length);assert.deepEqual(after,before,'earlier sets changed');
  pass++;console.log('PASS '+name)}catch(e){fail++;console.log('FAIL '+name+'\n     '+e.message.split('\n').slice(0,8).join(' '))}
 await a.close();
}
const A1=(...sets)=>({'SR1-A1':sets});
const over90={d:'2027-01-16',sets:A1([90,12,8],[90,12,7])};
const kgOf=async(a,id='SR1-A1',day=0)=>(await a.plan(day)).find(x=>x.id===id).kg;

(async()=>{
 browser=await chromium.launch();
 await test('90 kg above target on first trial: next session shows 70 kg in box, panel and plan',[over90],'2027-01-23',async a=>{
  await a.lift();const box=await a.box(),panel=await a.panel();await a.click('plan');const plan=await a.p.locator('dialog [data-a=use0]').innerText();
  console.log('     kg box '+box+' | panel: '+panel);
  assert.equal(box,'70');assert.match(panel,/70 kg total added plates/);assert.match(plan,/70 kg total added plates/)});
 await test('every weighted exercise: far too heavy first session never suggests above its first trial',[],'2027-01-23',async a=>{
  const r=await a.p.evaluate(()=>allMoves.filter(p=>p.inc).map(p=>{
   const trial=typeof trialKg==='object'?trialKg[p.id]:NaN,day='ABC'.indexOf(p.id[4]),kg=trial*2||100;
   data.logs=[1,2].map(number=>({...p,date:'2027-01-16',at:Date.now()-6e8+number,day,week:1,cap:6,target:2,goal:p.reps,number,kg,reps:p.reps,rpe:9,joint:'Good'}));
   const t=targets(day).find(x=>x.id===p.id);data.logs=[];return {id:p.id,trial,next:t.kg,sets:t.sets,goal:t.goal,reps:p.reps}}));
  assert.equal(r.length,16);for(const x of r){assert.equal(x.next,x.trial,x.id+' suggests '+x.next+', trial '+x.trial);assert.equal(x.sets,2);assert.equal(x.goal,x.reps)}});
 await test('just above trial: the 10% reduction still applies when it is lower',[{d:'2027-01-16',sets:A1([72,12,7],[72,12,7])}],'2027-01-23',async a=>assert.equal(await kgOf(a),64.8));
 await test('below trial and still above target: goes lower, never up to the trial',[{d:'2027-01-16',sets:A1([50,12,8],[50,12,8])}],'2027-01-23',async a=>assert.equal(await kgOf(a),45));
 await test('Sensitive first session at 90 kg: next is 70 kg, not 81 kg',[{d:'2027-01-16',complete:false,target:2,sets:A1([90,12,6,'Sensitive'])}],'2027-01-23',async a=>assert.equal(await kgOf(a),70));
 await test('second session also above target: keeps reducing',[over90,{d:'2027-01-23',week:2,sets:A1([70,12,8],[70,12,8])}],'2027-01-30',async a=>assert.equal(await kgOf(a),63));
 await test('suggestion ignored twice: still held at trial until an on-target set',[over90,{d:'2027-01-23',week:2,sets:A1([85,12,8],[85,12,8])}],'2027-01-30',async a=>assert.equal(await kgOf(a),70));
 await test('on target above 70 kg: load is held, not pulled back to 70',[over90,{d:'2027-01-23',week:2,sets:A1([80,12,6],[80,12,6])}],'2027-01-30',async a=>{const t=(await a.plan())[0];assert.equal(t.kg,80);assert.equal(t.goal,13)});
 await test('no permanent cap: proven 100 kg, then 110 above target gives the usual 10% (99)',[over90,{d:'2027-01-23',week:2,sets:A1([100,15,6],[100,15,6])},{d:'2027-01-30',week:3,cap:7,sets:A1([110,12,8],[110,12,8])}],'2027-02-06',async a=>assert.equal(await kgOf(a),99));
 await test('no permanent cap: increase above 70 kg is still offered after top reps',[{d:'2027-01-23',week:2,goal:15,sets:A1([85,15,6],[85,15,6])}],'2027-01-30',async a=>{const t=(await a.plan())[0];assert.equal(t.kg,85);assert.match(t.hint,/try 90 kg/)});
 await test('big jump after an on-target weight: returns to that weight, not above it',[{d:'2027-01-16',sets:A1([60,12,6],[60,12,6])},{d:'2027-01-23',week:2,sets:A1([90,12,9],[90,12,9])}],'2027-01-30',async a=>assert.equal(await kgOf(a),60));
 await test('a 0 kg entry is not treated as a proven weight',[{d:'2027-01-16',sets:A1([0,12,1],[90,12,9])}],'2027-01-23',async a=>assert.equal(await kgOf(a),70));
 await test('bodyweight exercise above target stays at 0 kg',[{d:'2027-01-16',sets:{'SR1-A7':[[0,8,9],[0,8,9]]}}],'2027-01-23',async a=>assert.equal(await kgOf(a,'SR1-A7'),0));
 await test('same movement on another day keeps its own history (A4 and C4)',[{d:'2027-01-16',sets:{'SR1-A4':[[45,12,9],[45,12,9]]}}],'2027-01-23',async a=>{assert.equal(await kgOf(a,'SR1-A4'),27.5);assert.equal(await kgOf(a,'SR1-C4',2),'')});
 await test('first ever session: box stays empty, panel gives the 70 kg trial',[],'2027-01-16',async a=>{await a.lift();assert.equal(await a.box(),'');assert.match(await a.panel(),/Conservative starting trial 70 kg/)});
 await test('same session: 90 kg at RPE 8 is saved as entered and advice says 70 kg',[],'2027-01-16',async a=>{
  await a.lift();await a.log(90,8,12);assert.match(await a.p.locator('dialog').innerText(),/use 70 kg total added plates or less/);
  const l=(await a.raw()).logs[0];assert.equal(l.kg,90);assert.equal(l.rpe,8);assert.equal(l.goal,12)});
 await test('next session: entering a different weight saves what was entered',[over90],'2027-01-23',async a=>{await a.lift();await a.log(60,6,12);const l=(await a.raw()).logs.at(-1);assert.equal(l.kg,60);assert.equal(l.date,'2027-01-23')});
 await test('session started before the update keeps its frozen targets',[over90],'2027-01-23',async a=>{
  await a.lift();await a.p.evaluate(k=>{const d=JSON.parse(localStorage.getItem(k));d.session.moves[0].kg=81;localStorage.setItem(k,JSON.stringify(d))},KEY);await a.p.reload();assert.equal(await a.box(),'81')});

 await test('entry box says kg in each hand',[],'2027-01-16',async a=>{await a.lift(0,1);await a.p.waitForSelector('text=kg in each hand');assert.match(await a.panel(),/15 kg per dumbbell/)});
 await browser.close();
 console.log(pass+' passed, '+fail+' failed (real page in Chromium; made-up history; no real phone, Sheet or network)');
 process.exitCode=fail?1:0;
})();
