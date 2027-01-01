// Read a visible blank aloud without disclosing the answer. Match the
// placeholder to the following Korean particle when it requires a vowel.
export function spokenPrompt(text,language) {
  if (language==='en') return text.replaceAll('_____', 'blank');
  return text.replace(/_____(?=[는가를와로])/g, '네모').replaceAll('_____', '빈칸');
}

// A changed question must never play the previous wording from a browser cache.
export function voicePath(kind, text) {
  let hash = 0;
  for (const char of text) hash = (Math.imul(hash, 31) + char.codePointAt(0)) >>> 0;
  return `voices/ko/${kind}/${hash.toString(36)}.mp3`;
}

// Return a cancellation handle for this tap only. A rejected play() and an
// audio error can arrive together, including after a child has moved on.
export function playNarration({ text, language, src, onFinish }, host = window) {
  let audio, timer, utterance;
  let stopped = false;

  function releaseAudio() {
    clearTimeout(timer);
    if (!audio) return;
    audio.onerror = audio.onended = audio.onplaying = null;
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
    audio = null;
  }

  function stop() {
    if (stopped) return;
    stopped = true;
    releaseAudio();
    if (utterance) {
      utterance.onend = utterance.onerror = null;
      host.speechSynthesis.cancel();
    }
  }

  function finish(failed = false) {
    if (stopped) return;
    utterance = null;
    stop();
    onFinish(failed);
  }

  function speak() {
    if (stopped || utterance) return;
    releaseAudio();
    try {
      utterance = new host.SpeechSynthesisUtterance(spokenPrompt(text,language));
      utterance.lang = language === "ko" ? "ko-KR" : "en-US";
      utterance.onend = () => finish();
      utterance.onerror = () => finish(true);
      host.speechSynthesis.speak(utterance);
    } catch {
      finish(true);
    }
  }

  if (src && host.Audio) {
    try {
      audio = new host.Audio(src);
      audio.onended = () => finish();
      audio.onerror = speak;
      audio.onplaying = () => clearTimeout(timer);
      timer = setTimeout(speak, 4000);
      audio.play()?.catch(speak);
    } catch {
      speak();
    }
  } else {
    speak();
  }
  return stop;
}
