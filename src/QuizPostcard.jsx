import {useRef, useState} from 'react';
import {MagnifyingGlassPlus, X} from '@phosphor-icons/react';
import {assetUrl} from './asset-url.js';

// The explorer's postcard viewer names the country. Use a neutral viewer
// here so opening the picture never discloses the answer.
export default function QuizPostcard({place, language}) {
  const ko = language==='ko';
  const dialog = useRef(null);
  const [expanded,setExpanded] = useState(false);
  const [attempt,setAttempt] = useState(0);
  const [failed,setFailed] = useState(false);
  const [fullFailed,setFullFailed] = useState(false);
  const label = ko?'여행 엽서':'Travel postcard';
  const close = ko?'큰 그림 닫기':'Close picture';
  const source = assetUrl(attempt ? place.fullImage : place.previewImage);
  const url = source+(attempt ? '?retry='+attempt : '');
  return <div className="quiz-postcard">
    {failed ?
      <button className="postcard-retry" onClick={()=>{setFailed(false);setAttempt(n=>n+1);}}>
        {ko?'그림 다시 불러오기':'Reload picture'}
      </button> :
      <button type="button" className="postcard-picture" aria-haspopup="dialog"
        aria-label={ko?'엽서 크게 보기':'Enlarge postcard'}
        onClick={()=>{setExpanded(true);dialog.current.showModal();}}>
        <img src={url} alt={label} draggable={false} onError={()=>setFailed(true)}/>
        <span><MagnifyingGlassPlus size={20} weight="bold"/></span>
      </button>}
    <dialog className="quiz-zoom" ref={dialog} aria-label={label}
      onClose={()=>setExpanded(false)} onClick={()=>dialog.current.close()}>
      <button aria-label={close}><X size={24} weight="bold"/></button>
      {expanded && <img src={fullFailed?url:assetUrl(place.fullImage)} alt={label}
        onError={()=>setFullFailed(true)} draggable={false}/>}
    </dialog>
  </div>;
}
