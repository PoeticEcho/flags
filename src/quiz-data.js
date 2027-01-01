import {capitalQuizRoster as roster,capitalPoints,countryByCode,explorationRoster,explorationPoints} from './data.js';
import {learningData} from './learning-data.js';
import {storyQuestions} from './story-questions.js';
import {antarcticQuestions} from './polar-data.js';
import {TRICK_VARIANT_HINTS} from './flag-trick-variants.js';
export const capitalName=(country,language)=>country?.quizKind==='knowledge'?(language==='ko'?'없음':'None'):country?(language==='ko'?country.capitalKo:country.capital):'';
export const capitalRole=(country,language)=>country?.capitalRole?.[language]||(language==='ko'?'수도':'Capital');
// Only show a named flag when the question already identifies the place.
export function showCountryFlag(type, code, status) {
 return code !== 'AQ' && (['story', 'word', 'map', 'continent'].includes(type)
   || (status === 'correct' && ['true-flag', 'flag'].includes(type)));
}

export function capitalQuestion(country, language, onMap = false) {
 if(country.quizKind==='knowledge')return language==='ko'?'남극을 알아볼까요?':'Shall we explore Antarctica?';
 const name=language==='ko'?country.nameKo:country.name,role=capitalRole(country,language);
 if(onMap)return language==='ko'?`${name}의 ${role}를 지도에서 찾아볼까요?`:`Can you find the ${role.toLowerCase()} of ${name} on the map?`;
 return language==='ko'?`${name}의 ${role}는 어디일까요?`:`What is the ${role.toLowerCase()} of ${name}?`;
}
export const quizContinent=country=>country.region==='Americas'?(country.subregion==='South America'?'SouthAmerica':'NorthAmerica'):country.region;
function shuffle(items,random){const result=[...items];for(let i=result.length-1;i>0;i--){const j=Math.min(i,Math.floor(random()*(i+1)));[result[i],result[j]]=[result[j],result[i]];}return result;}
// One question snapshot supplies both the names and the geographic pins.
export function capitalQuizOptions(code,random=Math.random){
 const country=roster.find(c=>c.code===code);if(!country)return [];
 const candidates=shuffle(roster.filter(c=>c.code!==code&&c.capital!==country.capital&&quizContinent(c)===quizContinent(country)),random);
 let choices;
 for(let i=0;i<candidates.length&&!choices;i++)for(let j=i+1;j<candidates.length;j++){
  const triple=[country,candidates[i],candidates[j]];
  if(new Set(triple.map(c=>c.capital)).size!==3)continue;
  if(quizCitySeparation(triple.map(c=>({coordinates:capitalPoints[c.code].coordinates})))>=48){choices=triple;break;}
 }
 // Every roster continent has well-separated triples; retain a safe fallback.
 choices??=[country,...candidates.slice(0,2)];
 return shuffle(choices,random).map(c=>({id:c.code,code:c.code,answer:c.capital,nameKo:c.capitalKo,name:c.capital,coordinates:capitalPoints[c.code].coordinates,correct:c.code===code}));
}
export function quizCitySeparation(options){
 const points=quizMapFrame(options).coordinates.map(([x,y])=>[x,180/Math.PI*Math.log(Math.tan(Math.PI/4+y*Math.PI/360))]);
 const width=Math.max(...points.map(p=>p[0]))-Math.min(...points.map(p=>p[0])),height=Math.max(...points.map(p=>p[1]))-Math.min(...points.map(p=>p[1]));
 const scale=Math.min(width?220/width:Infinity,height?100/height:Infinity);
 return Math.min(...points.flatMap((p,i)=>points.slice(i+1).map(q=>Math.hypot(p[0]-q[0],p[1]-q[1])*scale)));
}
export const wordQuizOptions=capitalQuizOptions;
export const mapQuizOptions=capitalQuizOptions;
export function wrongCapitalHint(option,language){
 if(option?.hint)return option.hint[language];
 const country=roster.find(c=>c.code===option?.code);if(!country)return '';
 return language==='ko'?`${country.nameKo}의 ${capitalRole(country,language)} · ${option.nameKo}`:`${option.name} is the ${capitalRole(country,language).toLowerCase()} of ${country.name}.`;
}
// Unwrap around the largest empty longitude gap, keeping Pacific cities together.
export function quizMapFrame(options){
 if(!options.length||options.some(option=>!option.coordinates?.every(Number.isFinite)))return null;
 const xs=options.map(o=>(o.coordinates[0]+360)%360).sort((a,b)=>a-b);
 let gap=-1,start=xs[0];xs.forEach((x,i)=>{const next=xs[(i+1)%xs.length]+(i===xs.length-1?360:0);if(next-x>gap){gap=next-x;start=next%360;}});
 let coordinates=options.map(o=>{let x=(o.coordinates[0]+360)%360;if(x<start)x+=360;return [x,o.coordinates[1]];});
 const shift=Math.round((Math.min(...coordinates.map(p=>p[0]))+Math.max(...coordinates.map(p=>p[0])))/2/360)*360;
 coordinates=coordinates.map(([x,y])=>[x-shift,y]);
 return {coordinates,bounds:[[Math.min(...coordinates.map(p=>p[0])),Math.min(...coordinates.map(p=>p[1]))],[Math.max(...coordinates.map(p=>p[0])),Math.max(...coordinates.map(p=>p[1]))]],wrapped:coordinates.some(p=>p[0]<-180||p[0]>180)};
}
export const generatedLocationOptions=Object.fromEntries(roster.map(c=>[c.code,mapQuizOptions(c.code)]));
export function flagQuizOptions(code,random=Math.random){
 const country=roster.find(c=>c.code===code);if(!country)return [];
 const sameContinent=shuffle(roster.filter(c=>c.code!==code&&quizContinent(c)===quizContinent(country)),random);
 const choices=shuffle([country,...sameContinent.slice(0,3)],random);
 return choices.map(c=>({
  id:c.code,
  code:c.code,
  answer:c.name,
  nameKo:c.nameKo,
  name:c.name,
  coordinates:capitalPoints[c.code]?.coordinates,
  correct:c.code===code,
  hint:{ko:`${c.nameKo}의 ${capitalRole(c,'ko')} · ${c.capitalKo}`,en:`${capitalRole(c,'en')} of ${c.name} · ${c.capital}`}
 }));
}
export function trueFlagRealOptions(code,random=Math.random){
 const country=roster.find(c=>c.code===code);if(!country)return [];
 const sameContinent=shuffle(roster.filter(c=>c.code!==code&&quizContinent(c)===quizContinent(country)),random);
 const otherContinent=shuffle(roster.filter(c=>c.code!==code&&quizContinent(c)!==quizContinent(country)),random);
 const distractors=[...sameContinent.slice(0,3),...otherContinent.slice(0,2)];
 if(distractors.length<5){
  for(const c of sameContinent.slice(3)){if(distractors.length>=5)break;distractors.push(c);}
 }
 return shuffle([country,...distractors.slice(0,5)],random).map(c=>({
  id:c.code,
  code:c.code,
  variantType:'real',
  answer:c.name,
  nameKo:c.nameKo,
  name:c.name,
  coordinates:capitalPoints[c.code]?.coordinates,
  correct:c.code===code,
  badge:{ko:'#유형1 다른 나라 국기',en:'Other country flag'},
  hint:{ko:`이 국기는 ${c.nameKo}의 국기예요! (${capitalRole(c,'ko')} · ${c.capitalKo})`,en:`This is the flag of ${c.name}! (${capitalRole(c,'en')} · ${c.capital})`}
 }));
}
export function trueFlagTrickOptions(code,random=Math.random){
 const country=roster.find(c=>c.code===code);if(!country)return [];
 const slots=[
  {id:`${code}-true`,code,variantType:'true',answer:country.name,nameKo:country.nameKo,name:country.name,correct:true},
  ...['type2','type3','type4','type5','type6'].map(t=>({
   id:`${code}-${t}`,
   code,
   variantType:t,
   answer:`${country.name} (${t})`,
   nameKo:TRICK_VARIANT_HINTS[t].badge.ko,
   name:TRICK_VARIANT_HINTS[t].badge.en,
   correct:false,
   badge:TRICK_VARIANT_HINTS[t].badge,
   hint:TRICK_VARIANT_HINTS[t].hint
  }))
 ];
 return shuffle(slots,random);
}
function storyQuiz(code,index,random) {
 const rows = storyQuestions[code];
 const {prompt,answers,storyNumber=index+1,explanation} = rows[index];
 const {facts,sources} = learningData[code];
 const id = `${code}-story-${index+1}`;
 const hint = storyNumber
   ? facts[storyNumber-1]
   : {ko:'탐험 카드의 키워드를 떠올려 보세요!',en:'Think of the explorer words on the card!'};
 const options = answers.map(({ko,en},i)=>({
  id:`${id}-${i}`, nameKo:ko, name:en, correct:i===0, hint
 }));
 return {id,type:'story',code,index,total:rows.length,prompt,storyNumber,explanation:explanation??facts[storyNumber-1],sources,
         options:shuffle(options,random)};
}

