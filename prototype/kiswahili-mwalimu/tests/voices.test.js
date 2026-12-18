const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const stories = require('../stories.js');
function setup() {
  let audio, request, released=0;
  const context = {
    audioId:()=> 'abc', URL, Blob, setTimeout, clearTimeout,
    window:{speechSynthesis:{cancel(){}, getVoices(){return [{lang:'en-GB'},{lang:'sw-TZ',voiceURI:'tz'},{lang:'sw-KE',voiceURI:'ke'}];}}},
    document:{querySelectorAll:()=>[]},
    Audio:class {
      constructor(url){ audio=this; this.url=url; }
      async play(){}
      pause(){} removeAttribute(){} load(){}
    },
    navigator:{mediaDevices:{getUserMedia:()=>new Promise(resolve=>{request=resolve;})}},
    MediaRecorder:class {
      constructor(stream){this.stream=stream;}
      start(){this.state='recording';}
      stop(){
        this.state='inactive';
        this.ondataavailable({data:new Blob(['mock recording'])});
        queueMicrotask(()=>this.onstop());
      }
    }
  };
  const recorder=vm.runInNewContext(fs.readFileSync(require.resolve('../recording.js'),'utf8')+';Recorder',context);
  context.Recorder=recorder;
  const voices=vm.runInNewContext(fs.readFileSync(require.resolve('../voices.js'),'utf8')+';Voices',context);
  return {voices,recorder,context, audio:()=>audio, grant:()=>request({getTracks:()=>[{stop(){released++;}}]}), released:()=>released};
}
test('chooses Kenyan Kiswahili, respects another Kiswahili selection and rejects English',()=>{
  const {voices,context}=setup();
  assert.equal(voices.source('Habari','auto').device.lang,'sw-KE');
  assert.equal(voices.source('Habari','tz').device.lang,'sw-TZ');
  context.window.speechSynthesis.getVoices=()=>[{lang:'en-GB'}];
  assert.equal(voices.source('Habari','auto').type,'none');
  context.window.MIZIZI_PACK={ids:['abc'],voice:'Test speaker'};
  assert.equal(voices.source('Habari','auto').type,'pack');
});
test('slow playback is pitch preserving and stopped audio cannot award listening credit',async()=>{
  const {voices,audio,context}=setup();
  context.window.speechSynthesis.getVoices=()=>[];
  context.window.MIZIZI_PACK={ids:['abc'],audio:{abc:'data:audio/mpeg;base64,YWJj'},speakers:{abc:'sw-KE-RafikiNeural'}};
  let count=0;
  const play=()=>voices.play(stories[0].pages[1][1],'auto',true,null,()=>count++);
  await play();
  const first=audio();
  assert.equal(first.src,context.window.MIZIZI_PACK.audio.abc);
  assert.equal(first.playbackRate,.75);
  assert.equal(first.preservesPitch,true);
  const late=first.onended;
  await play();
  late();
  assert.equal(count,0);
  audio().onended();
  assert.equal(count,1);
});
test('late microphone permission after leaving releases the stream',async()=>{
  const {voices,recorder,grant,released}=setup();
  const request=recorder.record(assert.fail,assert.fail,assert.fail);
  voices.clear();
  grant();
  await request;
  assert.equal(released(),1);
  assert.equal(recorder.take(),null);
});
test('a practice take is released on navigation',async()=>{
  const {voices,recorder,grant,released}=setup();
  let url;
  const request=recorder.record(()=>{},s=>{url=s;},assert.fail);
  grant();
  await request;
  recorder.endCapture();
  await Promise.resolve();
  assert.match(url,/^blob:/);
  assert.ok(recorder.take());
  assert.equal(released(),1);
  voices.clear();
  assert.equal(recorder.take(),null);
});
test('blocked embedded mic is detected before permission is requested',async()=>{
  const {recorder,context}=setup();
  context.document.permissionsPolicy={allowsFeature:()=>false};
  let message;
  await recorder.record(assert.fail,assert.fail,m=>{message=m;});
  assert.match(message,/blocks the microphone/);
  assert.equal(recorder.take(),null);
});
test('permission denial keeps recording help available',async()=>{
  const {recorder,context}=setup();
  context.navigator.mediaDevices.getUserMedia=async()=>{throw {name:'NotAllowedError'};};
  let message;
  await recorder.record(assert.fail,assert.fail,m=>{message=m;});
  assert.match(message,/access was blocked/);
  assert.equal(recorder.take(),null);
});
function file(name='voice.m4a',size=10) {
  return {name,size,type:'',arrayBuffer:async()=>new ArrayBuffer(size)};
}
test('an M4A note can be previewed without a mic and is dropped on exit',async()=>{
  const {recorder,context,voices}=setup();
  context.navigator.mediaDevices=null;
  context.Audio=class {
    constructor(){ this.duration=3.6; }
    load(){this.onloadeddata?.();}
    removeAttribute(){}
  };
  let preview;
  await recorder.importNote(file(),url=>{preview=url;},assert.fail);
  assert.match(preview,/^blob:/);
  assert.equal(recorder.take().type,'audio/mp4');
  assert.equal(recorder.take().name,undefined);
  assert.equal(voices.stored().length,0);
  voices.clear();
  assert.equal(recorder.take(),null);
});
test('rejects long, empty, oversized, unsupported and undecodable notes',async()=>{
  const {recorder,context}=setup();
  context.Audio=class {
    constructor(){ this.duration=31; }
    load(){this.onloadeddata?.();}
    removeAttribute(){}
  };
  for (const [input,pattern] of [[file(),/30 seconds/],[file('empty.mp3',0),/audio file/],
    [file('large.webm',9*1024*1024),/8 MB/],[file('bad.txt'),/audio file/]]) {
    let message;
    await recorder.importNote(input,assert.fail,m=>{message=m;});
    assert.match(message,pattern);
    assert.equal(recorder.take(),null);
  }
  context.Audio=class { load(){this.onerror?.();} removeAttribute(){} };
  let message;
  await recorder.importNote(file(),assert.fail,m=>{message=m;});
  assert.match(message,/couldn’t play/);
});
test('a cancelled import cannot replace the next take',async()=>{
  const {recorder}=setup();
  let resume;
  const pending=recorder.importNote({...file(),arrayBuffer:()=>new Promise(r=>{resume=r;})},assert.fail,assert.fail);
  recorder.clear();
  resume(new ArrayBuffer(10));
  await pending;
  assert.equal(recorder.take(),null);
});

