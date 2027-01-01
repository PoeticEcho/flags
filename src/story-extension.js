import {countryByCode} from './data.js';
import {learningData} from './learning-data.js';
import {storyClues} from './story-clues.js';

const pair = ([ko,en]) => ({ko,en});

function missingWord(code, [storyNumber,key,...others]) {
  const {nameKo,name} = countryByCode.get(code);
  const story = learningData[code].facts[storyNumber-1];
  const sentence = (text,word) => text.split(/(?<=[.!?])\s+/)
    .find(part=>part.includes(word)).replace(word,'_____');
  return {
    storyNumber,
    prompt:{
      ko:`“${sentence(story.ko,key[0])}” ${nameKo.includes(key[0]) ? "이" : nameKo} 이야기의 빈칸에 들어갈 말은?`,
      en:`“${sentence(story.en,key[1])}” Which word or phrase completes ${name.includes(key[1]) ? "this story" : "the story about "+name}?`
    },
    answers:[key,...others].map(pair)
  };
}

function questionsFor(code, [others,[ko,en],...stories]) {
  const {nameKo,name} = countryByCode.get(code);
  const cards = [code,...others].map(id=>learningData[id].keywords);
  const [place,topic,feature] = cards[0].slice(10);
  const keywordChoices = index => cards.map(card=>card[index]);
  return [
    {
      storyNumber:null,
      prompt:{
        ko:`${nameKo} 탐험 카드에 나오는 장소는 어디일까요?`,
        en:`Which place is on the explorer card for ${name}?`
      },
      answers:keywordChoices(10),
      explanation:{
        ko:`${nameKo}의 탐험 키워드에서 ‘${place.ko}’와 ‘${feature.ko}’를 찾아보세요.`,
        en:`Look for “${place.en}” and “${feature.en}” among the explorer words for ${name}.`
      }
    },
    {
      storyNumber:null,
      prompt:{
        ko:`${nameKo} 탐험 키워드 중 ‘${ko}’에 맞는 말은?`,
        en:`Which keyword for ${name} means “${en}”?`
      },
      answers:code==='VA'
        ? [topic,{ko:'왕립 해군',en:'Royal Navy'},{ko:'유엔 평화유지군',en:'UN peacekeepers'}]
        : keywordChoices(11),
      explanation:{
        ko:`${nameKo}에서 만난 ‘${topic.ko}’! ‘${ko}’에 해당하는 탐험 키워드예요.`,
        en:`The explorer word “${topic.en}” refers to ${en}.`
      }
    },
    ...stories.map(row=>missingWord(code,row))
  ];
}

export const additionalQuestions = Object.fromEntries(
  Object.entries(storyClues).map(([code,clues])=>[code,questionsFor(code,clues)])
);
