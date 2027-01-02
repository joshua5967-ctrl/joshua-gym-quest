const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const source=fs.readFileSync('weight-candidate/strength.script0.js','utf8');
const tail=';draw();';
assert(source.trimEnd().endsWith(tail));
let clock=Date.parse('2027-01-02T09:20:00+08:00');
class FakeDate extends Date { static now(){return clock;} }
let storage=null, draws=0, closed=0, lastModal=null, fetchCalls=0;
const dlg={close(){closed++;},open:false};
const elements={dialog:dlg,'#content':{},'#err':{},'#kg':{value:10,reportValidity:()=>true},'#reps':{value:10,reportValidity:()=>true}};
const ctx=vm.createContext({Date:FakeDate,console,location:{origin:'https://test.invalid',pathname:'/strength.html',reload(){throw Error('Unexpected reload')}},localStorage:{getItem:()=>storage,setItem:(_k,v)=>{storage=v;}},document:{querySelector:s=>elements[s],addEventListener(){}},window:{addEventListener(){}},navigator:{},matchMedia:()=>({matches:false}),setInterval(){},performance:{now:()=>0},fetch(){fetchCalls++;throw Error('Network forbidden');},drawSpy:()=>{draws++;},modalSpy:(title,body)=>{lastModal={title,body};}});
// Replace only the initial render with test spies; all action, timer, storage,
// eligibility, progression and persistence logic comes from the candidate.
vm.runInContext(source.trimEnd().slice(0,-'draw();'.length)+`draw=()=>drawSpy();modal=(title,body)=>modalSpy(title,body);`,ctx);
const evalIn=(s)=>vm.runInContext(s,ctx);
function fixture(extra=''){
 storage=null;draws=0;closed=0;lastModal=null;clock=Date.parse('2027-01-02T09:20:00+08:00');
 evalIn(`data={plans:program,logs:[],checks:[],session:null};raw=null;blocked=false;syncing=false;day=0;idx=0;renderedDate=date();
 constFixture=undefined;`.replace('constFixture=undefined;',''));
 evalIn(`(()=>{const at=Date.now()-600000;const moves=targets(day);data.session={date:date(),day,at,week:1,moves,warmed:at+360000,stop:true};data.lastStart=at+550000;
 data.logs=[1,2].map(number=>({...moves[0],date:date(),day,at:at+400000+number*1000,week:1,cap:6,target:2,number,kg:90,reps:12,rpe:number===1?8:7,joint:'Good',sent:true}));
 data.checks=[{date:date(),day,at:at+550000,note:'Paused'},{date:date(),day,at:at+560000,note:'No symptoms'}];${extra};save()})()`);
}
const click=a=>evalIn(`action({target:{closest:()=>({dataset:{a:${JSON.stringify(a)}}})}})`);
let count=0;
function test(name,fn){try{fn();count++;console.log('PASS '+name)}catch(e){console.error('FAIL '+name+' '+e.stack);process.exitCode=1;}}
function eligible(){return evalIn('canRecoverLegacyStop()')}
function checkDeny(name,mut){test(name,()=>{fixture(mut);assert.equal(eligible(),false);const before=storage;click('recoverConfirm');assert.equal(storage,before);});}
test('legacy accidental case eligible only after no-symptoms check',()=>{fixture();assert.equal(eligible(),true);});
checkDeny('no post-stop check-in','data.checks.pop()');
checkDeny('latest check is another pause','data.checks.push({date:date(),day,at:Date.now(),note:"Paused"})');
checkDeny('new symptom stop cannot recover','data.session.stopReason="symptoms"');
checkDeny('new effort stop cannot recover','data.session.stopReason="effort"');
checkDeny('new sensitive stop cannot recover','data.session.stopReason="sensitive"');
checkDeny('old Sensitive log cannot recover','data.logs[0].joint="Sensitive"');
checkDeny('no completed set cannot recover','data.logs=[]');
checkDeny('not warmed cannot recover','delete data.session.warmed');
checkDeny('already cooling cannot recover','data.session.cool=Date.now()-1000');
checkDeny('finished session cannot recover','data.session.end=Date.now()-1000');
checkDeny('recovery already used cannot repeat','data.session.recoveredAt=Date.now()-1000');
checkDeny('wrong date cannot recover','data.session.date="2027-01-01"');
checkDeny('wrong day cannot recover','day=1');
checkDeny('pause audit entry missing','data.checks.shift()');
test('53-minute lift cutoff remains enforced',()=>{fixture();clock=evalIn('data.session.at')+3180000;assert.equal(eligible(),false);click('recoverConfirm');assert.equal(evalIn('data.session.stop'),true)});
test('blocked storage cannot recover',()=>{fixture();evalIn('blocked=true');assert.equal(eligible(),false)});
test('sync running cannot recover',()=>{fixture();evalIn('syncing=true');assert.equal(eligible(),false)});
test('opening recovery confirmation preserves session',()=>{fixture();const old=storage;click('recover');assert.equal(lastModal.title,'Undo accidental stop?');assert.match(lastModal.body,/No symptoms · Resume/);assert.match(lastModal.body,/RPE 6/);assert.equal(storage,old)});
test('confirm keeps original time and exact logs and moves to next lift',()=>{fixture();const before=JSON.parse(storage);click('recoverConfirm');const after=JSON.parse(storage);assert.equal(after.session.stop,false);assert.equal(after.session.at,before.session.at);assert.equal(after.lastStart,before.lastStart);assert.deepEqual(after.logs,before.logs);assert.equal(after.checks.length,before.checks.length+1);assert.match(after.checks.at(-1).note,/Accidental stop undone/);assert.equal(evalIn('idx'),1);assert.equal(evalIn('live()'),true);assert.equal(eligible(),false);clock=after.session.at+3540000;assert.equal(evalIn('active()'),false)});
test('check-in Save redraws without clearing the stop',()=>{fixture('data.checks.pop()');click('well');assert.equal(draws,1);assert.equal(evalIn('data.session.stop'),true);assert.equal(eligible(),true)});
test('pain button opens confirmation and Cancel preserves session',()=>{fixture('data.session.stop=false');const before=storage;click('pause');assert.equal(lastModal.title,'Stop for symptoms?');assert.equal(storage,before);click('close');assert.equal(storage,before);assert.equal(evalIn('live()'),true)});
test('confirm symptoms stores reason and remains stopped',()=>{fixture('data.session.stop=false');click('stopPain');assert.equal(evalIn('data.session.stopReason'),'symptoms');click('well');assert.equal(eligible(),false)});
test('check-in Yes or unsure remains a safety stop',()=>{fixture('data.session.stop=false');click('hold');assert.equal(evalIn('data.session.stopReason'),'symptoms');assert.equal(evalIn('active()'),false)});
test('above-target Stop remains blocked from recovery',()=>{fixture('data.session.stop=false');click('effortStop');assert.equal(evalIn('data.session.stopReason'),'effort');click('well');assert.equal(eligible(),false)});
test('Sensitive logging still stores set then stops',()=>{fixture('data.session.stop=false;data.logs=[]');evalIn('rpe=6');elements['#kg'].value=80;elements['#reps'].value=12;click('sensitive');assert.equal(evalIn('data.session.stopReason'),'sensitive');assert.equal(evalIn('data.logs.length'),1);assert.equal(evalIn('data.logs[0].joint'),'Sensitive');assert.equal(eligible(),false)});
test('no network and timer Stop button removed',()=>{assert.equal(fetchCalls,0);assert(!source.includes("btn('pause','Stop','')"));assert(source.includes("btn('pause','Stop · Pain'"));assert(source.includes("'recoverConfirm'"));});
console.log(`${count} passed, ${27-count} failed (isolated JavaScript simulation; no real device or Sheet access)`);
