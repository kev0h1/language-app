const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const EXCERPTS = require('../listening.js');
function setup() {
  let audio, request, released=0;
  const context = {
    EXCERPTS, audioId:()=> 'abc', URL, Blob, setTimeout, clearTimeout,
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
  const voices=vm.runInNewContext(fs.readFileSync(require.resolve('../voices.js'),'utf8')+';Voices',context);
  return {voices,context, audio:()=>audio, grant:()=>request({getTracks:()=>[{stop(){released++;}}]}), released:()=>released};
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
  const {voices,audio}=setup();
  let count=0;
  const play=()=>voices.play(EXCERPTS.matatu.q[0],'auto',true,null,()=>count++);
  await play();
  const first=audio();
  assert.equal(first.url,EXCERPTS.matatu.url);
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
  const {voices,grant,released}=setup();
  const request=voices.record(assert.fail,assert.fail,assert.fail);
  voices.clear();
  grant();
  await request;
  assert.equal(released(),1);
  assert.equal(voices.take(),null);
});
test('a practice take is released on navigation',async()=>{
  const {voices,grant,released}=setup();
  let url;
  const request=voices.record(()=>{},s=>{url=s;},assert.fail);
  grant();
  await request;
  voices.endCapture();
  await Promise.resolve();
  assert.match(url,/^blob:/);
  assert.ok(voices.take());
  assert.equal(released(),1);
  voices.clear();
  assert.equal(voices.take(),null);
});
