const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const BOOKS = require('../books.js');
const phrases = require('../scripts/phrases.json');
const stories = require('../stories.js');
const read = file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const narrator = vm.runInNewContext(read('lauwo.js')+';Lauwo',{BOOKS,window:{},esc:x=>x});

test('every short recording has a source, a distinct file and an exact destination',()=>{
  const all = [...narrator.cards,...narrator.words];
  assert.equal(new Set(all.map(c=>c.sw)).size,36);
  const dir = path.join(__dirname,'../books');
  assert.deepEqual(fs.readdirSync(dir).filter(f=>f.startsWith('lauwo-')).sort(),all.map(c=>c.file).sort());
  const credits = narrator.credits();
  for (const c of all) {
    const id=c.page.slice(0,4);
    assert.ok(credits.includes('/stories/sw/'+id+'/'));
    assert.ok(c.start>=0 && c.end>c.start && c.en);
    assert.ok(fs.statSync(path.join(dir,c.file)).size>1000);
    assert.equal(narrator.recording(c.sw).url,'books/'+c.file);
    assert.equal(narrator.recording(c.sw+' extra'),undefined);
  }
  assert.equal(narrator.words.length,22);
  for (const word of narrator.words) {
    assert.ok(phrases.some(p=>p.text===word.sw),word.sw);
    assert.equal(narrator.recording(word.sw,false),undefined);
  }
});

test('every story card uses a single original illustrated page and its own recording',()=>{
  assert.equal(narrator.cards.length,14);
  const seen=new Set();
  for (const c of narrator.cards) {
    const [key,sw,en,alt]=c.book.pages.find(p=>p[0]===c.page);
    assert.ok(!seen.has(key));
    seen.add(key);
    assert.equal(c.ex,sw);
    assert.equal(c.exEn,en);
    assert.equal(c.alt,alt);
    assert.equal(sw.split(c.sw).length,2);
    assert.equal(c.book.reader,'Lauwo George');
    assert.equal(narrator.recording(c.ex,false).url,'books/'+key+'.mp3');
    assert.equal(narrator.recording(c.sw,false).url,'books/'+c.file);
    assert.ok(!phrases.some(p=>p.text===c.ex));
    if(phrases.some(p=>p.text===c.sw)) {
      assert.ok(require('../nyumbani.js').days.some(d=>Object.hasOwn(d.words,c.sw)));
      assert.equal(narrator.recording(c.sw,false).speaker,'lauwo');
    }
  }
});

test('the picker always previews Lauwo and never substitutes a sample for a lesson line',()=>{
  const fare = stories[0].pages[1][1];
  assert.equal(narrator.preview(fare),'nauli');
  assert.equal(narrator.preview('dereva'),'dereva');
  assert.equal(narrator.preview(),narrator.cards[0].ex);
  for (const {text} of phrases) {
    const sample = narrator.preview(text);
    assert.equal(narrator.recording(sample).speaker,'lauwo');
    if (text!==sample) assert.equal(narrator.recording(text),undefined);
  }
  assert.equal(narrator.preview('Inauliwa'),narrator.cards[0].ex);
});

test('a failed human clip never becomes an AI take and cannot finish a listening task',async()=>{
  let audio,failures=0;
  const context = {
    Lauwo:narrator,document:{querySelectorAll:()=>[]},audioId:text=>text,
    window:{MIZIZI_PACK:{ids:['nauli'],speakers:{nauli:'sw-KE-ZuriNeural'},audio:{nauli:'other.mp3'}}},
    Audio:class {
      constructor(){audio=this;}
      async play(){} pause(){} removeAttribute(){} load(){}
    }
  };
  const voices=vm.runInNewContext(read('voices.js')+';Voices',context);
  await voices.play('nauli','lauwo',true,null,assert.fail,()=>failures++);
  assert.equal(audio.src,narrator.recording('nauli').url);
  assert.equal(audio.playbackRate,.75);
  audio.onerror();
  assert.equal(failures,1);
  assert.equal(audio.src,narrator.recording('nauli').url);
  await voices.play('nauli','auto',false);
  assert.equal(audio.src,'other.mp3');
  assert.equal(audio.playbackRate,1);
});

test('adult practice keeps a separate position and preserves the example when saving',()=>{
  const learner = {session:{id:'matatu',page:1},reading:{'0004':6}};
  let saved;
  const context = {learner,Lauwo:narrator,icon:()=>'',go:()=>{},persist:()=>{},esc:s=>s,allCards:()=>[],
    addWord(...args){saved=args;}};
  const study = vm.runInNewContext(read('story-cards.js')+';StoryCards',context);
  for (const [i,c] of narrator.cards.entries()) {
    if (i) study.handle('study-next');
    const screen=study.view();
    assert.ok(screen.includes(c.page+'.jpg'));
    assert.ok(screen.includes('<mark>'+c.sw+'</mark>'));
    assert.doesNotMatch(screen,/data-do="record"|data-do="rate"/);
    study.handle('study-save',null,{});
    assert.deepEqual(saved,[c.sw,c.en,c.ex,c.exEn]);
  }
  study.handle('study-next');
  assert.match(study.view(),/22 words from your course/);
  assert.deepEqual(learner.session,{id:'matatu',page:1});
  assert.deepEqual(learner.reading,{'0004':6});
});
