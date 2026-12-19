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
function ui(learner,overrides={}){
  const U={tab:'visit'};
  const app = vm.runInNewContext(uiSource+';Chapter',{
    learner,U,LessonAudio:{next(){}},Coach:require('../coach.js'),Replies:{clear(){},widget:()=>'<form id="spoken-answer">MICROPHONE</form>'},
    Family:{bookFor:route=>require('../books.js').find(b=>'book-'+b.id===route),credits:()=>'',art:()=>''},Learning:L,Nyumbani:D,Visits:V,document:{addEventListener(){}},window:{addEventListener(){},scrollTo(){}},
    $:()=>({close(){},focus(){}}), Voices:{clear(){}},persist(){},paint(){},go(tab){app.onRoute(tab);U.tab=tab;},
    fullText,labels:{listen:'Listening',speak:'Speaking',write:'Writing',read:'Reading'},
    intro:s=>s,icon:()=>'',esc:String,shuffle:x=>x,micBox:()=>'MICROPHONE',
    artwork:key=>{assert.ok(art.has(key+'.webp'),key);return '<img alt="" data-art="'+key+'">';},
    speechTools:s=>{assert.ok(phrases.has(normalize(s)),s);return 'AUDIO';},...overrides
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
          assert.match(app.player(),/One turn complete|Short practice complete|Umemaliza (?:zamu moja|zoezi fupi)/);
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
  assert.equal(V.kind(v),'culture');
  V.advance(c,v,303);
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

test('new Lamu visits follow one route and only teach the noun rule on its own question',()=>{
  const state=L.initial(),c=V.chapter(state),app=ui(state);
  c.mode='independent';
  const v=V.begin(state,12,25,Date.now());
  assert.deepEqual(v.steps.slice(0,6),['scene/0','listen','scene/2','culture','read','pattern']);
  for(const [part,correct,tip] of [['listen','Left',/ugeuke kushoto/],['read','The middle one',/Katikati ni kati/]]){
    v.index=v.steps.indexOf(part);v.heard=true;
    app.player();app.handle('choose',correct);
    const html=app.player();
    assert.match(html,tip);assert.doesNotMatch(html,/vikombe|Kiambishi mi-/);
    app.handle('advance');
  }
  app.player();app.handle('choose','mitatu');
  assert.match(app.player(),/Kiambishi mi-/);
  app.handle('advance');
  for(let i=0;i<5;i++){
    v.index=v.steps.indexOf('talk/'+i);
    assert.match(app.player(),/Wewe ni Amina/);
    assert.doesNotMatch(app.player(),/kulia|sokoni|bluu/);
  }
});

test('each cultural stop has a choice and a source or story context, never a mark',()=>{
  const state=L.initial(),c=V.chapter(state),box={focus(){},scrollIntoView(){}};
  const app=ui(state,{$:()=>box});c.mode='independent';
  for(let i=1;i<=15;i++){
    const v=V.begin(state,i,25,Date.now());v.index=v.steps.indexOf('culture');
    const html=app.player();
    if(i===4){assert.match(html,/ch-guess/);continue;}
    assert.equal((html.match(/ch-notice"/g)||[]).length,3);
    app.handle('notice',String(i%2));
    assert.match(box.innerHTML,/Umechagua/);
    if(i===12)assert.match(box.innerHTML,/UNESCO/);
    if(i===11)assert.match(box.innerHTML,/KALRO/);
    assert.doesNotMatch(box.innerHTML,/undefined/);
    app.handle('advance');assert.equal(v.discovery,undefined);
  }
  assert.deepEqual(c.memory,{});
});

test('the clue ladder survives retries and never submits or replaces the answer form',()=>{
  const state=L.initial(),c=V.chapter(state),box={focus(){},scrollIntoView(){}};
  const app=ui(state,{$:s=>s==='#ch-coach'?box:null,paint(){assert.fail('Unexpected repaint');}});
  c.mode='independent';
  const v=V.begin(state,12,25,Date.now());
  v.index=v.steps.indexOf('message');app.player();app.handle('coach','');
  assert.match(box.innerHTML,/Mitatu/);
  app.handle('clue','0/2');assert.match(box.innerHTML,/Jaribu tena/);
  app.handle('clue','0/0');assert.match(box.innerHTML,/Wa katikati/);
  app.handle('clue','0/0');assert.equal(v.coach.index,1);
  const resumed=ui(JSON.parse(JSON.stringify(state)));
  assert.match(resumed.player(),/Kidokezo · 2/);
  app.handle('clue','1/0');assert.match(box.innerHTML,/Mitatu · Wa katikati/);
  assert.equal(v.hint,true);assert.equal(v.feedback,undefined);
  assert.equal(V.kind(v),'message');assert.deepEqual(c.memory,{});
});

test('all reply paths can fetch three distinct clue options in both languages',()=>{
  const G=require('../coach');
  for(let day=1;day<=15;day++){
    const steps=['speak',...D.talk[day-1].map((_,i)=>'talk/'+i)];
    if(day===1)steps.push(...D.call.map((_,i)=>'call/'+i));
    if(day===8)steps.push('offer');
    if(day>8)steps.push('message');
    for(const step of steps)for(const arc of [undefined,2])for(const harder of [false,true]){
      const [kind,i]=step.split('/');
      for(const row of G.hints(day,kind,+i,harder,arc)){
        assert.equal(row.length,5);
        assert.ok(row.every(Boolean));
        assert.equal(new Set(row.slice(2)).size,3);
      }
    }
  }
});

test('tile actions persist without repaint, including repeated words and undo',()=>{
  const state=L.initial(),c=V.chapter(state),basket={},check={},undo={};
  const v=V.begin(state,12,25,Date.now());v.index=v.steps.indexOf('rebuild/1');
  const tiles=D.days[11].stretch.model.split(' ').map((_,i)=>({dataset:{value:String(i)}}));
  const box={querySelector:k=>k.includes('basket')?basket:k.includes('assembled')?check:undo,querySelectorAll:()=>tiles};
  let saves=0;
  const app=ui(state,{$:s=>s==='#ch-builder'?box:null,paint(){assert.fail('Page repainted');},persist(){saves++;}});
  app.player();saves=0;
  for(const j of [0,1,1,2])app.handle('tile',String(j));
  assert.equal(basket.textContent,'Si wa kwanza.');assert.equal(check.disabled,true);
  assert.ok(tiles[1].disabled&&!tiles[4].disabled);
  app.handle('undo');assert.equal(basket.textContent,'Si wa');
  for(let j=2;j<tiles.length;j++)app.handle('tile',String(j));
  assert.equal(check.disabled,false);
  assert.equal(basket.textContent,D.days[11].stretch.model);assert.equal(saves,tiles.length+2);
  assert.match(ui(JSON.parse(JSON.stringify(state))).player(),/Si wa kwanza\. Mlango wa Babu ni ule wa katikati\./);
  assert.deepEqual(c.memory,{});
});

test('recap closes the actual lesson once, with at most one useful practice prompt',()=>{
  const state=L.initial(),c=V.chapter(state),app=ui(state);c.mode='independent';
  const v=V.begin(state,12,25,Date.now());
  for(let i=0;i<5;i++)v.results['talk/'+i]='assisted';
  v.index=v.steps.indexOf('message');app.player();app.handle('pass-example');
  const html=app.player();
  assert.equal((html.match(/class="complete"/g)||[]).length,v.steps.length);
  assert.match(html,new RegExp('aria-valuenow="'+v.steps.length+'"'));
  assert.match(html,/100%/);assert.match(html,/Siku 13 · Ramani ya Nia/);
  assert.match(html,/Linganisha na mfano/);
  assert.doesNotMatch(html,/class="active"|Mazungumzo|Tone la chai/);
  assert.equal(V.current(c),undefined);
});

test('embedded dialogue is the recap when a learner comes back to Lamu',()=>{
  const s=L.initial(),v=V.begin(s,12,10,Date.now());
  v.index=v.steps.indexOf('listen');
  assert.equal(V.lastScene(v)[0],'Amina');
  v.index++;assert.equal(V.lastScene(v)[1],D.days[11].listen.sw);
  v.index=v.steps.indexOf('pattern');
  assert.equal(V.lastScene(v)[1],D.days[11].read.sw);
});

test('switching from Intermediate keeps its starting point, with an explicit way back',()=>{
  const s=L.initial(),c=V.chapter(s),app=ui(s);
  app.handle('level','independent/0');
  app.handle('level','auto/0');
  assert.equal(c.mode,'auto');
  assert.equal(V.support(s,'write'),'independent');
  assert.equal(s.level,1);
  assert.match(app.progress(),/Starting at Intermediate/);
  app.handle('adapt','plan');
  assert.equal(V.support(s,'write'),'guided');
  assert.equal(c.adaptiveStart,undefined);
});

test('30-day simulation uses delayed evidence per skill and recovers from old slips',()=>{
  const day=864e5,s=L.initial(),c=V.chapter(s);
  const grade=(id,skill,result,d)=>L.grade(c,{id,skill},result,d*day);
  // Day 1. An earlier miss, with no saved timestamp on older profiles.
  grade(1,'read','miss',0);delete c.memory['1/read'].at;
  grade(1,'speak','miss',0);
  assert.equal(V.support(s,'read'),'guided');
  grade(2,'read','pass',1);
  grade(3,'read','pass',2);
  assert.equal(V.support(s,'read'),'independent');
  assert.equal(V.support(s,'speak'),'guided');
  grade(3,'read','pass',2.5); // same day
  assert.equal(c.memory['3/read'].box,1);
  grade(2,'read','pass',3);grade(3,'read','pass',3);
  assert.equal(V.support(s,'read'),'immersion');
  assert.equal(V.guidance(s,'read',3*day).retained,2);
  for(const d of [6,13]){
    grade(2,'read','pass',d);grade(3,'read','pass',d);
  }
  assert.equal(c.memory['2/read'].due,34*day);
  // Recent misses matter despite the older, far-future review dates.
  grade(4,'read','assisted',16);grade(5,'read','miss',17);
  assert.equal(V.support(s,'read'),'guided');
  grade(4,'read','pass',18);grade(5,'read','pass',19);
  assert.equal(V.support(s,'read'),'independent');
  grade(4,'read','pass',20);grade(5,'read','pass',20);
  assert.equal(V.support(s,'read'),'immersion');
  const saved=JSON.parse(JSON.stringify(s));
  const g=V.guidance(saved,'read',29*day);
  assert.equal(g.mode,'immersion');assert.equal(g.ready,true);
  assert.equal(V.support(saved,'speak'),'guided');
  assert.equal(V.support(saved,'write'),'guided');
  assert.match(ui(saved).progress(),/How your practice changes/);
  V.chapter(saved).prefs.read='guided';
  assert.equal(V.support(saved,'read'),'guided');
});

test('unavailable audio does not monopolise reviews or increase the score',()=>{
  const s=L.initial(),c=V.chapter(s),now=2*864e5;
  for(const skill of ['speak','listen','write'])L.grade(c,{id:2,skill},'pass',0);
  const v=V.begin(s,12,10,now);
  assert.equal(V.part(v),'recall/2/speak');
  respond(c,v,'pass',now,{typed:true});
  assert.equal(c.memory['2/speak'].attempts,1);
  assert.equal(V.due(c,now)[0].skill,'listen');
  c.quiet=true;
  assert.equal(V.due(c,now)[0].skill,'write');
  assert.equal(V.due(c,now+864e5)[0].skill,'speak');
  assert.equal(V.part(V.begin(s,11,2,now)),'scene/0');
  assert.equal(V.part(V.begin(s,10,5,now)),'scene/0');
});

test('each Mtaani visit keeps every scene in order, including the embedded question',()=>{
  for(let n=9;n<=15;n++)for(const mode of ['starter','guided','independent','immersion']){
    const state=L.initial(),c=V.chapter(state);c.mode=mode;
    const v=V.begin(state,n,25,Date.now()),d=D.days[n-1];
    assert.deepEqual(v.steps.map(step=>V.sceneIndex(v,step)).filter(i=>i!==-1),d.scenes.map((_,i)=>i));
    const embedded=v.steps.filter(k=>!k.startsWith('scene/')&&V.sceneIndex(v,k)>=0);
    if(mode==='starter')assert.deepEqual(embedded,[]);
    else{
      assert.ok(embedded.length);
      for(const k of embedded)assert.equal(d[k].sw,d.scenes[V.sceneIndex(v,k)][1]);
    }
  }
});

test('a saved version 10 exercise keeps its exact turn and old voice references',()=>{
  const state=L.initial(),c=V.chapter(state);c.mode='independent';c.active=12;
  const steps=['scene/0','scene/1','scene/2','scene/3','pattern','culture','speak','read','write','listen','rebuild/0','talk/0','talk/1','talk/2','talk/3','talk/4','rebuild/1','message'];
  c.visits[12]={day:12,steps:[...steps],index:13,results:{},model:'shown',minutes:25,updated:Date.now()};
  const v=V.begin(state,12,25,Date.now());
  assert.deepEqual(v.steps,steps);assert.equal(V.part(v),'talk/2');
  assert.equal(V.sceneIndex(v,'read'),-1);
  assert.match(ui(state).player(),/Geuka kulia\. Mlango wa bluu uko kushoto\./);
});

test('day 15 offers a single short checkpoint, including after a reload',()=>{
  for(const minutes of [2,5]){
    const learner=L.initial(),c=V.chapter(learner);
    c.mode='independent';
    const v=V.begin(learner,15,minutes,Date.now()),app=ui(learner);
    let breaks=0;
    while(V.part(v)){
      if(v.pause){
        breaks++;
        const index=v.index;
        const html=app.player();
        assert.doesNotMatch(html,/Pumzika kidogo|Tukutane sokoni badala/);
        assert.match(html,/Endelea na somo/);
        const copy=JSON.parse(JSON.stringify(v));
        copy.pause='saved';V.resume(copy,Date.now());
        assert.equal(copy.stop,copy.steps.length);
        app.handle('resume');assert.equal(v.index,index);
        assert.equal(v.stop,v.steps.length);
      }
      if(!['scene','culture','meeting'].includes(V.kind(v)))V.score(c,v,{result:'pass'});
      V.advance(c,v,Date.now());
    }
    assert.equal(breaks,1);assert.ok(c.finished[15]);
  }
});
test('Day 13 clues handle duplicates, out-of-order taps, editing, and assisted scoring',()=>{
  const l=L.initial();V.chapter(l).mode='independent';
  const v=V.begin(l,13,25,Date.now());
  const words=D.days[12].stretch.model.split(' ');
  const tiles=words.map((_,i)=>({dataset:{value:String(i)}}));
  const help={},basket={};
  const box={querySelector:k=>k==='#ch-tile-hint'?help:k.includes('basket')?basket:{},querySelectorAll:()=>tiles};
  let paints=0;
  const app=ui(l,{$:s=>s==='#ch-builder'?box:s==='#view'?{focus(){}}:null,paint(){paints++;}});
  v.index=v.steps.indexOf('rebuild/1');
  assert.match(app.player(),/ch-tile-hint/);
  const tile=j=>app.handle('tile',String(j));
  const hint=()=>app.handle('tile-hint');
  tile(0);tile(2);hint();
  assert.match(help.textContent,/neno la 2/);assert.deepEqual(Array.from(v.built),[0,2]);
  app.handle('undo');hint();assert.match(help.textContent,/kushoto/);
  tile(6);assert.equal(help.textContent,'');
  for(const j of [2,3,4,5])tile(j);
  hint();assert.equal(tiles[1].dataset.cue,'true');assert.equal(tiles[6].dataset.cue,'false');
  tile(1);assert.equal(basket.textContent,words.join(' '));
  assert.equal(paints,0);
  app.handle('assembled');assert.equal(v.feedback.result,'assisted');
});
test('the market puzzle accepts both positions for kwanza and explains the alternative',()=>{
  const l=L.initial();V.chapter(l).mode='independent';
  const v=V.begin(l,13,25,Date.now()),app=ui(l);
  v.index=v.steps.indexOf('rebuild/0');app.player();
  v.built=[1,2,0,3,4,5];app.handle('assembled');
  assert.equal(v.feedback.result,'pass');
  assert.equal(v.feedback.answer,'Pita soko kwanza, kisha geuka kushoto.');
  const html=app.player();
  assert.match(html,/Njia nyingine/);assert.doesNotMatch(html,/Anza na kwanza/);
});
test('fresh Mwalimu practices keep the five exchanges together and space identical answers',()=>{
  for(const mode of ['guided','independent','immersion'])for(const [i,d] of D.days.entries()){
    const l=L.initial(),n=i+1;V.chapter(l).mode=mode;
    const v=V.begin(l,n,25,Date.now());
    const j=v.steps.indexOf('talk/0');
    assert.deepEqual(v.steps.slice(j,j+5),[0,1,2,3,4].map(k=>'talk/'+k));
    const model=step=>{
      if(step.startsWith('talk/')){
        const k=+step.at(-1);
        if(n===12)return require('../coach').lamu(k,d).model;
        if(n===13&&k===1)return 'Mlango uko kushoto.';
        if(n===13&&k===3)return 'Pita soko, kisha geuka kulia.';
        return D.talk[i][k][2];
      }
      return {listen:d.listen.sw,read:d.read.sw,write:(mode==='guided'?d.write:d.stretch).model,
        speak:(mode==='immersion'&&n!==8?d.stretch:d.speak).model,'rebuild/0':d.write.model,'rebuild/1':d.stretch.model}[step];
    };
    const lines=v.steps.map(model);
    lines.forEach((line,k)=>{if(line)assert.notEqual(line,lines[k-1],mode+' '+n+' '+v.steps[k]);});
  }
});
