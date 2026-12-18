// Exercise the production router on the actual release. Check the source assigned
// to Audio for every line, not just the label that appears beside the button.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const phrases = require('../scripts/phrases.json');
const html = fs.readFileSync(path.join(process.argv[2],'index.html'),'utf8');
const pack = JSON.parse(html.match(/^window\.MIZIZI_PACK = (.*?); \/\/ AUDIO_MANIFEST$/m)[1]);
for (const [,suffix,clips] of html.matchAll(/Object.assign\(window\.MIZIZI_PACK((?:\.tz)?(?:\.alternate)?)\.audio,(\{.*?\})\);/g)) {
  const target = suffix.split('.').slice(1).reduce((object,field)=>object[field],pack);
  Object.assign(target.audio,JSON.parse(clips));
  delete target.pending;
}
let playing;
const context = {
  window:{MIZIZI_PACK:pack},document:{querySelectorAll:()=>[]},TextEncoder,
  Audio:class {
    pause(){} removeAttribute(){} load(){}
    async play(){ playing=this.src; }
  },
};
const helpers=html.slice(html.indexOf('function speakNorm('),html.indexOf('/* The audio generators'));
const source=html.slice(html.indexOf('const Voices = (() =>'),html.indexOf('})();',html.indexOf('const Voices = (() =>'))+5);
const router=vm.runInNewContext(helpers+'\n'+source+';Voices',context);

async function check() {
  for (const {id,text} of phrases) {
    const heard = new Set();
    for (const voice of Object.keys(router.names)) {
      const region = voice.startsWith('sw-KE-')?pack:pack.tz;
      const models = [region,region.alternate].filter(take=>take.speakers[id]===voice);
      assert.equal(models.length,1,voice+' / '+id);
      const [model]=models;
      playing=null;
      const preference={voice,useNotes:false};
      await router.play(text,preference,false,null,assert.fail,assert.fail);
      const expected=model.audio[id] || model.folder+'/'+id+'.mp3';
      assert.ok(playing===expected,'Incorrect source for '+voice+' / '+id);
      assert.equal(router.source(text,preference).timings,model.timings[id]);
      heard.add(playing);
    }
    assert.equal(heard.size,4,'Duplicate recording on '+id);
    for (const [voice,model] of [['auto',pack],['cast-tz',pack.tz]]) {
      playing=null;
      await router.play(text,{voice},true,null,assert.fail,assert.fail);
      assert.ok(playing===(model.audio[id]||model.folder+'/'+id+'.mp3'),'Incorrect pairing for '+id);
    }
  }
  console.log('Four individual voices and two regional pairs verified for',phrases.length,'phrases.');
}
check().catch(error=>{ console.error(error); process.exitCode=1; });
