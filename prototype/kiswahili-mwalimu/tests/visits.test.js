const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const L = require('../learning.js'), D = require('../nyumbani.js'), V = require('../visit.js');
const phrases = new Set(require('../scripts/phrases.json').map(p=>p.text));
const uiSource = fs.readFileSync(require.resolve('../chapter-ui.js'),'utf8');
const fullText = vm.runInNewContext(fs.readFileSync(require.resolve('../player.js'),'utf8')+';fullText',
  {document:{addEventListener(){}},esc:String});
const art = new Set(fs.readdirSync(require.resolve('../stories.js').replace('stories.js','art')));
const normalize = s=>s.replace(/\s+/gu,' ').trim();
function ui(learner){
  const U={tab:'visit'};
  const app = vm.runInNewContext(uiSource+';Chapter',{
    learner,U,Learning:L,Nyumbani:D,Visits:V,document:{addEventListener(){}},window:{addEventListener(){},scrollTo(){}},
    $:()=>({close(){},focus(){}}), Voices:{clear(){}},persist(){},paint(){},go(tab){app.onRoute(tab);U.tab=tab;},
    fullText,labels:{listen:'Listening',speak:'Speaking',write:'Writing',read:'Reading'},
    intro:s=>s,icon:()=>'',esc:String,shuffle:x=>x,micBox:()=>'MICROPHONE',
    artwork:key=>{assert.ok(art.has(key+'.webp'),key);return '<img alt="" data-art="'+key+'">';},
    speechTools:s=>{assert.ok(phrases.has(normalize(s)),s);return 'AUDIO';}
  });
  return app;
}
const respond=(c,v,result='pass',now=Date.now(),extra={})=>{
  V.score(c,v,{result,...extra});return V.advance(c,v,now);
};
test('all eight lessons render and finish at every pace and support setting',()=>{
  assert.equal(D.days.length,8);
  for(const mode of V.supports)for(const minutes of V.times){
    const state=L.initial(),c=V.chapter(state),app=ui(state);
    c.mode=mode;
    assert.ok(app.featured());
    assert.match(app.hero(),/Nia calls/);
    assert.equal((app.index().match(/class="ch-entry"/g)||[]).length,8);
    for(let n=1;n<=8;n++){
      const v=V.begin(state,n,minutes,Date.now());
      assert.equal(v.steps.filter(s=>s.startsWith('talk/')).length,minutes===25?5:0);
      for(const skill of L.skills)assert.equal(v.steps.filter(s=>s===skill).length,1);
      assert.equal(new Set(v.steps).size,v.steps.length);
      while(V.part(v)){
        if(v.pause){
          assert.match(app.player(),/A good place to pause/);
          V.plan(v,minutes,Date.now());
        }
        const page=app.player();
        assert.doesNotMatch(page,/undefined|NaN/);
        assert.match(page,/Current turn/);
        const kind=V.kind(v),old=v.index;
        if(kind==='offer')assert.match(page,/Chai ya maziwa/);
        if(kind==='scene')assert.match(page,/ch-term|Show the line/);
        if(!['scene','offer','culture'].includes(kind)){
          V.score(c,v,{result:kind==='drink'?'choice':'pass',choice:0});
          if(!['speak','call','talk'].includes(kind)){
            assert.match(app.player(),/AUDIO/);
          }
        }
        V.advance(c,v,Date.now());
        assert.equal(v.index,old+1);
      }
      assert.equal(V.next(c),n===8?0:n+1);
      assert.ok(c.finished[n]);
      for(const skill of [...L.skills,'pattern'])assert.equal(c.memory[n+'/'+skill].attempts,1);
    }
    assert.equal(c.drink,0);
    assert.equal(Object.keys(c.finished).length,8);
    assert.equal(Object.keys(c.memory).length,40);
    assert.equal(Object.keys(state.memory).length,0);
    assert.match(app.progress(),/8 of 8 days finished/);
  }
});
test('every spoken lesson line, card and workshop prompt has an exact recording target',()=>{
  for(const text of D.prompts)assert.ok(phrases.has(normalize(text)),text);
  for(const [i,d] of D.days.entries()){
    for(const [,sw] of d.scenes)assert.ok(D.prompts.includes(sw));
    assert.ok(d.write.model.includes(d.gap));
    assert.ok(V.gradeWriting(d,d.gap,'guided'));
    assert.ok(!V.gradeWriting(d,d.gap,'independent'));
    assert.ok(V.gradeWriting(d,d.write.model.toUpperCase(),'independent'));
    assert.ok(V.gradeWriting(d,d.stretch.model,'immersion'));
    assert.equal(D.talk[i].length,5);
    for(const skill of ['read','listen'])assert.equal(new Set(d[skill].options).size,3);
  }
});
test('the first call is optional, a short break keeps its exact next question',()=>{
  const s=L.initial(),c=V.chapter(s),v=V.begin(s,1,2,100);
  assert.equal(V.part(v),'call/0');
  respond(c,v,'cue',200);
  assert.equal(v.pause,'break');
  assert.equal(V.part(v),'call/1');
  assert.equal(V.support(s,'speak'),'ear');
  assert.equal(V.support(s,'read'),'guided');
  V.begin(s,1,5,300);V.skipCall(c,v,301);
  assert.equal(V.part(v),'scene/0');
  assert.equal(c.called,true);
  assert.deepEqual(Object.values(c.opening),['cue','skip','skip','skip','skip']);
  assert.deepEqual(c.memory,{});
  assert.equal(s.session,null);
});
test('a later visit preserves pending feedback and an older story without revealing what comes next',()=>{
  const s=L.initial(),c=V.chapter(s);
  const original=s.session={id:'matatu',page:1,kind:'lesson',index:0};
  const v=V.begin(s,4,2,0);
  while(V.kind(v)==='scene')V.advance(c,v,100);
  assert.equal(V.kind(v),'pattern');
  V.score(c,v,{result:'miss'});
  assert.equal(V.away(v,100+30*60000),true);
  const restored=JSON.parse(JSON.stringify(s));
  const resumed=V.chapter(restored),app=ui(restored);
  assert.match(app.player(),/Where we left off/);
  assert.doesNotMatch(app.player(),/Bibi/);
  const current=V.begin(restored,4,5,Date.now());
  assert.match(app.player(),/Try this version/);
  assert.equal(V.advance(resumed,current,Date.now()),'culture');
  assert.equal(resumed.memory['4/pattern'].attempts,1);
  V.begin(restored,8,10,Date.now());
  assert.equal(current.pause,'saved');
  assert.equal(V.begin(restored,4,10,Date.now()).index,current.index);
  assert.deepEqual(restored.session,original);
  assert.deepEqual(restored.memory,{});
  assert.equal(V.chapter(L.initial()).active,0);
});
test('timed exercises preserve progress and add only one five-turn workshop',()=>{
  const s=L.initial(),c=V.chapter(s),v=V.begin(s,3,10,100);
  V.advance(c,v,200);
  V.plan(v,25,300);V.plan(v,25,301);V.plan(v,2,302);
  assert.equal(v.index,1);
  assert.equal(v.steps.filter(s=>s.startsWith('talk/')).length,5);
  assert.equal(v.steps[v.stop-1],'pattern');
  while(V.kind(v)==='scene')V.advance(c,v,303);
  respond(c,v,'assisted',304);
  assert.equal(v.pause,'break');
  V.plan(v,5,305);
  assert.equal(v.steps.slice(v.index,v.stop).filter(k=>L.skills.includes(k)).length,2);
});
test('the spoon challenge comes before its model and the host offers a drink before Bibi changes her order',()=>{
  const s=L.initial(),app=ui(s);
  const v=V.begin(s,7,2,Date.now());
  assert.equal(V.kind(v),'speak');
  const visible=app.player().split('id="ch-model"')[0];
  assert.match(visible,/vijiko/);
  assert.doesNotMatch(visible,/viwili/i);
  assert.deepEqual(V.begin(s,8,2,Date.now()).steps.slice(0,4),['scene/0','speak','offer','listen']);
});
test('reading the listening prompt earns no listening credit, delayed recall leaves a visit alone',()=>{
  const s=L.initial(),c=V.chapter(s),app=ui(s),now=Date.now();
  const v=V.begin(s,8,10,now);
  V.advance(c,v,now);respond(c,v,'pass',now);V.advance(c,v,now);
  assert.equal(V.kind(v),'listen');
  app.player();const right=v.options[0];
  app.handle('choose',right);
  assert.equal(v.feedback,undefined);
  app.handle('show');app.handle('choose',right);
  assert.equal(v.feedback.result,'skip');
  app.handle('advance');
  assert.equal(c.memory['8/listen'],undefined);
  const before=JSON.stringify(v);
  L.grade(c,{id:3,skill:'pattern'},'miss',now-11*60e3);
  app.handle('review');
  assert.match(app.player(),/Day 3 again/);
  app.handle('choose',D.days[2].pattern.correct);
  app.handle('advance');
  assert.equal(JSON.stringify(v),before);
  assert.equal(c.memory['3/pattern'].box,1);
  assert.deepEqual(c.finished,{});
});
test('support adapts by skill, honours an explicit choice and follows chapter defaults',()=>{
  const s=L.initial(),c=V.chapter(s);
  L.grade(c,{id:1,skill:'listen'},'pass',1);
  L.grade(c,{id:1,skill:'speak'},'miss',1);
  assert.equal(V.support(s,'speak'),'ear');
  assert.equal(V.support(s,'write'),'guided');
  c.mode='immersion';c.prefs={read:'auto',speak:'guided'};
  assert.equal(V.support(s,'read'),'immersion');
  assert.equal(V.support(s,'speak'),'guided');
  c.mode='auto';L.grade(c,{id:2,skill:'listen'},'pass',1);
  assert.equal(V.support(s,'listen'),'independent');
});
test('Pamoja survives refresh, never offers recording and never grades the family',()=>{
  const s=L.initial(),c=V.chapter(s),v=V.begin(s,2,5,Date.now());
  const app=ui(s);
  for(let n=1;n<=8;n++){
    app.handle('family',String(n));
    for(let k=0;k<D.days[n-1].scenes.length;k++){
      assert.doesNotMatch(app.player(),/MICROPHONE|AUDIO|[Gg]rade|[Rr]ecord/);
      app.handle('family-next');
    }
    const copy=ui(JSON.parse(JSON.stringify(s)));copy.onRoute('pamoja');
    assert.match(copy.player(),/Read together/);
    assert.ok(copy.player().includes(D.days[n-1].family[0]));
    assert.doesNotMatch(copy.player(),/MICROPHONE|AUDIO/);
  }
  assert.equal(v.index,0);
  assert.equal(v.pause,'saved');
  assert.deepEqual(c.memory,{});
  assert.deepEqual(c.finished,{});
});

test('the blue cup guess returns at the knock and never changes a skill score',()=>{
  const s=L.initial(),app=ui(s),c=V.chapter(s);
  const v=V.begin(s,4,10,Date.now());
  while(V.kind(v)==='scene')app.handle('advance');
  respond(c,v);
  assert.match(app.player(),/Keep it a surprise/);
  app.handle('guess','1');
  assert.equal(c.guess,1);
  assert.equal(Object.keys(c.memory).length,1);
  V.begin(s,5,10,Date.now());
  assert.match(app.player(),/data-art="cups"/);
  assert.doesNotMatch(app.player(),/You guessed it/);
  app.handle('advance');
  assert.match(app.player(),/data-art="bibi"/);
  assert.match(app.player(),/You guessed it/);
  assert.equal(Object.keys(c.memory).length,1);
});
