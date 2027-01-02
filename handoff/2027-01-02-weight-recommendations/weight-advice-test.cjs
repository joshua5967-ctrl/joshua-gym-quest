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

function advice(id,last=null,kg=''){
 return JSON.parse(evalIn(`JSON.stringify(loadAdvice({...allMoves.find(x=>x.id===${JSON.stringify(id)}),kg:${JSON.stringify(kg)}},${JSON.stringify(last)},6))`));
}
test('Every weighted exercise has a positive conservative trial',()=>{
 const ids=JSON.parse(evalIn('JSON.stringify(allMoves.filter(p=>p.inc).map(p=>p.id))'));
 assert.equal(ids.length,16);
 for(const id of ids){const a=advice(id);assert.match(a.value,/^[0-9.]+ kg /);assert(parseFloat(a.value)>0);assert.match(a.note,/RPE 5–6/)}
});
test('All 23 exercises have weight or bodyweight advice',()=>{
 const ids=JSON.parse(evalIn('JSON.stringify(allMoves.map(p=>p.id))'));
 assert.equal(ids.length,23);for(const id of ids){const a=advice(id);assert(a.value);assert(a.label);assert(a.note)}
});
test('Leg press uses total added plates, not per side',()=>assert.equal(advice('SR1-A1').value,'70 kg total added plates'));
test('Incline dumbbell press is per dumbbell',()=>assert.equal(advice('SR1-A2').value,'15 kg per dumbbell'));
test('Other dumbbell movements use per-dumbbell units',()=>{for(const id of ['SR1-A5','SR1-B6','SR1-C2'])assert.match(advice(id).value,/per dumbbell/) });
test('Cable and machine weights are machine settings',()=>assert.equal(advice('SR1-A3').value,'35 kg machine setting'));
test('Bodyweight is zero added load',()=>assert.equal(advice('SR1-A7').value,'Bodyweight · 0 kg added'));
test('Existing adaptive load is displayed without changing it',()=>assert.equal(advice('SR1-A1',null,80).value,'80 kg total added plates'));
test('Above-target first leg-press set suggests lower trial, not 90 kg',()=>{let a=advice('SR1-A1',{kg:90,rpe:8,joint:'Good'});assert.equal(a.label,'Reduce load');assert.equal(a.value,'70 kg total added plates')});
test('Above-target dumbbell entry suggests conservative starting load',()=>{let a=advice('SR1-A2',{kg:40,rpe:8,joint:'Good'});assert.equal(a.value,'15 kg per dumbbell')});
test('Above-target known weight reduces by 10 percent or more',()=>{let a=advice('SR1-A3',{kg:50,rpe:7,joint:'Good'},50);assert.equal(a.value,'45 kg machine setting')});
test('On-target lower load stays held without increasing',()=>{let a=advice('SR1-A2',{kg:12.5,rpe:5,joint:'Good'});assert.equal(a.label,'Hold load');assert.equal(a.value,'12.5 kg per dumbbell')});
test('On-target load above trial returns to trial without increasing',()=>{let a=advice('SR1-A2',{kg:20,rpe:6,joint:'Good'});assert.equal(a.value,'15 kg per dumbbell')});
test('Sensitive set recommends stopping',()=>{let a=advice('SR1-A2',{kg:20,rpe:6,joint:'Sensitive'});assert.equal(a.value,'Stop for today')});
test('Rendered recommendation is explicit and keeps actual-entry reminder',()=>{const html=evalIn(`advicePanel({...allMoves.find(x=>x.id==='SR1-A2'),kg:''},null,6)`);assert.match(html,/Conservative starting trial/);assert.match(html,/15 kg per dumbbell/);assert.match(html,/Enter actual kg/);assert(source.includes("step('kg',p.each?'Actual kg each'"))});
test('All three days plan rows show advice',()=>{fixture('data.session.stop=false');for(let d=0;d<3;d++){evalIn(`day=${d}`);click('plan');assert.match(lastModal.body,/kg (per dumbbell|machine setting|total added plates)|0 kg added/);assert.match(lastModal.body,/Start light/)}});
test('Recommendation never writes actual log or local storage',()=>{fixture();const old=storage;const logs=evalIn('JSON.stringify(data.logs)');evalIn(`loadAdvice(current(),null,effort());advicePanel(current(),null,effort());`);assert.equal(storage,old);assert.equal(evalIn('JSON.stringify(data.logs)'),logs)});
test('Above-target real recorded kg and RPE are preserved, modal recommends lower load',()=>{fixture('data.session.stop=false;data.logs=[]');evalIn('rpe=8');elements['#kg'].value=90;elements['#reps'].value=12;click('log');assert.equal(evalIn('data.logs[0].kg'),90);assert.equal(evalIn('data.logs[0].rpe'),8);assert.equal(lastModal.title,'Above target');assert.match(lastModal.body,/70 kg total added plates/);assert.equal(evalIn('data.session.stop'),false)});
test('No network calls or production writes',()=>assert.equal(fetchCalls,0));
console.log(`${count} passed, ${19-count} failed (isolated VM; actual mobile interface and production sheet not exercised)`);
