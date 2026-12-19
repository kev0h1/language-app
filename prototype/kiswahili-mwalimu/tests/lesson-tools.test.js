const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const {words,deck}=require('./lesson-words');
const source=fs.readFileSync(require.resolve('../kamusi.js'),'utf8');
function tools(other={}){
  return vm.runInNewContext(source+'\n;({Kamusi,LessonAudio})',{
    Nyumbani:require('../nyumbani'),STORIES:require('../stories'),DECK:deck,...other
  });
}

test('the in-lesson dictionary covers the authored words, including intermediate grammar tips',()=>{
  const {meaning}=tools().Kamusi;
  assert.ok(words.size>900);
  assert.deepEqual([...words].filter(w=>!meaning(w)),[]);
  assert.match(meaning('Umehamishwa'),/moved/);
  assert.match(meaning('Mlipoamua'),/decided/);
  assert.match(meaning('kisha'),/then/);
  assert.match(meaning('usigeuke'),/turn/);
  assert.equal(meaning('ng’ombe'),meaning("ng'ombe"));
  assert.notEqual(meaning('uko'),meaning('huko'));
  assert.notEqual(meaning('ukoo'),meaning('uko'));
  assert.equal(meaning('constructor'),undefined);
});
test('next requires an explicit preference and only plays a ready adult prompt',()=>{
  const U={tab:'visit'},learner={nyumbani:{}},document={hidden:false},panel={open:false};
  let plays=0,saves=0,stops=0,pressed,blocked=false,hidden='',ready=true;
  const line={click(){plays++;},closest:s=>!!hidden&&s.includes(hidden)};
  function $(query){
    if(query==='#panel')return panel;
    if(query.includes('data-mic'))return blocked;
    return ready?line:null;
  }
  const {next,toggle}=tools({$,U,learner,document,persist(){saves++;},Voices:{stop(){stops++;}}}).LessonAudio;
  const button={setAttribute(k,v){assert.equal(k,'aria-pressed');pressed=v;}};
  next();assert.equal(plays,0);
  toggle(button);assert.equal(plays,1);assert.equal(pressed,'true');
  next();assert.equal(plays,2);
  for(hidden of ['.ch-recap','.answer-review','[hidden]','.missing','.ch-chunks'])next();
  hidden='';
  blocked=true;next();blocked=false;
  ready=false;next();ready=true;
  document.hidden=true;next();document.hidden=false;
  panel.open=true;next();panel.open=false;
  learner.nyumbani.quiet=true;next();learner.nyumbani.quiet=false;
  for(U.tab of ['pamoja','book-0004','lauwo','kumbuka','progress'])next();
  assert.equal(plays,2);
  U.tab='lesson';next();assert.equal(plays,3);
  toggle(button);next();assert.equal(plays,3);assert.equal(stops,1);
  assert.equal(pressed,'false');assert.equal(saves,2);
});
