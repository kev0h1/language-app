// Refresh the phrase list shared by both audio generators. Keep the classic
// inline lesson deck usable by opening index.html directly from disk.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(process.argv[2],'utf8');
const js = html.match(/<script>([\s\S]*)<\/script>/)[1];
const deck = js.split('/* ================= STATE')[0];
const stories = require('../stories.js');
const patterns = require('../patterns.js');
const {DECK, READS, SHADOW, QUICK, METHALI, SCENES, speakNorm, audioId,
  gapSent, readText} = vm.runInNewContext(deck + `
  ;({DECK,READS,SHADOW,QUICK,METHALI,SCENES,speakNorm,audioId,gapSent,readText})
`, {TextEncoder, window:{}});
const out = new Map();
function add(text) {
  if (!text) return;
  const clean = speakNorm(text), id = audioId(clean);
  if (out.has(id) && out.get(id) !== clean) throw Error('Audio ID collision: '+id);
  if (clean) out.set(id,clean);
}
if (!process.argv.includes('--stories')) {
  DECK.forEach(c => { add(c.sw); add(c.type==='gap' ? gapSent(c) : c.ex); });
  // Any reading-room glossary entry can become a card with its own example.
  READS.forEach(r => {
    Object.keys(r.gloss).forEach(add);
    r.lines.forEach(line=>add(line.t));
  });
  if (!process.argv.includes('--cards')) {
    READS.forEach(r => add(readText(r)));
    SHADOW.forEach(x => add(x.s));
    QUICK.forEach(x => {add(x.q);add(x.model);});
    METHALI.forEach(x => add(x.m));
    SCENES.forEach(x => add(x.opener));
  }
}
for (const story of stories) {
  story.pages.forEach(page => add(page[1]));
  Object.keys(story.words).forEach(add);
  add(story.say[1]);
  add(story.read[0]);
  add(story.write[1]);
  add(story.transfer.cue);
  add(story.transfer.say[1]);
  add(story.transfer.write[1]);
  patterns[story.id].lines.forEach(line=>add(line.sw));
}
require('../nyumbani.js').prompts.forEach(add);
const arr = [...out].map(([id,text])=>({id,text}));
fs.writeFileSync(path.resolve(process.argv[3]),JSON.stringify(arr));
console.log(arr.length,'phrases',arr.reduce((a,b)=>a+b.text.length,0),'chars');
