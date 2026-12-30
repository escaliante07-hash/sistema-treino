// V1.5.1 — exercícios identificados pelo equipamento e padrão, nunca pela posição na ficha.
// IDs estáveis: não reutilizar um ID para outro movimento/equipamento.
const EQUIPMENT = {
  db:'Halteres', bench:'Banco reto', cable:'Crossover / polias reguláveis',
  lat:'Puxador vertical', fly:'Voador peitoral e dorsal', legs:'Cadeira extensora e flexora',
  hips:'Cadeira adutora e abdutora', ez:'Barra W e anilhas', rope:'Corda para polia',
  handle:'Pegadores de polia', bar:'Barra de polia', treadmill:'Esteira'
};
const MW='https://musclewiki.com/';
const EXERCISES={};
function add(id,name,group,pattern,equipment,range,guide,slug,load='kg',side=false) {
  EXERCISES[id]={id,name,group,pattern,equipment,range,guide,video:slug?MW+slug:'',load,side};
}
add('db-bench','Supino reto com halteres','Peitoral','press',['db','bench'],'10–12','Deitado no banco reto, pés firmes; empurre os halteres acima do peito e desça com controle, sem forçar os ombros.','exercise/dumbbell-bench-press','kg por halter');
add('cable-press','Supino em pé unilateral na polia','Peitoral','press',['cable','handle'],'10–12','Polia na altura do peito, base afastada; empurre para frente sem girar o tronco.','exercise/cable-standing-single-arm-chest-press','kg',true);
add('db-floor','Supino com halteres no chão','Peitoral','press',['db'],'10–12','Deitado no chão, joelhos flexionados; desça até os braços tocarem suavemente o chão e retorne.','pt-br/exercise/dumbbell-floor-press','kg por halter');
add('cable-low-fly','Crossover de baixo para cima','Peitoral','fly-up',['cable','handle'],'12–15','Polias baixas; aproxime as mãos à frente do peito em trajetória ascendente com cotovelos levemente flexionados.','exercise/cable-standing-incline-chest-fly');
add('pec-deck','Voador peitoral','Peitoral','fly',['fly'],'12–15','Ajuste o banco; aproxime os braços à frente sem elevar os ombros ou forçar a amplitude.','exercise/machine-pec-fly');
add('cable-fly','Crucifixo unilateral na polia','Peitoral','fly',['cable','handle'],'12–15','Polia à altura do peito; aproxime o braço à frente em arco suave, sem girar o tronco.','exercise/cable-standing-single-arm-chest-fly','kg',true);
add('lat-pull','Puxada frontal aberta','Costas','vertical-pull',['lat','bar'],'10–12','Palmas à frente; puxe em direção à parte alta do peito, sem balançar o tronco.','pt-br/exercise/machine-pulldown');
add('lat-narrow','Puxada frontal com pegada estreita','Costas','vertical-pull',['lat','bar'],'10–12','Use pegada mais estreita na barra; puxe à frente do peito, sem jogar o tronco para trás.','exercise/narrow-pulldown');
add('rope-pullover','Pullover com corda na polia','Costas','shoulder-extension',['cable','rope'],'12–15','Com cotovelos semiflexionados, leve a corda em direção às coxas e retorne lentamente.','exercise/cable-rope-pullover');
add('db-row','Remada unilateral com halter','Costas','row',['db','bench'],'10–12','Apoie uma mão e, se confortável, um joelho no banco reto; puxe o halter junto ao tronco sem girar.','exercise/dumbbell-single-arm-row','kg por halter',true);
add('cable-row','Remada em pé na polia com barra','Costas','row',['cable','bar'],'10–12','Polia na altura do abdômen; pés firmes, puxe a barra ao tronco e retorne sem balanço.','pt-br/exercise/cable-row-bar-standing-row');
add('goblet','Agachamento goblet com halter','Pernas','squat',['db'],'10–12','Segure o halter junto ao peito; flexione quadris e joelhos na amplitude confortável, mantendo pés firmes.','exercise/dumbbell-goblet-squat','kg do halter');
add('split-squat','Agachamento com base dividida','Pernas','squat',['db'],'10–12','Posicione um pé à frente e outro atrás; desça verticalmente com controle. Use apoio para equilíbrio se necessário.','exercise/dumbbell-split-squat','kg por halter',true);
add('leg-extension','Cadeira extensora','Pernas','knee-extension',['legs'],'12–15','Alinhe o joelho ao eixo da cadeira; estenda e retorne com controle, sem travar os joelhos.','pt-br/exercise/machine-leg-extension');
add('leg-curl','Cadeira flexora','Pernas','knee-flexion',['legs'],'12–15','Ajuste os rolos e mantenha as costas apoiadas; flexione os joelhos e volte lentamente.','exercise/seated-leg-curl');
add('db-rdl','Stiff com halteres','Pernas','hinge',['db'],'10–12','Leve o quadril para trás, com joelhos levemente flexionados e coluna neutra; retorne sem hiperestender.','exercise/dumbbell-romanian-deadlift','kg por halter');
add('hip-abduction','Cadeira abdutora','Pernas','hip-abduction',['hips'],'12–15','Regule os apoios do lado externo dos joelhos; abra as pernas sem impulso e retorne com controle.','exercise/machine-hip-abduction');
add('hip-adduction','Cadeira adutora','Pernas','hip-adduction',['hips'],'12–15','Regule os apoios na face interna das coxas; aproxime as pernas sem impulso, volte lentamente.','pt-br/exercise/machine-hip-adduction?model=f');
add('db-calf','Panturrilha em pé com halteres','Pernas','calf',['db'],'12–15','Em piso estável, eleve os calcanhares e desça lentamente. Use apoio estável se necessário.','exercise/dumbbell-calf-raise?model=f','kg por halter');
add('db-shoulder','Desenvolvimento unilateral com halter','Ombros e trapézio','overhead',['db'],'10–12','Com base firme e abdômen estável, eleve um halter acima da cabeça sem arquear a lombar.','exercise/dumbbell-single-arm-neutral-overhead-press','kg por halter',true);
add('db-lateral','Elevação lateral com halteres','Ombros e trapézio','lateral',['db'],'12–15','Eleve os halteres lateralmente até uma altura confortável próxima aos ombros; desça sem impulso.','exercise/dumbbell-lateral-raise','kg por halter');
add('cable-lateral','Elevação lateral unilateral na polia','Ombros e trapézio','lateral',['cable','handle'],'12–15','Polia baixa; eleve o braço lateralmente sem inclinar o tronco e retorne com controle.','pt-br/exercise/cable-low-single-arm-lateral-raise?model=m','kg',true);
add('reverse-fly','Voador dorsal (crucifixo inverso)','Ombros e trapézio','rear-delts',['fly'],'12–15','Ajuste a máquina para o modo dorsal, peito apoiado; abra os braços para trás mantendo cotovelos semiflexionados.','exercise/machine-reverse-fly?model=f');
add('face-pull','Face pull com corda','Ombros e trapézio','rear-delts',['cable','rope'],'12–15','Polia à altura do rosto; puxe as pontas da corda em direção ao rosto sem balançar o tronco.','pt-br/exercise/machine-face-pulls?model=f');
add('db-shrug','Encolhimento com halteres','Ombros e trapézio','shrug',['db'],'10–12','Eleve os ombros verticalmente e desça lentamente, sem girar os ombros.','exercise/dumbbell-shrug','kg por halter');
add('ez-curl','Rosca direta com barra W','Bíceps e tríceps','biceps',['ez'],'10–12','Flexione os cotovelos próximos ao tronco sem balançar; registre a carga total da barra e anilhas.','exercise/ez-bar-close-grip-curl','kg total');
add('db-curl','Rosca alternada com halteres','Bíceps e tríceps','biceps',['db'],'10–12','Flexione um cotovelo por vez, mantendo o tronco estável e descendo devagar.','exercise/dumbbell-curl?model=f','kg por halter',true);
add('db-hammer','Rosca martelo com halteres','Bíceps e tríceps','biceps',['db'],'10–12','Palmas voltadas uma para outra; flexione os cotovelos sem mover o tronco.','pt-br/exercise/dumbbell-hammer-curl','kg por halter');
add('cable-curl','Rosca direta na polia','Bíceps e tríceps','biceps',['cable','bar'],'10–12','Polia baixa; flexione os cotovelos junto ao corpo, sem inclinar o tronco.','pt-br/exercise/cable-bar-curl');
add('rope-pushdown','Tríceps corda na polia','Bíceps e tríceps','triceps',['cable','rope'],'12–15','Cotovelos próximos ao tronco; estenda os braços para baixo e retorne sem mover os ombros.','pt-br/exercise/cable-rope-pushdown?model=f');
add('rope-overhead','Tríceps francês com corda na polia','Bíceps e tríceps','triceps',['cable','rope'],'12–15','Com braços elevados em posição confortável, estenda os cotovelos sem arquear a lombar.','exercise/cable-rope-overhead-tricep-extension?model=m');
const LEGACY_BASE_PLANS=[
 ['db-bench','cable-low-fly','pec-deck','lat-pull','db-row','goblet','leg-curl','hip-abduction','db-shoulder','db-lateral','ez-curl','rope-pushdown'],
 ['lat-pull','cable-row','rope-pullover','db-rdl','leg-extension','hip-adduction','db-bench','cable-fly','reverse-fly','db-shrug','db-hammer','rope-overhead'],
 ['goblet','leg-extension','leg-curl','db-calf','db-bench','cable-low-fly','lat-narrow','db-row','face-pull','cable-lateral','cable-curl','rope-pushdown']
];
// Ordem descendente: ombros/trapézio, tronco, braços, pernas.
// Mantém a prioridade relativa de peitoral/costas e os exercícios de cada grupo.
const GROUP_ORDER={'Ombros e trapézio':0,'Peitoral':1,'Costas':1,'Bíceps e tríceps':2,'Pernas':3};
function exerciseRank(id){return GROUP_ORDER[EXERCISES[id]?.group]??4}
function orderPlan(plan){return [...plan].sort((a,b)=>exerciseRank(a)-exerciseRank(b))}
const PLAN_PERMUTATIONS=LEGACY_BASE_PLANS.map(plan=>plan.map((_,i)=>i).sort((a,b)=>exerciseRank(plan[a])-exerciseRank(plan[b])));
const BASE_PLANS=LEGACY_BASE_PLANS.map((plan,d)=>PLAN_PERMUTATIONS[d].map(i=>plan[i]));
const DEFAULT_LOCATION='vila-velha';
const defaultLocation=()=>({name:'Vila Velha — ES',equipment:Object.keys(EQUIPMENT),plans:BASE_PLANS.map(p=>[...p])});
const exerciseById=id=>EXERCISES[id];
function available(ex,location){return ex.equipment.every(e=>location.equipment.includes(e))}
function alternates(id,location){
 const ex=exerciseById(id);
 // A mesma ação muscular; cruzamentos de regiões do peitoral apenas como alternativa aproximada.
 const patterns=ex.pattern==='fly-up'?['fly-up','fly']:ex.pattern==='fly'?['fly','fly-up']:[ex.pattern];
 return Object.values(EXERCISES).filter(x=>x.id!==id&&patterns.includes(x.pattern)&&available(x,location));
}