test('an unavailable Tanzanian recording never switches silently to Kenya',async()=>{
  const {voices,audio,context}=setup();
  const pack=(region,name)=>({ids:['abc'],audio:{abc:region+'-audio'},timings:{abc:[42]},
    speakers:{abc:'sw-'+region+'-'+name+'Neural'}});
  context.window.MIZIZI_PACK={...pack('KE','Zuri'),tz:pack('TZ','Rehema')};
  assert.match(voices.source('Habari','cast-tz').label,/Rehema · Tanzanian/);
  assert.match(voices.source('Habari','auto').label,/Zuri · Kenyan/);
  assert.equal(voices.source('Habari','ke').device.lang,'sw-KE');
  let failures=0;
  await voices.play('Habari','cast-tz',false,null,assert.fail,()=>failures++);
  assert.equal(audio().src,'TZ-audio');
  audio().onerror();
  assert.equal(failures,1);
  assert.equal(audio().src,'TZ-audio');
  delete context.window.MIZIZI_PACK.tz;
  assert.equal(voices.source('Habari','cast-tz').type,'none');
});
test('the family reader never substitutes a synthetic voice or a different page',async()=>{
  const {voices,audio,context}=setup();
  context.window.MIZIZI_PACK={ids:['abc'],audio:{abc:'other'}};
  let failures=0;
  await voices.play('Nimsomee nani?',null,false,null,assert.fail,()=>failures++,
    {type:'book',url:'books/0087-05.mp3'});
  assert.equal(audio().src,'books/0087-05.mp3');
  audio().onerror();
  assert.equal(failures,1);
  assert.equal(audio().src,'books/0087-05.mp3');
});

test('a flashcard tapped during download waits for its embedded clip and can be cancelled',async()=>{
  const {voices,context,audio}=setup();
  const pack = context.window.MIZIZI_PACK={ids:['abc'],pending:['abc'],audio:{},voice:'Test'};
  const ready=[];
  context.document.readyState='loading';
  context.document.addEventListener=(name,cb)=>{assert.equal(name,'DOMContentLoaded'); ready.push(cb);};
  const first=voices.play('Habari','auto',false);
  voices.stop();
  const second=voices.play('Habari','auto',true);
  assert.equal(audio(),undefined);
  pack.audio.abc='embedded';
  delete pack.pending;
  ready.shift()();
  await first;
  assert.equal(audio(),undefined);
  ready.shift()();
  await second;
  assert.equal(audio().src,'embedded');
  assert.equal(audio().playbackRate,.75);
});

