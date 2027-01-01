import test from 'node:test';
import assert from 'node:assert/strict';
import {adjacentStoryIndex, learningData} from '../src/learning-data.js';
import {priorityCountryCodes} from '../src/priority-countries.js';
import {storyQuestions} from '../src/story-questions.js';
import {createQuizQuestion,quizQuestionText,wrongCapitalHint} from '../src/quiz-data.js';
import {createQuizAdvance} from '../src/quiz-advance.js';
import {readExplorerSettings} from '../src/explorer-settings.js';
import {countryByCode} from '../src/data.js';

test('198 sets, five bilingual quizzes per place, three distinct choices, same key after shuffling',()=>{
  assert.deepEqual(Object.keys(storyQuestions).slice(0,48),priorityCountryCodes);
  assert.deepEqual(new Set(Object.keys(storyQuestions)),new Set(Object.keys(learningData).filter(code=>code!=='AQ')));
  const ids = new Set();
  for(const code of Object.keys(storyQuestions)){
    assert.equal(storyQuestions[code].length,5);
    for(let index=0;index<5;index++){
      const row=storyQuestions[code][index];
      const q=createQuizQuestion(code,'story',()=>0,index);
      const other=createQuizQuestion(code,'story',()=>0.99,index);
      ids.add(q.id);
      assert.equal(q.type,'story');
      assert.equal(q.options.length,3);
      assert.equal(q.options.filter(o=>o.correct).length,1);
      assert.equal(new Set(q.options.map(o=>o.id)).size,3);
      assert.notDeepEqual(q.options,other.options);
      const key=q.options.find(o=>o.correct);
      assert.deepEqual(key,other.options.find(o=>o.correct));
      if(priorityCountryCodes.includes(code)) assert.equal(q.storyNumber,index+1);
      if(q.storyNumber) assert.deepEqual(q.explanation,learningData[code].facts[q.storyNumber-1]);
      assert.ok(q.sources.some(url=>url.startsWith('https://')),q.id);
      for(const lang of ['ko','en']){
        const field=lang==='ko'?'nameKo':'name';
        assert.equal(key[field],row.answers[0][lang]);
        assert.equal(new Set(q.options.map(o=>o[field].trim().toLowerCase())).size,3);
        assert.ok(q.options.every(o=>o[field].trim()));
        const hint = wrongCapitalHint(q.options.find(o=>!o.correct),lang);
        assert.ok(hint);
        if (q.storyNumber) assert.equal(hint, learningData[code].facts[q.storyNumber-1][lang]);
        assert.match(quizQuestionText(q,countryByCode.get(code),lang),/[^?]+\?$/);
        assert.ok(q.explanation[lang].length>15);
        if (!q.storyNumber) {
          const keywords=learningData[code].keywords.map(w=>w[lang].toLowerCase());
          assert.deepEqual(q.options.filter(o=>keywords.includes(o[field].toLowerCase())),[key],q.id);
          assert.ok(q.explanation[lang].includes(key[field]));
        } else if (!priorityCountryCodes.includes(code)) {
          const sentence=q.prompt[lang].match(/“(.+?)”/)[1];
          assert.ok(sentence.includes('_____'));
          assert.ok(q.explanation[lang].includes(sentence.replace('_____',key[field])),q.id);
        }
      }
    }
  }
  assert.equal(ids.size,990);
});

test('story explanations wait for the next button and do not interfere with Antarctica',()=>{
  const stored=readExplorerSettings({getItem:()=>'{"difficulty":"story","selectedCode":"KR"}'},countryByCode);
  assert.equal(stored.difficulty,'story');
  const advance=createQuizAdvance({schedule:()=>assert.fail('unexpected timer')});
  const question=createQuizQuestion('KR','story');
  assert.equal(advance.queue({mode:'quiz',status:'correct',question}),false);
  assert.equal(createQuizQuestion('AQ','story').type,'knowledge');
  assert.equal(createQuizQuestion('GL','word').type,'word');
});

test('all 995 Korean stories avoid 예요 after a final consonant',()=>{
  for(const [code,{facts}] of Object.entries(learningData)){
    for(const {ko} of facts){
      for(const [,last] of ko.matchAll(/([가-힣])예요/g)){
        assert.equal((last.charCodeAt(0)-0xac00)%28,0,code+' '+ko);
      }
    }
  }
});

test('the Serengeti hint opens story 3 and cycles through all Tanzania stories in either direction', () => {
  const question = createQuizQuestion('TZ', 'story', () => 0, 2);
  const {facts} = learningData.TZ;
  assert.equal(question.storyNumber, 3);
  for (const [step, expected] of [[1, [4,5,1,2,3]], [-1, [2,1,5,4,3]]]) {
    let index = question.storyNumber - 1;
    for (const number of expected) {
      index = adjacentStoryIndex(facts, index, step);
      assert.equal(index + 1, number);
    }
  }
});
