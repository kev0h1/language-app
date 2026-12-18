// Lesson length is a stopping point, never a countdown or a different syllabus.
// Pages are scenes, a pattern, the culture note and then the adaptive task list.
const Journey = (() => {
  const BREAK_MS = 30 * 60000;
  const minutes = [2,5,10];
  function phase(s,story) {
    if (s.page < story.pages.length) return 'scene';
    if (s.page === story.pages.length) return 'pattern';
    if (s.page === story.pages.length+1) return 'culture';
    return s.index >= s.tasks.length ? 'done' : 'practice';
  }
  function upgrade(s, story) {
    if (s?.kind!=='lesson' || s.flow) return;
    // Previous releases went straight from the scenes to the cultural note.
    if (s.page >= story.pages.length) s.page++;
    if (s.page>0 || s.index>0) s.paused=true;
    s.flow=1;
    s.minutes=10;
    s.stopAt=s.tasks.length;
  }
  function limit(s, story, time) {
    const where=phase(s,story);
    if (time===10) return s.tasks.length;
    if (time===2 && (where==='scene' || where==='pattern')) return -1;
    return Math.min(s.tasks.length,s.index+(s.feedback?1:0)+(time===2?1:2));
  }
  function plan(s, story, time, now) {
    upgrade(s,story);
    s.minutes = minutes.includes(time) ? time : 10;
    s.stopAt = limit(s,story,s.minutes);
    s.updated=now;
    delete s.breakPoint;
    delete s.paused;
  }
  function forward(s, story) {
    if (s.page>=story.pages.length+2) return;
    s.page++;
    if (phase(s,story)==='culture' && s.stopAt===-1) s.breakPoint=true;
  }
  function nextTask(state, now) {
    const s=state.session;
    if (!s?.feedback || s.index>=s.tasks.length) return;
    s.index++;
    for (const key of ['feedback','usedHint','transcript','heard','comparing','order']) delete s[key];
    if (s.kind!=='lesson') return;
    if (s.index===s.tasks.length) state.completed[s.id]=now;
    else if (s.index===s.stopAt) s.breakPoint=true;
  }
  function away(s, story, now) {
    if (s?.kind!=='lesson' || !story || phase(s,story)==='done') return false;
    return !!s.paused || (Number.isFinite(s.updated) && now-s.updated>=BREAK_MS);
  }
  function stamp(s,now) {
    if (s?.kind==='lesson') s.updated=now;
  }
  const key = s=> s.kind==='lesson'?s.id:'practice-'+s.kind;
  function lookup(state, kind, id) {
    const k=key({kind,id});
    if (state.session && key(state.session)===k) return state.session;
    return state.paused?.[k];
  }
  function activate(state, session) {
    state.paused ||= {};
    const old=state.session;
    if (old && old!==session && old.index<old.tasks.length) state.paused[key(old)]=old;
    delete state.paused[key(session)];
    state.session=session;
  }
  function prompt(state, id) {
    const old=state.patterns?.[id];
    // Misses repeat the same contrast. Successful recalls reverse it next time.
    return old ? (old.hit?1-old.side:old.side) : 1;
  }
  function recall(state,id,side,hit,now) {
    state.patterns ||= {};
    const old=state.patterns[id];
    if (old && now<old.due && hit) return old;
    const step=hit?Math.min(4,(old?.step||0)+1):0;
    const wait=[600000,864e5,3*864e5,7*864e5,21*864e5][step];
    return state.patterns[id]={side,hit,step,due:now+wait};
  }
  function due(state,now) {
    return Object.keys(state.patterns||{}).filter(k=>state.patterns[k].due<=now)
      .sort((a,b)=>state.patterns[a].due-state.patterns[b].due);
  }
  return {BREAK_MS,minutes,phase,upgrade,limit,plan,forward,nextTask,away,stamp,key,lookup,activate,prompt,recall,due};
})();
if (typeof module!=='undefined') module.exports=Journey;
