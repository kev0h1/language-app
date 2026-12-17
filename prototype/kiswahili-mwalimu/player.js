// A session stores page, task order and feedback so reloading never re-grades an answer.
// Microphone data and unfinished answers never go into the session.
function startSession(kind, id, replace=false) {
  const active = learner.session;
  if (active && !replace) {
    if (active.kind===kind && active.id===id) return go('lesson');
    return modal('Start something new?',`<p>Your answers are saved. Starting a new session will close your unfinished one.</p>
      <div class="choices"><button class="btn primary" data-do="replace" data-value="${kind}/${id||''}">Start new session</button>
      <button class="btn" data-do="resume">Resume current session</button></div>`);
  }
  const session = kind==='lesson' ? Learning.lesson(learner,byId(id),Date.now())
    : Learning.practice(learner,STORIES,kind,Date.now());
  if (!session.tasks.length) return go('practice');
  learner.session = session;
  persist();
  go('lesson');
}
function fullText(text, words) {
  return text.split(/(\p{L}+)/u).map(part=>{
    const word = part.toLowerCase();
    return Object.hasOwn(words,word) ? `<button class="term" data-do="term" data-value="${esc(word)}">${esc(part)}</button>` : esc(part);
  }).join('');
}
function speechTools(text, listening=false) {
  const t = esc(text);
  const source = Voices.source(text,learner.voice);
  return `<div class="sound ${source.type==='none'?'missing':''}"><div class="controls">
    <button class="audio-play" data-do="play" data-value="${t}">${icon('voice')} ${listening?'Play clip':'Listen'}</button>
    <button class="slow" data-do="slow" data-value="${t}" aria-label="Listen slowly">0.75×</button>
    <button class="round" data-do="model" data-value="${t}" aria-label="Record a familiar voice" title="Record a familiar voice">${icon('speak')}<span>Record line</span></button>
    <a class="external-audio" target="_blank" rel="noopener noreferrer" href="https://translate.google.com/?sl=sw&amp;tl=en&amp;op=translate&amp;text=${encodeURIComponent(text)}">Google Translate ↗</a></div>
    <small class="model-name">${esc(source.label)}</small>
    <p class="audio-error" role="status"></p></div>`;
}
function scene(story, page) {
  const [speaker,text,en] = story.pages[page];
  const guided = Learning.level(learner) === 1;
  return `<div class="category">${story.region} · Scene ${page+1} of ${story.pages.length}</div>
    <h2 class="speaker">${speaker}</h2>
    <p class="line-sw" lang="sw">${fullText(text,story.words)}</p>
    ${guided?`<p class="translation">${en}</p>`:`<details class="translation"><summary>Show translation</summary>${en}</details>`}
    ${speechTools(text)}
    ${page===0?`<button class="link companion" data-do="companion" data-value="${story.id}">${icon('listen')} Hear a related story excerpt</button>`:''}
    ${page===0?'<p class="small muted">Tap an underlined word to hear it or save it to your flashcards.</p>':''}
    <div class="player-actions">
      ${page?`<button class="round" aria-label="Previous scene" data-do="previous">${icon('back')}</button>`:''}
      <button class="btn primary" data-do="forward">${page===story.pages.length-1?'Culture note':'Next scene'} ${icon('arrow')}</button>
    </div>`;
}
function note(story) {
  return `<div class="category">Culture note · ${story.region}</div>
    <h2>${story.noteTitle}</h2><p>${story.note}</p>
    <a class="source" href="${story.source[1]}" rel="noopener noreferrer" target="_blank">${story.source[0]} ↗</a>
    <div class="player-actions"><button class="round" aria-label="Previous scene" data-do="previous">${icon('back')}</button>
    <button class="btn primary" data-do="forward">Practise the story ${icon('arrow')}</button></div>`;
}
function question(task,story) {
  if (task.skill==='read') return story.read;
  return task.excerpt ? EXCERPTS[story.id].q : [story.pages[story.listen[0]][1], ...story.listen.slice(1)];
}
function credit(story) {
  const clip = EXCERPTS[story.id];
  return `<details class="credit"><summary>Storybooks Kenya · ${esc(clip.name)}</summary>
    <p>From <a href="https://global-asp.github.io/storybooks-kenya/stories/sw/${clip.id}/#text${clip.page}" target="_blank" rel="noopener noreferrer">African Storybook via Storybooks Kenya ↗</a>.
    Written by ${esc(clip.author)}, translated by ${esc(clip.translator)}, read by ${esc(clip.reader)}.
    Unmodified excerpt · <a href="${clip.lic}" target="_blank" rel="noopener noreferrer">CC BY ${clip.lic.split('/').at(-2)}</a>.</p></details>`;
}
function options(task, story) {
  const q = question(task,story);
  const listen = task.skill==='listen';
  const options = shuffle(q.slice(2));
  return `<h2>${q[1]}</h2>
    ${listen?`${speechTools(q[0],true)}
      ${task.excerpt?credit(story):''}
      <div class="switch-clip"><button class="link" data-do="transcript">Read instead</button>
        <button class="link" data-do="switch">${task.excerpt?'Use scene dialogue':'Try a narrated excerpt'}</button></div>
      <p id="transcript" hidden lang="sw">${esc(q[0])}</p>`:
      `<p lang="sw" class="line-sw compact">${q[0]}</p>`}
    <div class="choices">${options.map(opt => `<button class="option" data-do="answer" data-value="${esc(opt)}" ${listen?'disabled':''}>${esc(opt)} ${icon('right')}</button>`).join('')}</div>
    ${listen?'<p class="small muted" id="listen-status" role="status">Play the clip or read the line to unlock the choices.</p>':''}`;
}
function writing(task, story) {
  const [cue, sentence, gap, hint] = story.write;
  const easy = Learning.scaffold(learner,task);
  return `<h2>${cue}</h2>${easy?`<p class="line-sw compact" lang="sw">${sentence.replace(gap,'_____')}</p>`:''}
    <form id="writing" class="stack"><input type="text" lang="sw" aria-label="Your Kiswahili answer" name="answer" autocomplete="off" spellcheck="false" autocapitalize="off" maxlength="180" required
      placeholder="${easy?'Fill in the missing word':'Write the full sentence in Kiswahili'}">
    <div id="hint" hidden>${hint}</div>
    <div class="player-actions"><button type="button" class="link" data-do="hint">Show hint</button>
      <button class="btn primary">Check answer ${icon('arrow')}</button></div></form>
    <button class="link muted" data-do="reveal">Show me the answer</button>`;
}
function micBox() {
  return `<div class="mic-box"><div class="controls"><button class="btn" data-do="record">${icon('speak')} Record</button>
    <button class="btn" data-do="stop" hidden>Stop recording</button></div>
    <div class="play-take"></div><small class="rec-status" role="status">Up to 30 seconds. Your take stays in this browser.</small></div>`;
}
function immersiveSpeaking(immersive,story) {
  return immersive
    ? `<h2 lang="sw">${story.cue}</h2><details class="translation"><summary>Show task in English</summary>${story.say[0]}</details>`
    : `<h2>${story.say[0]}</h2>`;
}
function speaking(task, story) {
  const immersive = story.cue && Learning.level(learner)===3;
  return immersiveSpeaking(immersive,story) + `
    ${Learning.scaffold(learner,task)?`<p class="translation">Try starting with “${story.say[1].split(' ')[0]}…”</p>`:''}
    ${micBox()}<p class="small muted">You can also practise aloud without the mic. Recordings are discarded when you leave this exercise.</p>
    <button class="btn primary compare" data-do="compare">I’ve said it · Compare ${icon('arrow')}</button>
    <div id="model" hidden><p class="line-sw compact" lang="sw">${story.say[1]}</p>
      ${speechTools(story.say[1])}<p>${story.say[2]}</p>
      <p class="muted small">Self-check · Could you say it without help?</p>
      <div class="controls"><button class="btn" data-do="rate" data-value="miss">Needs practice</button>
        <button class="btn primary" data-do="rate" data-value="pass">Yes, on my own</button></div></div>`;
}
function feedback(session, task, story) {
  const {result, given, example} = session.feedback;
  const skipped = result==='skip';
  const title = {pass:task.skill==='speak'?'You felt confident':'Sahihi! · Correct', miss:'Let’s revisit this', assisted:'With a little help', skip:'Read with support'}[result];
  const line = {listen:question(task,story)[0],read:story.read[0],write:story.write[1],speak:story.say[1]}[task.skill];
  const tip = {listen:task.excerpt ? question(task,story)[2] : story.pages[story.listen[0]][2],read:story.read[2],write:story.write[3],speak:story.say[2]}[task.skill];
  const next = stateWhen(learner.memory[Learning.key(task)]?.due);
  return `<div role="status"><h2>${title}</h2>
    ${given && result==='miss'?`<p class="muted">Your answer · ${esc(given)}</p>`:''}
    <p class="line-sw compact" lang="sw">${line}</p><p>${tip}</p>${task.excerpt ? credit(story) : ''}
    ${speechTools(line)}<p class="muted small">${skipped?'This counted as reading support. Listening progress is unchanged.':`Next review · ${next}`}</p></div>
    ${example?'<p class="muted small">This is one model answer. Other phrasings may work.</p>':''}
    <div class="player-actions"><button class="btn primary" data-do="next-task">${session.index===session.tasks.length-1?'See recap':'Continue'} ${icon('arrow')}</button></div>`;
}
function stateWhen(time) {
  if (!time || time<=Date.now()) return 'Now';
  const minutes = Math.ceil((time-Date.now()) / 60000);
  if (minutes<60) return 'In '+minutes+' min';
  return new Date(time).toLocaleString([],{dateStyle:'medium',timeStyle:'short'});
}
function exercise(session, task, story) {
  const review = session.id && session.id!==story.id ? 'Earlier story · ' : '';
  const heading = `<div class="category">${review}${labels[task.skill]} · ${story.region}</div>`;
  if (session.feedback) return heading + feedback(session,task,story);
  if (task.skill==='speak') return heading + speaking(task,story);
  if (task.skill==='write') return heading + writing(task,story);
  if (task.skill==='listen' && task.excerpt===undefined) {
    const model = Voices.source(story.pages[story.listen[0]][1],learner.voice);
    task.excerpt = model.type==='none' || (session.kind==='listen' && model.type!=='family');
    persist();
  }
  return heading + options(task,story);
}
function recap(session, story) {
  const toRevisit = session.tasks.filter((_,i)=>['miss','assisted'].includes(session.results[i]));
  const skipped = session.results.filter(r=>r==='skip').length;
  return `<div class="category">${story?'Story complete':'Practice complete'}</div>
    <h2>${story?'Take it home':'Keep it fresh'}</h2>
    <p>${story?.home || 'Try using one of these lines in a conversation today.'}</p>
    ${toRevisit.length?`<div class="reminder"><b>For your next review</b>${toRevisit.map(t=>`<p>${labels[t.skill]} · ${byId(t.id).title}</p>`).join('')}</div>`:'<p class="muted">Check Progress to see when your next review is ready.</p>'}
    ${skipped?'<p class="muted small">Transcript-only exercises didn’t change your listening record.</p>':''}
    <div class="player-actions"><button class="link" data-do="finish" data-value="progress">View progress</button>
      <button class="btn primary" data-do="finish" data-value="nyumbani">Done ${icon('check')}</button></div>`;
}
function player() {
  const a = learner.session;
  if (!a) return home();
  const main = byId(a.id), task = a.tasks[a.index];
  const story = byId(task?.id) || main || byId(a.tasks[0].id);
  const pages = main ? main.pages.length+1 : 0;
  const inStory = main && a.page<pages;
  const step = inStory?a.page:pages+a.index;
  const total = pages+a.tasks.length;
  const image = (inStory && main.pages[a.page]?.[3]) || story.id;
  const art = `<img src="art/${image}.webp" class="scene-image art-${image}" alt="">`;
  let content;
  if (inStory) content = a.page===pages-1 ? note(main) : scene(main,a.page);
  else if (task) content = exercise(a,task,Learning.material(story,task));
  else content = recap(a,main);
  return `<div class="lesson-bar">
      <button class="round" data-do="exit" aria-label="Save and exit">${icon('close')}</button>
      <div class="lesson-track"><strong>${main?.title || labels[a.kind] || 'Spaced review'}</strong>
        <div class="track">${Array.from({length:total},(_,i)=>`<i class="${i<step?'complete':i===step?'active':''}"></i>`).join('')}</div></div>
      <span>${Math.min(step+1,total)} / ${total}</span></div>
    <section class="stage"><div class="frame">
      ${art}${image==='matatu'||image==='lamu'?birds():''}
      <div class="caption"><span>${icon('pin')} ${story.region}</span><h2 lang="sw">${story.sw}</h2></div>
      ${['nyatiti','rooftop','isukuti'].includes(image)?'<div class="music-bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>':''}
    </div>
    <div class="script">${content}</div></section>`;
}
function refreshStep() {
  Voices.clear();
  persist();
  paint();
  $('#view').focus({preventScroll:true});
  window.scrollTo(0,0);
}
function score(result, given='', example=false) {
  const a = learner.session;
  if (!a || a.feedback) return;
  const task = a.tasks[a.index];
  Learning.grade(learner,task,result,Date.now());
  a.feedback = {result,given,example};
  a.results.push(result);
  refreshStep();
}
document.addEventListener('submit',e=>{
  if (e.target.id!=='writing') return;
  e.preventDefault();
  const answer = new FormData(e.target).get('answer').trim();
  const a = learner.session;
  const task = a.tasks[a.index], story = Learning.material(byId(task.id),task);
  if (!answer) return;
  const gap = Learning.scaffold(learner,task);
  const pass = Learning.matches(answer,Learning.answers(story,gap)) ||
    (gap && Learning.matches(answer,Learning.answers(story,false)));
  score(pass ? ($('#hint').hidden ? 'pass':'assisted') : 'miss', answer,!pass && !gap);
});
function enableChoices() {
  document.querySelectorAll('.option').forEach(el => el.disabled=false);
  $('#listen-status').textContent = $('#transcript').hidden ? 'Choose the meaning you heard.' : 'Read the line, then choose. This won’t count as listening.';
}
function playerClick(cmd, value, el) {
  const a = learner.session;
  switch (cmd) {
    case 'start': startSession('lesson',value); break;
    case 'practice': startSession(value); break;
    case 'resume': $('#panel').close(); go('lesson'); break;
    case 'replace': $('#panel').close(); startSession(...value.split('/'),true); break;
    case 'exit': if (a.index===a.tasks.length) { learner.session=null; persist(); } go(a.kind==='lesson'?'nyumbani':'practice'); break;
    case 'finish': learner.session=null; persist(); go(value); break;
    case 'previous': a.page--; refreshStep(); break;
    case 'forward': a.page++; refreshStep(); break;
    case 'companion': {
      const s = byId(value), clip = EXCERPTS[value];
      modal('Related listening',`<p class="muted">A passage from another story, read by ${esc(clip.reader)}.</p>
        <p lang="sw" class="line-sw compact">${esc(clip.q[0])}</p>
        ${speechTools(clip.q[0])}${credit(s)}`);
      $('#panel .audio-play').click();
      break;
    }
    case 'term': {
      const story = byId(a.id);
      const line = story.pages[a.page][1];
      const meaning = story.words[value];
      modal(esc(value),`<p>${esc(meaning)}</p>${speechTools(value)}
        <button class="btn primary" data-do="save-word">Add to flashcards</button>`);
      $('[data-do="save-word"]').onclick = () => { $('#panel').close(); addWord(value,meaning,line); };
      break;
    }
    case 'switch': {
      const task = a.tasks[a.index];
      task.excerpt = !task.excerpt;
      refreshStep();
      break;
    }
    case 'transcript':
      $('#transcript').hidden=false;
      el.hidden=true;
      enableChoices();
      break;
    case 'answer': {
      const task = a.tasks[a.index];
      const q = question(task,byId(task.id));
      const assisted = task.skill==='listen' && !$('#transcript').hidden;
      score(assisted ? 'skip' : value===q[2]?'pass':'miss',value);
      break;
    }
    case 'hint': $('#hint').hidden=false; el.hidden=true; break;
    case 'reveal': score('miss'); break;
    case 'compare': $('#model').hidden=false; el.hidden=true; $('#model').scrollIntoView({block:'nearest'}); break;
    case 'rate': score(value); break;
    case 'next-task':
      a.index++;
      delete a.feedback;
      if (a.id && a.index===a.tasks.length) learner.completed[a.id] = Date.now();
      refreshStep();
      break;
    default: voiceClick(cmd,value,el);
  }
}

