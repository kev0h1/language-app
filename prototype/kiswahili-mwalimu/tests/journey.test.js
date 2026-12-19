const test=require('node:test');
const assert=require('node:assert/strict');
const L=require('../learning.js');
const J=require('../journey.js');
const stories=require('../stories.js');
const patterns=require('../patterns.js');
const prompts=new Set(require('../scripts/phrases.json').map(p=>p.text));
const rain=stories.find(s=>s.id==='rain'), cups=stories.find(s=>s.id==='cups');
const am=Date.UTC(2026,11,18,6),pm=am+10*3600000;
const reopen=state=>JSON.parse(JSON.stringify(state));
function storyStart(story,minutes) {
  const state=L.initial();
  const s=L.lesson(state,story,am);
  J.plan(s,story,minutes,am);
  J.activate(state,s);
  return state;
}
test('all ten grammar contrasts work in either direction, with exact narration',()=>{
  assert.deepEqual(Object.keys(patterns).sort(),stories.map(s=>s.id).sort());
  for (const {lines,rule} of Object.values(patterns)) {
    assert.ok(rule);
    assert.equal(lines.length,2);
    for(const l of lines) {
      assert.ok(l.word && l.why && l.foil && l.en);
      assert.equal(l.before+l.word+l.after,l.sw);
      assert.notEqual(l.word,l.foil);
      assert.ok(prompts.has(l.sw),l.sw);
    }
  }
});
test('a short visit never jumps over grammar or marks a story complete',()=>{
  for(const story of stories) {
    const learner=storyStart(story,2), s=learner.session;
    for (const _ of story.pages) J.forward(s,story);
    assert.equal(J.phase(s,story),'pattern');
    assert.equal(s.breakPoint,undefined);
    J.forward(s,story);
    assert.equal(J.phase(s,story),'culture');
    assert.equal(s.breakPoint,true);
    assert.deepEqual(learner.completed,{});
    assert.deepEqual(learner.memory,{});
    s.paused=true;
    const later=reopen(s);
    assert.ok(J.away(later,story,pm));
    J.plan(later,story,2,pm);
    assert.equal(later.stopAt,1);
    assert.equal(J.phase(later,story),'culture');
    assert.equal(later.breakPoint,undefined);
    assert.equal(later.paused,undefined);
  }
});
test('two tasks before a five minute pause, remaining skills on return, no repeat credit',()=>{
  let state=storyStart(rain,5);
  state.focus='write';
  const s=state.session, tasks=reopen(s.tasks);
  while(J.phase(s,rain)!=='practice')J.forward(s,rain);
  for(let i=0;i<2;i++) {
    s.feedback={result:'pass'};
    s.usedHint=true;s.order=['a'];s.transcript=true;s.heard=true;s.comparing=true;
    J.nextTask(state,am);
    J.nextTask(state,am);
    assert.equal(s.index,i+1);
    for(const key of ['order','feedback','usedHint','heard','transcript','comparing'])assert.ok(!(key in s));
    assert.equal(!!s.breakPoint,i===1);
  }
  assert.equal(state.completed.rain,undefined);
  state=reopen(state);
  J.plan(state.session,rain,10,pm);
  assert.deepEqual(state.session.tasks,tasks);
  for(let i=2;i<4;i++){
    state.session.feedback={result:'pass'};
    J.nextTask(state,pm);
  }
  assert.equal(state.completed.rain,pm);
  assert.equal(J.phase(state.session,rain),'done');
  assert.equal(J.away(state.session,rain,pm+J.BREAK_MS),false);
});
test('an evening return retains the prompt, hints and order without replaying a grade',()=>{
  const state=storyStart(cups,10),s=state.session;
  J.forward(s,cups);
  assert.equal(J.away(s,cups,am+J.BREAK_MS-1),false);
  assert.equal(J.away(s,cups,am+J.BREAK_MS),true);
  assert.equal(J.away(s,cups,pm),true);
  s.page=cups.pages.length+2;
  s.order=['b','a'];s.transcript=true;s.feedback={result:'skip'};
  const later=reopen(s);
  J.plan(later,cups,2,pm);
  assert.equal(later.stopAt,2);
  assert.equal(later.index,0);
  assert.deepEqual(later.order,s.order);
  assert.deepEqual(later.feedback,s.feedback);
  assert.ok(later.transcript);
  assert.equal(J.away(later,cups,pm),false);
});
test('switching stories and practice never replaces another saved place',()=>{
  const state=storyStart(rain,2);
  const first=state.session;
  first.page=3;
  const second=L.lesson(state,cups,pm);
  J.activate(state,second);
  const practice=L.practice(state,stories,'speak',pm);
  J.activate(state,practice);
  const later=reopen(state);
  J.activate(later,J.lookup(later,'lesson','rain'));
  assert.equal(later.session.page,3);
  assert.equal(J.lookup(later,'lesson','cups').page,0);
  assert.equal(J.lookup(later,'speak').kind,'speak');
  assert.equal(J.lookup(L.initial(),'lesson','rain'),undefined);
  assert.equal(later.paused.rain,undefined);
});
test('legacy sessions keep culture notes, pending feedback and the active task',()=>{
  for(const offset of [-1,0,1]) {
    const s=L.lesson(L.initial(),rain,am);
    delete s.flow;
    s.page=rain.pages.length+offset;
    s.feedback={result:'miss'};
    J.upgrade(s,rain);J.upgrade(s,rain);
    assert.equal(J.phase(s,rain),['scene','culture','practice'][offset+1]);
    assert.equal(s.feedback.result,'miss');
    assert.ok(J.away(s,rain,pm));
  }
});
test('word patterns space independently, wait after help and reverse after recall',()=>{
  const state=L.initial();
  assert.equal(J.prompt(state,'rain'),1);
  J.recall(state,'rain',1,false,am);
  assert.deepEqual(J.due(state,am+599999),[]);
  assert.deepEqual(J.due(state,am+600000),['rain']);
  J.recall(state,'rain',1,true,am+2000);
  assert.equal(J.prompt(state,'rain'),1);
  J.recall(state,'rain',1,true,pm);
  assert.equal(J.prompt(state,'rain'),0);
  assert.equal(state.patterns.rain.due,pm+864e5);
  assert.deepEqual(state.memory,{});
});

