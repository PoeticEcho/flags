import test from 'node:test';
import assert from 'node:assert/strict';
import {explorationPoints, explorationRoster} from '../src/data.js';
import {quizContinent, quizQuestionText, showCountryFlag} from '../src/quiz-data.js';
import {priorityCountryCodes} from '../src/priority-countries.js';
import {quizPool} from '../src/progress.js';
import {quizSizes,readExplorerSettings} from '../src/explorer-settings.js';
import {sessionOrder,makeRound, randomQuizType, replayRound, updateReview, readReview, writeReview} from '../src/quiz-round.js';
import {createQuizAdvance} from '../src/quiz-advance.js';

test('all 199 postcard and continent rounds are bilingual and unambiguous, including both polar destinations',()=>{
  const continents=new Set();
  const timer=createQuizAdvance({schedule:()=>assert.fail('wait for the learner to read the caption')});
  for(const place of explorationRoster){
    const code=place.code;
    for(const type of ['postcard','continent']){
      const q=makeRound(code,type);
      assert.equal(q.type,type);
      assert.equal(q.options.length,3);
      assert.equal(q.options.filter(o=>o.correct).length,1);
      const correct=q.options.find(o=>o.correct);
      assert.equal(correct.id,type==='postcard'?code:quizContinent(place));
      for(const lang of ['ko','en']){
        const field=lang==='ko'?'nameKo':'name';
        assert.ok(quizQuestionText(q,place,lang).endsWith('?'));
        assert.equal(new Set(q.options.map(o=>o[field])).size,3);
        assert.ok(q.options.every(o=>o[field] && (o.correct || o.hint[lang])));
        assert.ok(q.explanation[lang]);
        if(type==='postcard'){
          assert.equal(q.explanation[lang],explorationPoints[code][lang==='ko'?'landmarkKo':'landmark']);
          assert.ok(!q.prompt[lang].includes(place[field]));
        }
      }
      if(type==='continent') continents.add(correct.id);
      assert.equal(timer.queue({mode:'quiz',status:'correct',question:q}),false);
    }
  }
  assert.equal(continents.size,7);
  for(const [code,expected,exclude] of [['GL','NorthAmerica','Europe'],['AQ','Antarctica'],['RU','Europe','Asia'],['TR','Asia','Europe'],['DO','NorthAmerica'],['BR','SouthAmerica']]){
    const q=makeRound(code,'continent');
    assert.equal(q.options.find(o=>o.correct).id,expected);
    assert.ok(!q.options.some(o=>o.id===exclude));
  }
});

test('shared landmarks never have a second valid answer',()=>{
  for(const [code,neighbour] of [['CA','US'],['KP','CN'],['PY','BR'],['ZM','ZW']]){
    for(let i=0;i<200;i++){
      const question=makeRound(code,'postcard',{random:()=>i/200});
      assert.ok(!question.options.some(o=>o.id===neighbour));
    }
  }
});

test('random entry covers every playable type without repeating a type or requesting an unavailable question',()=>{
  const sample=(code,prev,unavailable=false)=>new Set(Array.from({length:100},(_,i)=>randomQuizType(code,prev,unavailable,()=>i/100)));
  assert.deepEqual(sample('KR'),new Set(['word','mixed','story','flag','true-flag','postcard','continent']));
  assert.deepEqual(sample('AQ'),new Set(['knowledge','postcard','continent']));
  assert.ok(sample('GL').has('story'));
  assert.ok(!sample('KR',null,true).has('mixed'));
  assert.ok(!sample('KR','true-flag-trick').has('true-flag'));
  let previous;
  for(const {code} of explorationRoster){
    const question=makeRound(code,'random',{previous});
    assert.notEqual(question.type,previous?.type);
    previous=question;
  }
});

