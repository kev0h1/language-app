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
    learner,U,Replies:{clear(){},widget:()=>'<form id="spoken-answer">MICROPHONE</form>'},
    Family:{bookFor:route=>require('../books.js').find(b=>'book-'+b.id===route),credits:()=>'',art:()=>''},Learning:L,Nyumbani:D,Visits:V,document:{addEventListener(){}},window:{addEventListener(){},scrollTo(){}},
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
test('all fifteen lessons render and finish at every pace and support setting',()=>{
  assert.equal(D.days.length,15);
  for(const mode of V.supports)for(const minutes of V.times){
    const state=L.initial(),c=V.chapter(state),app=ui(state);
    c.mode=mode;
    assert.ok(app.featured());
    assert.match(app.hero(),/Nia calls|Simu ya Nia/);
    assert.equal((app.index().match(/class="ch-entry"/g)||[]).length,8);
    for(let n=1;n<=15;n++){
      const v=V.begin(state,n,minutes,Date.now());
      assert.equal(v.steps.filter(s=>s.startsWith('talk/')).length,minutes===25?5:minutes===10&&v.extended?3:0);
      for(const skill of L.skills)assert.equal(v.steps.filter(s=>s===skill).length,1);
      assert.equal(new Set(v.steps).size,v.steps.length);
      while(V.part(v)){
        if(v.pause){
          assert.match(app.player(),/A good place to pause|Pumzika kidogo/);
          V.plan(v,minutes,Date.now());
        }
        const page=app.player();
        assert.doesNotMatch(page,/undefined|NaN/);
        assert.match(page,/Current turn/);
        const kind=V.kind(v),old=v.index;
        if(kind==='offer')assert.match(page,/Chai ya maziwa/);
        if(kind==='scene')assert.match(page,/ch-term|Read instead|Soma badala yake|data-word/);
        if(!['scene','culture','learn','meeting','book'].includes(kind)){
          V.score(c,v,{result:kind==='drink'?'choice':'pass',choice:0});
          if(!['speak','call','talk','offer','message','landmark'].includes(kind)){
            assert.match(app.player(),/AUDIO/);
          }
        }
        V.advance(c,v,Date.now());
        assert.equal(v.index,old+1);
      }
      assert.equal(V.next(c),n===15?0:n+1);
      assert.ok(c.finished[n]);
      for(const skill of [...L.skills,'pattern'])assert.equal(c.memory[n+'/'+skill].attempts,1);
    }
    assert.equal(c.drink,0);
    assert.equal(Object.keys(c.finished).length,15);
    assert.equal(Object.keys(c.memory).length,75);
    assert.equal(Object.keys(state.memory).length,0);
    assert.match(app.progress(),/15 of 15 days finished/);
  }
});
test('every spoken lesson line, card and workshop prompt has an exact recording target',()=>{
  for(const text of D.prompts)assert.ok(phrases.has(normalize(text)),text);
  for(const [i,d] of D.days.entries()){
    for(const [,sw] of d.scenes)assert.ok(D.prompts.includes(sw));
    assert.ok(d.write.model.includes(d.gap));
    assert.ok(V.gradeWriting(d,d.gap,'guided'));
    assert.ok(!V.gradeWriting(d,d.gap,'independent'));
    assert.ok(V.gradeWriting(d,d.stretch.model.toUpperCase(),'independent'));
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
  const visible=app.player();
  assert.match(visible,/vijiko/);
  assert.doesNotMatch(visible,/viwili/i);
  assert.deepEqual(V.begin(s,8,2,Date.now()).steps.slice(0,4),['scene/0','speak','offer','listen']);
});
test('reading the listening prompt earns no listening credit, delayed recall leaves a visit alone',()=>{
  const s=L.initial(),c=V.chapter(s),app=ui(s),now=Date.now();
  const v=V.begin(s,8,10,now);
  V.advance(c,v,now);respond(c,v,'pass',now);respond(c,v,'pass',now);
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
  assert.match(app.player(),/Revisit day 3/);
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
  for(let n=1;n<=15;n++){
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

test('Mtaani lists seven open days and carries a personal landmark into the final invitation',()=>{
  const state=L.initial(),app=ui(state),c=V.chapter(state),now=Date.now();
  app.handle('map','9');
  assert.equal((app.index().match(/class="ch-entry"/g)||[]).length,7);
  app.handle('level','independent/0');
  assert.match(app.index(),/Maembe ya watu wawili/);
  const v=V.begin(state,13,10,now);
  v.index=v.steps.indexOf('landmark');
  assert.match(app.player(),/Nitakusubiri karibu na shule/);
  app.handle('landmark','1');
  assert.equal(c.landmark,1);
  const copy=JSON.parse(JSON.stringify(state));
  const last=V.begin(copy,15,10,now);
  last.index=last.steps.indexOf('meeting');
  const appearance=ui(copy).player();
  assert.match(appearance,/Siku ya 13/);
  assert.match(appearance,/Nitakusubiri karibu na shule/);
  assert.match(appearance,/soko na mlango wa bluu/);
  assert.equal(last.steps.filter(x=>x==='message').length,1);
  assert.deepEqual(c.memory,{});
});
test('intermediate starts with Kiswahili, optional English, a changed situation and two-clause finale',()=>{
  const state=L.initial(),app=ui(state),c=V.chapter(state),now=Date.now();
  c.mode='independent';
  const v=V.begin(state,11,25,now);
  v.index=v.steps.indexOf('write');
  const page=app.player();
  assert.match(page,/Embe moja tu/);
  assert.doesNotMatch(page,/Only one is ripe|25 min|Missing word/);
  app.handle('english');
  assert.match(app.player(),/Only one is ripe/);
  V.plan(v,25,now+1);
  assert.equal(v.steps.filter(k=>k.startsWith('rebuild/')).length,2);
  assert.equal(v.steps.filter(k=>k==='message').length,1);
  v.index=v.steps.indexOf('message');
  app.handle('model');
  assert.match(app.player(),/Ninataka maembe mawili/);
  assert.match(app.player(),/Basi nipe embe moja/);
});
test('Beginner skips placement, matches the word first, then shows short translated chunks',()=>{
  const state=L.initial(),app=ui(state),c=V.chapter(state);
  c.mode='starter';
  const v=V.begin(state,1,2,Date.now());
  assert.deepEqual(v.steps.slice(0,3),['learn','recognise','scene/0']);
  assert.equal(c.called,undefined);
  assert.match(app.player(),/nyumbani/);
  app.handle('advance');app.player();app.handle('choose','at home');
  assert.equal(v.feedback.result,'pass');
  app.handle('advance');assert.equal(v.pause,'break');
  const cups=V.begin(state,4,10,Date.now());
  cups.index=cups.steps.indexOf('speak');
  assert.match(app.player(),/vikombe viwili<\/b> · two cups/);
  app.handle('pass-example');
  assert.equal(c.memory['4/speak'],undefined);
  assert.equal(c.typed,undefined);
});
test('an earlier saved turn retains pending feedback when a learner changes level',()=>{
  const state=L.initial(),c=V.chapter(state),app=ui(state),now=Date.now();
  const v=V.begin(state,7,10,now);
  delete v.extended;
  v.steps=['speak','scene/0','pattern','write','listen','read'];
  v.index=2;v.route='guided';v.feedback={result:'pass',answer:'viwili'};v.pause='saved';
  app.handle('level','independent/0');
  assert.equal(v.index,2);
  assert.equal(v.route,'guided');
  assert.equal(v.feedback.answer,'viwili');
  assert.equal(v.pause,'saved');
  assert.equal(v.steps.filter(k=>k.startsWith('talk/')).length,3);
  app.handle('resume');
  app.handle('advance');
  assert.match(app.player(),/Baba ameleta vijiko vitatu/);
  assert.equal(c.memory['7/pattern'].attempts,1);
});
test('reading mode unlocks the line, gives correction, and never awards listening credit',()=>{
  const state=L.initial(),app=ui(state),c=V.chapter(state);
  const v=V.begin(state,11,10,Date.now());
  v.index=v.steps.indexOf('listen');
  assert.match(app.player(),/Read instead/);
  app.handle('quiet');
  assert.match(app.player(),/Nina embe moja/);
  app.handle('choose',v.options[1]);
  assert.match(app.player(),/Read again/);
  app.handle('advance');
  assert.equal(c.memory['11/listen'],undefined);
  assert.ok(c.quiet);
});
