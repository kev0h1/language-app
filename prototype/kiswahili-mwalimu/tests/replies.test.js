const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const R=require('../replies');
const D=require('../nyumbani');
const V=require('../visit');
const L=require('../learning');
const prompts=new Set(require('../scripts/phrases.json').map(q=>q.text));

test('each example, conversation turn, first word and closing message has exact audio',()=>{
  for(const [i,d] of D.days.entries()){
    assert.ok(prompts.has(d.first[0]));
    assert.equal(d.ke.turns.length,5);
    for(const k of ['listen','read'])assert.equal(d.ke[k].length,1+d[k].options.length);
    const targets=[d.speak,d.stretch,...D.talk[i].map(row=>({model:row[2]}))];
    if(d.message)targets.push(d.message);
    for(const q of targets){
      for(const line of q.lines||[q.model])assert.ok(prompts.has(line),line);
      for(const answer of [q.model,...q.also||[]])assert.ok(R.check(answer,q).ok,answer);
    }
  }
});

test('variants match the requested intent and failure gives a specific grammar cue',()=>{
  const task=n=>D.days[n-1].speak;
  for(const [day,answer] of [[4,'Tafadhali, naomba uniletee vikombe viwili!'],[7,'Nipe vijiko viwili'],
    [9,'Nauli ya mjini ni ngapi?'],[10,'Naomba unishushe pale sokoni'],[11,'Naomba maembe mawili'],
    [14,"Ng'ombe ndiye aliyelipa kwanza."]])assert.ok(R.check(answer,task(day)).ok,answer);
  assert.equal(R.matches('Naitwa Wanjiru','Ninaitwa Amani.'),true);
  assert.equal(R.matches('Ni shilingi 80','Ni shilingi themanini.'),true);
  for(const [day,answer,tip] of [[7,'Niletee vijiko mbili',/vijiko viwili/],[4,'Leta vikombe wawili',/vikombe viwili/],
    [11,'Nipe maembe viwili',/maembe mawili/],[9,'Nauli ya kwenda mjini ni wapi?',/ngapi/],
    [10,'Nitashuka sokoni',/nishushe/],[14,'Ngombe atalipa kwanza',/-li-/]]){
    const actual=R.check(answer,task(day),true);
    assert.equal(actual.ok,false);
    assert.match(actual.tip,tip);
  }
  assert.equal(R.check('Nipe vijiko viwili',task(4)).ok,false);
  assert.equal(R.check('Sihitaji vikombe viwili',task(4)).ok,false);
  assert.equal(R.check(' ',task(4)).ok,false);
  assert.equal(R.check('Tafadhali',task(7)).ok,false);
});

test('two-clause responses need both intentions in the right order',()=>{
  for(const d of D.days.slice(8)){
    const q=d.message;
    assert.ok(R.check(q.model,q).ok);
    for(const line of q.lines)assert.ok(!R.check(line,q).ok);
    assert.ok(!R.check(q.lines.slice().reverse().join(' '),q).ok);
  }
  const q=D.days[10].message;
  assert.ok(R.check('Naomba maembe mawili. Basi nipe embe moja tu, bei yake ni ngapi?',q).ok);
  assert.ok(!R.check('Naomba maembe mawili. Basi nipe embe mbili, bei yake ni ngapi?',q).ok);
  assert.ok(V.gradeWriting(D.days[0],'Naitwa Maingi. Na wewe uko wapi leo?','independent'));
});