function renderJourney(learner,now) {
  const callbacks={};
  const page={addEventListener:(event,fn)=>{ callbacks[event]=fn; }};
  const source=require('node:fs').readFileSync(require.resolve('../journey-ui.js'),'utf8');
  const ui=require('node:vm').runInNewContext(source+'\nJourneyUI',{
    learner,STORIES:stories,Journey:J,Learning:L,Patterns:patterns,Date:class extends Date{static now(){return now;}},
    byId:id=>stories.find(s=>s.id===id),esc:String,icon:()=>'',speechTools:l=>l,
    labels:{listen:'Listening',speak:'Speaking',write:'Writing',read:'Reading'},
    document:page,window:page,LessonAudio:{next(){}},persist(){},refreshStep(){},U:{tab:'lesson'},$:()=>({open:false})
  });
  return {ui,callbacks};
}
test('a return in the middle of a story plays back the preceding line without spoilers',()=>{
  for(const story of stories){
    const state=storyStart(story,5),s=state.session;
    s.page=1;
    const {ui,callbacks}=renderJourney(state,pm);
    callbacks.visibilitychange();
    assert.ok(ui.returning());
    const html=ui.returnCard(s,story);
    assert.ok(html.includes(story.pages[0][1]));
    assert.ok(!html.includes(story.pages[1][1]));
    assert.ok(!html.includes(story.recap));
    assert.ok(html.includes('Scene 2 of '));
    assert.equal(s.updated,am);
    ui.handle('return-now','2');
    assert.equal(s.page,1);
    assert.equal(s.stopAt,-1);
    assert.equal(ui.returning(),false);
  }
});
test('catch-up gives the plot and last graded line, never the answer to a new task',()=>{
  const state=storyStart(rain,10),s=state.session;
  while(J.phase(s,rain)!=='practice')J.forward(s,rain);
  s.tasks=[{skill:'listen',id:'rain'},{skill:'write',id:'cups'}];
  s.index=1;
  const {ui}=renderJourney(state,pm);
  ui.onRoute('lesson');
  const html=ui.returnCard(s,rain);
  assert.ok(html.includes(rain.recap));
  assert.ok(html.includes(rain.pages[rain.listen[0]][1]));
  assert.ok(html.includes('Writing · '+cups.title));
  assert.ok(!html.includes(cups.write[1]));
  assert.deepEqual(state.memory,{});
});
test('an earlier session is still offered catch-up after the home card has rendered',()=>{
  const state=storyStart(cups,10),s=state.session;
  delete s.flow;
  delete s.updated;
  s.page=cups.pages.length;
  const {ui}=renderJourney(state,pm);
  assert.match(ui.next(s),/^Culture/);
  ui.onRoute('lesson');
  assert.equal(ui.returning(),true);
  assert.equal(J.phase(s,cups),'culture');
});
