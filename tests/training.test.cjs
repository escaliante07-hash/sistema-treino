const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const scripts=['plans.js','guide.js','extras.js','training.js'].map(x=>fs.readFileSync('./'+x,'utf8'));
const legacy={sessions:{'2026-12-23-0':{sets:[[{kg:80,rep:12}]],done:true}},start:'2026-12-01',activeTraining:{date:'2026-12-23',day:0},measures:[{date:'2026-12-23',weight:88}],foodLog:{'2026-12-23':{0:{done:true,consumedKcal:300}}},health:{'2026-12-23':{sys:'120',dia:'80'}},waterLog:{'2026-12-23':[300]},videos:{'Cadeira extensora':'https://example.com/demo'},waterGoal:1800,calorieGoal:2400};
const state=new Map([['treino-v1',JSON.stringify(legacy)]]);
let now=Date.parse('2026-12-28T13:00:00Z');
function boot(){
 let timers=new Map(),serial=0,els=new Map(),html='';
 const elem=(value='')=>({value,checked:false,textContent:'',checkValidity:()=>true,addEventListener(){},style:{}});
 els.set('app',{get innerHTML(){return html},set innerHTML(x){html=x;for(const id of [...els.keys()])if(id!=='app')els.delete(id);for(const m of x.matchAll(/<(input|button|div|select)[^>]*\bid="([^"]+)"[^>]*>/g)){let val=m[0].match(/\bvalue="([^"]*)"/);els.set(m[2],elem(val?.[1]||''));}},});
 class FakeDate extends Date{constructor(...args){super(...(args.length?args:[now]))}static now(){return now}}
 const ctx=vm.createContext({console,Date:FakeDate,localStorage:{getItem:k=>state.get(k)||null,setItem:(k,v)=>state.set(k,String(v))},document:{getElementById:id=>els.get(id)||null},navigator:{vibrate(){}},URL,Blob,alert(){},confirm:()=>true,setTimeout(){},setInterval:fn=>{let id=++serial;timers.set(id,fn);return id},clearInterval:id=>timers.delete(id)});
 for(let i=0;i<scripts.length;i++)vm.runInContext(scripts[i],ctx,{filename:['plans.js','guide.js','extras.js','training.js'][i]});
 return {run:code=>vm.runInContext(code,ctx),html:()=>html,el:id=>els.get(id),advance:ms=>{now+=ms;for(let fn of [...timers.values()])fn();}};
}
let b=boot(),r=()=>JSON.parse(state.get('treino-v1'));
assert.equal(r().trainingSchema,15);assert.deepEqual(r().sessions,{});
for(const k of ['measures','foodLog','health','waterLog','videos','waterGoal','calorieGoal'])assert.deepEqual(r()[k],legacy[k],k);
assert.deepEqual(JSON.parse(state.get('treino-v141-backup')),legacy);
assert.equal(b.run('BASE_PLANS.every(p=>p.length===12&&p.every(id=>!!exerciseById(id)&&available(exerciseById(id),defaultLocation())))'),true);
console.log('PASS migração, backup, dados de saúde/nutrição/hidratação e catálogo');
b.run("date='2026-12-28';day=0;locationId=DEFAULT_LOCATION;start()");
assert.match(b.html(),/Desenvolvimento unilateral com halter/);
b.run('skipExercise()');assert.match(b.html(),/Elevação lateral com halteres/);
assert.equal(b.run('current().entries[0].skipped'),true);
function finish(kg){let i=b.run('si');b.el('kg'+i).value=String(kg);b.el('rep'+i).value='12'; b.run('finishSet()');assert.match(b.html(),/Descanso/)}
finish(8);b.advance(120001);
assert.equal(b.run('idx'),1);assert.equal(b.run('si'),1);assert.match(b.html(),/Série 2 de 3/);
finish(8);let deadline=b.run('current().cursor.restUntil');b=boot();assert.match(b.html(),/Descanso/);assert.equal(b.run('current().cursor.restUntil'),deadline);
b.advance(120001);assert.equal(b.run('idx'),1);assert.equal(b.run('si'),2);finish(8);b.advance(120001);assert.equal(b.run('idx'),2);assert.match(b.html(),/Supino reto com halteres/);
console.log('PASS continuidade automática, descanso absoluto e recarregamento');
b.run("applyAlternative('cable-press')");assert.match(b.html(),/Supino em pé unilateral na polia/);assert.equal(b.el('kg0').value,'');assert.equal(b.run('current().entries[2].original'),'db-bench');
b.run('skipExercise();overview();jump(current().entries.length-1)');
for(let j=0;j<3;j++){finish(10);b.advance(120001)}
assert.match(b.html(),/Esteira e encerramento/);assert.equal(b.run('idx'),12);assert.equal(b.run('current().entries[0].skipped'),true);assert.equal(b.run('current().entries[2].skipped'),true);
b.run('go(0)');assert.match(b.html(),/Desenvolvimento unilateral com halter/);
b.run('nutrition();home();resumeActive()');assert.equal(b.run('idx'),0);assert.match(b.html(),/Desenvolvimento unilateral com halter/);
console.log('PASS substituição, último exercício e retorno manual, retomada após navegação');
b.run('go(current().entries.length)');b.el('minutes').value='20';b.run('end()');assert.equal(Object.values(r().sessions)[0].finished,true);assert.equal(Object.values(r().sessions)[0].done,false);
b.run('historyView()');assert.match(b.html(),/Parcial/);assert.match(b.html(),/Cadeira abdutora/);
b.run("db.locations.test={...defaultLocation(),name:'Academia teste'};db.selectedLocation='test';persist();date='2026-12-28';day=0;locationId='test';start()");
assert.equal(Object.keys(r().sessions).length,2);assert.equal(b.el('kg0').value,'');
b.run('startCardio()');assert.match(b.html(),/Esteira/);b.advance(2400001);assert.match(b.html(),/Esteira e encerramento/);assert.equal(b.run('current().minutes'),'40');
b.run("date='2026-12-30';day=0;locationId=DEFAULT_LOCATION;start();go(1)");
assert.equal(b.run("previous('db-lateral').length"),3);assert.equal(b.el('kg0').value,'8');
b.run("locationId='test';date='2026-12-30';day=0;start();go(1)");
assert.equal(b.run("previous('db-lateral').length"),0);
console.log('PASS encerramento parcial, histórico por ID, locais separados e cronômetro da esteira');
console.log('Todos os testes de lógica passaram.');

 // Migração V1.5 -> V1.5.1 independente do esquema.
 const oldPlans=JSON.parse(b.run('JSON.stringify(LEGACY_BASE_PLANS)'));
 const newPlans=JSON.parse(b.run('JSON.stringify(BASE_PLANS)'));
 for(let d=0;d<3;d++){
  assert.deepEqual([...newPlans[d]].sort(),[...oldPlans[d]].sort());
  assert.equal(b.run(`EXERCISES[BASE_PLANS[${d}][0]].group`),'Ombros e trapézio');
  assert.equal(b.run(`EXERCISES[BASE_PLANS[${d}].at(-1)].group`),'Pernas');
  assert.equal(b.run(`BASE_PLANS[${d}].every((id,i,p)=>i===0||exerciseRank(p[i-1])<=exerciseRank(id))`),true);
 }
 const snapshot=r(), prior={...snapshot};
 delete prior.planOrderVersion;
 const oldSlots=oldPlans.map(p=>[...p]);
 oldSlots[0][0]='db-floor';oldSlots[0][1]='';
 prior.locations[DEFAULT_KEY()]={...prior.locations[DEFAULT_KEY()],plans:oldPlans.map(p=>[...p])};
 prior.locations.test={...prior.locations.test,slots:oldSlots,plans:oldSlots.map(p=>p.filter(Boolean))};
 function DEFAULT_KEY(){return 'vila-velha'}
 const blank=oldPlans[0].map(id=>({original:id,id,sets:[],drafts:{},skipped:false}));
 prior.sessions.unstarted={entries:blank,cursor:{idx:0,si:0},finished:false,minutes:''};
 prior.sessions.inProgress={entries:JSON.parse(JSON.stringify(blank)),cursor:{idx:1,si:1,restUntil:now+120000},finished:false,minutes:''};
 prior.sessions.inProgress.entries[0].sets=[{kg:'15',rep:'12',easy:true}];
 prior.sessions.completed={entries:JSON.parse(JSON.stringify(blank)),finished:true,done:true,minutes:'40'};
 delete prior.activeTraining;
 const before=JSON.parse(JSON.stringify(prior));
 state.set('treino-v1',JSON.stringify(prior));b=boot();
 const after=r();assert.equal(after.trainingSchema,15);assert.equal(after.planOrderVersion,1);
 assert.deepEqual(after.locations['vila-velha'].plans,newPlans);
 assert.deepEqual(after.locations.test.plans[0],[...newPlans[0]].map(id=>id==='db-bench'?'db-floor':id).filter(id=>id!=='cable-low-fly'));
 assert.deepEqual(after.locations.test.slots[0],newPlans[0].map(id=>id==='db-bench'?'db-floor':id==='cable-low-fly'?'':id));
 assert.deepEqual(after.sessions.unstarted.entries.map(e=>e.id),newPlans[0]);
 assert.deepEqual(after.sessions.inProgress,before.sessions.inProgress);
 assert.deepEqual(after.sessions.completed,before.sessions.completed);
 for(const k of ['start','measures','foodLog','health','waterLog','videos'])assert.deepEqual(after[k],before[k]);
 b=boot();assert.deepEqual(r(),after);
 console.log('PASS V1.5.1: ordem descendente, perfis personalizados, fichas abertas e preservação de sessões/histórico');
