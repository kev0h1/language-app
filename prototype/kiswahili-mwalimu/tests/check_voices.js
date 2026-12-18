// Exercise the production router on the actual release. Check the source assigned
// to Audio for every line, not just the label that appears beside the button.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const niaLines = new Set([...require('../stories.js').flatMap(s=>s.pages),...require('../nyumbani.js').actors].filter(p=>p[0]==='Nia').map(p=>p[1]));
const phrases = require('../scripts/phrases.json');
const html = fs.readFileSync(path.join(process.argv[2],'index.html'),'utf8');
const pack = JSON.parse(html.match(/^window\.MIZIZI_PACK = (.*?); \/\/ AUDIO_MANIFEST$/m)[1]);
for (const [,suffix,clips] of html.matchAll(/Object.assign\(window\.MIZIZI_PACK((?:\.tz)?(?:\.alternate)?|\.jabali|\.neema|\.chirpPacks\.(?:Kore|Charon))\.audio,(\{.*?\})\);/g)) {
  const target = suffix.split('.').slice(1).reduce((object,field)=>object[field],pack);
  Object.assign(target.audio,JSON.parse(clips));
  delete target.pending;
}
const books = JSON.parse(html.match(/window\.MIZIZI_BOOKS=(.*?);<\/script>/)[1]);
let playing, playbackRate;
const context = {
  window:{MIZIZI_PACK:pack, MIZIZI_BOOKS:books},document:{querySelectorAll:()=>[]},TextEncoder,
  Audio:class {
    pause(){} removeAttribute(){} load(){}
    async play(){ playing=this.src; playbackRate=this.playbackRate; }
  },
};
const helpers=html.slice(html.indexOf('function speakNorm('),html.indexOf('/* The audio generators'));
const source=html.slice(html.indexOf('const Voices = (() =>'),html.indexOf('})();',html.indexOf('const Voices = (() =>'))+5);
const script = start => html.slice(html.indexOf(start),html.indexOf('</script>',html.indexOf(start)));
const narrator = vm.runInNewContext(script('const BOOKS = [')+'\n'+script('const Lauwo = (() =>')+';Lauwo',context);
const router=vm.runInNewContext(helpers+'\n'+source+';Voices',context);