function fourVoices(context) {
  context.audioId = line=>line;
  function pair(region, male, female) {
    function take(a,b) {
      return {ids:['juma','word'],speakers:{juma:'sw-'+region+'-'+a+'Neural',word:'sw-'+region+'-'+b+'Neural'},
        audio:{juma:a+'-line',word:b+'-card'},timings:{juma:[a==='Daudi'?40:90]},folder:'audio-'+region+(a===male?'':'-alt')};
    }
    return {...take(male,female), alternate:take(female,male)};
  }
  context.window.MIZIZI_PACK = {...pair('KE','Rafiki','Zuri'),tz:pair('TZ','Daudi','Rehema')};
}
test('all four choices apply their own audio to both an illustrated role and a flashcard',async()=>{
  const {voices,context,audio}=setup();
  fourVoices(context);
  for (const [id,name] of Object.entries(voices.names).filter(([id])=>!id.startsWith('sw-voca-'))) {
    const preference = {voice:id};
    await voices.play('juma',preference,false);
    assert.equal(audio().src,name+'-line');
    assert.equal(voices.source('juma',preference).timings[0], name==='Daudi'?40:90);
    await voices.play('word',preference,true);
    assert.equal(audio().src,name+'-card');
    assert.equal(audio().playbackRate,.75);
  }
  for (const [id,man,woman] of [['auto','Rafiki','Zuri'],['cast-tz','Daudi','Rehema']]) {
    await voices.play('juma',id,false);
    assert.equal(audio().src,man+'-line');
    await voices.play('word',id,false);
    assert.equal(audio().src,woman+'-card');
  }
});
test('a missing or mislabelled take cannot play as the selected speaker',async()=>{
  const {voices,context}=setup();
  fourVoices(context);
  const requested = 'sw-TZ-DaudiNeural';
  context.window.MIZIZI_PACK.tz.alternate.speakers.word = 'sw-TZ-RehemaNeural';
  assert.equal(voices.source('word',requested).type,'none');
  delete context.window.MIZIZI_PACK.tz.alternate;
  assert.equal(voices.source('word',requested).type,'none');
});
test('a compact clip retries once with the original MP3 for the same speaker',async()=>{
  const {voices,context,audio}=setup();
  fourVoices(context);
  context.window.MIZIZI_PACK.tz.alternate.audio.word='data:audio/ogg;base64,YWJj';
  let failed=0;
  await voices.play('word','sw-TZ-DaudiNeural',false,null,assert.fail,()=>failed++);
  assert.match(audio().src,/^data:audio\/ogg/);
  audio().onerror();
  assert.equal(audio().src,'audio-TZ-alt/word.mp3');
  audio().onerror();
  assert.equal(failed,1);
  assert.equal(audio().src,'audio-TZ-alt/word.mp3');
});
test('a browser without Opus plays the selected speaker’s MP3 directly at slow speed',async()=>{
  const {voices,context,audio}=setup();
  fourVoices(context);
  context.Audio.prototype.canPlayType=()=>'';
  context.window.MIZIZI_PACK.tz.alternate.audio.word='data:audio/ogg;base64,YWJj';
  await voices.play('word','sw-TZ-DaudiNeural',true,null,assert.fail,assert.fail);
  assert.equal(audio().src,'audio-TZ-alt/word.mp3');
  assert.equal(audio().playbackRate,.75);
});
test('an old playback failure cannot change the new choice',async()=>{
  const {voices,context,audio}=setup();
  fourVoices(context);
  await voices.play('word','sw-TZ-DaudiNeural',false,null,assert.fail,assert.fail);
  const stale=audio().onerror;
  await voices.play('word','sw-KE-ZuriNeural',false);
  stale();
  assert.equal(audio().src,'Zuri-card');
});
test('saved adult notes can be bypassed for a single learner without deleting them',async()=>{
  const {voices,context}=setup();
  fourVoices(context);
  const request = result=>{
    const req={result};
    queueMicrotask(()=>req.onsuccess());
    return req;
  };
  context.indexedDB={open:()=>request({transaction:()=>({objectStore:()=>({getAllKeys:()=>request(['word'])})})})};
  await voices.init();
  const voice='sw-TZ-DaudiNeural';
  assert.equal(voices.source('word',{voice}).type,'family');
  assert.equal(voices.source('word',{voice,useNotes:false}).speaker,voice);
  assert.equal(voices.has('word'),true);
  assert.equal(voices.source('word',{voice,useNotes:true}).type,'family');
  const charon='sw-KE-Chirp3-HD-Charon', kore='sw-KE-Chirp3-HD-Kore';
  context.window.MIZIZI_PACK.chirp=[charon,kore];
  for (const id of ['auto',charon,kore]) {
    assert.equal(voices.source('word',{voice:id}).type,'family');
    assert.equal(voices.source('word',{voice:id,useNotes:false}).speaker,id==='auto'?kore:id);
    assert.equal(voices.source('juma',{voice:id}).speaker,id==='auto'?charon:id);
  }
});

