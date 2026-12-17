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