const continents = {
 Asia:['아시아','Asia'], Europe:['유럽','Europe'], Africa:['아프리카','Africa'],
 NorthAmerica:['북아메리카','North America'], SouthAmerica:['남아메리카','South America'],
 Oceania:['오세아니아','Oceania'], Antarctica:['남극 대륙','Antarctica']
};

// The study groups use one region per destination. Avoid offering a second
// defensible answer for places spanning continents or political boundaries.
const otherRegions = {
 RU:'Asia', TR:'Europe', KZ:'Europe', AZ:'Europe', GE:'Europe', AM:'Europe',
 CY:'Asia', EG:'Asia', ID:'Oceania', GL:'Europe', PA:'SouthAmerica',
 CO:'NorthAmerica', US:'Oceania', ES:'Africa', FR:'SouthAmerica'
};
function continentQuiz(code,random){
 const place=countryByCode.get(code);
 const correct=quizContinent(place);
 const choices=shuffle(Object.keys(continents).filter(id=>id!==correct && id!==otherRegions[code]),random);
 const prompt=code==='AQ'
  ? {ko:'세종과학기지는 어느 대륙을 연구하는 기지일까요?',en:'Which continent does King Sejong Station study?'}
  : {ko:`탐험 지도에서 ${place.nameKo}의 대륙은 어디일까요?`,en:`Which continent is ${place.name} grouped with on our map?`};
 const [ko,en]=continents[correct];
 return {
  type:'continent',prompt,
  explanation:code==='AQ'
   ? {ko:'세종과학기지는 남극 킹조지섬에 있어요.',en:'King Sejong Station is on King George Island in Antarctica.'}
   : code==='GL'
    ? {ko:'그린란드는 덴마크 왕국의 자치 지역으로, 지리적으로 북아메리카에 속해요.',en:'Greenland is a self-governing part of the Kingdom of Denmark, geographically in North America.'}
    : ['RU','TR','KZ'].includes(code)
     ? {ko:`${place.nameKo}의 땅은 유럽과 아시아에 걸쳐 있어요. 우리 탐험 지도에서는 ${ko}에 넣었어요.`,
        en:`${place.name} spans Europe and Asia. Our map groups it with ${en}.`}
     : {ko:`우리 탐험 지도에서 ${place.nameKo}의 대륙은 ${ko}예요.`,en:`Our map groups ${place.name} with ${en}.`},
  options:shuffle([correct,...choices.slice(0,2)],random).map(id=>({
   id,nameKo:continents[id][0],name:continents[id][1],correct:id===correct,
   hint:{ko:'세계 지도에서 위치를 떠올려 보세요.',en:'Picture its location on the world map.'}
  }))
 };
}