function extraVoices(context) {
  fourVoices(context);
  for (const name of ['jabali','neema']) {
    const speaker = 'sw-voca-'+name;
    context.window.MIZIZI_PACK[name] = {
      ids:['juma','word'],speakers:{juma:speaker,word:speaker},
      audio:{juma:name+'-scene',word:name+'-word'},folder:'audio-'+name,
      timings:{juma:[80,400]}
    };
  }
}
test('each extra voice covers scenes and slow cards without claiming a regional accent',async()=>{
  const {voices,context,audio}=setup();
  extraVoices(context);
  for (const name of ['jabali','neema']) {
    const voice = 'sw-voca-'+name;
    const model = voices.source('juma',{voice});
    assert.match(model.label,new RegExp(name+' · Kiswahili · AI','i'));
    await voices.play('juma',{voice},false);
    assert.equal(audio().src,name+'-scene');
    assert.equal(model.timings[0],80);
    await voices.play('word',{voice},true);
    assert.equal(audio().src,name+'-word');
    assert.equal(audio().playbackRate,.75);
    delete context.window.MIZIZI_PACK[name];
    assert.equal(voices.source('word',{voice}).type,'none');
  }
});
test('compare keeps the text constant and always switches speech models',()=>{
  const {voices,context}=setup();
  extraVoices(context);
  for (const [word,voice,first,second] of [
    ['juma','auto','Rafiki','Jabali'],['word','cast-tz','Rehema','Neema'],
    ['word','sw-TZ-DaudiNeural','Daudi','Jabali'],['juma','sw-KE-ZuriNeural','Zuri','Neema'],
    ['word','sw-voca-jabali','Jabali','Daudi'],['juma','sw-voca-neema','Neema','Rehema']
  ]) {
    const pair=voices.comparison(word,voice);
    assert.equal(pair.length,2);
    assert.equal(voices.names[pair[0].speaker],first);
    assert.equal(voices.names[pair[1].speaker],second);
    assert.ok(pair.every(model=>model.id===word));
  }
  assert.equal(voices.comparison('word','ke').length,0);
  delete context.window.MIZIZI_PACK.neema;
  assert.equal(voices.comparison('word','cast-tz').length,0);
});
test('the playing label only follows audio that starts and has not been interrupted',async()=>{
  const {context,voices}=setup();
  extraVoices(context);
  const pending=[], started=[];
  context.Audio.prototype.play=()=>new Promise(resolve=>pending.push(resolve));
  const preview=voice=>voices.play('word',voice,false,null,null,assert.fail,null,m=>started.push(m.speaker));
  const first=preview('sw-TZ-DaudiNeural');
  const second=preview('sw-voca-jabali');
  pending.shift()();
  await first;
  assert.deepEqual(started,[]);
  pending.shift()();
  await second;
  assert.deepEqual(started,['sw-voca-jabali']);
});

