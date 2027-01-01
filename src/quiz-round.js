import {countryByCode} from './data.js';
import {createQuizQuestion} from './quiz-data.js';
import {antarcticQuestions} from './polar-data.js';
import {storyQuestions} from './story-questions.js';

const reviewKey = 'world-explorer-review-v1';
const types = ['word','mixed','flag','true-flag','story','postcard','continent'];

export function randomQuizType(code, previous, mapUnavailable, random=Math.random) {
 if(previous?.startsWith('true-flag')) previous='true-flag';
 const choices = (code==='AQ' ? ['knowledge','postcard','continent'] : types)
  .filter(type=>type!==previous && (type!=='story'||storyQuestions[code]) && (type!=='mixed'||!mapUnavailable));
 return choices[Math.floor(random()*choices.length)];
}

// A short recipe reconstructs the same choices and order after
// reload. Never trust serialized answers, HTML, or media URLs in local storage.
function replayRandom(seed) {
 return () => {
  seed = (Math.imul(seed,1664525)+1013904223)>>>0;
  return seed/4294967296;
 };
}

export function makeRound(code,mode,{previous,mapUnavailable=false,index,random=Math.random}={}) {
 let kind=mode;
 if(mode==='random'){
  kind=randomQuizType(code,previous?.type==='word'?'word':previous?.recipe?.kind,mapUnavailable,random);
 }
 if(index===undefined) index=kind==='story' && storyQuestions[code] ? Math.floor(random()*storyQuestions[code].length) : 0;
 if(kind==='mixed' && mapUnavailable) kind='word';
 if(kind==='true-flag') kind=random()<0.5?'true-flag-real':'true-flag-trick';
 if(code==='AQ' && !['postcard','continent'].includes(kind)){
  kind='knowledge';
  index=Math.floor(random()*antarcticQuestions.length);
 }
 return replayRound({code,kind,index,seed:Math.floor(random()*4294967296)});
}

export function replayRound(recipe,mapUnavailable=false){
 const {code,kind,index,seed}=recipe;
 const question=createQuizQuestion(code,kind==='mixed' && mapUnavailable?'word':kind,replayRandom(seed),index);
 return {...question,recipe};
}

function validRecipe(r) {
 if (!countryByCode.has(r?.code) || !Number.isInteger(r.index) ||
     !Number.isInteger(r.seed) || r.seed<0 || r.seed>=4294967296) return false;
 if (r.kind==='story') return !!storyQuestions[r.code]?.[r.index];
 if (r.kind==='knowledge') return r.code==='AQ' && !!antarcticQuestions[r.index];
 if (r.index!==0) return false;
 return ['continent','postcard'].includes(r.kind) ||
  (r.code!=='AQ' && ['word','mixed','flag','true-flag-real','true-flag-trick'].includes(r.kind));
}

export function readReview(storage) {
 try {
  const saved=JSON.parse(storage.getItem(reviewKey));
  return Array.isArray(saved) ? saved.filter(validRecipe) : [];
 } catch {return [];}
}

export function writeReview(storage,queue) {
 try { storage.setItem(reviewKey,JSON.stringify(queue)); return true; }
 catch { return false; }
}

// Only a fresh, unaided success in review retires an item. Correcting
// a mistake immediately keeps it for another visit, behind other cards.
export function updateReview(queue,question,{review,correct,retried}){
 if(correct && (!review || retried)) return queue;
 const {code,kind,index}=question.recipe;
 const matches=recipe=>recipe.code===code && recipe.kind===kind && recipe.index===index;
 if(!review && queue.some(matches)) return queue;
 const others=queue.filter(recipe=>!matches(recipe));
 return correct ? others : [...others,question.recipe];
}

// A session owns its country order. Stamps from previous visits never filter it.
// In review, keep the first pending question per country for this pass.
export function sessionOrder(entries,mode,first,random=Math.random){
 const codes=[...new Set(entries.map(entry=>entry.code))];
 if(mode==='random'){
  for(let i=codes.length-1;i>0;i--){
   const j=Math.floor(random()*(i+1));
   [codes[i],codes[j]]=[codes[j],codes[i]];
  }
 }
 if(!first || mode==='review') return codes;
 const at=codes.indexOf(first);
 if(at<0) return codes;
 return [...codes.slice(at),...codes.slice(0,at)];
}
