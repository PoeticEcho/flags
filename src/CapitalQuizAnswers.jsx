import {CheckCircle,XCircle} from '@phosphor-icons/react';
import {wrongCapitalHint} from './quiz-data.js';
import {canAnswerQuiz,quizOptionResult} from './quiz-answer-state.js';
import QuizStoryHint from './QuizStoryHint.jsx';
import {assetUrl} from './asset-url.js';

export default function CapitalQuizAnswers({options=[],status='idle',selectedId='',language='ko',onAnswer,correctText,wrongText,storyNumber,facts}){
 const wrong = status === 'wrong';
 const showStory = wrong && !!storyNumber;
 const feedbackHint = wrong && !showStory && wrongCapitalHint(options.find(o=>o.id===selectedId),language);
 return <>
  {showStory && (
   <QuizStoryHint key={selectedId} id={`capital-hint-${selectedId}`}
    facts={facts} storyNumber={storyNumber} language={language}/>
  )}
  <div className="capital-options">{options.map((option,index)=>{
   const result=quizOptionResult(status,selectedId,option);
   return <div key={option.id} className="capital-option-wrap">
    <button className={`capital-option ${result}`} onClick={()=>onAnswer(option.id)} disabled={!canAnswerQuiz(status)} aria-describedby={result==='wrong'?`capital-hint-${option.id}`:undefined}>
     <span>{String.fromCharCode(65+index)}</span>{language==='ko'?option.nameKo:option.name}
     {result==='correct'&&<CheckCircle size={19} weight="fill"/>}{result==='wrong'&&<XCircle size={19} weight="fill"/>}
    </button>
    {result==='wrong'&&!showStory&&<div className="capital-answer-tooltip" id={`capital-hint-${option.id}`} role="tooltip">{option.code&&<img src={assetUrl(`/flags/${option.code.toLowerCase()}.svg`)} alt=""/>}{feedbackHint}</div>}
   </div>;
  })}</div>
  {status==='correct'&&<div className="quiz-celebration" aria-hidden="true">{Array.from({length:7},(_,i)=><span key={i} style={{'--star-index':i}}>✦</span>)}</div>}
  {status!=='idle' && (
   <div className={`quiz-feedback ${status}`} role="status">
    {wrong ? <XCircle size={19} weight="fill"/> : <CheckCircle size={19} weight="fill"/>}
    <span>{wrong ? wrongText : correctText}
     {feedbackHint && <span className="sr-only"> {feedbackHint}</span>}
    </span>
   </div>
  )}
 </>;
}
