// The story course is local and independent of the optional Mwalimu cloud account.
const profileBase = 'mizizi.course.v1';
let activeId = '';
try {
  const id = localStorage.getItem('mizizi.current');
  if (id && /^-[a-z0-9]+$/.test(id)) activeId = id;
} catch {}
const stateKey = profileBase + activeId;
const deckKey = 'ksw_state' + activeId;
let learner = Learning.initial(), storeOK = true;
const byId = id => STORIES.find(s => s.id === id);
const labels = {listen:'Listening', speak:'Speaking', read:'Reading', write:'Writing'};
const swLabels = {listen:'Kusikiliza', speak:'Kuzungumza', read:'Kusoma', write:'Kuandika'};
const sections = [
  ['nyumbani','Today','home'], ['practice','Practice','practice'],
  ['explore','Explore','explore'], ['progress','Progress','progress']
];
const legacy = {kumbuka:'Flashcards', soma:'Reading room', ongea:'Speaking studio', stats:'Deck progress'};
const topics = ['All', ...new Set(STORIES.map(s => s.topic))];
const levels = ['', 'Guided', 'Intermediate', 'Immersion'];
try {
  Object.assign(learner, JSON.parse(localStorage.getItem(stateKey) || '{}'));
} catch { storeOK = false; }
function persist() {
  try {
    localStorage.setItem(stateKey, JSON.stringify(learner));
    storeOK = true;
  } catch { storeOK = false; }
}
const courseVoice = text => {
  // The same word may have been saved from a human page or a course scene.
  const original=!!text&&U.tab==='kumbuka'&&S.custom.some(c=>c.sw===text&&Lauwo.cards.some(k=>k.sw===text&&k.ex===c.ex));
  return {voice:learner.voice,useNotes:learner.useNotes!==false,original};
};
const dueNow = () => Learning.due(learner,Date.now());
const action = (tab, title) => `<button class="link" data-act="go" data-tab="${tab}">${title} ${icon('arrow')}</button>`;
// The mobile build includes full-resolution artwork in the page itself.
// Keep the unpacked source usable on disk and retry transient asset failures.
function artwork(id, classes='', loading='') {
  const src = window.MIZIZI_ART?.[id] || 'art/'+id+'.webp';
  return `<img alt="" data-art="${id}" class="${classes} art-${id}" src="${src}" ${loading}>`;
}
document.addEventListener('error', e=>{
  const img = e.target;
  const id = img.dataset?.art;
  if (!id || !(img instanceof HTMLImageElement)) return;
  if (!img.dataset.retried && !window.MIZIZI_ART?.[id]) {
    img.dataset.retried = 'yes';
    img.src = 'art/'+id+'.webp?retry=1';
  } else if (['stage','market','fare'].includes(id)) {
    img.dataset.art = 'matatu';
    img.src = window.MIZIZI_ART?.matatu || 'art/matatu.webp';
  } else {
    img.hidden = true;
    img.parentElement.classList.add('art-offline');
  }
},true);
function languageButton() {
  const tz = learner.voice === 'cast-tz' || learner.voice?.startsWith('sw-TZ-');
  const mark = learner.voice==='lauwo' || learner.voice?.startsWith('sw-voca-') ? icon('voice') : tz ? tanzania : kenya;
  return `${mark}Kiswahili`;
}
function navBar() {
  const here = ['karibu','mtaani'].includes(U.tab)?'nyumbani':U.tab === 'grammar'?'practice':U.tab === 'together' ? 'explore' : U.tab === 'stats' ? 'progress' : legacy[U.tab] ? 'practice' : U.tab;
  const nav = sections.map(([id,name,ic]) => `<button data-act="go" data-tab="${id}" ${here===id?'aria-current="page"':''}>${icon(ic)}${name}</button>`).join('');
  return `<div class="shell mast-inner">
    <button data-act="go" data-tab="nyumbani" class="brand">${brand}Mizizi</button>
    <nav class="course-nav" aria-label="Main">${nav}</nav>
    <div class="profile">
      <button class="language" data-do="voices" aria-label="Kiswahili voice settings">${languageButton()}</button>
      <button class="avatar" data-do="profiles" aria-label="Switch learner">${activeId?esc([...learner.name][0]?.toLocaleUpperCase()||"M"):artwork('stage')}</button>
    </div></div>`;
}
function planLink() {
  return `<button class="link plan" data-do="plan">${icon('plan')} My plan</button>`;
}
function intro(title, right='', info='') {
  return `<div class="headline"><h1>${title}</h1>${right}</div>${info?`<p class="subtitle">${info}</p>`:''}`;
}
function skillGrid() {
  return `<div class="skill-grid">${Learning.skills.map(k => {
    const count = dueNow().filter(t => t.skill === k).length;
    return `<button class="skill ${k}" data-do="practice" data-value="${k}">${skillArt(k)}
      <span><strong>${labels[k]}</strong><small lang="sw">${count?count+' to review':swLabels[k]}</small></span>${icon('right')}</button>`;
  }).join('')}</div>`;
}
function storyCard(story, compact=false) {
  const saved = learner.saved.includes(story.id);
  const ongoing = JourneyUI.find(story.id), scenes = story.pages.length+' scenes';
  const caption = compact
    ? `<span class="lesson-meta">${story.region} <span>${ongoing?'Continue':scenes}</span></span>`
    : `<span class="category">${story.topic} <i>·</i> ${story.region}</span>`;
  return `<article class="story">
    <button class="cover" data-do="start" data-value="${story.id}">
      <div class="picture">${artwork(story.id,'','loading="lazy"')}${compact?'':`<span class="time">${ongoing?icon('bookmark')+'Continue':icon('book')+scenes}</span>`}</div>
      <span class="story-copy">${caption}
        <strong>${story.title} ${learner.completed[story.id]?icon('check'):''}</strong></span>
    </button>
    <button class="save-story" data-do="bookmark" data-value="${story.id}" aria-label="Save ${story.title}" aria-pressed="${saved}">${icon('bookmark',saved)}</button>
  </article>`;
}
function storiesGrid(list, compact=false) {
  return `<div class="stories">${list.map(story=>storyCard(story,compact)).join('')}</div>`;
}
function birds() {
  return `<svg class="birds" viewBox="0 0 130 55" aria-hidden="true">${[[15,38,0.8],[54,24,1],[108,10,0.6]].map(([x,y,k]) =>
    `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-16 -6Q-6 -7 0 0 7 -10 16 -8Q6 -5 0 4Q-6 -3-16 -6"/></g>`).join('')}</svg>`;
}
function levelOptions(value) {
  return selectOptions([[1,'Guided · hints and short answers'],[2,'Intermediate · full sentences'],[3,'Immersion · Kiswahili first']],value);
}
function levelLink() {
  return `<button class="link level-link" data-do="check-level">${icon('plan')} Find my starting point ${icon('arrow')}</button>`;
}
function home() {
  const resume = learner.session;
  const featured = Chapter.featured();
  const story = byId(resume?.id) || Learning.recommend(learner, STORIES);
  const midLesson = resume?.kind === 'lesson';
  const heading = midLesson?'Continue your lesson':learner.completed[story.id]?'Revisit a lesson':'Today’s lesson';
  const region = `<span class="location">${icon('pin')} ${story.region}</span>`;
  return `${intro(`<span lang="sw">Habari${learner.name?', '+esc(learner.name):''}!</span><svg class="rays" aria-hidden="true" viewBox="0 0 36 35"><path d="m5 17 6-14M13 23 30 10m-13 21 15-1"/></svg>`,planLink())}
  ${resume && !midLesson ? resumeRow() : featured ? Chapter.hero() : `<section class="hero ${story.id==='matatu'?'ride':''}">
    ${artwork(story.id,'landscape','fetchpriority="high"')}
    ${story.id==='matatu'?birds():''}
    <div class="hero-copy">
      <div class="kicker">${icon('book')} ${heading}</div>
      <h2>${story.title}</h2>
      <p>${midLesson?JourneyUI.next(resume):story.goal}</p>
      <div class="hero-actions">
        <button class="start" data-do="${midLesson?'resume':'start'}" data-value="${story.id}">${midLesson?'Continue':'Start lesson'}${icon('arrow')}</button>
        ${midLesson?`<button class="hero-remind" data-do="hero-remind">${icon('review')} Catch up</button>`:`<span>${icon('book')} Choose your pace</span>`}
      </div>
    </div>
    ${region}
  </section>`}
  ${featured ? Chapter.strip() : Chapter.banner()}
  ${!learner.planChosen && !resume ? `<div class="start-check"><span>Unsure where to start?</span>${levelLink()}</div>` : ''}
  ${reviewRow()}`;
}
function rowButton(attrs, ic, title, description) {
  return `<button class="tool-row" ${attrs}>${icon(ic)}<span><strong>${title}</strong><small>${description}</small></span>${icon('right')}</button>`;
}
function reviewRow() {
  const n = dueNow().length;
  return n ? rowButton('data-do="practice" data-value="review"','review','Ready to revisit',`${n} story ${n===1?'exercise':'exercises'} due now.`) : '';
}
function resumeRow() {
  const session = learner.session;
  if (!session) return '';
  const title = session.id ? byId(session.id).title : labels[session.kind] || 'Review';
  return rowButton('data-do="resume"','play',`Resume · ${title}`,JourneyUI.next(session));
}
function practiceHub() {
  const c = counts();
  return `${intro('Practice', planLink(), 'Try three short exercises in one skill or work through your study materials.')}
    ${Chapter.banner()}${resumeRow()}${JourneyUI.savedRows()}${reviewRow()}${skillGrid()}${JourneyUI.grammarRow()}
    <div class="section-title"><h2>Study tools</h2></div>
    <div class="tool-list">
      ${rowButton('data-act="go" data-tab="kumbuka"','practice','Spaced flashcards',`${c.due} to revisit · ${c.newAvail} new today · ${allCards().length} cards`)}
      ${rowButton('data-act="go" data-tab="lauwo"','listen','Practise with Lauwo','Hear a storyteller read a phrase, then the whole page.')}
      ${rowButton('data-act="go" data-tab="soma"','book','Reading room',`${allReads().length} Kenyan texts with a tap-to-translate glossary`)}
      ${rowButton('data-act="go" data-tab="ongea"','speak','Speaking studio','Shadow a speaker and practise sentence stress.')}
      ${rowButton('data-do="voices"','voice','Kiswahili voices','Choose a voice or record a familiar one.')}
    </div>`;
}
// Browse state survives opening a lesson, without writing searches to a profile.
const browse = {query:'', topic:'All', saved:false, page:0};
const lessonsPerPage = 4;
function lessonPage() {
  const terms = words(browse.query);
  const matches = STORIES.filter(story=>{
    if (browse.saved && !learner.saved.includes(story.id)) return false;
    if (browse.topic!=='All' && story.topic!==browse.topic) return false;
    if (!terms.length) return true;
    const index = cmp([story.title,story.sw,story.region,story.topic,story.id,story.noteTitle,
      Patterns[story.id]?.group,story.goal,...Object.keys(story.words)].join(' '));
    return terms.every(term=>index.includes(term));
  });
  const count = matches.length, pages = Math.ceil(count/lessonsPerPage);
  const page = Math.max(0,Math.min(browse.page,pages-1));
  const start = page * lessonsPerPage;
  return {count,pages,page,start,items:matches.slice(start,start+lessonsPerPage)};
}
function lessonResults() {
  const {count,pages,page,start,items} = lessonPage();
  browse.page = page;
  if (!count) {
    const empty = browse.saved && !learner.saved.length;
    return `<div class="empty" role="status">${icon(empty?'bookmark':'search')}
      <h3>${empty?'No saved lessons yet':'No lessons found'}</h3>
      <p>${empty?'Tap the bookmark on a lesson to keep it here.':'Try another search or clear your filters.'}</p>
      <button class="btn" data-do="browse-all">Show all lessons</button></div>`;
  }
  const range = items.length===1 ? String(start+1) : `${start+1}–${start+items.length}`;
  return `<span class="result-summary" role="status">${count} ${count===1?'lesson':'lessons'}${pages>1?', page '+(page+1)+' of '+pages:''}</span>
    ${storiesGrid(items,true)}
    ${pages>1?`<nav class="lesson-pages" aria-label="Lesson pages">
      <button data-do="lesson-page" data-value="${page-1}" ${page===0?'disabled':''}>Previous</button>
      <span>${range} of ${count}</span>
      <button data-do="lesson-page" data-value="${page+1}" ${page+1===pages?'disabled':''}>Next</button>
    </nav>`:''}`;
}
function explore() {
  const saved = `<button class="link browse-saved" data-do="saved-only" aria-pressed="${browse.saved}">${icon('bookmark',browse.saved)}Saved</button>`;
  return `${intro('Explore',saved)}
    <div class="browse-tools">
      <label class="lesson-search">${icon('search')}
        <input type="search" aria-label="Search lessons by title, place or grammar" placeholder="${browse.topic==='All'?'Search lessons':'Search'}" value="${esc(browse.query)}" autocomplete="off" enterkeyhint="search">
      </label>
      <button class="topic-picker" data-do="topics" aria-haspopup="dialog" aria-label="Filter by topic: ${esc(browse.topic)}">${browse.topic==='All'?icon('plan')+'Topics':`<span>${esc(browse.topic)}</span>${icon('down')}`}</button>
    </div>
    <section class="lesson-results" aria-label="Lessons" tabindex="-1">${lessonResults()}</section>
    <div class="explore-links">
      <button class="link" data-do="ch-map" data-value="${Visits.next(Visits.chapter(learner))||1}">${icon('map')}Course map</button>
      <button class="link" data-act="go" data-tab="together">${icon('book')}Read together</button>
    </div>`;
}
function chooseTopic() {
  modal('Choose a topic',`<div class="lesson-topics">${topics.map(t=>
    `<button data-do="filter" data-value="${esc(t)}" aria-pressed="${browse.topic===t}">${t==='All'?'All topics':esc(t)}${browse.topic===t?icon('check'):''}</button>`
  ).join('')}</div>`);
}
function updateBrowse(change, focus) {
  Object.assign(browse,{page:0},change);
  paint();
  $(focus).focus({preventScroll:true});
}
document.addEventListener('input',e=>{
  if (!e.target.matches('.lesson-search input')) return;
  browse.query=e.target.value;
  browse.page=0;
  $('.lesson-results').innerHTML=lessonResults();
});
function progress() {
  const done = STORIES.filter(s=>learner.completed[s.id]);
  const first = Learning.order(learner)[0];
  const upcoming = Object.values(learner.memory).sort((a,b) => a.due - b.due);
  const reason = learner.focus !== 'auto' ? 'You chose this skill in your plan.' :
    learner.suggestedSkill ? 'Your starting check suggested this skill. After you practise, your answers guide the order.' :
    'Your lesson starts with the skill that needs the most practice.';
  const next = Learning.recommend(learner, STORIES);
  return `${intro('Your progress',planLink())}${Chapter.progress()}${resumeRow()}${JourneyUI.savedRows()}${reviewRow()}${JourneyUI.grammarRow()}
    <div class="note"><span class="category">${levels[Learning.level(learner)]} · ${done.length} of ${STORIES.length} stories complete</span>
    <h2>${upcoming.length || learner.focus!=='auto' || learner.suggestedSkill ? labels[first]+' comes first' : 'Get to know your level'}</h2>
    <p>${upcoming.length||learner.focus!=='auto'||learner.suggestedSkill?reason:'Your first answers will shape your next lesson.'} A missed phrase comes back in ten minutes. Recall it without help and it waits at least a day.</p>
    ${upcoming.length && !dueNow().length?`<p>Next review · ${new Date(upcoming[0].due).toLocaleString([], {dateStyle:'medium',timeStyle:'short'})}</p>`:''}
    ${learner.session?'':`<button class="link" data-do="start" data-value="${next.id}">${next.title} ${icon('arrow')}</button>`}</div>
    ${levelLink()}
    <div class="section-title"><h2>Story skills</h2></div>
    <div class="tool-list">${Learning.skills.map(k=>{
      const evidence = Learning.evidence(learner,k);
      const kept = evidence.filter(m=>m.box>=2).length;
      return rowButton(`data-do="practice" data-value="${k}"`,k==='read'?'book':k,labels[k],
        `${evidence.length} practised · ${kept} recalled on a later review`);
    }).join('')}</div>
    <div class="section-title"><h2>More from your studies</h2></div>
    ${rowButton('data-act="go" data-tab="stats"','progress','Flashcard progress and proverbs','Review your Leitner boxes, grammar gaps and tutor summary.')}
    ${done.length?`<div class="section-title"><h2>Completed stories</h2></div>${storiesGrid(done)}`:''}
    <p class="subtitle">Story progress and family recordings stay in this browser.</p>`;
}
function paint() {
  Replies.clear();
  const tab = U.tab;
  const isLegacy = Object.hasOwn(legacy, tab);
  const book = Family.bookFor(tab);
  const immersive = tab==='pamoja' || tab==='visit' || tab==='lesson' || tab==='lauwo' || !!book;
  const screen = book ? ()=>Family.reader(book) : {karibu:Chapter.index,mtaani:Chapter.index,visit:Chapter.player,pamoja:Chapter.player,grammar:JourneyUI.grammar,lauwo:StoryCards.view, together:Family.library, nyumbani:home, explore, practice:practiceHub, progress, lesson:player,
    stats:viewStats, kumbuka:viewRecall, soma:viewRead, ongea:viewSpeak}[tab];
  document.documentElement.dataset.motion = learner.motion ? 'on':'off';
  $('#mast').hidden = immersive;
  $('#mast').innerHTML = immersive?'':navBar();
  const view = $('#view');
  view.className = isLegacy ? 'wrap' : immersive?(tab==='lauwo'?'player story-cards':'player'):'shell page '+tab;
  view.lang = isLegacy||tab==='visit'&&Chapter.isSw()?'sw':'en';
  const back = tab==='stats'?'progress':'practice';
  view.innerHTML = (storeOK?'':'<p role="alert">Storage is unavailable. Progress will only last for this visit.</p>')
    + (isLegacy ? `<button class="link return" lang="en" data-act="go" data-tab="${back}">${icon('back')} Back to ${back}</button>`:'') + screen();
  if (tab==='lesson') restoreExercise();
  if (tab==='visit') Chapter.restore();
  renderSheet();
  if(tab==='visit'||tab==='lesson'){
    LessonAudio.install(view);
    Kamusi.words(view.querySelector('.script'),view.lang==='sw');
  }else if(tab==='lauwo'||tab==='pamoja'||book||tab==='grammar'||tab==='kumbuka'){
    view.querySelectorAll('.script [lang="sw"],.grammar-example,.grammar-question,.memory-line,.flash .big-word,.flash .example p:first-child').forEach(el=>Kamusi.words(el,true));
  }
}
function go(tab, push=true) {
  Voices.clear();
  U.sheet = null;
  if (tab==='visit' && !Chapter.available()) tab='karibu';
  if (tab!=='pamoja' && tab!=='karibu' && tab!=='mtaani' && tab!=='visit' && tab!=='grammar' && tab!=='lauwo' && tab!=='together' && !Family.bookFor(tab) && !sections.some(([id])=>id===tab) && !Object.hasOwn(legacy,tab) && !(tab==='lesson' && learner.session)) tab='nyumbani';
  Chapter.onRoute(tab);
  U.tab = tab;
  JourneyUI.onRoute(tab);
  if (push && location.hash !== '#'+tab) {
    try { history.pushState(null,'','#'+tab); } catch {}
  }
  paint();
  $('#view').focus({preventScroll:true});
  window.scrollTo(0,0);
}
window.addEventListener('hashchange',()=>go(location.hash.slice(1),false));
window.addEventListener('pagehide',()=>{Replies.clear();Voices.clear();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){Replies.clear();Voices.stop();}});
window.addEventListener('pageshow',e=>{if(e.persisted) paint();});
function modal(title, body) {
  Replies.clear();
  const d = $('#panel');
  d.innerHTML = `<div class="modal-head"><h2 id="modal-title">${title}</h2>
    <button data-do="close" class="round" aria-label="Close">${icon('close')}</button></div>${body}`;
  if (!d.open) d.showModal();
  d.scrollTop = 0;
}
function selectOptions(list, active) {
  return list.map(([id,name])=>`<option value="${esc(id)}" ${id===active?'selected':''}>${esc(name)}</option>`).join('');
}
function profiles() {
  let list = [['', 'Kevin']];
  try {
    for (let i=0; i<localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key.startsWith(profileBase)) continue;
      const suffix = key.slice(profileBase.length);
      if (suffix && !/^-[a-z0-9]+$/.test(suffix)) continue;
      const name = JSON.parse(localStorage.getItem(key)).name || 'Learner';
      if (!suffix) list[0][1] = name;
      else list.push([suffix,name]);
    }
  } catch { storeOK = false; }
  modal('Learners', `<p>Adult profiles on this browser have separate lesson plans, progress and flashcards. Everyone here can play saved recordings.</p>
    ${list.map(([id,name])=>rowButton(`data-do="profile" data-value="${id}"`,id===activeId?'check':'book',esc(name),id===activeId?'Edit my plan':'Switch learner')).join('')}
    <button class="btn primary" data-do="new-profile">Add learner</button>
    <p id="profile-error" role="status" class="small"></p>`);
}
function switchTo(id, data) {
  try {
    if (data) localStorage.setItem(profileBase+id, JSON.stringify(data));
    localStorage.setItem('mizizi.current', id);
    location.reload();
  } catch {
    $('#profile-error').textContent = 'Allow browser storage to save and switch profiles.';
  }
}
function newProfile() {
  modal('Add learner', `<form id="new-profile" class="stack">
    <label>First name or nickname<input name="name" type="text" maxlength="22" required autocomplete="off"></label>
    <button class="btn primary">Create local profile</button>
    <p id="profile-error" role="status" class="small"></p></form>`);
  $('#new-profile').onsubmit = event => {
    event.preventDefault();
    const name = new FormData(event.target).get('name').trim();
    if (!name) return;
    const id = '-'+Date.now().toString(36);
    switchTo(id,{...Learning.initial(),name});
  };
}
function editPlan() {
  modal('My learning plan', `${levelLink()}<form id="plan-form" class="stack">
    <label>First name<input type="text" name="name" maxlength="22" value="${esc(learner.name)}" placeholder="Your name"></label>
    <label>Starting point<select name="level">${levelOptions(learner.level)}</select></label>
    <label class="check"><input type="checkbox" name="adaptive" ${learner.adaptive!==false?'checked':''}> Adapt support as I practise</label>
    <label>Skill to practise first<select name="focus">${selectOptions([['auto','Adapt to my answers'],...Object.entries(labels)],learner.focus)}</select></label>
    <label>Stories to prioritise<select name="interest">${selectOptions(topics.map(t=>[t,t==='All'?'Mix all topics':t]),learner.interest)}</select></label>
    <label class="check"><input type="checkbox" name="motion" ${learner.motion?'checked':''}> Animate scenes</label>
    <p class="muted small">With adaptation on, past successes can move you up. Choose Adaptive on the chapter map to follow this plan. You can open any day and retake the check anytime.</p>
    <button class="btn primary">Save plan</button></form>`);
  $('#plan-form').onsubmit = e => {
    e.preventDefault();
    const fields = new FormData(e.target);
    Object.assign(learner,{name:fields.get('name').trim(), level:+fields.get('level'),
      adaptive:fields.has('adaptive'), planChosen:true, suggestedSkill:null, focus:fields.get('focus'), interest:fields.get('interest'), motion:fields.has('motion')});
    persist(); $('#panel').close(); paint();
  };
}
function courseClick(cmd, value, el) {
  if (cmd.startsWith('ch-')) return Chapter.handle(cmd.slice(3),value,el);
  if (cmd.startsWith('study-')) return StoryCards.handle(cmd,value,el);
  if (cmd.startsWith('book-')) return Family.handle(cmd,el);
  switch (cmd) {
    case 'lookup': Kamusi.open(value);break;
    case 'auto-read': LessonAudio.toggle(el);break;
    case 'close': $('#panel').close(); break;
    case 'hero-remind': learner.session.paused=true;go('lesson');break;
    case 'check-level': Placement.begin(); break;
    case 'plan': editPlan(); break;
    case 'profiles': profiles(); break;
    case 'profile': if (value===activeId) editPlan(); else switchTo(value); break;
    case 'new-profile': newProfile(); break;
    case 'topics': chooseTopic(); break;
    case 'filter': $('#panel').close(); updateBrowse({topic:value},'.topic-picker'); break;
    case 'saved-only': updateBrowse({saved:!browse.saved},'.browse-saved'); break;
    case 'browse-all': updateBrowse({query:'',topic:'All',saved:false},'.lesson-search input'); break;
    case 'lesson-page':
      updateBrowse({page:Number(value)},'.lesson-results');
      window.scrollTo(0,0);
      break;
    case 'bookmark':
      learner.saved = learner.saved.includes(value) ? learner.saved.filter(s=>s!==value) : [...learner.saved,value];
      persist();
      if (browse.saved && U.tab==='explore') updateBrowse({page:browse.page},'.lesson-results');
      else {
        el.setAttribute('aria-pressed',String(learner.saved.includes(value)));
        el.innerHTML = icon('bookmark',learner.saved.includes(value));
      }
      break;
    default: playerClick(cmd, value, el);
  }
}
document.addEventListener('click',e=>{
  const el = e.target.closest('[data-do]');
  if (el && !el.disabled) courseClick(el.dataset.do,el.dataset.value,el);
});
