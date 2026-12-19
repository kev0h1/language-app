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
    'sw-TZ-DaudiNeural':'Daudi', 'sw-voca-jabali':'Jabali',
    'sw-TZ-RehemaNeural':'Rehema', 'sw-voca-neema':'Neema',
    'sw-KE-RafikiNeural':'Rafiki', 'sw-KE-ZuriNeural':'Zuri'
  };
  const charon = 'sw-KE-Chirp3-HD-Charon', kore = 'sw-KE-Chirp3-HD-Kore';
  const rafiki = 'sw-KE-RafikiNeural', zuri = 'sw-KE-ZuriNeural';
  const google = /^sw-KE-Chirp3-HD-([A-Za-z0-9]+)$/;
  // The pack manifest loads after this script. Only list speakers in this build.
  function googleVoices() {
    return (window.MIZIZI_PACK?.chirp || []).filter(id=>google.test(id));
  }
  function nameOf(id) {
    return Object.hasOwn(names,id) ? names[id] : google.exec(id)?.[1];
  }
  function hasGoogleCast() {
    const voices = googleVoices();
    return voices.includes(charon) && voices.includes(kore);
  }
  function guest(text) {
    const pack = window.MIZIZI_PACK?.nia;
    const id = audioId(text);
    if (!hasGoogleCast() || pack?.voice!=='sw-KE-Chirp3-HD-Leda' || !pack.audio?.[id]) return;
    return {type:'pack',speaker:pack.voice,id,pack,timings:pack.timings?.[id],
      label:'Leda as Nia · Kenyan Kiswahili · Google AI'};
  }
  function preferred(voice) {
    // Keep explicit choices. Only migrate the retired experimental recordings.
    if (hasGoogleCast() && (voice==='sw-voca-jabali' || voice==='sw-voca-neema')) return 'auto';
    return voice || 'auto';
  }
  function castName() {
    return hasGoogleCast() ? 'Charon & Kore' : 'Rafiki & Zuri';
  }
  function course(text, variant) {
    // The human option is a collection of exact takes with a disclosed Kenyan cast.
    if (variant === 'lauwo') {
      const take = Lauwo.recording(text);
      if (take) return take;
      variant = 'auto';
    }
    const main = window.MIZIZI_PACK;
    const id = audioId(text);
    if ((!variant || variant==='auto' || variant==='duo') && hasGoogleCast()) {
      const nia = variant!=='duo' && guest(text);
      if (nia) return nia;
      // Follow the original character assignment, including Kore for the deck.
      const role = main.speakers?.[id];
      if (role!==rafiki && role!==zuri) return;
      variant = role===rafiki ? charon : kore;
    }
    if (google.test(variant)) {
      if (!googleVoices().includes(variant) || !main.ids.includes(id)) return;
      const pack = main.chirpPacks?.[nameOf(variant)];
      return {type:'pack', speaker:variant, id, pack, timings:pack?.timings?.[id],
        url:'audio-'+variant+'/'+id+'.mp3', label:nameOf(variant)+' · Kenyan Kiswahili · Google AI'};
    }
    const pinned = Object.hasOwn(names, variant);
    const tz = variant === 'cast-tz' || (pinned && variant.startsWith('sw-TZ-'));
    const independent = pinned && variant.startsWith('sw-voca-');
    const region = independent ? main?.[variant.slice('sw-voca-'.length)] : tz ? main?.tz : main;
    // A role can change between lines. Always find the requested speaker by ID.
    const pack = pinned && region?.speakers?.[id] !== variant ? region?.alternate : region;
    if (!pack?.ids.includes(id)) return;
    const speaker = pack.speakers?.[id];
    if (pinned && speaker !== variant) return;
    const regionLabel = independent ? '' : speaker?.startsWith('sw-TZ-') ? 'Tanzanian ' : 'Kenyan ';
    const label = names[speaker] ? names[speaker]+' · '+regionLabel+'Kiswahili · AI' : pack.voice;
    const folder = pack.folder || (tz ? 'audio-tz' : 'audio');
    return {type:'pack', id, label, speaker, pack, url:folder+'/'+id+'.mp3', timings:pack.timings?.[id]};
  }
  // Audition the same words with two independent models, leaving preferences
  // and any exact-line voice note untouched. Resolve a cast to this line's role.
  function comparison(text, variant) {
    if (!Object.hasOwn(names,variant) && !google.test(variant) &&
        !['auto','duo','cast-ke','cast-tz'].includes(variant)) return [];
    const first = course(text, variant);
    if (!first) return [];
    if (hasGoogleCast()) {
      const counterpart = {
        'sw-KE-Chirp3-HD-Leda':kore, [charon]:rafiki, [kore]:zuri, [rafiki]:charon, [zuri]:kore,
        'sw-TZ-DaudiNeural':charon, 'sw-TZ-RehemaNeural':kore
      }[first.speaker];
      const match = counterpart && course(text,counterpart);
      if (match) return [first,match];
    }
    if (google.test(variant)) {
      const original = course(text,'cast-ke');
      return original ? [first,original] : [];
    }
    const other = {
      'sw-TZ-DaudiNeural':'sw-voca-jabali', 'sw-KE-RafikiNeural':'sw-voca-jabali',
      'sw-TZ-RehemaNeural':'sw-voca-neema', 'sw-KE-ZuriNeural':'sw-voca-neema',
      'sw-voca-jabali':'sw-TZ-DaudiNeural', 'sw-voca-neema':'sw-TZ-RehemaNeural'
    }[first?.speaker];
    if (!other) return [];
    const second = course(text, other);
    return second ? [first, second] : [];
  }
  const note = () => ({type:'family', label:'Saved voice note'});
  function sources(text, preference) {
    const {voice, useNotes=true} = typeof preference === 'object' && preference
      ? preference : {voice:preference};
    const result = [];
    if (family.has(text) && useNotes) result.push(note());
    // Some new course words also appear on story cards. The card player
    // requests the original explicitly. Respect the lesson cast here. Saved adult
    // notes still come first when revisiting them in the spaced deck.
    const original = typeof Lauwo !== 'undefined' && Lauwo.recording(text,false);
    if (original && (preference?.original || !window.MIZIZI_PACK?.ids?.includes(audioId(text)))) return [...result,original];
    const voices = available();
    const chosen = voices.find(v => v.voiceURI === voice);
    const device = chosen || voices[0];
    const explicit = Object.hasOwn(names,voice) || google.test(voice) || voice==='duo' || voice==='cast-ke' || voice==='cast-tz';
    const model = course(text, explicit || voice==='lauwo' ? voice : 'auto');
    if (chosen && !explicit) {
      result.push({type:'speech', device, label:device.name+' · '+device.lang});
    } else if (model) {
      result.push(model);
    } else if (!explicit && device) {
      result.push({type:'speech', device, label:device.name+' · '+device.lang});
    }
    return result;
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
      if (label?.dataset.loading) {
        label.textContent = label.dataset.loading;
        delete label.dataset.loading;
      }
      el.classList.remove('playing');
      if (!el.hasAttribute('data-voice-choice')) el.setAttribute('aria-pressed','false');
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
  async function play(text, preference, slow, button, onEnd, onFail, only, onStart) {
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
      let compact = false;
      function retry() {
        if (ticket !== generation || failed) return;
        failed = true;
        // A browser that can't decode Opus gets the same speaker's original MP3.
        if (compact) queue.unshift({...model, original:true});
        release();
        next();
      }
      const label = button?.closest('.sound')?.querySelector('.model-name')
        || button?.closest('.script')?.querySelector('.model-name');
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
        } else {
          if (!model.original && model.pack?.pending?.includes(model.id)) {
            if (label) {
              label.dataset.loading = model.label;
              label.textContent = 'Loading voice…';
            }
            if (document.readyState === 'loading') {
              await new Promise(resolve=>document.addEventListener('DOMContentLoaded',resolve,{once:true}));
            }
            if (ticket !== generation) return;
            if (label) {
              delete label.dataset.loading;
              label.textContent = model.label;
            }
            if (!model.pack.audio[model.id]) return retry();
          }
          url = model.original ? model.url : model.pack?.audio?.[model.id] || model.url;
        }
        // Reuse the element for subsequent scenes under the same play gesture.
        if (!player) player = new Audio();
        if (url.startsWith('data:audio/ogg;')) {
          if (player.canPlayType?.('audio/ogg; codecs="opus"') === '') url = model.url;
          else compact = true;
        }
        player.src = url;
        player.playbackRate = slow ? 0.75 : 1;
        player.preservesPitch = true;
        player.onended = () => { if (!failed) finish(true); };
        player.onerror = retry;
        await player.play();
        if (!failed && ticket === generation && (model.type === 'pack' || model.type === 'recording')) {
          onStart?.(model);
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
  return {init, available, source, course, guest, comparison, note, names, nameOf, googleVoices, hasGoogleCast, castName, preferred, play, stop, clear, save,
    has:text => family.has(text), stored:() => [...family.keys()]};
})();
