'use strict';
const $=id=>document.getElementById(id), app=$('app'), names=['Segunda','Quarta','Sexta'], letters=['A','B','C'];
const STORAGE='treino-v1', SCHEMA=15, PLAN_ORDER_VERSION=1;
const today=()=>{let d=new Date();return new Date(d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)};
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let db, raw=localStorage.getItem(STORAGE);
try{db=JSON.parse(raw)||{sessions:{},measures:[]}}catch{db={sessions:{},measures:[]}}
function migrate(data){
 if(!data||typeof data!=='object'||!Array.isArray(data.measures)||!data.sessions||typeof data.sessions!=='object'||Array.isArray(data.sessions))throw Error('Dados inválidos');
 if(data.trainingSchema!==SCHEMA){
  // Reinicia apenas o treinamento. Os demais módulos continuam no mesmo objeto.
  data.sessions={};delete data.start;delete data.activeTraining;delete data.intenseApproved;
  data.trainingSchema=SCHEMA;
  data.locations={[DEFAULT_LOCATION]:defaultLocation()};data.selectedLocation=DEFAULT_LOCATION;
 }
 data.locations??={[DEFAULT_LOCATION]:defaultLocation()};
 if(!data.locations[data.selectedLocation])data.selectedLocation=Object.keys(data.locations)[0]||DEFAULT_LOCATION;
 // Migração independente do esquema: não reinicia o ciclo nem os registros.
 if(data.planOrderVersion!==PLAN_ORDER_VERSION){
  for(const loc of Object.values(data.locations)){
   // As posições antigas podem conter substituições ou omissões (string vazia).
   if(Array.isArray(loc.slots)&&loc.slots.length===LEGACY_BASE_PLANS.length&&loc.slots.every((slots,d)=>Array.isArray(slots)&&slots.length===LEGACY_BASE_PLANS[d].length)){
    loc.slots=loc.slots.map((slots,d)=>PLAN_PERMUTATIONS[d].map(i=>slots[i]));
    loc.plans=loc.slots.map(slots=>slots.filter(Boolean));
   }else if(Array.isArray(loc.plans)){
    loc.plans=loc.plans.map(orderPlan);
   }
  }
  // Fichas apenas abertas, sem qualquer registro, podem adotar a nova sequência.
  // Fichas em andamento ou concluídas conservam posições, séries e cursor.
  for(const s of Object.values(data.sessions)){
   if(s.finished||s.done||!Array.isArray(s.entries)||!s.cursor||s.cursor.restUntil||s.cursor.cardioUntil||String(s.minutes??'')!==''||
      s.entries.some(e=>e.skipped||e.id!==e.original||e.sets?.some(Boolean)||Object.keys(e.drafts||{}).length))continue;
   s.entries=[...s.entries].sort((a,b)=>exerciseRank(a.original)-exerciseRank(b.original));
   s.cursor={...s.cursor,idx:0,si:0};
  }
  data.planOrderVersion=PLAN_ORDER_VERSION;
 }
 return data;
}
function persist(){localStorage.setItem(STORAGE,JSON.stringify(db))}
try{
 // Cópia local de segurança, não entra na nova ficha nem no histórico.
 if(raw&&db.trainingSchema!==SCHEMA&&!localStorage.getItem('treino-v141-backup'))localStorage.setItem('treino-v141-backup',raw);
 db=migrate(db);persist();
}catch(e){
 app.innerHTML='<section><h2>Não foi possível preparar a atualização</h2><p>Seus dados anteriores não foram substituídos. Libere espaço no navegador ou exporte o backup na versão anterior antes de tentar novamente.</p></section>';
 throw e;
}
let date=today(),day=-1,locationId=db.selectedLocation,idx=0,si=0,interval,deadline,audio;
function stop(){clearInterval(interval);interval=undefined}
function week(d=date){return Math.max(1,Math.min(12,1+Math.floor((Date.parse(d)-Date.parse(db.start||d))/604800000)))}
function count(){return 3}
function dayOf(d){return [1,3,5].indexOf(new Date(d+'T12:00:00').getDay())}
function key(d=date,dd=day,loc=locationId){return d+'-'+dd+'-'+loc}
function current(){return db.sessions[key()]}
function currentLocation(){return db.locations[locationId]}
function valid(s){return !!(s&&s.kg!==''&&s.rep!==''&&Number.isFinite(+s.kg)&&+s.kg>=0&&Number.isInteger(+s.rep)&&+s.rep>0)}
function complete(entry){return Array.from({length:count()},(_,j)=>valid(entry.sets[j])).every(Boolean)}
function firstMissing(entry){return Array.from({length:count()},(_,j)=>j).find(j=>!valid(entry.sets[j]))??0}
function saveCursor(s,cursor){s.cursor=cursor;db.activeTraining={key:key()};persist()}
function activate(s){date=s.date;day=s.day;locationId=s.locationId}
function completed(s){return s.entries.filter(complete).length}
function activeSession(){const s=db.sessions[db.activeTraining?.key];return s&&!s.finished&&s.cursor?s:null}
function home(){
 stop();date=today();day=dayOf(date);locationId=db.selectedLocation;
 const active=activeSession(), selected=db.locations[locationId], existing=day>=0?db.sessions[key()]:null;
 const n=day>=0?selected.plans[day].length:0;
 app.innerHTML=`<section><small>${new Date().toLocaleDateString('pt-BR',{dateStyle:'full'})} • ${esc(selected.name)}</small>
 <h2>${day<0?'Dia de recuperação':'Seu treino de hoje — '+names[day]}</h2>
 <p>Semana ${week(date)} de 12 • ${count()} séries por exercício</p>
 <p>${week(date)<=2?'Use cargas leves. Termine cada série sentindo que conseguiria fazer mais 3 ou 4 repetições.':'Treine com controle e respeite as orientações de cada exercício.'}</p>
 ${active?`<div class="tip"><b>Treino em andamento</b><p>${esc(active.date)} • ${names[active.day]} • ${esc(active.locationName)} • ${completed(active)}/${active.entries.length} exercícios concluídos</p><button class="primary wide-button" onclick="resumeActive()">CONTINUAR DE ONDE PAREI</button></div>`:''}
 ${day<0?'':`<p>${n} exercícios • ${selected.equipment.includes('treadmill')?'Esteira: meta de 40 minutos':'Esteira não cadastrada neste local'}</p><button class="primary" onclick="startToday()">${existing?.finished?'CONSULTAR TREINO DE HOJE':'INICIAR OU CONTINUAR TREINO DE HOJE'}</button>`}
 <button onclick="fichas()">Escolher outro treino</button><aside class="tip">Priorize a qualidade do movimento e o controle da respiração. Se sentir dor, tontura, falta de ar incomum ou mal-estar, interrompa o treino.</aside></section>`;
}
function resumeActive(){let s=activeSession();if(s){activate(s);start()}else home()}
function startToday(){date=today();day=dayOf(date);locationId=db.selectedLocation;if(day>=0)start()}
function fichas(){
 stop();let loc=db.locations[db.selectedLocation];
 app.innerHTML=`<section><h2>Minhas fichas</h2><p>${esc(loc.name)}</p><label>Data <input id="dt" type="date" value="${esc(today())}"></label>${names.map((n,d)=>`<div class="sheet-row"><button class="primary" onclick="choose(${d})">${n} — Treino ${letters[d]}</button><details><summary>Ver ${loc.plans[d].length} exercícios</summary>${loc.plans[d].map(id=>{let e=exerciseById(id);return '<p>'+esc(e.name)+' — '+e.range+' repetições</p>'}).join('')}</details></div>`).join('')}</section>`;
}
function choose(d){if(!$('dt').checkValidity())return;date=$('dt').value||today();day=d;locationId=db.selectedLocation;start()}
function start(){
 stop();if(day<0||!currentLocation())return home();
 let s=current();
 if(!s){
  const active=activeSession();if(active&&db.activeTraining.key!==key()&&!confirm('Há outro treino em andamento. Iniciar uma sessão diferente? O ponto do treino anterior permanecerá salvo na ficha correspondente.')){activate(active);return start()}
  if(!db.start)db.start=date;
  const loc=currentLocation();
  s={date,day,locationId,locationName:loc.name,equipment:[...loc.equipment],week:week(),entries:loc.plans[day].map(id=>({original:id,id,sets:[],drafts:{},skipped:false})),minutes:'',finished:false,done:false,cursor:{idx:0,si:0}};
  db.sessions[key()]=s;persist();
 }
 if(s.finished)return overview(true);
 let c=s.cursor||{idx:0,si:0};idx=c.idx;si=c.si;
 if(c.restUntil)return resumeRest();
 if(idx>=s.entries.length||c.cardioUntil)return treadmill();
 return exercise();
}
function previous(id){
 const matching=Object.values(db.sessions).filter(s=>s.locationId===locationId&&s.date<date).sort((a,b)=>b.date.localeCompare(a.date));
 for(let s of matching)for(let entry of s.entries||[]){if(entry.id!==id)continue;let a=entry.sets.filter(valid);if(a.length)return a}
 return [];
}
function status(entry,i){
 if(complete(entry))return ['✓','Concluído','done'];
 if(entry.skipped)return ['↷','Pulado','skipped'];
 if(!current()?.finished&&(i===idx||entry.sets.some(valid)))return ['●','Em andamento','active'];
 return ['○','Pendente',''];
}
function exercise(){
 stop();let s=current();if(!s)return home();
 if(idx>=s.entries.length)return treadmill();
 let entry=s.entries[idx];if(!entry)return overview();
 let e=exerciseById(entry.id),max=+e.range.split('–')[1],prev=previous(entry.id),last=prev.at(-1);
 let suggest=week()>2&&week()<12&&prev.length===count()&&prev.every(x=>+x.rep>=max&&x.easy===true&&+x.kg===+last.kg);
 saveCursor(s,{idx,si});const instruction=week()<=2||week()===12?'Pare quando ainda conseguiria fazer mais 3 ou 4 repetições.':'Pare quando ainda conseguiria fazer mais 2 ou 3 repetições. Respire continuamente; não prenda o ar.';
 app.innerHTML=`<section><small>${names[day]} • Semana ${week()} • ${esc(s.locationName)}</small><div class="progress-meta"><p>Exercício ${idx+1} de ${s.entries.length}</p><span class="muted">${completed(s)} concluídos</span></div><progress max="${s.entries.length}" value="${completed(s)}"></progress>
 <h2>${esc(e.name)}</h2><p><small>${esc(e.group)} • ${esc(e.equipment.map(id=>EQUIPMENT[id]).join(' / '))}</small></p>
 ${entry.id!==entry.original?`<p class="tip">Substituição de ${esc(exerciseById(entry.original).name)}. Cargas independentes.</p>`:''}
 <p class="target"><b>${count()} séries de ${e.range} repetições${e.side?' por lado':''}</b></p><p>${instruction}</p><div class="session-guide">${guide(e.id)}</div><hr>
 <h3>Série ${si+1} de ${count()}</h3>
 <p>${last?'Última carga neste local: '+esc(last.kg)+' '+esc(e.load)+' • '+esc(last.rep)+' repetições':'Primeiro registro neste local: escolha uma carga leve.'}</p>
 ${suggest?'<p>Se estiver recuperado, experimente o menor aumento disponível (aprox. 2–5%). Não aumente se perder o controle do movimento.</p>':''}
 <div class="field-row"><small>Série</small><small>Carga (${esc(e.load)})</small><small>Repetições${e.side?' / lado':''}</small>
 ${Array.from({length:count()},(_,j)=>{let saved=entry.sets[j],v=entry.drafts[j]||saved||{};return `<label style="margin:0;color:${j===si?'#a4ebc7':'inherit'}"><input type="radio" name="series" ${j===si?'checked':''} onchange="selectSeries(${j})"> ${j+1}${valid(saved)?' ✓':''}</label><input aria-label="Carga série ${j+1}" id="kg${j}" type="number" min="0" step="any" value="${esc(v.kg??entry.sets[j-1]?.kg??last?.kg??'')}"><input aria-label="Repetições série ${j+1}" id="rep${j}" type="number" min="1" step="1" value="${esc(v.rep??max)}">`}).join('')}</div>
 <small>Selecione a série que deseja registrar ou corrigir.</small>
 <label><input id="easy" type="checkbox"> Terminei com controle e ainda conseguiria fazer mais repetições conforme a orientação.</label>
 <button class="primary wide-button" onclick="finishSet()">CONCLUIR SÉRIE</button>
 <div class="workout-actions"><button onclick="move(-1)" ${idx===0?'disabled':''}>Anterior</button><button onclick="skipExercise()">Pular exercício</button><button onclick="overview()">Ver ficha</button><button onclick="chooseAlternative()" ${entry.sets.some(valid)?'disabled':''}>Substituir</button></div>
 ${entry.sets.some(valid)?'<small>Substituição disponível antes de registrar a primeira série, para não misturar cargas.</small>':''}</section>`;
 $('easy').checked=(entry.drafts[si]||entry.sets[si])?.easy===true;
 function saveRow(j){
  let v={kg:$('kg'+j).value,rep:$('rep'+j).value,easy:j===si?$('easy').checked:(entry.drafts[j]||entry.sets[j])?.easy===true};
  entry.drafts[j]=v;
  if(valid(entry.sets[j])&&valid(v)&&$('kg'+j).checkValidity()&&$('rep'+j).checkValidity())entry.sets[j]=v;
  persist();
 }
 for(let j=0;j<count();j++)for(let field of ['kg','rep'])$(field+j).addEventListener('input',()=>saveRow(j));
 $('easy').addEventListener('input',()=>saveRow(si));
}
function selectSeries(j){si=j;exercise()}
function go(i){let s=current();if(!s)return home();idx=i;if(idx>=s.entries.length){si=0;return treadmill()}si=firstMissing(s.entries[idx]);exercise()}
function move(n){go(Math.max(0,idx+n))}
function skipExercise(){let s=current(),e=s.entries[idx];if(!complete(e))e.skipped=true;persist();go(idx+1)}
function finishSet(){
 let kg=$('kg'+si),rep=$('rep'+si),s=current(),entry=s.entries[idx];
 if(!kg.checkValidity()||!rep.checkValidity()||!valid({kg:kg.value,rep:rep.value}))return alert('Informe a carga e as repetições realizadas.');
 entry.sets[si]={kg:kg.value,rep:rep.value,easy:$('easy').checked};delete entry.drafts[si];entry.skipped=false;
 saveCursor(s,{idx,si,restUntil:Date.now()+120000});
 try{audio??=new AudioContext();audio.resume()}catch{}
 resumeRest();
}
function resumeRest(){
 let s=current(),c=s.cursor;idx=c.idx;si=c.si;
 if(c.restUntil<=Date.now())return afterRest();
 clock(c.restUntil,'Descanso',afterRest,`${esc(exerciseById(s.entries[idx].id).name)} • série ${si+1} de ${count()}`);
}
function afterRest(){
 const s=current(),c=s.cursor;
 if(!c?.restUntil)return;
 idx=c.idx;si=c.si;const entry=s.entries[idx];
 if(complete(entry)){go(idx+1);return}
 const next=Array.from({length:count()},(_,j)=>j).find(j=>j>si&&!valid(entry.sets[j]));
 si=next??firstMissing(entry);exercise();
}
function chooseAlternative(){
 stop();let s=current(),entry=s.entries[idx];if(entry.sets.some(valid))return exercise();
 let profile={equipment:s.equipment}, options=alternates(entry.original,profile).filter(e=>e.id!==entry.id);
 if(entry.id!==entry.original&&available(exerciseById(entry.original),profile))options.unshift(exerciseById(entry.original));
 app.innerHTML=`<section><h2>Substituir exercício</h2><p>${esc(exerciseById(entry.id).name)}</p><p>Alternativas com padrão de movimento semelhante e equipamentos cadastrados. A carga anterior não será transferida.</p>${options.length?options.map(e=>`<div class="workout-row"><div><b>${esc(e.name)}</b><small>${esc(e.equipment.map(k=>EQUIPMENT[k]).join(' / '))}</small></div><button onclick="applyAlternative('${e.id}')">Escolher</button></div>`).join(''):'<p>Não há substituto equivalente cadastrado para este exercício. Você pode pulá-lo e seguir a ficha.</p>'}<button onclick="exercise()">Voltar</button></section>`;
}
function applyAlternative(id){
 let s=current(),entry=s.entries[idx],profile={equipment:s.equipment};
 if(entry.sets.some(valid)||!([entry.original,...alternates(entry.original,profile).map(x=>x.id)].includes(id))||!available(exerciseById(id),profile))return;
 entry.id=id;entry.sets=[];entry.drafts={};entry.skipped=false;si=0;persist();exercise();
}
function overview(readOnly=false){
 stop();const s=current();if(!s)return home();idx=s.cursor?.idx??idx;
 app.innerHTML=`<section><h2>${readOnly?'Treino registrado':'Andamento do treino'}</h2><p>${esc(s.locationName)} • ${esc(s.date)} • Treino ${letters[s.day]}</p><p>${completed(s)} de ${s.entries.length} concluídos • ${s.entries.filter(e=>e.skipped&&!complete(e)).length} pulados</p>
 <div class="workout-list">${s.entries.map((e,i)=>{let [a,label,cls]=status(e,i);return `<div class="workout-row"><span class="status-${cls}">${a}</span><div><b>${i+1}. ${esc(exerciseById(e.id).name)}</b><small>${label} • ${e.sets.filter(valid).length}/${count()} séries</small>${e.id!==e.original?'<small>Substituído</small>':''}</div>${readOnly?'':`<button onclick="jump(${i})">Abrir</button>`}</div>`}).join('')}</div>
 ${readOnly?`<p>Esteira: ${esc(s.minutes)} min</p><button onclick="reopen()">Corrigir ou continuar treino</button><button onclick="home()">Voltar</button>`:`<button class="primary" onclick="start()">Continuar de onde parei</button><button onclick="jump(${s.entries.length})">Ir para a esteira / encerramento</button>`}</section>`;
}
function jump(i){
 let s=current();if(s.cursor?.restUntil&&!confirm('Encerrar o descanso e trocar de exercício?'))return;
 go(i);
}
function reopen(){let s=current();s.finished=false;s.done=false;s.cursor={idx:s.entries.length,si:0};saveCursor(s,s.cursor);overview()}
function clock(until,title,next,context=''){
 stop();deadline=until;
 app.innerHTML=`<section><h2>${esc(title)}</h2>${context?`<p class="rest-context">${context}</p>`:''}<div class="big" id="clock" role="timer"></div><button class="primary" id="next">${title==='Descanso'?'Continuar agora':'Encerrar cronômetro'}</button></section>`;
 let finished=false;
 function finish(sound){if(finished)return;finished=true;stop();if(sound){try{navigator.vibrate?.([300,100,300])}catch{};apito(title==='Descanso'?'descanso':'fim-esteira')}next();}
 $('next').onclick=()=>finish(false);
 function tick(){let n=Math.max(0,Math.ceil((deadline-Date.now())/1000));if(!$('clock'))return stop();$('clock').textContent=Math.floor(n/60)+':'+String(n%60).padStart(2,'0');if(n===0)finish(true)}
 interval=setInterval(tick,250);tick();
}
function treadmill(){
 stop();let s=current();if(!s)return home();idx=s.entries.length;si=0;
 if(s.cursor?.cardioUntil){
  let end=s.cursor.cardioUntil;
  return clock(end,'Esteira',()=>{s.minutes=String(Math.max(0,Math.min(40,Math.floor((Date.now()-(end-2400000))/60000))));saveCursor(s,{idx,si});treadmill()},'Meta de 40 minutos. Respeite seu nível de esforço.');
 }
 saveCursor(s,{idx,si});
 const missing=s.entries.map((e,i)=>({e,i})).filter(x=>!complete(x.e));
 let guidance=week()<=4?'Caminhada leve; comece com menos tempo se necessário.':day===1?'Caminhada com ritmo confortável, alternando intensidades somente se estiver adaptado e tolerar bem.':day===2?'Caminhada em ritmo confortável; inclinação gradual somente se tolerada.':'5 min leves, caminhada moderada conforme tolerância e 5 min leves.';
 app.innerHTML=`<section><h2>Esteira e encerramento</h2><p>${completed(s)} de ${s.entries.length} exercícios concluídos.</p>
 ${missing.length?`<details><summary>${missing.length} exercícios pulados ou pendentes</summary>${missing.map(({e,i})=>`<div class="workout-row"><div>${esc(exerciseById(e.id).name)}<small>${e.skipped?'Pulado':'Pendente'} • ${e.sets.filter(valid).length}/3 séries</small></div><button onclick="go(${i})">Retomar</button></div>`).join('')}</details>`:'<p class="status-done">✓ Musculação concluída</p>'}
 ${s.equipment.includes('treadmill')?`<p>${guidance}</p><button onclick="startCardio()">Iniciar 40 minutos</button>`:'<p>Esteira não cadastrada neste local.</p>'}
 <label>Minutos realizados <input id="minutes" type="number" min="0" max="120" value="${esc(s.minutes)}" oninput="recordMinutes()"></label>
 <button class="primary wide-button" onclick="end()">ENCERRAR TREINO</button><button onclick="overview()">Ver ficha e exercícios pulados</button></section>`;
}
function recordMinutes(){let m=$('minutes');if(m.checkValidity()){current().minutes=m.value;persist()}}
function startCardio(){let s=current();saveCursor(s,{idx:s.entries.length,si:0,cardioUntil:Date.now()+2400000});apito('inicio-esteira');treadmill()}
function end(){
 let m=$('minutes'),s=current();if(m.value===''||!m.checkValidity())return alert('Informe os minutos realizados (0 se não fez).');
 const all=s.entries.every(complete);if(!all&&!confirm('Há exercícios pulados ou pendentes. Encerrar como treino parcial?'))return;
 s.minutes=m.value;s.done=all;s.finished=true;delete s.cursor;delete db.activeTraining;persist();alert(s.done?'Treino registrado!':'Treino parcial registrado.');home();
}
function historyView(){
 stop();app.innerHTML='<section><h2>Histórico</h2>'+(!Object.keys(db.sessions).length?'<p>Nenhum treino registrado neste novo ciclo.</p>':'')+Object.values(db.sessions).sort((a,b)=>b.date.localeCompare(a.date)).map(s=>`<details><summary>${esc(s.date)} • ${names[s.day]} • ${esc(s.locationName)} • ${s.finished?(s.done?'Concluído':'Parcial'):'Em andamento'}</summary>${s.entries.map(e=>{let ex=exerciseById(e.id),a=e.sets.filter(valid);return a.length||e.skipped?`<p>${esc(ex.name)}${e.skipped?' (pulado)':''}: ${a.length?a.map(v=>esc(v.kg)+' '+esc(ex.load)+' × '+esc(v.rep)).join(' / '):'sem séries'}${ex.side?' por lado':''}</p>`:''}).join('')}<p>Esteira: ${esc(s.minutes||'—')} min</p></details>`).join('')+'</section>';
}
function settings(){
 stop();app.innerHTML=`<section><h2>Configurações</h2><label>Início do programa <input type="date" value="${esc(db.start||today())}" onchange="db.start=this.value;persist()"></label>
 <h3>Local de treinamento</h3><label>Local para os próximos treinos <select id="locSelect" onchange="selectLocation(this.value)">${Object.entries(db.locations).map(([id,l])=>`<option value="${esc(id)}" ${id===db.selectedLocation?'selected':''}>${esc(l.name)}</option>`).join('')}</select></label>
 <button onclick="editLocation(db.selectedLocation)">Editar equipamentos e fichas</button><button onclick="editLocation(null)">Cadastrar outro local</button>
 <h3>Vídeos e backup</h3><button onclick="videos()">Cadastrar vídeos</button><button onclick="backup()">Exportar backup</button>
 ${localStorage.getItem('treino-v141-backup')?'<button onclick="backupLegacy()">Exportar backup anterior à V1.5</button>':''}
 <label>Restaurar backup <input type="file" accept="application/json" onchange="restore(this)"></label><p>Dados armazenados neste navegador. Exporte o backup antes de trocar de dispositivo ou limpar os dados do site.</p></section>`;
}
function selectLocation(id){if(db.locations[id]){db.selectedLocation=id;persist();settings()}}
function editLocation(id){
 stop();const loc=id?db.locations[id]:defaultLocation(),name=id?loc.name:'';
 app.innerHTML=`<section><h2>${id?'Editar local':'Cadastrar local'}</h2><label>Nome <input id="locName" style="width:100%" value="${esc(name)}" placeholder="Nome da academia / cidade"></label>
 <p>Marque somente os equipamentos que existem neste local. Escolha alternativas para os exercícios incompatíveis, ou omita-os da ficha. Os treinos já iniciados mantêm suas próprias fichas.</p>
 <div class="equipment-grid">${Object.entries(EQUIPMENT).map(([k,n])=>`<label><input type="checkbox" data-equip="${k}" ${loc.equipment.includes(k)?'checked':''}>${esc(n)}</label>`).join('')}</div>
 ${BASE_PLANS.map((p,d)=>`<details ${d===0?'open':''}><summary>Ficha ${letters[d]} — ${names[d]}</summary>${p.map((base,i)=>`<label>${i+1}. ${esc(exerciseById(base).name)}<select class="exercise-select" data-base="${base}" data-day="${d}" data-pos="${i}"></select></label>`).join('')}</details>`).join('')}
 <button class="primary" id="saveLoc">Salvar local e fichas</button><button onclick="settings()">Cancelar</button></section>`;
 const selects=[...document.querySelectorAll('[data-base]')],equipInputs=[...document.querySelectorAll('[data-equip]')];
 function equipment(){return equipInputs.filter(x=>x.checked).map(x=>x.dataset.equip)}
 function populate(initial=false){
  const profile={equipment:equipment()};
  for(let el of selects){
   let base=el.dataset.base,d=+el.dataset.day,i=+el.dataset.pos;
   let stored=loc.slots?.[d]?.[i]??(loc.slots?'':loc.plans[d][i]||'');
   let old=initial?stored:el.value,allowed=[exerciseById(base),...alternates(base,profile)].filter(e=>available(e,profile));
   el.innerHTML='<option value="!">Selecione uma opção</option><option value="">Omitir exercício</option>'+allowed.map(e=>`<option value="${e.id}">${esc(e.name)}</option>`).join('');
   el.value=old===''?'':allowed.some(e=>e.id===old)?old:'!';
  }
 }
 populate(true);equipInputs.forEach(el=>el.addEventListener('change',()=>populate()));
 $('saveLoc').onclick=()=>{
  const label=$('locName').value.trim();if(!label)return alert('Informe o nome do local.');
  if(selects.some(x=>x.value==='!'))return alert('Escolha uma alternativa ou omita explicitamente os exercícios incompatíveis.');
  let slots=BASE_PLANS.map((p,d)=>p.map((_,i)=>selects.find(x=>+x.dataset.day===d&&+x.dataset.pos===i).value));
  let plans=slots.map(a=>a.filter(Boolean));if(plans.some(a=>!a.length))return alert('Cada ficha precisa ter pelo menos um exercício.');
  let newId=id||'loc-'+Date.now().toString(36);db.locations[newId]={name:label,equipment:equipment(),plans,slots};db.selectedLocation=newId;persist();settings();
 };
}
function downloadData(data,name){let a=document.createElement('a');let url=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function backup(){downloadData(JSON.stringify(db),'treino-backup.json')}
function backupLegacy(){let old=localStorage.getItem('treino-v141-backup');if(old)downloadData(old,'treino-backup-v141.json')}
async function restore(el){
 try{let x=JSON.parse(await el.files[0].text());if(!x.sessions||typeof x.sessions!=='object'||Array.isArray(x.sessions)||!Array.isArray(x.measures))throw 0;
 if(confirm(x.trainingSchema===SCHEMA?'Substituir registros atuais?':'Backup de versão anterior: restaurar demais registros e iniciar novas fichas, sem importar cargas antigas?')){
  let next=migrate(x);
  localStorage.setItem(STORAGE,JSON.stringify(next));db=next;home();
 }
 }catch{alert('Backup inválido ou não foi possível salvar. Os registros atuais foram mantidos.')}
}
function evolution(){stop();app.innerHTML=`<section><h2>Minha evolução</h2><div class="form-row"><label>Peso (kg) <input id="weight" type="number" min="1" step=".1"></label><label>Abdômen (cm) <input id="waist" type="number" min="1" step=".1"></label><button onclick="measure()">Registrar medidas</button></div><canvas id="chart" width="600" height="220"></canvas>${db.measures.map(x=>'<p>'+esc(x.date)+' • '+esc(x.weight||'—')+' kg • '+esc(x.waist||'—')+' cm</p>').join('')}</section>`;let a=db.measures.filter(x=>x.weight>0),c=$('chart').getContext('2d');c.fillStyle='#fff';c.font='18px sans-serif';c.fillText('Peso corporal (kg)',10,22);if(a.length){let lo=Math.min(...a.map(x=>x.weight))-1,hi=Math.max(...a.map(x=>x.weight))+1;c.strokeStyle='#77d7ad';c.beginPath();a.forEach((x,i)=>{let px=35+i*530/Math.max(1,a.length-1),py=190-(x.weight-lo)/(hi-lo)*140;i?c.lineTo(px,py):c.moveTo(px,py);c.fillText(x.weight,px-10,py-8)});c.stroke()}}function measure(){let w=$('weight'),a=$('waist');if(!w.checkValidity()||!a.checkValidity()||(!w.value&&!a.value))return;db.measures.push({date:today(),weight:+w.value,waist:+a.value});persist();evolution()}async function apito(tipo){
 try{
  const ctx=audio||(audio=new AudioContext());
  await ctx.resume();
  const dur=tipo==='fim-esteira'?.65:.22;
  const qtd=tipo==='descanso'?3:tipo==='fim-esteira'?2:1;
  for(let i=0;i<qtd;i++){
   const t=ctx.currentTime+.03+i*(dur+.16);
   const g=ctx.createGain();
   g.connect(ctx.destination);
   g.gain.setValueAtTime(.001,t);
   g.gain.linearRampToValueAtTime(.18,t+.025);
   g.gain.setValueAtTime(.18,t+dur-.03);
   g.gain.linearRampToValueAtTime(.001,t+dur);
   [2450,3100].forEach(f=>{
    const o=ctx.createOscillator();
    o.type='sine';
    o.frequency.value=f;
    o.connect(g);
    o.start(t);
    o.stop(t+dur);
   });
  }
 }catch{}
}

if(activeSession())resumeActive();else home();
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
