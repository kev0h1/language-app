// A session stores page, task order and feedback so reloading never re-grades an answer.
// Microphone data and unfinished answers never go into the session.
function startSession(kind, id) {
  if (kind==='lesson') return JourneyUI.openStory(id);
  JourneyUI.startPractice(kind);
}
// The draft stays in this tab, scoped to the learner and the exact task.
// Only a submitted answer enters persistent feedback. Audio takes are never restored.
function draftKey(a) {
  const task=a?.tasks?.[a.index];
  if (task?.skill!=='write') return;
  return [stateKey,'draft',Journey.key(a),a.index,task.id,Number(!!task.transfer)].join('/');
}
function saveDraft() {
  const input=$('#writing input'), key=draftKey(learner.session);
  if (!input || !key) return;
  try { sessionStorage.setItem(key,input.value); } catch {}
}
function restoreExercise() {
  const a=learner.session;
  if (!a || a.feedback) return;
  if ($('#writing')) {
    try { $('#writing input').value=sessionStorage.getItem(draftKey(a))||''; } catch {}
    if (a.usedHint) { $('#hint').hidden=false; $('[data-do="hint"]').hidden=true; }
  }
  if ($('#transcript') && (a.transcript || a.heard)) {
    $('#transcript').hidden=!a.transcript;
    $('[data-do="transcript"]').hidden=!!a.transcript;
    enableChoices();
  }
  if ($('#spoken-answer')) {
    const task=a.tasks[a.index],story=Learning.material(byId(task.id),task);
    Replies.mount({model:story.say[1]},Learning.level(learner)===3,({ok,fromMic,aided})=>{
      if(!ok){showExample(a);return;}
      score(fromMic?(a.comparing||aided?'assisted':'pass'):'skip', '',false,true);
    },!!a.comparing);
  }
}
document.addEventListener('input',event=>{
  if (event.target.closest('#writing')) saveDraft();
});
function fullText(text, words) {
  return text.split(/(\p{L}+(?:[’']\p{L}+)*)/u).map(part=>{
    const word = part.toLowerCase();
    if (!/^\p{L}+(?:[’']\p{L}+)*$/u.test(part)) return esc(part);
    return Object.hasOwn(words,word) ? `<button data-word class="term" data-do="term" data-value="${esc(word)}">${esc(part)}</button>` : `<span data-word>${esc(part)}</span>`;
  }).join('');
}
function voiceLabel(text,model,changeable=true) {
  const name = `<small class="model-name">${esc(model.label)}</small>`;
  if (changeable && Lauwo.recording(text,false) && (courseVoice(text).original || !Voices.course(text,'auto'))) {
    return `<button class="voice-link" data-act="go" data-tab="lauwo">${name} ${icon('book')}</button>`;
  }
  if (!changeable || !window.MIZIZI_PACK?.speakers || !Voices.course(text,'auto')) return name;
  return `<button class="voice-link" type="button" data-do="line-voices" data-value="${esc(text)}">${name}</button>`;
}
function speechTools(text, listening=false, compact=false, allowSwitch=true) {
  const t = esc(text);
  const useSw=typeof Chapter!=='undefined' && U.tab==='visit' && Chapter.isSw();
  const source = Voices.source(text,courseVoice());
  return `<div class="sound ${source.type==='none'?'missing':''}"><div class="controls">
    <button class="audio-play" data-do="play" data-value="${t}" aria-pressed="false">${icon('voice')} <span>${useSw?'Sikiliza':listening?'Play line':'Listen'}</span><span>${useSw?'Acha':'Stop'}</span></button>
    <button class="slow" data-do="slow" data-value="${t}" aria-label="Listen slowly" aria-pressed="false">0.75×</button>
    ${listening || compact?'':`<button class="note-button" data-do="model" data-value="${t}">${icon('speak')} ${useSw?'Rekodi':'Voice note'}</button>`}
    </div>${voiceLabel(text,source,allowSwitch && !listening && !$("#panel").open)}
    <p class="audio-error" role="status"></p></div>`;
}
function storyControl(page, total) {
  return `<button class="link story-play" data-do="play-story" aria-pressed="false" ${page===total-1?'hidden data-last-scene':''}>
    ${icon('listen')}<span>${page?'Play from here':'Play whole story'}</span><span>Stop story</span></button>`;
}
function playStory(button) {
  if (button.classList.contains('playing')) return Voices.stop();
  const session = learner.session;
  const story = byId(session.id);
  const text = story.pages[session.page][1];
  button.hidden = false;
  Voices.play(text,courseVoice(),false,button,()=>{
    if (session.page === story.pages.length-1) return;
    session.page++;
    refreshStep();
    playStory($('.story-play'));
  },()=>{ $('.audio-error').textContent='Playback stopped here. Tap Listen to try this line again.'; });
}
function scene(story, page) {
  const [speaker,text,en] = story.pages[page];
  const guided = Learning.level(learner) === 1;
  return `<div class="category">${story.region} · Scene ${page+1} of ${story.pages.length}</div>
    <h2 class="speaker">${speaker}</h2>
    <p class="line-sw" lang="sw">${fullText(text,story.words)}</p>
    ${guided?`<p class="translation">${en}</p>`:`<details class="translation"><summary>Show translation</summary>${en}</details>`}
    ${speechTools(text)}
    ${storyControl(page, story.pages.length)}
    ${page===0?'<p class="small muted">Tap an underlined word to hear it or save it to your flashcards.</p>':''}
    <div class="player-actions">
      ${page?`<button class="round" aria-label="Previous scene" data-do="previous">${icon('back')}</button>`:''}
      <button class="btn primary" data-do="forward">${page===story.pages.length-1?'Try the grammar':'Next scene'} ${icon('arrow')}</button>
    </div>`;
}
function note(story) {
  return `<div class="category">Culture note · ${story.region}</div>
    <h2>${story.noteTitle}</h2><p>${story.note}</p>
    ${story.id==='nyatiti'?`<section class="solo">
      <strong>Listen for the strings and the beat</strong>
      <p>Joginda Boys · 40 seconds · YouTube</p>
      <button type="button" class="btn" id="solo-play">Play nyatiti solo</button>
      <div id="solo-player"></div>
    </section>`:''}
    <small class="source">${esc(story.source[0])}</small>
    <div class="player-actions"><button class="round" aria-label="Previous scene" data-do="previous">${icon('back')}</button>
    <button class="btn primary" data-do="forward">Practise the story ${icon('arrow')}</button></div>`;
}
function question(task,story) {
  if (task.skill==='read') return story.read;
  return [story.pages[story.listen[0]][1], ...story.listen.slice(1)];
}
function options(task, story) {
  const q = question(task,story);
  const listen = task.skill==='listen';
  const s=learner.session;
  if (listen && learner.nyumbani?.quiet)s.transcript=true;
  if (!s.order) { s.order=shuffle(q.slice(2)); persist(); }
  const options=s.order;
  return `<h2>${q[1]}</h2>
    ${listen?`${speechTools(q[0],true)}
      <button class="link" data-do="transcript">Read instead</button>
      <p id="transcript" hidden lang="sw">${esc(q[0])}</p>`:
      `<p lang="sw" class="line-sw compact">${q[0]}</p>${speechTools(q[0])}`}
    <div class="choices">${options.map(opt => `<button class="option" data-do="answer" data-value="${esc(opt)}" ${listen?'disabled':''}>${esc(opt)} ${icon('right')}</button>`).join('')}</div>
    ${listen?'<p class="small muted" id="listen-status" role="status">Listen to the line or read it to unlock the choices.</p>':''}`;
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
function micBox(text) {
  const reason = Recorder.limitation();
  const linkable = text && recordableLines().includes(text);
  const address = location.origin + location.pathname + (linkable?'#record-'+audioId(text):'#practice');
  const onPhone = `<button class="btn" data-do="capture">${icon('speak')} Phone recorder</button>`;
  return `<div class="mic-box">
    <div class="controls mic-actions">
      ${reason ? onPhone : `<button class="btn" data-do="record">${icon('speak')} Record</button>`}
      <button class="btn" data-do="stop" hidden>Stop recording</button>
      <button class="btn" data-do="choose">Choose audio</button>
    </div>
    <input type="file" accept="audio/*" capture="user" data-file="capture" aria-label="Open phone recorder" hidden>
    <input type="file" accept="audio/*,.m4a,.mp3,.ogg,.opus,.wav,.webm,.aac,.3gp,.flac" data-file="choose" aria-label="Choose voice note" hidden>
    <div class="play-take"></div>
    <small class="rec-status" role="status">${reason || 'Up to 30 seconds. Audio stays in this browser.'}</small>
    <details class="mic-help" ${reason?'open':''}><summary>Recording help</summary>
      <p>Save a short note in your phone’s recorder, then tap <b>Choose audio</b>. Use up to 30 seconds and 8 MB.</p>
      ${reason?'':onPhone}
      <p>On Android, turn on Mic access. Under Settings → Apps → Chrome → Permissions, allow Microphone. In Chrome → Settings → Site settings → Microphone, allow this site.</p>
      <p>If this view blocks the mic or file picker, paste this link into Chrome or Safari. Progress and recordings stay in the browser you use.</p>
      <button class="link" data-do="copy-app">Copy ${linkable?'line':'app'} link</button>
      <input class="app-url" type="text" readonly hidden aria-label="App link" value="${esc(address)}">
    </details>
  </div>`;
}
function immersiveSpeaking(immersive,story) {
  return immersive
    ? `<h2 lang="sw">${story.cue}</h2>${speechTools(story.cue)}<details class="translation"><summary>Show task in English</summary>${story.say[0]}</details>`
    : `<h2>${story.say[0]}</h2>`;
}
function speaking(task, story) {
  const immersive = Learning.level(learner)===3;
  const shown = learner.session.comparing;
  return immersiveSpeaking(immersive && story.cue,story) + `
    ${Learning.scaffold(learner,task)?`<p class="translation">Try starting with “${story.say[1].split(' ')[0]}…”</p>`:''}
    ${shown?`<div class="ch-recap"><p class="line-sw compact" lang="sw">${story.say[1]}</p>
      ${speechTools(story.say[1],false,true)}<p>${story.say[2]}</p></div>`:''}
    ${Replies.widget(immersive)}
    <button class="link" data-do="speaking-example">${shown?(immersive?'Endelea kwa msaada':'Move on with help'):(immersive?'Ona mfano':'See an example')}</button>`;
}
function feedback(session, task, story) {
  const {result, given, example} = session.feedback;
  const skipped = result==='skip';
  const title = {pass:'Sahihi! · Correct', miss:'Let’s revisit this', assisted:'With a little help', skip:task.skill==='speak'?'Practice reply':'Read with support'}[result];
  const line = {listen:question(task,story)[0],read:story.read[0],write:story.write[1],speak:story.say[1]}[task.skill];
  const tip = {listen:story.pages[story.listen[0]][2],read:story.read[2],write:story.write[3],speak:story.say[2]}[task.skill];
  const next = stateWhen(learner.memory[Learning.key(task)]?.due);
  return `<div role="status"><h2>${title}</h2>
    ${given && result==='miss'?`<p class="muted">Your answer · ${esc(given)}</p>`:''}
    <p class="line-sw compact" lang="sw">${line}</p><p>${tip}</p>
    ${speechTools(line)}<p class="muted small">${skipped?(task.skill==='speak'?'Speaking progress is unchanged.':'This counted as reading support. Listening progress is unchanged.'):`Next review · ${next}`}</p></div>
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
  return heading + options(task,story);
}
function recap(session, story) {
  const toRevisit = session.tasks.filter((_,i)=>['miss','assisted'].includes(session.results[i]));
  const skipped = session.results.filter(r=>r==='skip').length;
  return `<div class="category">${story?'Story complete':'Practice complete'}</div>
    <h2>${story?'Take it home':'Keep it fresh'}</h2>
    <p>${story?.home || 'Try using one of these lines in a conversation today.'}</p>
    ${story?.id==='rain' && !learner.completed.cups?`<button class="episode-link" data-do="start" data-value="cups">${artwork('cups')}<span>Join Nia for tea<strong>The third cup</strong></span>${icon('right')}</button>`:''}
    ${toRevisit.length?`<div class="reminder"><b>For your next review</b>${toRevisit.map(t=>`<p>${labels[t.skill]} · ${byId(t.id).title}</p>`).join('')}</div>`:'<p class="muted">Check Progress to see when your next review is ready.</p>'}
    ${skipped?'<p class="muted small">Reading and typing alternatives leave listening and speaking progress unchanged.</p>':''}
    <div class="player-actions"><button class="link" data-do="finish" data-value="progress">View progress</button>
      <button class="btn primary" data-do="finish" data-value="nyumbani">Done ${icon('check')}</button></div>`;
}
function player() {
  const a = learner.session;
  if (!a) return home();
  const main=byId(a.id), task=a.tasks[a.index];
  const pages=main ? main.pages.length+2 : 0;
  const where=main?Journey.phase(a,main):null;
  const returning=main && (JourneyUI.returning() || a.breakPoint);
  const story=main && where!=='practice'?main:byId(task?.id)||main||byId(a.tasks[0].id);
  const step=main && a.page<pages?a.page:pages+a.index;
  const total=pages+a.tasks.length;
  const image=returning?JourneyUI.fromLast(a,main)[3]:
    where==='scene'?main.pages[a.page][3]||main.id:story.id;
  const frameStory=returning?(byId(image)||main):story;
  const art=artwork(image,'scene-image');
  let content;
  if (returning) content=JourneyUI.returnCard(a,main);
  else if (where==='scene') content=scene(main,a.page);
  else if (where==='pattern') content=JourneyUI.pattern(a);
  else if (where==='culture') content=note(main);
  else if (task) content=exercise(a,task,Learning.material(story,task));
  else content=recap(a,main);
  const change=main && where!=='done';
  return `<div class="lesson-bar">
      <button class="round" data-do="exit" aria-label="Save and exit">${icon('close')}</button>
      <div class="lesson-track"><strong>${main?.title || labels[a.kind] || 'Spaced review'}</strong>
        <div class="track">${Array.from({length:total},(_,i)=>`<i class="${i<step?'complete':i===step?'active':''}"></i>`).join('')}</div></div>
      ${change?`<button class="lesson-pace" data-do="change-pace" aria-label="Change practice">${icon('plan')} ${a.minutes===2?'Brief':a.minutes===5?'Short':'Full'}</button>`:''}
      <span class="lesson-count">${Math.min(step+1,total)} / ${total}</span></div>
    <section class="stage ${returning?'rejoin':where==='pattern'?'in-grammar':''}"><div class="frame">
      ${art}${image==='rain'?'<div class="shower" aria-hidden="true"></div>':''}${image==='matatu'||image==='lamu'?birds():''}
      <div class="caption"><span>${icon('pin')} ${frameStory.region}</span><h2 lang="sw">${frameStory.sw}</h2></div>
      ${['nyatiti','rooftop','isukuti'].includes(image)?'<div class="music-bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>':''}
    </div>
    <div class="script">${content}</div></section>`;
}
function showExample(a) {
  const pending=$('#spoken-answer textarea')?.value;
  a.comparing=true;refreshStep();
  const field=$('#spoken-answer textarea');
  if(field&&pending){field.value=pending;field.oninput();}
}
function refreshStep(touch=true) {
  Voices.clear();
  if (touch) Journey.stamp(learner.session,Date.now());
  persist();
  paint();
  $('#view').focus({preventScroll:true});
  window.scrollTo(0,0);
}
function score(result, given='', example=false, reviewed=false) {
  const a = learner.session;
  if (!a || a.feedback) return;
  const task = a.tasks[a.index];
  Learning.grade(learner,task,result,Date.now());
  if(task.skill==='write') {
    try { sessionStorage.removeItem(draftKey(a)); } catch {}
  }
  a.feedback = {result,given,example};
  a.results.push(result);
  if(reviewed)Journey.nextTask(learner,Date.now());
  refreshStep();
  if(reviewed)LessonAudio.next();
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
  if (JourneyUI.handle(cmd,value)) return;
  switch (cmd) {
    case 'start': startSession('lesson',value); break;
    case 'practice': startSession(value); break;
    case 'resume': $('#panel').close(); go('lesson'); break;
    case 'exit':
      if (a.index===a.tasks.length) { learner.session=null; persist(); }
      else if (a.breakPoint || JourneyUI.returning()) return JourneyUI.pause(a);
      else { Journey.stamp(a,Date.now());persist(); }
      go(a.kind==='lesson'?'nyumbani':'practice');
      break;
    case 'finish': learner.session=null; persist(); go(value); break;
    case 'previous': a.page--; refreshStep(); break;
    case 'forward': Journey.forward(a,byId(a.id)); refreshStep(); LessonAudio.next(); break;
    case 'play-story': playStory(el); break;
    case 'term': {
      Voices.stop();
      const story = byId(a.id);
      const line = story.pages[a.page][1];
      const meaning = story.words[value];
      modal(esc(value),`<p>${esc(meaning)}</p>${speechTools(value)}
        <button class="btn primary" data-do="save-word">Add to flashcards</button>`);
      $('[data-do="save-word"]').onclick = () => { $('#panel').close(); addWord(value,meaning,line); };
      break;
    }
    case 'transcript':
      a.transcript=true;persist();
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
    case 'hint': a.usedHint=true;persist();$('#hint').hidden=false; el.hidden=true; break;
    case 'reveal': score('miss'); break;
    case 'speaking-example':
      if(a.comparing)score('skip','',false,true);
      else showExample(a);
      break;
    case 'next-task':
      Journey.nextTask(learner,Date.now());
      refreshStep();LessonAudio.next();
      break;
    default: voiceClick(cmd,value,el);
  }
}

function voiceChoices(line, currentLine) {
  const main = window.MIZIZI_PACK;
  const single = main?.alternate ? Object.entries(Voices.names).filter(([key])=>Voices.course(line,key)) : [];
  const googleCast = Voices.hasGoogleCast();
  const extra = !googleCast && main?.jabali && main.neema;
  const pair = Voices.castName();
  const guest = googleCast && main?.nia;
  const choice = (value,name,detail,art='')=>`<button class="voice-choice" type="button" data-voice-choice="${value}" aria-pressed="${learner.voice===value}">
      ${art}<span class="choice-mark">${icon('play')}${icon('check')}${icon('voice')}</span>
      <span><strong>${name}</strong><small>${detail}</small></span>
    </button>`;
  const chirp = Voices.googleVoices().filter(id=>Voices.course(line,id));
  const kenya = single.filter(([id])=>id.startsWith('sw-KE-'));
  const more = single.filter(([id])=>id.startsWith('sw-TZ-') || (extra && id.startsWith('sw-voca-')));
  const taxi = Lauwo.cards[0];
  const mismatch = currentLine && !Lauwo.recording(currentLine);
  const fallback = mismatch && Voices.nameOf(Voices.course(currentLine,'auto')?.speaker);
  const sample = Lauwo.preview(currentLine);
  const demo = sample===taxi.ex ? 'a sample from Read together' : '“'+esc(sample)+'” on its own';
  return `<section class="audition">
    ${main?.speakers?`<div class="category">Kenya · ${googleCast?'Google HD':'AI voices'}</div>
      <div class="voice-grid">
        ${choice('auto',esc(pair),guest?'By character · Leda as Nia':'Default · By character')}
        ${!googleCast?kenya.map(([key,name])=>choice(key,name,'Solo')).join(''):''}
        ${chirp.map(id=>choice(id,Voices.nameOf(id),googleCast?'Solo':'Google HD')).join('')}
      </div>
      <p class="voice-hint">${googleCast?'Charon and Kore':'Rafiki and Zuri'} take turns in stories. ${googleCast?'Kore':'Zuri'} reads the flashcards. Pick a solo voice to hear it throughout.</p>
      ${guest?`<p class="voice-hint">Leda is the guest AI voice for Nia throughout the chapter and both Saturday stories. For Kore on Nia’s lines too, choose the duo below.</p>
        <div class="voice-grid guest-duo">${choice('duo','Charon &amp; Kore only','Kore reads Nia')}</div>`:''}`:''}
    <div class="listen-sample" hidden><small class="category" role="status" id="audition-label"></small>
      <p lang="sw" id="audition-text"></p></div>
    <p class="audio-error" role="status"></p>
    ${extra || chirp.length?`<button id="compare-voices" type="button" aria-pressed="false" class="link" hidden>${icon('listen')}<span></span></button>`:''}
    <div class="reader-pick">
      ${choice('lauwo','Lauwo George','Human · Read together',`<img src="${Lauwo.media(taxi.page+'.jpg')}" alt="">`)}
      <p class="voice-hint">${Lauwo.words.length} course words and ${Lauwo.cards.length} story cards in his own voice.${guest?' The course cast reads the rest.':main?.speakers?' '+esc(pair)+' read the rest.':''}</p>
      ${fallback?`<p class="voice-limit">${fallback} reads the full line. Tap Lauwo to hear ${demo}.</p>`:''}
      <button class="link" type="button" data-do="lauwo-link">${icon('listen')} Practise with Lauwo</button>
    </div>
    ${main?.tz || more.length || googleCast?`<details class="voice-credits more-voices" ${googleCast && (learner.voice==='cast-ke' || [...kenya,...more].some(([id])=>id===learner.voice) || learner.voice==='cast-tz')?'open':''}><summary>More AI voices</summary>
      <div class="voice-grid">
        ${googleCast?kenya.map(([key,name])=>choice(key,name,'Kenya')).join('')+choice('cast-ke','Rafiki &amp; Zuri','By character'):''}
        ${more.map(([id,name])=>choice(id,name,id.startsWith('sw-TZ-')?'Tanzania':'Experimental')).join('')}
        ${main.tz?choice('cast-tz','Daudi &amp; Rehema','By character'):''}
      </div>
      <p class="voice-hint">Rafiki and Daudi can sound alike, as can Zuri and Rehema. Zuri and Rehema read the flashcards in their pairs.</p>
    </details>`:''}
    ${Lauwo.credits()}
    ${extra || chirp.length?`<details class="voice-credits"><summary>AI voice credits</summary>
      <p>Rafiki and Zuri use Microsoft’s Kenyan setting. Daudi and Rehema use its Tanzanian setting. Differences in accent can be subtle.</p>
      ${chirp.length?'<p>Google HD voices use Google Cloud Chirp 3 HD for Kenyan Kiswahili.</p>':''}
      ${extra?`<p>Jabali and Neema are Mizizi names for two other AI voices. Their pronunciation needs speaker review. We haven’t assigned either a regional accent.</p>
      <p>Generated with <a href="https://huggingface.co/adoamesh/tiny-voca-swahili" target="_blank" rel="noopener noreferrer">tiny-voca Kiswahili by adoamesh</a>, trained on <a href="https://huggingface.co/datasets/google/WaxalNLP" target="_blank" rel="noopener noreferrer">Google WAXAL</a>. These two audio sets are trimmed and encoded for playback under <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>.</p>`:''}</details>`:''}</section>`;
}
function voiceSettings(currentLine) {
  const available = Voices.available();
  const pack = window.MIZIZI_PACK;
  const samples = currentLine && Voices.course(currentLine,'auto') ? [currentLine] :
    STORIES[0].pages.slice(1,3).map(page=>page[1]);
  const options = voiceChoices(samples[0],currentLine);
  modal('Kiswahili voices',`<div class="stack voice-settings">
    <p class="voice-intro">Tap a name to hear it and save your choice.</p>
    <div class="voice-current" role="status">${icon('check')}<span id="voice-saved"></span></div>
    ${options}
    ${available.length?`<label>Device voice<select id="voice-select">${selectOptions([
      ['',pack?.speakers?'Use course voices':'Automatic'],...available.map(v=>[v.voiceURI,v.name+' · '+v.lang])
    ],learner.voice)}</select><small class="muted">Device voices may need an internet connection.</small></label>`:''}
    ${Voices.stored().length?`<label class="check"><input type="checkbox" id="prefer-notes" ${learner.useNotes!==false?'checked':''}> Play my saved voice notes first on matching lines</label>`:''}
    ${rowButton('data-do="family-link"','book','Read together','Listen to both picture books with Lauwo.')}
    <h3>Voice notes</h3>
    <p class="muted small">Choose a line to record or import a familiar voice.</p>
    <select aria-label="Story to record" id="voice-story">${selectOptions(STORIES.map(s=>[s.id,s.title]),learner.session?.id || 'matatu')}</select>
    <div id="voice-lines"></div>
    ${Voices.stored().length?`<details><summary>Saved recordings (${Voices.stored().length})</summary>${Voices.stored().map(text=>lineButton(text)).join('')}</details>`:''}
    </div>`);
  const select = $('#voice-select');
  const buttons = [...document.querySelectorAll('[data-voice-choice]')];
  const text = $('#audition-text'), label = $('#audition-label');
  const notes = $('#prefer-notes');
  const compare = $('#compare-voices');
  const error = $('.audition .audio-error');
  function comparison() {
    return Voices.comparison(samples[0],learner.voice);
  }
  function resetSample() {
    text.parentElement.hidden = true;
    text.textContent = label.textContent = '';
    if (compare) {
      const pair = comparison();
      compare.hidden = pair.length !== 2;
      compare.querySelector('span').textContent = 'Compare '+pair.map(v=>Voices.nameOf(v.speaker)).join(' & ');
    }
  }
  function showChoice(saved=false) {
    const active = learner.voice;
    for (const button of buttons) button.setAttribute('aria-pressed',String(button.dataset.voiceChoice===active));
    const system = available.find(v=>v.voiceURI===active);
    if (select) select.value = system?.voiceURI || '';
    const expired = active?.startsWith('sw-KE-Chirp3-HD-') && !Voices.googleVoices().includes(active);
    const name = (active==='lauwo' && 'Lauwo George') || Voices.nameOf(active) || system?.name ||
      (active==='cast-tz' && pack?.tz ? 'Daudi & Rehema' : active==='cast-ke'?'Rafiki & Zuri' :
        pack?.speakers?Voices.castName():'Automatic');
    const cast = active==='duo'?'Charon & Kore only':active==='auto' && pack?.nia?'Charon & Kore · Leda as Nia':name;
    const prefix = saved ? (storeOK?'Saved':'This visit only') : expired?'Unavailable':'In use';
    $('#voice-saved').textContent = prefix+' · '+cast+(notes?.checked?' · Notes first':'');
  }
  function choose(voice) {
    Voices.stop();
    learner.voice = voice;
    resetSample();
    if (error) error.textContent='';
    persist();
    showChoice(true);
    updateVoiceLabels();
    const practice = $('.study-footer [data-do="voices"]');
    if (practice) practice.innerHTML = StoryCards.settingsLabel();
    const language = $('#mast .language');
    if (language) language.innerHTML = languageButton();
  }
  if (notes) notes.onchange = () => {
    learner.useNotes = notes.checked;
    choose(learner.voice);
  };
  if (select) select.onchange = ()=>choose(select.value || 'auto');
  function audition(button, sequence) {
    error.textContent = '';
    if (button.classList.contains('playing')) {
      Voices.stop();
      resetSample();
      return;
    }
    const comparing = button === compare;
    function playSample(i) {
      const {line,model} = sequence[i];
      function failed() {
        resetSample();
        error.textContent = 'This voice couldn’t play. Tap it to retry.';
      }
      if (!model) return failed();
      text.parentElement.hidden = false;
      text.textContent = line;
      label.textContent = 'Loading voice…';
      if (comparing) compare.querySelector('span').textContent = 'Stop comparison';
      Voices.play(line,null,false,button,()=>{
        if (sequence[i+1]) playSample(i+1);
        else resetSample();
      },failed,model,playing=>{
        const suffix = sequence.length > 1 ? ' · '+(i+1)+' of '+sequence.length : ' · Tap again to stop';
        const who = playing.speaker==='lauwo' ? 'Lauwo George' : Voices.nameOf(playing.speaker);
        label.textContent = 'Playing · '+who+suffix;
      });
    }
    if (sequence.length) playSample(0);
  }
  if (compare) compare.onclick = () => {
    const line = samples[0];
    audition(compare,comparison().map(model=>({line,model})));
  };
  for (const button of buttons) {
    button.onclick = () => {
      const choice = button.dataset.voiceChoice;
      if (!button.classList.contains('playing')) choose(choice);
      if (choice==='lauwo') {
        const line = Lauwo.preview(currentLine);
        return audition(button,[{line,model:Lauwo.recording(line)}]);
      }
      // Start both cast previews on the one role that changes. A preview
      // launched from a specific line must always use that exact line.
      const previewNia = !currentLine && pack?.nia && ['auto','duo'].includes(choice);
      const lines = previewNia ? [byId('rain').pages[0][1],...samples] :
        Voices.nameOf(choice) ? [samples[0]] : samples;
      audition(button,lines.map(line=>({line,model:Voices.course(line,choice)})));
    };
  }
  resetSample();
  showChoice();

  const story = $('#voice-story');
  story.onchange = () => {
    const s = byId(story.value);
    $('#voice-lines').innerHTML = [...new Set([...s.pages.map(p=>p[1]),s.say[1],s.read[0],s.write[1],s.transfer.say[1],s.transfer.write[1],s.transfer.cue])].filter(Boolean).map(lineButton).join('');
  };
  story.onchange();
}
function lineButton(line) {
  return `<button class="voice-line" data-do="model" data-value="${esc(line)}" lang="sw">${icon(Voices.has(line)?'check':'speak')} ${esc(line)}</button>`;
}
function recordableLines() {
  return [
    ...Nyumbani.prompts,
    ...STORIES.flatMap(s=>[...s.pages.map(p=>p[1]),...Object.keys(s.words),
      s.say[1],s.read[0],s.write[1],s.transfer.say[1],s.transfer.write[1],s.transfer.cue]),
    ...DECK.flatMap(c=>[c.sw,c.type==='gap'?gapSent(c):c.ex]),
    ...READS.flatMap(r=>[...Object.keys(r.gloss),...r.lines.map(l=>l.t)])
  ].filter(Boolean);
}
function openVoiceLink() {
  const id = location.hash.match(/^#record-([a-f0-9]{8})$/)?.[1];
  if (!id) return;
  const line = recordableLines().find(t=>audioId(t)===id);
  if (line) {
    history.replaceState(null,'','#nyumbani');
    modelDialog(line,false);
  }
}
function modelDialog(text, back) {
  Voices.clear();
  modal('Voice note',`<div class="stack voice-editor">
    <p lang="sw" class="line-sw compact">${esc(text)}</p>
    <div class="controls">
      ${!Voices.has(text)&&Voices.source(text,courseVoice()).type==='none'?'':`<button class="link" data-do="${Voices.has(text)?'play-note':'play'}" data-value="${esc(text)}">${icon('voice')} ${Voices.has(text)?'Play saved note':'Hear the line'}</button>`}
      ${Voices.has(text)?'<button class="link" data-do="delete-model">Remove note</button>':''}
    </div><p class="audio-error" role="status"></p>
    <label class="check"><input type="checkbox" id="consent"> I’m an adult using my own voice or have the adult speaker’s permission to save this recording here.</label>
    ${micBox(text)}
    <p class="muted small">Anyone using this browser can play or remove the note. Choose whether saved notes play first in voice settings.</p>
    <button class="btn primary" id="store-clip" disabled>${Voices.has(text)?'Replace voice note':'Save voice note'}</button>
    ${back?'<button class="link" data-do="voices">Back to voices</button>':''}</div>`);
  const consent = $('#consent'), saveButton = $('#store-clip'), box = $('#panel .mic-box');
  consent.onchange = () => {
    box.querySelectorAll('button:not([data-do="copy-app"]),input[type="file"]').forEach(el=>el.disabled=!consent.checked);
    saveButton.disabled = !consent.checked || !Recorder.take();
  };
  consent.onchange();
  const update = async blob => {
    saveButton.disabled = true;
    try {
      await Voices.save(text,blob);
      if (box.isConnected) {
        if (back) { Voices.clear(); voiceSettings(); }
        else $('#panel').close();
      }
      updateVoiceLabels();
    } catch {
      box.querySelector('.rec-status').textContent='Couldn’t update recordings here. Allow site storage in your browser and try again.';
      consent.onchange();
    }
  };
  saveButton.onclick = () => {if (consent.checked && Recorder.take()) update(Recorder.take());};
  const remove = $('#panel [data-do="delete-model"]');
  if (remove) remove.onclick = () => {
    remove.textContent='Confirm removal';
    remove.onclick = () => update(null);
  };
}
function takeInput(box, file) {
  const root = box.closest('.voice-editor, .script');
  const stop = box.querySelector('[data-do="stop"]');
  const info = box.querySelector('.rec-status');
  const preview = box.querySelector('.play-take');
  const help = box.querySelector('.mic-help');
  const consent = root.querySelector('#consent');
  if (consent && !consent.checked) return;
  Voices.stop();
  preview.replaceChildren();
  help.open = false;
  const lock = busy => {
    root.querySelectorAll('button:not([data-do="stop"],[data-do="copy-app"]),#consent').forEach(el=>el.disabled=busy);
    if (!busy) consent?.onchange();
    stop.hidden = !busy || !!file;
    box.querySelector('.mic-actions [data-do="record"]')?.toggleAttribute('hidden',busy);
  };
  lock(true);
  const fail = message => {
    lock(false);
    info.textContent=message;
    help.open=true;
  };
  const done = url => {
    lock(false);
    const audio = document.createElement('audio');
    audio.controls=true;
    audio.setAttribute('aria-label','Your voice note');
    audio.onplay=Voices.stop;
    audio.onerror=()=>{
      if (!audio.isConnected) return;
      Recorder.clear();
      preview.replaceChildren();
      fail('This browser couldn’t play the note. Choose an M4A, MP3 or WAV file.');
    };
    audio.src=url;
    preview.replaceChildren(audio);
    info.textContent='Play it back or try another take.';
  };
  if (file) {
    info.textContent='Checking the voice note…';
    Recorder.importNote(file,done,fail);
    return;
  }
  stop.textContent='Cancel';
  stop.onclick=()=>{
    Recorder.clear();
    lock(false);
    info.textContent='Recording cancelled. You can also choose an audio file.';
  };
  info.textContent='Waiting for microphone permission…';
  Recorder.record(()=>{
    stop.textContent='Stop recording';
    stop.onclick=()=>{
      stop.hidden=true;
      info.textContent='Preparing playback…';
      Recorder.endCapture();
    };
    info.textContent='Recording · Stops automatically after 30 seconds';
  },done,fail);
}
document.addEventListener('change',e=>{
  const input = e.target;
  if (!input.matches('.mic-box input[type="file"]') || !input.files.length) return;
  const file = input.files[0];
  input.value='';
  takeInput(input.closest('.mic-box'),file);
});
async function copyApp(button) {
  const address = button.parentElement.querySelector('.app-url');
  try {
    await navigator.clipboard.writeText(address.value);
    button.textContent='Copied';
  } catch {
    address.hidden=false;
    address.select();
    button.textContent='Select and copy this link';
  }
}
function voiceClick(cmd, value, el) {
  switch (cmd) {
    case 'lauwo-link': $('#panel').close(); go('lauwo'); break;
    case 'family-link': $('#panel').close(); go('together'); break;
    case 'line-voices': Voices.stop(); voiceSettings(value); break;
    case 'voices': Voices.clear(); voiceSettings(); break;
    case 'model': modelDialog(value,!!$('#voice-story')); break;
    case 'record': takeInput(el.closest('.mic-box')); break;
    case 'capture': case 'choose': {
      const box = el.closest('.mic-box');
      box.querySelector('.mic-help').open=true;
      box.querySelector('[data-file="'+cmd+'"]').click();
      break;
    }
    case 'copy-app': copyApp(el); break;
    case 'play-note': case 'play': case 'slow': {
      Replies.clear();
      if (el.classList.contains('playing')) return Voices.stop();
      document.querySelectorAll('audio').forEach(a=>a.pause());
      const message = el.closest('.sound')?.querySelector('.audio-error') || $('#panel .audio-error');
      if (message) message.textContent='';
      Voices.play(value,courseVoice(value),cmd==='slow',el,()=>{
        if (U.tab==='visit' && !$('#panel').open && el.closest('[data-hearing]')) Chapter.heard();
        if (!$('#panel').open && $('#transcript') && el.closest('.script')) {
          learner.session.heard=true;
          persist();
          enableChoices();
        }
      },()=>{
        if (message) message.textContent='Couldn’t play this line. Try again or choose a different voice.';
      },cmd==='play-note'?Voices.note():undefined);
      break;
    }
  }
}

document.addEventListener('click',event=>{
  if(event.target.id!=='solo-play')return;
  Voices.stop();
  const slot=document.getElementById('solo-player');
  const playing=!!slot.firstChild;
  slot.replaceChildren();
  if(!playing){
    const frame=document.createElement('iframe');
    frame.title='Nyatiti solo · Joginda Boys · Singing Wells';
    frame.allow='autoplay; encrypted-media';
    frame.referrerPolicy='strict-origin-when-cross-origin';
    frame.src='https://www.youtube-nocookie.com/embed/BQYtWOBQyBQ?autoplay=1&playsinline=1';
    slot.append(frame);
  }
  event.target.textContent=playing?'Play nyatiti solo':'Close player';
});