function voiceSettings() {
  const available = Voices.available();
  modal('Kiswahili voices',`<div class="stack">
    <p>Record a familiar voice for any line. Mizizi plays it first, followed by any installed course audio, then your selected Kiswahili voice.</p>
    <label>Device voice<select id="voice-select">${selectOptions([['auto','Automatic · prefer Kenya'],...available.map(v=>[v.voiceURI,v.name+' · '+v.lang])],learner.voice)}</select></label>
    ${available.length?'':'<p class="muted small">No Kiswahili voice detected. Install a Kiswahili speech voice in your device settings or record the lines below. You can read every scene and stream human narration in listening practice.</p>'}
    <h3>Record story lines</h3>
    <p class="muted small">Choose a story to record your voice or a relative’s, with permission.</p>
    <select aria-label="Story to record" id="voice-story">${selectOptions(STORIES.map(s=>[s.id,s.title]),learner.session?.id || 'matatu')}</select>
    <div id="voice-lines"></div>
    ${Voices.stored().length?`<details><summary>Saved recordings (${Voices.stored().length})</summary>${Voices.stored().map(text=>lineButton(text)).join('')}</details>`:''}
    </div>`);
  const select = $('#voice-select');
  select.onchange = () => {learner.voice=select.value; persist();};
  const story = $('#voice-story');
  story.onchange = () => {
    const s = byId(story.value);
    $('#voice-lines').innerHTML = [...new Set([...s.pages.map(p=>p[1]),s.say[1],s.read[0],s.write[1],s.transfer.say[1],s.transfer.write[1]])].map(lineButton).join('');
  };
  story.onchange();
}
function lineButton(line) {
  return `<button class="voice-line" data-do="model" data-value="${esc(line)}" lang="sw">${icon(Voices.has(line)?'check':'speak')} ${esc(line)}</button>`;
}
function modelDialog(text, back) {
  Voices.clear();
  modal('A familiar voice',`<div class="stack">
    <p lang="sw" class="line-sw compact">${esc(text)}</p>
    ${Voices.has(text)?`<div class="controls"><button class="btn" data-do="play" data-value="${esc(text)}">${icon('play')} Listen</button>
      <button class="link" data-do="delete-model">Remove recording</button></div><p class="audio-error" role="status"></p>`:''}
    <label class="check"><input type="checkbox" id="consent"> I’m an adult recording my own voice or I have the adult speaker’s permission to save it on this device.</label>
    ${micBox()}
    <p class="muted small">Anyone using this browser can play saved recordings. Remove them here or in voice settings.</p>
    <button class="btn primary" id="store-clip" disabled>${Voices.has(text)?'Replace recording':'Save recording'}</button>
    ${back?'<button class="link" data-do="voices">Back to voices</button>':''}</div>`);
  const consent = $('#consent'), saveButton = $('#store-clip'), record = $('#panel [data-do="record"]');
  record.disabled = true;
  consent.onchange = () => {
    record.disabled = !consent.checked;
    saveButton.disabled = !consent.checked || !Voices.take();
  };
  const update = async blob => {
    try {
      await Voices.save(text,blob);
      if (back) { Voices.clear(); voiceSettings(); }
      else $('#panel').close();
      updateVoiceLabels();
    } catch { $('#panel .rec-status').textContent='Couldn’t save in this browser. Check site storage permissions.'; }
  };
  saveButton.onclick = () => {if (consent.checked && Voices.take()) update(Voices.take());};
  const remove = $('#panel [data-do="delete-model"]');
  if (remove) remove.onclick = () => {
    remove.textContent='Confirm removal';
    remove.onclick = () => update(null);
  };
}
function startRecording(el) {
  const box = el.closest('.mic-box');
  const stop = box.querySelector('[data-do="stop"]');
  const info = box.querySelector('.rec-status');
  const preview = box.querySelector('.play-take');
  const saveButton = $('#store-clip');
  if (saveButton) saveButton.disabled=true;
  el.disabled=true;
  preview.innerHTML='';
  info.textContent='Waiting for microphone permission…';
  function reset() {
    el.hidden=false; el.disabled=false; stop.hidden=true;
    const consent = $('#consent');
    if (consent) consent.disabled=false;
  }
  Voices.record(()=>{
    el.hidden=true;
    stop.hidden=false;
    if ($('#consent')) $('#consent').disabled=true;
    info.textContent='Recording · Stops automatically after 30 seconds';
  }, url=>{
    reset();
    const audio = document.createElement('audio');
    audio.controls=true; audio.src=url; audio.onplay=Voices.stop;
    preview.replaceChildren(audio);
    info.textContent='Play it back or record again.';
    el.innerHTML=icon('speak')+' Record again';
    if (saveButton) saveButton.disabled=!$('#consent')?.checked;
  }, ()=>{
    reset();
    info.textContent='Microphone unavailable. Check site permissions or practise aloud.';
  });
}
function voiceClick(cmd, value, el) {
  switch (cmd) {
    case 'voices': Voices.clear(); voiceSettings(); break;
    case 'model': modelDialog(value,!!$('#voice-story')); break;
    case 'record': startRecording(el); break;
    case 'stop': Voices.endCapture(); break;
    case 'play': case 'slow': {
      if (el.classList.contains('playing')) return Voices.stop();
      document.querySelectorAll('audio').forEach(a=>a.pause());
      const message = el.closest('.sound')?.querySelector('.audio-error') || $('#panel .audio-error');
      if (message) message.innerHTML='';
      Voices.play(value,learner.voice,cmd==='slow',el,()=>{
        if (!$('#panel').open && $('#transcript')) enableChoices();
      },()=>{
        if (message && Object.values(EXCERPTS).some(c => c.q[0]===value)) {
          message.textContent='Couldn’t stream this recording. Check your connection or use the transcript.';
        } else if (message) message.innerHTML=`Audio unavailable. Record a familiar voice or <a target="_blank" rel="noopener noreferrer" href="https://translate.google.com/?sl=sw&amp;tl=en&amp;op=translate&amp;text=${encodeURIComponent(value)}">listen on Google Translate ↗</a>.`;
      });
      break;
    }
  }
}