function mockEngine(){
  let current;
  class Engine{
    start(){current=this;this.onstart();}
    emit(transcript,isFinal=true){
      this.onresult({results:[{0:{transcript},isFinal}]});
    }
    abort(){this.aborted=true;this.onerror({error:'aborted'});}
    stop(){this.stopped=true;this.onend();}
  }
  return {Engine,instance:()=>current};
}
function capture(){
  const fake=mockEngine(),events=[];
  const callbacks=Object.fromEntries(['start','text','error','end'].map(k=>[k,(...args)=>events.push([k,...args])]));
  const clock={setTimeout(f){this.tick=f;return 1;},clearTimeout(){this.cancelled=true;}};
  const recording=R.listen(fake.Engine,callbacks,clock);
  return {api:fake.instance(),instance:fake.instance,events,recording,clock,callbacks};
}
test('a pause never checks the answer, preserves text and resumes until the learner stops',()=>{
  const {api,instance,events,recording,clock}=capture();
  assert.equal(api.lang,'sw-KE');assert.equal(api.continuous,true);
  api.emit('Geuka',false);api.emit('Geuka kulia');
  assert.equal(api.stopped,undefined);
  api.onerror({error:'no-speech'});api.onend();clock.tick();
  api.emit('stale');
  const next=instance();
  assert.notEqual(next,api);
  next.emit('Mlango');
  next.onresult({results:[{0:{transcript:'Mlango'},isFinal:true},{0:{transcript:' uko kushoto'},isFinal:true}]});
  assert.equal(events.at(-1)[1],'Geuka kulia Mlango uko kushoto');
  assert.equal(events.filter(([k])=>k==='start').length,1);
  assert.equal(events.filter(([k])=>k==='end').length,0);
  recording.stop();next.emit('late');clock.tick();
  assert.deepEqual(events.at(-1),['end',{value:'Geuka kulia Mlango uko kushoto',stopped:true,code:'',complete:true}]);
  assert.ok(next.stopped&&clock.cancelled);
});
test('stop in the restart gap preserves the last phrase and blocks stale callbacks',()=>{
  const {api,instance,events,recording,clock}=capture();
  api.emit('Nipe maembe mawili');api.onend();recording.stop();clock.tick();
  assert.equal(instance(),api);
  assert.deepEqual(events.at(-1),['end',{value:'Nipe maembe mawili',stopped:true,code:'',complete:true}]);
});
test('no engine, mic denial, silence, timeout and navigation release the field without grading',()=>{
  for(const reason of ['not-allowed','network','language-not-supported','no-speech','timeout','cancel']){
    const {api,instance,events,recording,clock}=capture();
    if(reason==='cancel')recording.cancel();
    else if(reason==='no-speech'){
      for(let i=0;i<3;i++){instance().onend();if(i<2)clock.tick();}
    }
    else if(reason==='timeout')clock.tick();
    else api.onerror({error:reason});
    api.emit('stale');
    const errors=reason==='cancel'?[]:[['error',reason]];
    assert.deepEqual(events,[['start'],...errors,['end',{value:'',code:reason==='cancel'?'':reason,stopped:false,complete:false}]]);
    if(['timeout','cancel'].includes(reason))assert.ok(api.aborted);
  }
  for(const Engine of [undefined,class{start(){throw {name:'NotAllowedError'};}}]){
    const {callbacks,events,recording}=capture();
    recording.cancel();events.length=0;
    R.listen(Engine,callbacks);
    assert.equal(events[0][1],Engine?'not-allowed':'unsupported');
    assert.equal(events[1][1].complete,false);
  }
});
test('market directions allow natural word order without accepting the wrong direction',()=>{
  const d=D.days[12],q={model:D.talk[12][2][2]};
  for(const line of ['Pita soko kwanza, kisha geuka kushoto.','Kwanza pita soko, kisha geuka kushoto.']){
    assert.ok(R.check(line,q).ok);assert.ok(V.gradeWriting(d,line,'guided'));
  }
  assert.equal(R.check('Pita soko kwanza kisha geuka kulia',q).ok,false);
  assert.equal(R.check('Geuka kulia mlango wa blue huko kushoto',d.speak).ok,false);
});
test('the live form checks the speech result, supports a correction and distinguishes typing',()=>{
  const fake=mockEngine(),results=[];
  const button={setAttribute(){},querySelector(){return {};}},next={};
  const field={value:'',focus(){this.focused=true;}},review={classList:{toggle(){}},querySelector:()=>next,scrollIntoView(){}};
  const controls={'[data-mic]':button,'[data-type]':{},'textarea':field,'[type=submit]':{},'.answer-review':review,'.answer-message':{}};
  const form={isConnected:true,querySelector:k=>controls[k]};
  const replies=vm.runInNewContext(fs.readFileSync(require.resolve('../replies.js'),'utf8')+';Replies',{
    window:{webkitSpeechRecognition:fake.Engine},document:{getElementById:()=>form},Voices:{stop(){}},esc:String,setTimeout,clearTimeout});
  const start=()=>replies.mount(D.days[6].speak,true,value=>results.push({...value}));
  start();
  assert.equal(fake.instance(),undefined);
  button.onclick();assert.equal(field.readOnly,true);
  fake.instance().emit('Nipe vijiko');assert.equal(field.readOnly,true);
  button.onclick();assert.ok(review.hidden);
  button.onclick();fake.instance().emit('viwili');button.onclick();
  assert.ok(review.hidden);
  form.onsubmit({preventDefault(){}});
  assert.equal(field.readOnly,false);
  assert.match(review.innerHTML,/Sahihi!/);
  assert.equal(field.value,'Nipe vijiko viwili');
  next.onclick();
  assert.deepEqual(results[0],{ok:true,fromMic:true,aided:false});
  field.value='';start();button.onclick();fake.instance().emit('Nipe vijiko mbili');
  button.onclick();form.onsubmit({preventDefault(){}});
  assert.match(review.innerHTML,/vijiko viwili/);
  controls['[data-type]'].onclick();
  field.value='Niletee vijiko viwili';field.oninput();form.onsubmit({preventDefault(){}});
  next.onclick();assert.ok(field.focused);
  assert.deepEqual(results[1],{ok:true,fromMic:false,aided:true});
  start();button.onclick();replies.clear();fake.instance().emit('late result');
  assert.equal(field.readOnly,false);
  assert.equal(field.value,'Niletee vijiko viwili');
});

