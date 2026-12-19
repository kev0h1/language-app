// Recording and file selection share one short-lived take. Only an explicit
// save in the voice-note dialog may copy that take into local storage.
const Recorder = (() => {
  const duration = 30;
  let sequence = 0, capture, previewURL, take, pending;
  function limitation() {
    if (window.isSecureContext === false) return 'The mic needs HTTPS or localhost.';
    const policy = document.permissionsPolicy || document.featurePolicy;
    if (policy?.allowsFeature?.('microphone') === false) return 'This view blocks the microphone.';
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      return 'This view doesn’t support direct recording.';
    }
    return '';
  }
  function message(error) {
    switch (error?.name) {
      case 'SecurityError': case 'NotAllowedError':
        return 'Mic access was blocked. Allow the microphone in your browser and phone settings, then try again.';
      case 'NotFoundError': return 'No microphone was found.';
      case 'NotReadableError': case 'AbortError': return 'The mic is busy. Close other apps using it and try again.';
      default: return 'Couldn’t record here. Try your phone’s recorder.';
    }
  }
  function endCapture() {
    if (!capture) return;
    const {recorder, stream, timer} = capture;
    capture = null;
    clearTimeout(timer);
    try {
      if (recorder.state !== 'inactive') recorder.stop();
    } finally {
      stream.getTracks().forEach(track => track.stop());
    }
  }
  function clear() {
    ++sequence;
    endCapture();
    pending?.();
    pending = null;
    if (previewURL) URL.revokeObjectURL(previewURL);
    previewURL = null;
    take = null;
  }
  function accept(blob, done) {
    take = blob;
    previewURL = URL.createObjectURL(blob);
    done(previewURL);
  }
  async function record(started, done, fail) {
    clear();
    const reason = limitation();
    if (reason) return fail(reason);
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
        if (!chunks.length) return fail('The recording was empty. Try again or choose a voice note.');
        accept(new Blob(chunks, {type:recorder.mimeType || chunks[0].type}), done);
      };
      recorder.onerror = e => {
        if (ticket === sequence) { clear(); fail(message(e.error)); }
      };
      recorder.start();
      capture = {recorder, stream, timer:setTimeout(endCapture, duration * 1000)};
      started();
    } catch (err) {
      if (!capture) stream?.getTracks().forEach(track => track.stop());
      if (ticket === sequence) { clear(); fail(message(err)); }
    }
  }
  const formats = {mp3:'mpeg', m4a:'mp4', aac:'aac', opus:'ogg', oga:'ogg', ogg:'ogg',
    wav:'wav', webm:'webm', '3gp':'3gpp', flac:'flac'};
  function format(file) {
    const ext = file.name?.split('.').pop().toLowerCase();
    if (Object.hasOwn(formats, ext)) return 'audio/' + formats[ext];
    return /^audio\//i.test(file.type) ? file.type : '';
  }
  // Check browser playback support. Some WebM notes omit their duration.
  function measure(blob) {
    return new Promise((resolve,reject) => {
      const url = URL.createObjectURL(blob);
      const audio = new Audio();
      let settled = false;
      function finish(seconds) {
        if (settled) return;
        settled = true;
        clearTimeout(timeout);
        pending = null;
        audio.onloadeddata = audio.onerror = null;
        audio.removeAttribute('src');
        audio.load();
        URL.revokeObjectURL(url);
        if (Number.isFinite(seconds) && seconds > 0) resolve(seconds);
        else reject(new Error('Unreadable audio'));
      }
      const timeout = setTimeout(()=>finish(), 10000);
      pending = () => finish();
      audio.onerror = pending;
      audio.onloadeddata = async () => {
        if (Number.isFinite(audio.duration) && audio.duration > 0) return finish(audio.duration);
        try {
          const ctx = new OfflineAudioContext(1, 1, 16000);
          const decoded = await ctx.decodeAudioData(await blob.arrayBuffer());
          finish(decoded.duration);
        } catch { finish(); }
      };
      audio.preload = 'auto';
      audio.src = url;
      audio.load();
    });
  }
  async function importNote(file, done, fail) {
    clear();
    const ticket = sequence;
    if (!file?.size || !format(file)) return fail('Choose an audio file, such as M4A, MP3 or WAV.');
    if (file.size > 8 * 1024 * 1024) return fail('Choose a voice note smaller than 8 MB.');
    try {
      // Detach from the file picker permission and omit the original file name.
      const bytes = await file.arrayBuffer();
      if (ticket !== sequence) return;
      const blob = new Blob([bytes], {type:format(file)});
      const seconds = await measure(blob);
      if (ticket !== sequence) return;
      if (seconds > duration + 0.1) return fail('Trim the note to 30 seconds or less, then choose it again.');
      accept(blob, done);
    } catch {
      if (ticket === sequence) fail('This browser couldn’t play that file. Try an M4A, MP3 or WAV recording.');
    }
  }
  return {limitation, record, endCapture, clear, importNote, take:()=>take, duration};
})();
