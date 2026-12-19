// All interactions stay on the adult learner's profile. Returning to a story
// never grades a task or plays audio until the learner asks to hear it.
const JourneyUI = (() => {
  let catchingUp = false, shelfFilter='All', drill=null;
  const find = id=>Journey.lookup(learner,'lesson',id);
  const topic = story=>Patterns[story.id];
  function next(s) {
    if (s.index>=s.tasks.length) return 'Your final recap';
    const story=byId(s.id);
    if (!story) return (labels[s.kind]||'Review')+' · '+(s.index+1)+' of '+s.tasks.length;
    Journey.upgrade(s,story);
    const task=s.tasks[s.index];
    switch (Journey.phase(s,story)) {
      case 'scene':return 'Scene '+(s.page+1)+' of '+story.pages.length+' · '+story.pages[s.page][0];
      case 'pattern':return topic(story).group+' · '+topic(story).title;
      case 'culture':return 'Culture · '+story.noteTitle;
      case 'done':return 'Your final recap';
      default:return (s.feedback?'Feedback · ':'')+labels[task.skill]+' · '+byId(task.id).title;
    }
  }
  function paceText(s, story, duration) {
    const limit=Journey.limit(s,story,duration);
    const n=limit-s.index-Number(!!s.feedback);
    const all=limit===s.tasks.length;
    const where=Journey.phase(s,story);
    const first=(where==='scene' || where==='pattern');
    if (limit===-1) return where==='pattern'?'Try the grammar, then pause':'The story and one grammar question';
    if (all) return first?'The whole lesson, all four skills'+(s.tasks.length>4?' and review':''):
      n?'All remaining activities and a recap':'Reflect on what you learned';
    const skills=s.tasks.slice(limit-n,limit).map(t=>labels[t.skill].toLowerCase());
    if (first) return 'Story, grammar, culture, '+skills.join(' and ');
    if (where==='culture') return (n===1?'Culture and ':'Culture, ')+skills.join(' and ');
    const actions=skills.join(' and ');
    return actions.charAt(0).toUpperCase()+actions.slice(1);
  }
  function paces(s,story,action) {
    const seen=new Set();
    return '<div class="pace-list">'+Journey.minutes.map(time=>{
      const stop=Journey.limit(s,story,time);
      if (seen.has(stop)) return '';
      seen.add(stop);
      const name=stop===s.tasks.length?'Finish the lesson':time===2?'A short visit':'A little longer';
      return `<button class="pace-option" data-do="${action}" data-value="${story.id}/${time}">
        <span class="pace-min">${icon(time===2?'voice':time===5?'listen':'book')}</span>
        <span><strong>${name}</strong><small>${paceText(s,story,time)}</small></span>${icon('right')}</button>`;
    }).join('')+'</div>';
  }
  function choosePace(story, current) {
    const s=current || Learning.lesson(learner,story,Date.now());
    const inPlayer=U.tab==='lesson' && s===learner.session;
    Voices.stop();
    modal('Choose your practice',`<div class="pace-intro">${artwork(story.id)}
      <div><strong>${story.title}</strong><small>${current?next(s):topic(story).group}</small></div></div>
      ${paces(s,story,inPlayer?'set-pace':'begin-story')}
      <p class="pace-fine">You decide when to stop, and your place is saved on this device.</p>
      ${inPlayer?`<button class="link" data-do="catch-up">${icon('review')} Remind me where I was</button>`:''}`);
  }
  function enter(s) {
    Journey.activate(learner,s);
    persist();
    go('lesson');
  }
  function openStory(id) {
    const saved=find(id);
    if (saved) return enter(saved);
    choosePace(byId(id));
  }
  function startPractice(kind) {
    const s=Journey.lookup(learner,kind) || Learning.practice(learner,STORIES,kind,Date.now());
    if (s.tasks.length) enter(s);
    else go('practice');
  }
  function onRoute(tab) {
    catchingUp=false;
    if (tab!=='lesson') return;
    const s=learner.session;
    if (s?.kind!=='lesson') return;
    const story=byId(s.id);
    Journey.upgrade(s,story);
    if (s.breakPoint && s.paused) delete s.breakPoint;
    catchingUp=Journey.away(s,story,Date.now());
    if (!catchingUp) Journey.stamp(s,Date.now());
    persist();
  }
  function pause(s) {
    if (!s || s.kind!=='lesson') return;
    s.paused=true;
    persist();
    go('nyumbani');
  }
  function fromLast(s, story) {
    // During a review, return to the actual prompt's story. Never reveal the next scene.
    const page=story.pages[Math.max(0,Math.min(s.page-1,story.pages.length-1))];
    const prev=s.tasks[s.index-(s.feedback?0:1)];
    if (s.page>story.pages.length+1 && prev) {
      const last=Learning.material(byId(prev.id),prev);
      const pair=prev.skill==='listen'?last.pages[last.listen[0]].slice(1,3)
        :prev.skill==='write'?[last.write[1],last.write[3]]:prev.skill==='speak'?[last.say[1],last.say[2]]:[last.read[0],last.read[2]];
      return [last.title+' · '+labels[prev.skill],...pair,last.id];
    }
    if (s.page>story.pages.length && s.pattern?.answer) {
      const line=topic(story).lines[s.pattern.side];
      return [topic(story).group,line.sw,line.en,story.id];
    }
    return [page[0],page[1],page[2],page[3]||story.id];
  }
  function returnCard(s, story) {
    const [who,sw,en,image]=fromLast(s,story);
    const stop=s.breakPoint && !catchingUp;
    const back=s.updated && Date.now()-s.updated>=60000 ?
      ' · '+new Date(s.updated).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}):'';
    const time=s.minutes || 5;
    const last=s.page>=story.pages.length;
    return `<div class="category">${stop?'A good place to pause':'Karibu tena · Welcome back'+back}</div>
      <h2>${stop?'One line to keep':'Where we left off'}</h2>
      ${!stop && last?`<p class="thread">${esc((byId(image)||story).recap)}</p>`:''}
      <div class="memory-line"><b>${esc(who)}</b><p class="line-sw compact" lang="sw">${esc(sw)}</p>
      <details class="translation"><summary>${last?'Show the meaning or tip':'Show translation'}</summary>${esc(en)}</details>
      ${speechTools(sw,false,true)}</div>
      <p class="up-next">${icon('bookmark')} <span><small>Up next</small><strong>${next(s)}</strong></span></p>
      <div class="player-actions">${stop?
        `<button class="link" data-do="keep-going">Keep going</button><button class="btn primary" data-do="pause-here">Save for later</button>`:
        `<button class="link" data-do="change-pace">${icon('plan')} Change practice</button><button class="btn primary" data-do="return-now" data-value="${time}">Continue</button>`}
      </div>`;
  }
  function answerMarkup(id, state, sheet=false) {
    const p=Patterns[id], target=p.lines[state.side], example=p.lines[1-state.side];
    const result=state.answer && target.word===state.answer;
    const marked=l=>`${esc(l.before)}<mark>${esc(l.word)}</mark>${esc(l.after)}`;
    const model=(l)=>`<div class="grammar-example"><p class="line-sw compact" lang="sw">${marked(l)}</p>
        <p class="translation">${esc(l.en)}</p>${speechTools(l.sw,false,true,!sheet)}</div>`;
    const heading=`<div class="category">${p.group} · ${sheet?byId(id).title:'Grammar in the story'}</div><h2>${p.title}</h2>`;
    if (state.answer) {
      return heading+`<div class="grammar-result" role="status">
        <strong>${result?'Sahihi! · That fits':'Listen for '+esc(target.word)}</strong>
        <p>${esc(target.why)}</p></div>${model(target)}
        <details class="grammar-pair"><summary>Compare both forms</summary>${model(example)}<p>${esc(p.rule)}</p></details>
        <div class="player-actions">${sheet?
          `<button class="link" data-do="flip-pattern">Try the other way</button><button class="btn primary" data-do="close">Done</button>`:
          `<button class="btn primary" data-do="after-pattern">${learner.session.stopAt===-1?'Wrap up':'Culture note'}</button>`}
        </div>`;
    }
    const choices=state.left?[target.word,target.foil]:[target.foil,target.word];
    const hint=state.hint||(!state.recall && Learning.level(learner)===1);
    return heading+`${hint?model(example):''}
      <p class="pattern-rule">${hint?esc(p.rule):'Say the missing word before you choose.'}</p>
      <div class="grammar-question">
        <p lang="sw" class="line-sw compact">${esc(target.before)}<span class="gap" aria-label="missing word">____</span>${esc(target.after)}</p>
        <p class="translation">${esc(target.en)}</p>
        <div class="pattern-options">${choices.map(c=>`<button class="option" lang="sw" data-do="${sheet?'drill-answer':'pattern-answer'}" data-value="${esc(c)}">${esc(c)}</button>`).join('')}</div>
      </div>
      <div class="player-actions">${hint?'':`<button class="link" data-do="${sheet?'drill-hint':'pattern-hint'}">See an example</button>`}
      ${sheet?'':`<button class="link" data-do="after-pattern">Skip for now</button>`}</div>`;
  }
  function newPattern(id,side=Journey.prompt(learner,id)) {
    return {side,recall:!!learner.patterns?.[id],left:Math.random()<.5};
  }
  function pattern(s) {
    if (!s.pattern) { s.pattern=newPattern(s.id); persist(); }
    return answerMarkup(s.id,s.pattern);
  }
  function attempt(id, a, value) {
    const line=Patterns[id].lines[a.side];
    if (a.answer || ![line.word,line.foil].includes(value)) return;
    a.answer=value;
    Journey.recall(learner,id,a.side,value===line.word && !a.hint,Date.now());
    persist();
  }
  function openDrill(id,side) {
    drill={id,...newPattern(id,side)};
    presentDrill();
  }
  function presentDrill() {
    Voices.stop();
    modal('Grammar practice',`<div class="drill">${answerMarkup(drill.id,drill,true)}</div>`);
  }
  function grammarRow() {
    const n=Journey.due(learner,Date.now()).length;
    return rowButton('data-act="go" data-tab="grammar"','book','Grammar in stories',
      (n?n+' ready to revisit · ':'')+'Ngeli, active and passive verbs, conditionals and more');
  }
  function grammar() {
    const ready=Journey.due(learner,Date.now());
    const name=story=>topic(story).group.split(' · ')[0];
    const filters=['All','Ngeli','Active & passive','Conditionals','More verbs'];
    const stories=STORIES.filter(s=>shelfFilter==='All'||name(s)===shelfFilter||
      (shelfFilter==='More verbs' && !filters.includes(name(s))));
    const rank=id=>ready.includes(id)?-1:learner.patterns?.[id]?1:0;
    return `<button class="link return" data-act="go" data-tab="practice">${icon('back')} Practice</button>
      ${intro('Grammar in stories','','Hear a line, change a word and listen to what it means. Open any story’s example without losing your place.')}
      <div class="filters">${filters.map(f=>`<button data-do="pattern-filter" data-value="${esc(f)}" aria-pressed="${shelfFilter===f}">${esc(f)}</button>`).join('')}</div>
      <div class="pattern-grid">${stories.sort((a,b)=>rank(a.id)-rank(b.id)).map(s=>{
        const p=topic(s), record=learner.patterns?.[s.id];
        return `<button class="pattern-card" data-do="open-pattern" data-value="${s.id}">
          ${artwork(s.id)}<span><small>${p.group}</small><strong>${p.title}</strong>
          <small class="muted">${record?(ready.includes(s.id)?'Ready to revisit':'Review · '+stateWhen(record.due)):s.title}</small></span>${icon('right')}</button>`;
      }).join('')}</div>`;
  }
  function savedRows() {
    return Object.values(learner.paused||{}).map(s=>rowButton(`data-do="saved-step" data-value="${Journey.key(s)}"`,
      'bookmark',s.id?byId(s.id).title:labels[s.kind]||'Review',next(s))).join('');
  }
  function saturday() {
    return `<section class="saturday"><div class="section-title"><h2>A Saturday with Nia</h2><span class="category">2 stories</span></div>
      <div class="episodes">${STORIES.filter(s=>s.series).map(s=>{
        const saved=find(s.id);
        return `<button data-do="start" data-value="${s.id}">${artwork(s.id)}
          <span><small>${saved?'Continue':('Part '+s.series)} · ${topic(s).group.split(' · ')[0]}</small><strong>${s.title}</strong></span></button>`;
      }).join('')}</div></section>`;
  }
  function handle(cmd,value) {
    const s=learner.session;
    switch(cmd) {
      case 'begin-story':case 'set-pace': {
        const [id,n]=value.split('/'), story=byId(id);
        const session=find(id)||Learning.lesson(learner,story,Date.now());
        Journey.plan(session,story,+n,Date.now());
        $('#panel').close();
        enter(session);
        if(cmd==='begin-story')LessonAudio.next();
        break;
      }
      case 'saved-step': enter(learner.paused[value]); break;
      case 'catch-up':
        $('#panel').close();
        catchingUp=true;
        refreshStep(false);
        break;
      case 'change-pace':choosePace(byId(s.id),s);break;
      case 'pause-here':pause(s);break;
      case 'keep-going':case 'return-now':
        catchingUp=false;
        Journey.plan(s,byId(s.id),cmd==='keep-going'?10:+value,Date.now());
        refreshStep();LessonAudio.next();
        break;
      case 'pattern-hint':s.pattern.hint=true;refreshStep();break;
      case 'pattern-answer':attempt(s.id,s.pattern,value);refreshStep();break;
      case 'after-pattern':Journey.forward(s,byId(s.id));refreshStep();LessonAudio.next();break;
      case 'pattern-filter':shelfFilter=value;paint();break;
      case 'open-pattern':openDrill(value);break;
      case 'drill-hint':drill.hint=true;presentDrill();break;
      case 'drill-answer':attempt(drill.id,drill,value);paint();presentDrill();break;
      case 'flip-pattern':openDrill(drill.id,1-drill.side);break;
      default:return false;
    }
    return true;
  }
  function reenter() {
    const s=learner.session;
    if (U.tab!=='lesson' || catchingUp || !Journey.away(s,byId(s?.id),Date.now())) return;
    if ($('#panel').open) $('#panel').close();
    catchingUp=true;
    refreshStep(false);
  }
  document.addEventListener('visibilitychange',()=>{ if (!document.hidden) reenter(); });
  window.addEventListener('pageshow',reenter);
  return {find,next,openStory,startPractice,onRoute,pause,fromLast,returnCard,pattern,
    grammarRow,grammar,savedRows,saturday,handle,returning:()=>catchingUp};
})();