test('typing is practice while verified speech contributes to later recall',()=>{
  const s=L.initial(),c=V.chapter(s);
  let v=V.begin(s,7,2,100);
  V.score(c,v,{result:'pass',typed:true});V.advance(c,v,101);
  assert.equal(c.memory['7/speak'],undefined);
  assert.deepEqual(c.typed[7],{last:'pass',at:101});
  assert.equal(c.typed[7].answer,undefined);
  v=V.begin(s,4,10,102);
  v.index=v.steps.indexOf('speak');
  V.score(c,v,{result:'pass',typed:false});V.advance(c,v,103);
  assert.equal(c.memory['4/speak'].box,1);
});

test('Lamu checks both facts even when a shorter prefix would also match',()=>{
  const msg=D.days[11].message;
  for(const a of ['Naona milango mitatu yenye maua. Wa katikati ni wa Babu.',
    'Ninaona milango mitatu na mlango wa Babu ni ule wa katikati.',
    'Nimeona milango mitatu yenye maua, mlango wa katikati ndio wa Babu.']){
    assert.ok(R.check(a,msg).ok,a);
  }
  for(const a of ['Milango miwili','Ninaona milango mitatu. Wa kwanza ni wa Babu.',
    'Ninaona milango mitatu yenye maua.','Wa katikati ni wa Babu.','Ninaona milango miwili yenye maua. Wa katikati ni wa Babu.']){
    assert.equal(R.check(a,msg).ok,false,a);
  }
  const guide=require('../coach');
  const route=guide.lamu(4,D.days[11]);
  assert.equal(R.check('Geuka kulia kisha tafuta mlango wenye maua',route).ok,false);
  assert.ok(R.check('Geuka kushoto kisha utafute mlango wenye maua',route).ok);
  for(let i=0;i<5;i++){
    const q=guide.lamu(i,D.days[11]);
    assert.ok(prompts.has(q.model)&&(!q.cue||prompts.has(q.cue)));
    assert.ok(R.check(q.model,q).ok);
    assert.doesNotMatch(q.model,/kulia|soko|bluu/);
  }
});

test('mic troubleshooting distinguishes host policy, denial, availability and capture',async()=>{
  let attempts=0,released=0;
  const mediaDevices={async getUserMedia(input){
    assert.deepEqual(input,{audio:true});attempts++;
    return {getTracks:()=>[1,2].map(()=>({stop:()=>released++}))};
  }};
  const navigator={mediaDevices};
  assert.equal(await R.probe({isSecureContext:false,navigator}),'insecure');
  for(const name of ['permissionsPolicy','featurePolicy']){
    assert.equal(await R.probe({document:{[name]:{allowsFeature:k=>k!=='microphone'}},navigator}),'policy');
  }
  assert.equal(await R.probe({navigator:{}}),'unavailable');
  navigator.permissions={query:async()=>({state:'denied'})};
  assert.equal(await R.probe({navigator}),'denied');
  assert.equal(attempts,0);
  navigator.permissions={query:async()=>{throw new Error('unsupported');}};
  assert.equal(await R.probe({navigator}),'ok');
  assert.equal(attempts,1);
  assert.equal(released,2);
  for(const [name,result] of [['NotReadableError','busy'],['NotFoundError','missing'],['NotAllowedError','denied']]){
    mediaDevices.getUserMedia=async()=>{throw {name};};
    assert.equal(await R.probe({navigator}),result);
  }
  assert.match(R.diagnosis('ok',a=>a,null),/no speech recognition/);
  assert.match(R.diagnosis('policy',a=>a,null),/Chrome/);
});

test('speech repairs are scoped to the prompt and preserve directions',()=>{
  const route={model:'Pita soko kisha geuka kulia'};
  assert.equal(R.spokenText('Peter soko kisha geuka kushoto',route),'pita soko kisha geuka kushoto');
  assert.equal(R.spokenText('Peter ana blue',{model:'Peter ana gari'}),'Peter ana blue');
  assert.equal(R.spokenText('Mlango wa blue',D.days[12].speak),'Mlango wa bluu');
  assert.equal(R.check('Peter soko kisha geuka kulia',route).ok,false);
});
