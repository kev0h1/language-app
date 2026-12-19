const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync, statSync} = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const Placement = require('../placement.js');
const learning = require('../learning.js');
const stories = require('../stories.js');
const books = require('../books.js');
const phrases = require('../scripts/phrases.json');
const root = path.resolve(__dirname,'..');

function assess(...scores) {
  return Placement.assess(Placement.items.map((item,i)=>({skill:item.skill,score:scores[i]})));
}
test('skips are unknown, sparse evidence leaves the choice open',()=>{
  assert.equal(assess().level,null);
  assert.equal(assess(1,1,null,null,null,null).level,null);
  assert.equal(assess(1,null,1,1,null,null).level,2);
  assert.equal(assess(1,1,null,1,1,null).level,2);
});
test('placement samples four skills and suggests appropriate support',()=>{
  assert.equal(assess(0,0,0,0,0,0).level,1);
  assert.deepEqual(assess(1,1,1,1,null,0),{level:2,total:5,focus:'speak'});
  assert.deepEqual(assess(1,1,1,1,1,1),{level:3,total:6,focus:null});
  for (const item of Placement.items.filter(i=>i.skill==='listen')) {
    const s = stories.find(story=>story.id===item.id);
    assert.ok(phrases.some(p=>p.text===s.pages[s.listen[0]][1]));
  }
});
test('explicit easy support overrides past progress and remains reversible',()=>{
  const s = learning.initial();
  for (const skill of learning.skills) {
    for (const id of ['lamu','nyatiti']) s.memory[id+'/'+skill] = {id,skill,attempts:2,box:2};
  }
  const snapshot = JSON.stringify(s.memory);
  assert.equal(learning.level(s),3);
  s.adaptive = false;
  assert.equal(learning.level(s),1);
  assert.equal(learning.recommend(s,stories).level,1);
  for (const story of stories) assert.equal(learning.lesson(s,story,1).id,story.id);
  s.adaptive = true;
  assert.equal(learning.level(s),3);
  assert.equal(JSON.stringify(s.memory),snapshot);
});
test('a suggested skill gives way to learner choice and actual practice',()=>{
  const s = {...learning.initial(),suggestedSkill:'read'};
  assert.equal(learning.order(s)[0],'read');
  s.focus = 'speak';
  assert.equal(learning.order(s)[0],'speak');
  s.focus = 'auto';
  const task = {id:'lamu',skill:'read'};
  learning.grade(s,task,'skip',0);
  assert.equal(s.suggestedSkill,'read');
  learning.grade(s,task,'pass',0);
  assert.equal(s.suggestedSkill,undefined);
  assert.notEqual(learning.order(s)[0],'read');
});
test('every static word, gap, example and savable glossary entry has its own narration',()=>{
  const html = readFileSync(path.join(root,'index.html'),'utf8');
  const script = html.match(/<script>([\s\S]*?)\/\* ================= STATE/)[1];
  const {DECK, READS, gapSent, speakNorm, audioId} = vm.runInNewContext(
    script+';({DECK,READS,gapSent,speakNorm,audioId})',{window:{},TextEncoder});
  const byId = new Map(phrases.map(p=>[p.id,p.text]));
  const check = t=>assert.equal(byId.get(audioId(t)),speakNorm(t));
  DECK.forEach(c=>{check(c.sw); check(c.type==='gap'?gapSent(c):c.ex);});
  READS.forEach(r=>{
    Object.keys(r.gloss).forEach(check);
    r.lines.forEach(l=>check(l.t));
  });
  stories.forEach(s=>{
    Object.keys(s.words).forEach(check);
    s.pages.forEach(p=>check(p[1]));
  });
});
test('each family page has its own illustration, human recording and bilingual prompt',()=>{
  const keys = new Set();
  for (const book of books) {
    assert.ok(book.reader && book.author && book.illustrator && book.translator);
    book.pages.forEach(([key,sw,en,alt,prompt,invite],index)=>{
      assert.equal(key, book.id+'-'+String(index+2).padStart(2,'0'));
      assert.ok([sw,en,alt,prompt,invite].every(Boolean));
      assert.ok(!keys.has(key));
      keys.add(key);
      for (const ext of ['mp3','jpg']) {
        assert.ok(statSync(path.join(root,'books',key+'.'+ext)).size>1000);
      }
    });
  }
  assert.equal(keys.size,16);
});
