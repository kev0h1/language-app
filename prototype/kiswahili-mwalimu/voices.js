// An explicit learner action starts all playback and capture. Practice takes are
// ephemeral. Only a separately confirmed model recording goes to IndexedDB.
const Voices = (() => {
  const family = new Map();
  let db, player, playbackURL, frame, speaking, generation = 0;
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
  // All candidates must describe the same text. No other-story audio is eligible.
  const names = {
    'sw-KE-ZuriNeural':'Zuri', 'sw-KE-RafikiNeural':'Rafiki',
    'sw-TZ-RehemaNeural':'Rehema', 'sw-TZ-DaudiNeural':'Daudi'
  };
  function course(text, variant) {
    const main = window.MIZIZI_PACK;
    const pack = variant === 'cast-tz' ? main?.tz : main;
    const id = audioId(text);
    if (!pack?.ids.includes(id)) return;
    const speaker = pack.speakers?.[id];
    const country = speaker?.startsWith('sw-TZ-') ? 'Tanzanian' : 'Kenyan';
    const label = names[speaker] ? names[speaker]+' · '+country+' Kiswahili · AI' : pack.voice;
    return {type:'pack', id, label, pack, url:pack.audio?.[id] || (variant === 'cast-tz' ? 'audio-tz/' : 'audio/')+id+'.mp3',
      timings:pack.timings?.[id]};
  }
  function sources(text, preference) {
    const result = [];
    if (family.has(text)) result.push({type:'family', label:'Saved voice note'});
    const voices = available();
    const chosen = voices.find(v => v.voiceURI === preference);
    const device = chosen || voices[0];
    const system = device && {type:'speech', device, label:device.name+' · '+device.lang};
    if (chosen) result.push(system);
    if (preference === 'cast-tz') result.push(course(text, preference));
    result.push(course(text, 'auto'));
    if (!chosen) result.push(system);
    return result.filter(Boolean);
  }
  function source(text, preference) {
    return sources(text, preference)[0] || {type:'none', label:'No recording for this line yet.'};
  }
  function release() {
    if (frame) cancelAnimationFrame(frame);
    frame = null;
    document.querySelectorAll('.spoken').forEach(el=>el.classList.remove('spoken'));
    if (player) {
      player.onended = player.onerror = null;
      player.pause();
      player.removeAttribute('src');
      player.load();
    }
    if (playbackURL) URL.revokeObjectURL(playbackURL);
    playbackURL = null;
    if (speaking) {
      speaking.onend = speaking.onerror = null;
      speaking = null;
      window.speechSynthesis.cancel();
    }
  }
  function stop() {
    ++generation;
    release();
    document.querySelectorAll('.playing').forEach(el => {
      const label = el.closest?.('.sound')?.querySelector('.model-name');
      if (label?.textContent === 'Loading voice…') label.textContent = '';
      el.classList.remove('playing');
      el.setAttribute('aria-pressed','false');
      if (el.hasAttribute('data-last-scene')) el.hidden = true;
    });
  }
  function follow(button, times) {
    if (!times?.length || !button) return;
    const words = button.closest('.script')?.querySelectorAll('[data-word]');
    if (words?.length !== times.length) return;
    let index = -1;
    function tick() {
      const time = 1000 * player.currentTime;
      let i = -1;
      while (i+1 < times.length && times[i+1] <= time) ++i;
      if (i !== index) {
        words[index]?.classList.remove('spoken');
        words[i]?.classList.add('spoken');
        index = i;
      }
      frame = requestAnimationFrame(tick);
    }
    tick();
  }
  async function play(text, preference, slow, button, onEnd, onFail, only) {
    stop();
    const queue = only ? [only] : sources(text, preference);
    const ticket = generation;
    button?.classList.add('playing');
    button?.setAttribute('aria-pressed','true');
    const finish = ok => {
      if (ticket !== generation) return;
      stop();
      if (ok) onEnd?.();
      else onFail?.();
    };
    // Handle both play() rejection and an error event, without advancing twice.
    async function next() {
      if (ticket !== generation) return;
      const model = queue.shift();
      if (!model) return finish(false);
      let failed = false;
      function retry() {
        if (ticket !== generation || failed) return;
        failed = true;
        release();
        next();
      }
      const label = button?.closest('.sound')?.querySelector('.model-name');
      if (label) label.textContent = model.label;
      try {
        if (model.type === 'speech') {
          speaking = new SpeechSynthesisUtterance(text);
          speaking.voice = model.device;
          speaking.lang = model.device.lang;
          speaking.rate = slow ? 0.72 : 0.96;
          speaking.onend = () => finish(true);
          speaking.onerror = retry;
          window.speechSynthesis.speak(speaking);
          return;
        }
        let url;
        if (model.type === 'family') {
          const blob = await request(db.transaction('clips').objectStore('clips').get(text));
          if (ticket !== generation) return;
          if (!blob) return retry();
          url = playbackURL = URL.createObjectURL(blob);
        } else if (model.pack?.pending?.includes(model.id)) {
          // A tap during the initial download should never request a nonexistent MP3.
          if (label) label.textContent = 'Loading voice…';
          if (document.readyState === 'loading') {
            await new Promise(resolve=>document.addEventListener('DOMContentLoaded',resolve,{once:true}));
          }
          if (ticket !== generation) return;
          if (label) label.textContent = model.label;
          url = model.pack.audio[model.id];
          if (!url) return retry();
        } else {
          url = model.pack?.audio?.[model.id] || model.url;
        }
        // Reuse the element for subsequent scenes under the same play gesture.
        if (!player) player = new Audio();
        player.src = url;
        player.playbackRate = slow ? 0.75 : 1;
        player.preservesPitch = true;
        player.onended = () => { if (!failed) finish(true); };
        player.onerror = retry;
        await player.play();
        if (!failed && ticket === generation && model.type === 'pack') {
          follow(button, model.timings);
        }
      } catch { retry(); }
    }
    await next();
  }
  function clear() {
    Recorder.clear();
    stop();
  }
  return {init, available, source, course, play, stop, clear, save,
    has:text => family.has(text), stored:() => [...family.keys()]};
})();
