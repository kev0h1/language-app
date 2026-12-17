const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const L = require('../learning.js');
const stories = require('../stories.js');
const clips = require('../listening.js');
const start = Date.UTC(2026,10,8,12), day = 864e5;
const first = stories[0], write = {id:first.id,skill:'write'};
const root = path.resolve(__dirname,'..');

test('each original story has artwork, four exercises, a cited note and a credited recording',()=>{
  assert.equal(new Set(stories.map(s=>s.id)).size,8);
  for (const story of stories) {
    const clip = clips[story.id];
    assert.equal(new URL(clip.url).hostname,'globalstorybooks.net');
    assert.ok(clip.reader && clip.translator && clip.author);
    assert.match(clip.lic,/^https:\/\/creativecommons.org\/licenses\/by\//);
    assert.ok(story.pages[story.listen[0]] && story.pages.length>=3);
    assert.ok(story.source[1].startsWith('https://'));
    for (const q of [story.read,story.listen,clip.q]) {
      assert.equal(q.length,5);
      assert.equal(new Set(q.slice(2)).size,3);
    }
    for (const material of [story, story.transfer]) {
      assert.ok(material.write[1].includes(material.write[2]));
      assert.equal(material.say.length,3);
    }
    for (const image of [story.id,...story.pages.map(p=>p[3]).filter(Boolean)]) {
      assert.ok(fs.statSync(path.join(root,'art',image+'.webp')).size>0);
    }
    assert.deepEqual(L.lesson(L.initial(),story,start).tasks.map(t=>t.skill),L.skills);
  }
});
test('the default path and learner preferences choose different stories and task order',()=>{
  const s = L.initial();
  assert.equal(L.recommend(s,stories).id,'matatu');
  s.interest = 'History';
  assert.equal(L.recommend(s,stories).id,'lamu');
  s.level = 3;
  assert.equal(L.recommend(s,stories).id,'fort');
  s.focus='speak';
  assert.equal(L.order(s)[0],'speak');
  s.completed.fort=start;
  assert.notEqual(L.recommend(s,stories).id,'fort');
});
test('skills don’t share credit and transcript-only listening never counts',()=>{
  const s=L.initial();
  L.grade(s,{...write,skill:'listen'},'skip',start);
  L.grade(s,{...write,skill:'read'},'pass',start);
  L.grade(s,write,'miss',start);
  assert.deepEqual(L.evidence(s,'listen'),[]);
  assert.equal(L.order(s)[0],'write');
  assert.equal(L.due(s,start+599999).length,0);
  assert.deepEqual(L.due(s,start+600000),[write]);
  const next = L.lesson(s,stories[1],start+600000);
  assert.deepEqual(next.tasks.map(L.key),['matatu/write','lamu/write','lamu/listen','lamu/speak','lamu/read']);
  assert.equal(L.lesson(s,first,start+day).tasks.length,4);
  assert.equal(L.practice(s,stories,'write',start+day).tasks[0].id,first.id);
  assert.equal(L.practice(s,stories,'review',start+day).tasks.length,2);
});
test('early repeats cannot increase intervals, misses and hints shorten them',()=>{
  const s=L.initial();
  const firstPass=L.grade(s,write,'pass',start);
  assert.equal(firstPass.due,start+day);
  assert.equal(L.grade(s,write,'pass',start+1000),firstPass);
  const kept=L.grade(s,write,'pass',firstPass.due);
  assert.equal(kept.due,start+4*day);
  const retry=L.grade(s,write,'assisted',kept.due);
  assert.equal(retry.box,0);
  assert.equal(retry.due,kept.due+600000);
  let now=retry.due;
  for (const n of [1,3,7,21,45,45]) {
    const next=L.grade(s,write,'pass',now);
    assert.equal(next.due-now,n*day);
    now=next.due;
  }
});
test('transfer an answer after recall, then keep the missed prompt with support',()=>{
  const s=L.initial();
  assert.ok(L.scaffold(s,write));
  L.grade(s,write,'pass',start);
  const task=L.practice(s,stories,'review',start+day).tasks[0];
  assert.equal(L.scaffold(s,task),false);
  assert.equal(L.material(first,task).write[1],first.transfer.write[1]);
  L.grade(s,task,'miss',start+day);
  const retry=L.practice(s,stories,'review',start+day+600000).tasks[0];
  assert.equal(retry.transfer,true);
  assert.ok(L.scaffold(s,retry));
});
test('a level change needs evidence in several skills across distinct settings',()=>{
  const s=L.initial();
  for (const story of stories.slice(0,2)) {
    assert.equal(L.level(s),1);
    for (const skill of ['speak','read','write']) L.grade(s,{id:story.id,skill},'pass',start);
  }
  assert.equal(L.level(s),2);
  for(const t of L.due(s,start+day)) L.grade(s,t,'pass',start+day);
  assert.equal(L.level(s),3);
});
test('writing ignores case and punctuation, respects vocabulary, accepts listed variants',()=>{
  assert.equal(L.matches('NAULI?',L.answers(first,true)),true);
  assert.equal(L.matches(' Nauli ni shilingi ngapi ',L.answers(first,false)),true);
  assert.equal(L.matches('Nauli',L.answers(first,false)),false);
  assert.equal(L.matches(' ',['']),false);
  assert.equal(L.matches('Tulipanda',['nilipanda']),false);
});
test('the checked-in audio list can be rebuilt and covers every original prompt',()=>{
  const dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'mizizi-test-'));
  try {
    const out=path.join(dir,'phrases.json');
    execFileSync(process.execPath,['scripts/extract.js','index.html',out],{cwd:root});
    const phrases=JSON.parse(fs.readFileSync(out));
    assert.deepEqual(phrases,require('../scripts/phrases.json'));
    const known=new Set(phrases.map(p=>p.text));
    assert.equal(phrases.find(p=>p.text==='matatu').id,'925eb34f');
    for (const s of stories) {
      for (const t of [...s.pages.map(p=>p[1]),...Object.keys(s.words),s.read[0],s.say[1],s.write[1],s.transfer.say[1],s.transfer.write[1]]) assert.ok(known.has(t),t);
    }
  } finally { fs.rmSync(dir,{recursive:true}); }
});