// Some postcard subjects (such as Niagara Falls and the Itaipu Dam)
// straddle borders. Do not offer another home of the same feature.
const sharedScenes = {
 CA:['US'], ZM:['ZW'], PY:['BR'], KP:['CN'], MN:['CN'], MW:['TZ','MZ'],
 CF:['CG','CM'], CG:['CF','CM'], GN:['CI','LR'], GM:['SN'], TG:['BJ'],
 RW:['CD','UG'], CD:['RW','UG'], UG:['CD','RW'], KE:['TZ'], TZ:['KE']
};

function postcardQuiz(code,random){
 const place=explorationPoints[code];
 const candidates=explorationRoster.filter(c=>c.code!==code && !sharedScenes[code]?.includes(c.code));
 const choices=[countryByCode.get(code),...shuffle(candidates,random).slice(0,2)];
 return {
  type:'postcard',
  prompt:{ko:'이 엽서에 담긴 곳은 어디일까요?',en:'Which place does this postcard show?'},
  explanation:{ko:place.landmarkKo,en:place.landmark},
  options:shuffle(choices,random).map(c=>({
   id:c.code,nameKo:c.nameKo,name:c.name,correct:c.code===code,
   hint:{ko:`${c.nameKo} 엽서의 주제는 ‘${explorationPoints[c.code].landmarkKo}’예요.`,
         en:`The postcard for ${c.name} shows ${explorationPoints[c.code].landmark}.`}
  }))
 };
}

