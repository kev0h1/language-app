// An explicit learner action starts all playback and capture. Practice takes are
// ephemeral. Only a separately confirmed model recording goes to IndexedDB.
const Voices = (() => {
  const family = new Map();
  let db, current, playbackURL, generation = 0;
  function request(req) {
    return new Promise((resolve,reject) => {
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  async function init() {
    try {
      const opening = indexedDB.open('mizizi-voices', 1);
      opening.onupgradeneeded = () => opening.result.createObjectStore('clips');
      db = await request(opening);
      const store = db.transaction('clips').objectStore('clips');
      for (const text of await request(store.getAllKeys())) family.set(text, true);
    } catch { db = null; }
  }
  async function save(text, blob) {
    if (!db) throw new Error('Local voice storage unavailable');
    const txn = db.transaction('clips', 'readwrite');
    const store = txn.objectStore('clips');
    if (blob) store.put(blob, text);
    else store.delete(text);
    await new Promise((resolve,reject) => {
      txn.oncomplete = resolve;
      txn.onabort = () => reject(txn.error);
    });
    if (blob) family.set(text, true);
    else family.delete(text);
  }
  function available() {
    return (window.speechSynthesis?.getVoices() || [])
      .filter(v => /^sw(?:[-_]|$)/i.test(v.lang))
      .sort((a,b) => Number(/^sw[-_]ke/i.test(b.lang)) - Number(/^sw[-_]ke/i.test(a.lang)));
  }
  function source(text, preference) {
    if (family.has(text)) return {type:'family', label:'Family recording'};
    const excerpt = Object.values(EXCERPTS).find(x => x.q[0] === text);
    if (excerpt) return {type:'excerpt',url:excerpt.url,label:'Read by '+excerpt.reader+' · Online'};
    if (window.MIZIZI_PACK?.ids.includes(audioId(text))) return {type:'pack',label:window.MIZIZI_PACK.voice};
    const voices = available();
    const device = voices.find(v => v.voiceURI === preference) || voices[0];
    if (device) return {type:'speech', device, label:device.name+' · '+device.lang};
    return {type:'none', label:'No Kiswahili voice on this device'};
  }
  function stop() {
    ++generation;
    if (current) {
      current.onended = current.onerror = null;
      current.pause();
      current.removeAttribute('src');
      current.load();
    }
    current = null;
    if (playbackURL) URL.revokeObjectURL(playbackURL);
    playbackURL = null;
    window.speechSynthesis?.cancel();
    document.querySelectorAll('.playing').forEach(el => el.classList.remove('playing'));
  }
  async function play(text, preference, slow, button, onEnd, onFail) {
    stop();
    const ticket = generation;
    const model = source(text, preference);
    button?.classList.add('playing');
    const finish = ok => {
      if (ticket !== generation) return;
      stop();
      if (ok) onEnd?.();
      else onFail?.();
    };
    function speak(voice) {
      if (!voice) return finish(false);
      const speech = new SpeechSynthesisUtterance(text);
      speech.voice = voice;
      speech.lang = voice.lang;
      speech.rate = slow ? 0.72 : 0.96;
      speech.onend = () => finish(true);
      speech.onerror = () => finish(false);
      speechSynthesis.speak(speech);
    }
    try {
      if (model.type === 'speech') return speak(model.device);
      if (model.type === 'none') return finish(false);
      let url = model.url || ('audio/' + audioId(text) + '.mp3');
      if (model.type === 'family') {
        const blob = await request(db.transaction('clips').objectStore('clips').get(text));
        if (ticket !== generation) return;
        if (!blob) return finish(false);
        url = playbackURL = URL.createObjectURL(blob);
      }
      current = new Audio(url);
      current.playbackRate = slow ? 0.75 : 1;
      current.preservesPitch = true;
      current.onended = () => finish(true);
      current.onerror = () => finish(false);
      await current.play();
    } catch {
      if (ticket === generation) finish(false);
    }
  }
  // A late permission response must not leave a microphone running after navigation.
  let capture, previewURL, take, sequence = 0;
  function endCapture() {
    if (!capture) return;
    clearTimeout(capture.timer);
    if (capture.recorder.state !== 'inactive') capture.recorder.stop();
    capture.recorder.stream.getTracks().forEach(track => track.stop());
    capture = null;
  }
  function clear() {
    ++sequence;
    endCapture();
    if (previewURL) URL.revokeObjectURL(previewURL);
    previewURL = null;
    take = null;
    stop();
  }
  async function record(started, done, fail) {
    clear();
    const ticket = sequence;
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({audio:true});
      if (ticket !== sequence) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      const recorder = new MediaRecorder(stream);
      const chunks = [];
      recorder.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
      recorder.onstop = () => {
        if (ticket !== sequence) return;
        endCapture();
        if (!chunks.length) return fail();
        take = new Blob(chunks,{type:recorder.mimeType || chunks[0].type});
        previewURL = URL.createObjectURL(take);
        done(previewURL);
      };
      recorder.onerror = () => {
        if (ticket === sequence) { clear(); fail(); }
      };
      recorder.start();
      capture = {recorder, timer:setTimeout(endCapture, 30000)};
      started();
    } catch {
      stream?.getTracks().forEach(track => track.stop());
      if (ticket === sequence) { clear(); fail(); }
    }
  }
  return {init, available, source, play, stop, clear, record, save, endCapture,
    has:text => family.has(text), take:() => take, stored:() => [...family.keys()]};
})();