test('review replays the actual shuffled choices, flag variants, story number and Antarctic prompt after storage',()=>{
  let value;
  const storage={getItem:()=>value,setItem:(_,v)=>{value=v;}};
  let queue=[];
  const questions=['mixed','word','flag','true-flag-real','true-flag-trick','postcard','continent'].map(type=>makeRound('FR',type));
  for(let i=0;i<5;i++) questions.push(makeRound('KR','story',{index:i}));
  for(let i=0;i<5;i++) questions.push(makeRound('AQ','word',{random:()=>i/5}));
  for(const q of questions){
    queue=updateReview(queue,q,{correct:false});
    queue=updateReview(queue,q,{correct:false});
    queue=updateReview(queue,q,{correct:true,retried:true});
  }
  assert.equal(new Set(questions.slice(-5).map(q=>q.id)).size,5);
  assert.equal(queue.length,questions.length);
  assert.ok(writeReview(storage,queue));
  assert.deepEqual(readReview(storage).map(r=>replayRound(r)),questions);
  assert.equal(replayRound(queue[0],true).type,'word');
});

test('an unaided review clears one item and a retry moves it to the back',()=>{
  const first=makeRound('KR','postcard'), second=makeRound('GL','continent');
  const queue=[first.recipe,second.recipe];
  const again=updateReview(queue,first,{review:true,correct:false});
  assert.deepEqual(again,[second.recipe,first.recipe]);
  assert.deepEqual(updateReview(again,first,{review:true,correct:true,retried:true}),again);
  assert.deepEqual(updateReview(again,second,{review:true,correct:true}),[first.recipe]);
  assert.deepEqual(updateReview([first.recipe],first,{review:true,correct:true}),[]);
});

test('bad or inaccessible review storage does not block a new quiz',()=>{
  const q=makeRound('KR','story',{index:4});
  const bad=[null,{...q.recipe,index:5},{...q.recipe,code:'XX'},{...q.recipe,kind:'review'},{...q.recipe,seed:-1}];
  assert.deepEqual(readReview({getItem:()=>JSON.stringify([...bad,q.recipe])}),[q.recipe]);
  assert.deepEqual(readReview({getItem:()=>'{'}),[]);
  assert.deepEqual(readReview(null),[]);
  assert.equal(writeReview(null,[q.recipe]),false);
});

test('each fresh round covers its full set once even after solving every country',()=>{
  const settings=readExplorerSettings({getItem:()=>'{}'},new Map());
  assert.equal(settings.poolSize,48);
  for(const size of quizSizes){
    const pool=quizPool(explorationRoster,priorityCountryCodes,size);
    const expected=new Set(pool.map(c=>c.code));
    if(size===48) assert.deepEqual(expected,new Set(priorityCountryCodes));
    for(const type of ['random','word','true-flag','mixed','story','continent','postcard','flag']){
      for(const first of [undefined,pool.at(-1).code,undefined]){
        const order=sessionOrder(pool,type,first);
        assert.equal(order.length,size);
        assert.deepEqual(new Set(order),expected);
        if(first) assert.equal(order[0],first);
      }
    }
  }
});

test('another mistake from the same country is saved for the next review session',()=>{
  const first=makeRound('KR','postcard'), second=makeRound('KR','story'), last=makeRound('GL','story');
  const queue=[first.recipe,second.recipe,last.recipe];
  assert.deepEqual(sessionOrder(queue,'review'),['KR','GL']);
  const remaining=updateReview(updateReview(queue,first,{review:true,correct:true}),last,{review:true,correct:true});
  assert.deepEqual(sessionOrder(remaining,'review'),['KR']);
  assert.deepEqual(replayRound(remaining[0]),second);
});

test('the quiz flag follows the actual question and never gives away a hidden answer', () => {
  for (const status of ['idle', 'wrong', 'correct']) {
    for (const type of ['story', 'word', 'map', 'continent']) {
      assert.ok(showCountryFlag(type, 'TZ', status));
      assert.equal(showCountryFlag(type, 'AQ', status), false);
    }
    for (const type of ['true-flag', 'flag']) {
      assert.equal(showCountryFlag(type, 'TZ', status), status === 'correct');
    }
    assert.equal(showCountryFlag('postcard', 'TZ', status), false);
    assert.equal(showCountryFlag('knowledge', 'AQ', status), false);
  }
});