export function createQuizQuestion(code,questionType='mixed',random=Math.random,storyIndex=0){
 if(questionType==='postcard') return postcardQuiz(code,random);
 if(questionType==='continent') return continentQuiz(code,random);
 if(questionType==='story' && storyQuestions[code]) return storyQuiz(code,storyIndex,random);
 if(code==='AQ'){
  const question=questionType==='knowledge' ? antarcticQuestions[storyIndex]
   : antarcticQuestions[Math.min(antarcticQuestions.length-1,Math.floor(random()*antarcticQuestions.length))];
  return {...question,type:'knowledge',options:shuffle(question.options,random)};
 }
 if(questionType==='flag'){
  return {
   type:'flag',
   prompt:{ko:'이 국기는 어느 나라의 국기일까요?',en:'Which country does this flag belong to?'},
   options:flagQuizOptions(code,random)
  };
 }
 if(questionType==='true-flag'||questionType==='true-flag-real'||questionType==='true-flag-trick'){
  const country=roster.find(c=>c.code===code);
  const variantMode=questionType==='true-flag-real'?'real':questionType==='true-flag-trick'?'trick':(random()<0.5?'real':'trick');
  return {
   type:'true-flag',
   variantMode,
   code,
   prompt:{ko:`${country?.nameKo||code}의 올바른 국기를 고르세요.`,en:`Choose the correct flag of ${country?.name||code}.`},
   subPrompt:variantMode==='real'
    ?{ko:'기본 (#유형1) · 6개의 세계 국기 중 알맞은 국기를 골라보세요.',en:'Basic (#Type 1) · Pick the matching flag among 6 world flags.'}
    :{ko:'심화 (#유형2~6) · 패턴·방향·문양·굵기·색 배치를 자세히 살펴보세요!',en:'Challenge (#Types 2–6) · Watch closely for pattern, flip, symbol, thickness & colour tricks!'},
   options:variantMode==='real'?trueFlagRealOptions(code,random):trueFlagTrickOptions(code,random)
  };
 }
 return {type:questionType==='word'?'word':'map',options:capitalQuizOptions(code,random)};
}
export const quizQuestionText=(question,country,language)=>question?.prompt?.[language]||capitalQuestion(country,language,question?.type==='map');