async function check() {
  const voices = Object.keys(router.names).filter(key=>pack.jabali || !key.startsWith('sw-voca-'));
  const takes = [pack,pack.alternate,pack.tz,pack.tz.alternate,pack.jabali,pack.neema].filter(Boolean);
  assert.equal(voices.length,takes.length);
  const pairByRole = {'sw-KE-RafikiNeural':'sw-KE-Chirp3-HD-Charon','sw-KE-ZuriNeural':'sw-KE-Chirp3-HD-Kore'};
  const hd = Object.values(pairByRole).every(key=>pack.chirp?.includes(key));
  assert.equal(router.hasGoogleCast(),hd);
  assert.equal(router.castName(),hd?'Charon & Kore':'Rafiki & Zuri');
  if (pack.nia) {
    assert.equal(Object.keys(pack.nia.audio).length,niaLines.size);
    assert.equal(pack.nia.voice,'sw-KE-Chirp3-HD-Leda');
  }
  for (const {id,text} of phrases) {
    const heard = new Set();
    const clip = [...narrator.words,...narrator.cards].find(x=>x.sw===text);
    playing=null;
    await router.play(text,{voice:'lauwo'},false,null,assert.fail,assert.fail);
    const isNia = pack.nia && niaLines.has(text);
    const duoRole=pairByRole[pack.speakers[id]];
    const role = isNia ? pack.nia.voice : hd ? duoRole : pack.speakers[id];
    const automatic = isNia ? pack.nia : hd ? pack.chirpPacks[role.split('-').pop()] : pack;
    const autoSrc = automatic.audio[id] || automatic.folder+'/'+id+'.mp3';
    const expected = clip ? books[clip.file] : autoSrc;
    assert.ok(playing && playing===expected,'Incorrect human recording or Kenya fallback for '+id);
    const origin = router.source(text,'lauwo');
    assert.equal(origin.speaker,clip ? 'lauwo' : role);
    for(const speed of [false,true]) {
      await router.play(text,{voice:'auto'},speed,null,assert.fail,assert.fail);
      assert.ok(playing===autoSrc,'Incorrect automatic speaker for '+id);
      assert.equal(router.source(text,'auto').speaker,role);
      assert.equal(playbackRate,speed ? .75 : 1);
    }
    if(hd){
      const [first,second]=router.comparison(text,'auto');
      assert.equal(first.speaker,role);
      assert.equal(second.speaker,isNia?'sw-KE-Chirp3-HD-Kore':pack.speakers[id]);
      await router.play(text,{voice:'duo'},false,null,assert.fail,assert.fail);
      assert.equal(router.source(text,'duo').speaker,duoRole);
      const duo=pack.chirpPacks[duoRole.split('-').pop()];
      assert.ok(playing===(duo.audio[id] || duo.folder+'/'+id+'.mp3'));
      if (isNia) {
        assert.notEqual(playing,autoSrc);
        assert.equal(router.source(text,'auto').timings,pack.nia.timings[id]);
      }
      assert.equal(first.id,second.id);
    }
    for (const voice of voices) {
      const models = takes.filter(take=>take.speakers[id]===voice);
      assert.equal(models.length,1,voice+' / '+id);
      const [model]=models;
      playing=null;
      const preference={voice,useNotes:false};
      await router.play(text,preference,false,null,assert.fail,assert.fail);
      const expected=model.audio[id] || model.folder+'/'+id+'.mp3';
      assert.ok(playing===expected,'Incorrect source for '+voice+' / '+id);
      assert.equal(router.source(text,preference).timings,model.timings[id]);
      if (pack.jabali && !hd) {
        const pair=router.comparison(text,voice);
        assert.equal(pair.length,2);
        assert.equal(pair[0].speaker,voice);
        assert.equal(pair[1].id,id);
        assert.notEqual(pair[0].speaker.startsWith('sw-voca-'),pair[1].speaker.startsWith('sw-voca-'));
      }
      heard.add(playing);
    }
    for (const voice of pack.chirp || []) {
      playing=null;
      await router.play(text,{voice},true,null,assert.fail,assert.fail);
      const model=pack.chirpPacks?.[voice.split('-').pop()];
      const src=model?.audio[id] || 'audio-'+voice+'/'+id+'.mp3';
      assert.ok(playing===src,'Incorrect Google source for '+voice+' / '+id);
      heard.add(playing);
      assert.equal(playbackRate,.75);
      assert.equal(router.source(text,{voice}).speaker,voice);
      const pair=router.comparison(text,voice);
      assert.equal(pair[0].speaker,voice);
      const counterpart = hd && Object.keys(pairByRole).find(k=>pairByRole[k]===voice);
      assert.equal(pair[1].speaker,counterpart || pack.speakers[id]);
      assert.equal(pair[0].id,pair[1].id);
    }
    assert.equal(heard.size,voices.length+(pack.chirp?.length||0),'Duplicate recording on '+id);
    for (const [voice,model] of [['cast-ke',pack],['cast-tz',pack.tz]]) {
      playing=null;
      await router.play(text,{voice},true,null,assert.fail,assert.fail);
      assert.ok(playing===(model.audio[id]||model.folder+'/'+id+'.mp3'),'Incorrect pairing for '+id);
    }
  }
  for (const c of narrator.cards) {
    for (const [text,file] of [[c.sw,c.file],[c.ex,c.page+'.mp3']]) {
      for (const voice of ['lauwo','auto','cast-ke','cast-tz',...voices,...(pack.chirp || [])]) {
        playing=null;
        // A card saved from a story explicitly requests its human reading.
        await router.play(text,{voice,original:true},true,null,assert.fail,assert.fail);
        assert.ok(playing && playing===books[file],'Wrong story recording for '+text);
        assert.equal(playbackRate,.75);
      }
    }
  }
  console.log('Verified',narrator.words.length,'course words and',narrator.cards.length,'story cards with full pages.');
  console.log(voices.length+(pack.chirp?.length||0),'solo voices,',hd?3:2,'pairs,',pack.nia?niaLines.size:0,'guest lines,',phrases.length,'prompts.');
}
check().catch(error=>{ console.error(error); process.exitCode=1; });