test('The complete HD pair becomes automatic and each solo choice plays only that voice',async()=>{
  const {voices,context,audio}=setup();
  fourVoices(context);
  const speaker='sw-KE-Chirp3-HD-Charon', other='sw-KE-Chirp3-HD-Kore';
  const pack=context.window.MIZIZI_PACK;
  assert.equal(voices.googleVoices().length,0);
  assert.equal(voices.source('word',speaker).type,'none');
  pack.chirp=[speaker,other,'sw-TZ-DaudiNeural','sw-KE-Chirp3-HD-../wrong'];
  assert.deepEqual([...voices.googleVoices()],[speaker,other]);
  for(const voice of [speaker,other]) {
    for (const text of ['word','juma']) {
      const take=voices.source(text,{voice});
      assert.equal(take.speaker,voice);
      assert.match(take.label,/Kenyan Kiswahili · Google AI/);
      assert.equal(take.timings,undefined);
      await voices.play(text,voice,true);
      assert.equal(audio().src,'audio-'+voice+'/'+text+'.mp3');
      assert.equal(audio().playbackRate,.75);
      const [first,second]=voices.comparison(text,voice);
      assert.equal(first.speaker,voice);
      assert.equal(second.speaker,voice===speaker?'sw-KE-RafikiNeural':'sw-KE-ZuriNeural');
      assert.equal(first.id,second.id);
    }
  }
  assert.equal(voices.source('not-a-prompt',speaker).type,'none');
  assert.equal(voices.source('word','auto').speaker,other);
  assert.equal(voices.source('juma','auto').speaker,speaker);
  assert.equal(voices.source('word','cast-ke').speaker,pack.speakers.word);
  assert.equal(voices.source('word','cast-tz').speaker,pack.tz.speakers.word);
  assert.equal(voices.castName(),'Charon & Kore');
  for(const id of [speaker,other,'cast-ke','cast-tz','lauwo','auto','ke','sw-KE-ZuriNeural']) {
    assert.equal(voices.preferred(id),id);
  }
  for(const id of ['sw-voca-jabali','sw-voca-neema']) assert.equal(voices.preferred(id),'auto');
  pack.chirpPacks={Charon:{audio:{juma:'real-charon'}},Kore:{audio:{word:'real-kore'}}};
  await voices.play('juma','auto',false);
  assert.equal(audio().src,'real-charon');
  await voices.play('word','auto',true);
  assert.equal(audio().src,'real-kore');
  assert.equal(audio().playbackRate,.75);
  pack.chirp=[speaker];
  assert.equal(voices.castName(),'Rafiki & Zuri');
  assert.equal(voices.source('juma','auto').speaker,pack.speakers.juma);
  assert.equal(voices.source('word','auto').speaker,pack.speakers.word);
});

test('the voice picker puts the default pair first and keeps a saved alternative visible',()=>{
  const {context,voices}=setup();
  fourVoices(context);
  context.window.MIZIZI_PACK.chirp=['sw-KE-Chirp3-HD-Charon','sw-KE-Chirp3-HD-Kore'];
  Object.assign(context,{Voices:voices,icon:()=>'',esc:s=>s,learner:{voice:'auto'},
    Lauwo:{cards:[{}],words:[],recording:()=>null,preview:()=>'word',credits:()=>'',media:()=>''}});
  const script=fs.readFileSync(require.resolve('../player.js'),'utf8');
  const choices=vm.runInNewContext(script.slice(script.indexOf('function voiceChoices('),
    script.indexOf('function voiceSettings('))+';voiceChoices',context);
  const html=choices('juma','juma');
  const ids=[...html.matchAll(/data-voice-choice="([^"]+)"/g)].map(match=>match[1]);
  assert.deepEqual(ids.slice(0,4),['auto',...context.window.MIZIZI_PACK.chirp,'lauwo']);
  assert.match(html,/data-voice-choice="auto" aria-pressed="true"/);
  assert.match(html,/Charon reads the full line/);
  assert.doesNotMatch(html,/Jabali|Neema/);
  context.learner.voice='cast-ke';
  const alternative=choices('word','word');
  assert.match(alternative,/more-voices" open>/);
  assert.match(alternative,/data-voice-choice="cast-ke" aria-pressed="true"/);
  assert.match(alternative,/Kore reads the full line/);
});

test('a failed Chirp request cannot play a default speaker under its label',async()=>{
  const {voices,context,audio}=setup();
  fourVoices(context);
  const voice='sw-KE-Chirp3-HD-Kore';
  context.window.MIZIZI_PACK.chirp=[voice];
  let failures=0;
  await voices.play('word',voice,false,null,assert.fail,()=>failures++);
  audio().onerror();
  assert.equal(failures,1);
  assert.equal(audio().src,'audio-'+voice+'/word.mp3');
});
