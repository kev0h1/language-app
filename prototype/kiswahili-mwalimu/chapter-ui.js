// UI for the first connected chapter. Shared reading stays outside adult assessment.
const Chapter = (()=>{
  const V=Visits, D=Nyumbani, data=()=>V.chapter(learner);
  const modeNames={auto:'Adapt to me',guided:'Guided',ear:'Reconnecting',independent:'Independent',immersion:'Immersion'};
  const steps={scene:'Story',call:'First call',pattern:'Grammar',culture:'At home',drink:'Your drink',
    offer:'Host Bibi',talk:'Mwalimu',...labels};
  const units=['Names & places','Talking about others','If it rains','Counting & ngeli','A welcome','Preferences','Ngeli in practice','Hosting a guest'];
  const captions=['Simu ya Nia','Huyu ni nani?','Kabla ya mvua','Kikombe cha tatu','Hodi!','Wakati wa chai','Mezani','Mgeni wetu'];
  const guesses=['A friend','A grandparent','Someone else'];
  const situations=[
    'Introduce yourself with an invented name, then ask a question back.',
    'Introduce your friend to Nia. Tell her you’re home and your friend is at school.',
    'The clouds are lifting. Tell Baba what you’ll do if the rain stops.',
    'Count one cup out loud. Baba sets down two more. Update your count in a full sentence.',
    'Bibi has only a minute. Welcome her and offer her a choice.',
    'Order milk tea for yourself, then tell Baba which tea Bibi chose.',
    'Dad brought three spoons. Explain politely that two are enough.',
    'Bibi arrives unexpectedly. Welcome her and ask what kind of tea she likes.'
  ];
  const known = n=>!!V.lesson(n);
  const sceneArt=(n,page)=>n===5&&page===0?'cups':V.lesson(n).scenes[page]?.[3]||V.lesson(n).art;
  const active=()=>V.current(data());
  const count=()=>Object.keys(data().finished).length;
  const chip=(text)=>`<div class="category">${text}</div>`;
  const button=(action,label,value='',cls='btn primary',extra='')=>`<button type="button" class="${cls}" data-do="ch-${action}" data-value="${esc(value)}" ${extra}>${label}</button>`;
  const link=(a,t,v,attr)=>button(a,t,v,'link',attr);
  const goMap=()=>link('map','All 8 days');
  const outline=(a,t,v)=>button(a,t,v,'btn');
  const sw=(s,small=false)=>`<p lang="sw" class="line-sw${small?' compact':''}">${esc(s)}</p>`;
  const english=(en,shown)=>shown?`<p class="translation">${esc(en)}</p>`:`<details class="translation"><summary>Show English</summary>${esc(en)}</details>`;
  const continueButton=(title='Continue')=>`<div class="player-actions">${button('advance',title)}</div>`;
  const segment=s=>s.split('/')[0];
  const taskName=v=>V.kind(v)==='call'?'First call · '+(+V.part(v).split('/')[1]+1)+' of 5':V.kind(v)==='recall'?'Remember · '+steps[V.task(v).skill]:steps[V.kind(v)];
  const todayArt=(n)=>n===5&&!data().finished[5]&&!learner.completed.cups?'cups':V.lesson(n).art;
  const dayTitle=n=>n===5&&todayArt(n)==='cups'?'Who’s knocking?':V.lesson(n).title;
  let closing=null, shared=null, reviewing=null;
  const available=()=>!!(closing||reviewing||active());
  function featured() {
    return !learner.session && !!V.next(data()) && (active()||count()||!learner.planChosen||['All','Home'].includes(learner.interest));
  }
  function hero() {
    const n=V.next(data()),d=V.lesson(n);
    return `<section class="hero ch-hero">
      ${artwork(todayArt(n),'landscape','fetchpriority="high"')}
      <div class="hero-copy"><div class="kicker">${icon('book')} Karibu Nyumbani · Day ${n} of 8</div>
        <h2>${dayTitle(n)}</h2><p>${active()?'You left off at '+taskName(active()).toLowerCase()+'. '+d.goal:d.goal}</p>
        <div class="hero-actions">${button('open',active()?'Continue':n===1?'Answer Nia':'Start day '+n,n,'start')}${goMap()}</div>
      </div><span class="location">${icon('pin')} Nairobi</span></section>`;
  }
  function strip() {
    const c=data();
    return `<section class="ch-strip" aria-label="Karibu Nyumbani chapter">${D.days.map((d,i)=>{
      const n=i+1,done=!!c.finished[n],current=n===V.next(c);
      return button('open',done?icon('check'):n,n,'ch-day',`aria-label="Day ${n}, ${dayTitle(n)}${done?', finished':''}" ${current?'aria-current="step"':''} ${done?'data-done':''}`);
    }).join('')}</section>`;
  }
  function banner(){
    const n=V.next(data());
    return `<button class="ch-banner" data-do="ch-map">${artwork('call')}<span>
      <strong>Karibu Nyumbani</strong><small>${n?(active()?'Continue day ':'Day ')+n+' · '+dayTitle(n):'Revisit the eight days with Nia'}</small>
      </span>${icon('book')}</button>`;
  }
  function progress(){
    const c=data(),retrievals=V.due(c,Date.now());
    return `<section class="ch-progress">${banner()}${strip()}
      ${count()||active()?`<p>${count()} of 8 days finished · ${retrievals.length} ${retrievals.length===1?'exercise':'exercises'} ready to revisit</p>
      <div class="ch-tools">${link('settings','Skill support')}${c.called?link('baseline','Your first call'):''}
      ${retrievals.length?link('review','Review one now'):''}</div>`:''}</section>`;
  }
  function index(){
    const c=data(),n=V.next(c);
    return `<div class="ch-heading">${chip('Nairobi · Chapter one')}${intro('Karibu Nyumbani',link('settings',icon('plan')+' Support'))}
      <p>${n?'Join Nia’s family for a rainy Saturday. Choose any day, or pick up where you left off.':'You’ve hosted the family. Revisit a favourite scene or follow Juma into town.'}</p></div>
      <div class="ch-tools">${n?button('open',active()?'Continue day '+n:'Start day '+n,n):button('juma','Meet Juma')}
        ${outline('family',icon('book')+' Pamoja · together',c.shared||1)}${c.called?link('baseline','First call'):''}
        ${V.due(c,Date.now()).length?link('review','Revisit a phrase'):''}
      </div>
      <div class="chapter-list">${D.days.map((d,i)=>{
        const day=i+1, saved=c.visits[day];
        return `<button class="ch-entry" data-do="ch-open" data-value="${day}" ${day===n?'aria-current="step"':''}>
          ${artwork(todayArt(day))}<span><small>Day ${day}${saved?' · Continue':c.finished[day]?' · Revisit':''}</small>
          <strong>${dayTitle(day)}</strong><span>${units[i]}</span></span>${icon(saved?'bookmark':c.finished[day]?'check':'play')}</button>`;
      }).join('')}</div>
      <p class="ch-foot">${count()} of 8 finished. Each day can take several visits. Your place is saved on this device.</p>`;
  }
  function settings(){
    const c=data();
    const select=(k,selected)=>`<select name="${k}">${selectOptions(Object.entries(modeNames).map(([id,name])=>[id,k!=='all'&&id==='auto'?'Follow chapter':name]),selected||'auto')}</select>`;
    modal('Choose your support',`<form class="stack" id="ch-settings"><label>Karibu Nyumbani${select('all',c.mode)}</label>
      <div class="ch-help"><p><b>Guided</b> · Pictures, short replies and missing words.</p>
      <p><b>Reconnecting</b> · Understand more than you speak? Listen first and try a reply before the text appears.</p>
      <p><b>Independent</b> · Write and say complete sentences.</p>
      <p><b>Immersion</b> · Work in Kiswahili first. Respond to a change in the story.</p></div>
      <details><summary>Choose by skill</summary>
        ${Learning.skills.map(k=>`<label>${labels[k]}${select(k,c.prefs[k])}</label>`).join('')}
      </details><p class="small muted">Adapt to me follows your learning plan and adjusts each skill after practice. You can always change it.</p>
      <button class="btn primary">Save support</button></form>`);
    $('#ch-settings').onsubmit=e=>{
      e.preventDefault();
      const fields=new FormData(e.target);
      c.mode=fields.get('all');
      c.prefs=Object.fromEntries(Learning.skills.map(k=>[k,fields.get(k)]));
      const v=U.tab==='visit'&&!shared&&!closing&&(reviewing||active());
      if(v&&!v.feedback){delete v.route;delete v.options;}
      persist();$('#panel').close();paint();
    };
  }
  function pace(n){
    if(!known(n))return;
    Voices.stop();
    const saved=data().visits[n];
    const descriptions=['One reply or grammar question','A few turns, then a pause','The full story and four skills','All four skills and five extra conversation turns'];
    modal('How long have you got?',`<div class="pace-intro">${artwork(todayArt(n))}<div><strong>${dayTitle(n)}</strong><small>Day ${n} · ${saved?taskName(saved):units[n-1]}</small></div></div>
      <div class="pace-list">${V.times.map((mins,i)=>button('begin',`<span class="pace-min">${mins}<small>min</small></span>
        <span><strong>${['A quick reply','A little longer','Finish the day','Mwalimu'][i]}</strong><small>${descriptions[i]}</small></span>`,n+'/'+mins,'pace-option')).join('')}</div>
      <p class="pace-fine">Times are estimates. You can pause after any turn.${saved?.steps.includes('talk/0')?' Your workshop turns are saved too.':''}</p>
      <div class="ch-tools">${link('settings',icon('plan')+' Support')}${link('family',icon('book')+' Pamoja',n)}</div>`);
  }
  function baseline(){
    const c=data();
    modal('Your first call',`<p>Keep this as a starting point. An unanswered question tells us nothing about your ability.</p>
      <div class="ch-help">${D.call.map((q,i)=>`<p><b lang="sw">${q[0]}</b><br>${({pass:'On my own',cue:'With a cue',model:'After a model'})[c.opening[i]]||'Skipped'}</p>`).join('')}</div>
      <p class="muted">Only your support choices are saved here. Your voice and words are private.</p>${button('close','Done')}`);
  }
  function draftKey(v){return [stateKey,'nyumbani',v.day,V.part(v)].join('/');}
  function draft(v,value){
    try{
      const k=draftKey(v);
      if(value===null)sessionStorage.removeItem(k);
      else if(value!==undefined)sessionStorage.setItem(k,value);
      else return sessionStorage.getItem(k)||'';
    }catch{}
    return '';
  }
  function refresh(touch=true) {
    Voices.clear();
    if(touch&&!reviewing&&!closing&&!shared&&active())active().updated=Date.now();
    persist();paint();
    $('#view').focus({preventScroll:true});window.scrollTo(0,0);
  }
  function bar(title,i,total,exit='leave',extra='') {
    return `<div class="lesson-bar ch-bar">
      ${button(exit,icon('close'),'','round','aria-label="Save and exit"')}
      <div class="lesson-track">${title}<div class="track" role="progressbar" aria-label="Current turn" aria-valuenow="${i+1}" aria-valuemin="1" aria-valuemax="${total}">
      ${Array.from({length:total},(_,k)=>`<i class="${k<i?'complete':k===i?'active':''}"></i>`).join('')}</div></div>${extra}</div>`;
  }
  function frame(n,art,body,compact=false) {
    return `<article class="stage ch-stage${compact?' focused':''}"><div class="frame ${art==='rain'?'rainy':''}">${artwork(art)}
      <div class="caption"><span>Day ${n} · Nairobi</span><h2 lang="sw">${captions[n-1]}</h2></div></div>
      <div class="script">${body}</div></article>`;
  }
  function family(){
    const n=shared.day,d=V.lesson(n),row=d.scenes[shared.page],end=!row;
    const [title,game,q,en]=d.family;
    return bar('Pamoja · Day '+n,shared.page,d.scenes.length+1,'family-exit')+
      frame(n,sceneArt(n,shared.page),chip('Read together · Your voices')+(end?
        `<h2>${title}</h2>${sw(q)}${english(en,true)}<p>${game}</p>`:
        `<h2 class="speaker">${row[0]}</h2>${sw(row[1])}${english(row[2],false)}`)+
        `<div class="player-actions">${shared.page?outline('family-prev','Back'):''}
        ${end?(n<8?button('family','Next story',n+1):button('family-exit','Finish together')):button('family-next',shared.page===d.scenes.length-1?'Play together':'Next line')}</div>`)
        +`<div class="ch-tools ch-under">${link('family-exit','Save our page')}${link('books','Books with a storyteller')}</div>`;
  }
  function scene(v,d,i,route){
    const [who,text,en]=d.scenes[i];
    const first=i===0;
    const guess=data().guess;
    const hide=route==='ear'&&!v.transcript;
    const phrase=fullText(text,d.words).replaceAll('data-do="term"','data-do="ch-term"');
    return chip('Scene '+(i+1)+' of '+d.scenes.length)+
      (first?`<p class="ch-context">${d.start}</p>`:'')+
      `<h2 class="speaker">${who}</h2>${hide?'<p class="muted">Listen first. Try answering out loud.</p>':`<p class="line-sw" lang="sw">${phrase}</p>${english(en,route==='guided')}`}
      ${v.day===5&&i===1&&guesses[guess]?`<p class="reminder">${guess===1?'You guessed it!':'You guessed '+guesses[guess].toLowerCase()+'.'} It’s Bibi at the door. That blue cup is hers.</p>`:''}
      ${speechTools(text)}${hide?link('show','Show the line'):''}
      ${!hide&&first?'<p class="small muted">Tap an underlined word to hear it or save a card.</p>':''}
      <div class="player-actions">${i?outline('previous','Back'):''}${button('advance',i===d.scenes.length-1?(v.day===8?'Answer Bibi':'Try the grammar'):'Next line')}</div>`;
  }
  function choice(v,q,listen,route){
    const disabled=listen&&!v.heard&&!v.transcript;
    const group=route==='guided'?q.options.slice(0,2):q.options;
    if(!v.options)v.options=shuffle([...group]);
    const controls=listen?`<div data-hearing>${speechTools(q.sw,true)}</div>${v.transcript?sw(q.sw,true):link('show','Read instead')}
      <p class="small muted" id="ch-listen-info" role="status">${v.transcript?'Reading this line won’t count as listening.':disabled?'Listen to the end to unlock the choices.':'Choose what you heard.'}</p>`:
      sw(q.sw,true)+speechTools(q.sw,false,true);
    return `<h2>${q.task}</h2>${controls}<div class="choices">${v.options.map(o=>button('choose',esc(o),o,'option',disabled?'disabled':'')).join('')}</div>`;
  }
  function heard(){
    const v=reviewing||active();
    if(!v||!$('#ch-listen-info'))return;
    v.heard=true;persist();
    document.querySelectorAll('.ch-stage .option').forEach(el=>el.disabled=false);
    if(!v.transcript)$('#ch-listen-info').textContent='Choose what you heard.';
  }
  function pattern(v,d){
    const p=d.pattern;
    if(!v.options)v.options=shuffle([p.correct,p.other]);
    return `<h2>${p.name}</h2><p>${d.meaning}</p>${sw(p.sentence)}
      <div class="pattern-options">${v.options.map(o=>button('choose',o,o,'option','lang="sw"')).join('')}</div>
      ${v.hint?`<p class="reminder">${p.why}</p>`:link('hint','Show a hint')}`;
  }
  function writing(v,d,route){
    const guided=route==='guided',challenge=route==='immersion',t=challenge?d.stretch:d.write;
    return `<h2>${t.task}</h2>${guided?sw(t.model.replace(d.gap,'_____'),true):''}
      <form id="ch-writing" class="stack"><label>${guided?'Missing word or full sentence':'Your Kiswahili'}
      <textarea name="answer" maxlength="280" lang="sw" autocomplete="off" spellcheck="false" rows="${challenge?4:2}" required></textarea></label>
      ${v.hint?`<p class="reminder">${t.hint}</p>`:link('hint','Give me a clue')}
      <div class="ch-tools"><button class="btn primary">Check my answer</button>${link('reveal','See an example')}</div></form>`;
  }
  function speakingTask(d,route){
    if(route!=='immersion'||d===D.days[7])return d.speak;
    return {...d.stretch,hint:d.stretch.model.split(' ')[0]+'…'};
  }
  function reply(v,d,route){
    const s=V.part(v),i=+s.split('/')[1],dialog=V.kind(v)==='talk',first=V.kind(v)==='call';
    const speaking=V.task(v).skill==='speak',t=speakingTask(d,route);
    const [prompt,task,model]=dialog?D.talk[v.day-1][i]:first?[D.call[i][0],D.call[i][1],D.call[i][3]]:
      ['',route==='immersion'&&speaking?situations[V.task(v).id-1]:t.task,t.model];
    const hint=first?D.call[i][2]:dialog?model.split(' ')[0]+'…':t.hint;
    const hide=prompt&&['ear','immersion'].includes(route)&&!v.transcript;
    const extras=first?`<p class="small muted">Try a reply before seeing the example. Use made-up details or skip. No recording needed.</p>`:
      `<details class="ch-record"><summary>${icon('speak')} Record a practice reply</summary>${micBox(model)}</details>`;
    return `${dialog||first?chip((dialog?'Role-play':'Nia asks')+' · '+(i+1)+' of 5'):''}
      ${first&&i===0?'<p class="ch-context">Nia is calling from Nairobi. Answer her out loud, or go straight to her story.</p>':''}
      ${speaking&&V.task(v).id===7&&V.kind(v)!=='recall'&&route!=='immersion'?'<p class="ch-context">The tea is ready. One spoon is <b lang="sw">kijiko</b>. For more than one, say <b lang="sw">vijiko</b>.</p>':''}
      ${prompt?(hide?link('show','Show prompt'):sw(prompt))+speechTools(prompt,false,true):''}
      ${!prompt?`<h2>${task}</h2>`:!hide?english(task,route==='guided'):''}
      ${extras}${dialog?'<label class="ch-reply">Or write your reply<textarea lang="sw" maxlength="280" rows="2" spellcheck="false"></textarea></label>':''}
      <div class="ch-tools" id="ch-before" ${v.model?'hidden':''}>${button('compare',first?'I’ve answered':'Compare my reply')}
        ${v.hint?'':link('hint','First word')}${link('model','Show me first')}</div>
      ${v.hint?`<p class="reminder" lang="sw">${esc(hint)}</p>`:''}
      <div id="ch-model" ${v.model?'':'hidden'}>${chip('One way to answer')}${sw(model,true)}${speechTools(model,false,true)}
      <p>How did your reply go?</p><div class="ch-tools">
      ${v.model==='shown'?'':button('rate',v.hint?'Used the cue':'On my own',v.hint?'cue':'pass')}
      ${outline('rate','After the example','model')}${first?'':outline('rate','Try again later','miss')}</div></div>
      ${first?`<div class="ch-tools">${link('rate','Skip question','skip')}${link('skip-call','Go to the story')}</div>`:''}`;
  }

  function exercise(v){
    const {id,skill}=V.task(v),d=V.lesson(id),kind=V.kind(v);
    const i=Number(V.part(v).split('/')[1]);
    const route=v.route ||= V.support(learner,Learning.skills.includes(skill)?skill:skill==='scene'?'listen':'speak');
    const label=(kind==='recall'?'Day '+id+' again · ':'')+(steps[skill]||steps[kind]);
    const header=chip(label+' · '+modeNames[route]);
    if(v.feedback)return feedback(v,d,skill);
    switch(skill){
      case 'scene':return scene(v,d,i,route);
      case 'pattern':return header+pattern(v,d);
      case 'culture':{
        const [name,text,source]=d.culture;
        const prediction=id===4?`<div class="choices">${guesses.map((title,i)=>button('guess',title,i,'option')).join('')}</div>
          <div class="ch-tools">${link('advance','Keep it a surprise')}</div>`:continueButton();
        return chip('Culture · Nairobi')+`<h2>${name}</h2><p>${text}</p>${source?`<a class="source" href="${esc(source[1])}" target="_blank" rel="noopener noreferrer">${esc(source[0])}</a>`:''}`+prediction;
      }
      case 'drink':return chip('Your invitation')+`<h2>What should Nia pour for you?</h2><p>She’ll remember your choice when you host Bibi.</p>
        <div class="choices">${D.drinks.map(([en,word],k)=>button('drink',`<span lang="sw">${word}</span><small>${en}</small>`,k,'option')).join('')}</div>`;
      case 'offer': {
        const choice=D.drinks[data().drink],pick=choice||D.drinks[1];
        return chip('A turn for you')+`<h2>Offer Bibi a drink</h2><p>${choice?'Nia drew your choice on the card.':'Try Bibi’s ginger tea.'} Use <b lang="sw">${pick[1]}</b> in a question.</p>
          <details class="ch-sample"><summary>Hear an example</summary>${sw(pick[3],true)}${speechTools(pick[3],false,true)}</details>`+continueButton('Hear her reply');
      }
      case 'listen': case 'read':return header+choice(v,d[skill],skill==='listen',route);
      case 'write':return header+writing(v,d,route);
      case 'call': case 'talk': case 'speak':return (skill==='speak'?header:'')+reply(v,d,route);
    }
  }
  function feedback(v,d,skill){
    const {result,answer,choice}=v.feedback,miss=result==='miss';
    if(skill==='drink')return chip('Your drink')+`<h2>Tell Nia your choice</h2>`+sw(D.drinks[choice][2])+speechTools(D.drinks[choice][2])+continueButton();
    const heading=result==='skip'?'Reviewed by reading':result==='pass'?'Sahihi · That’s right':miss?'Try this version':'With a little help';
    let model,tip;
    if(skill==='pattern'){
      model=d.pattern.sentence.replace('___',d.pattern.correct);
      tip=d.pattern.why;
    }else if(skill==='write'){
      const t=v.route==='immersion'?d.stretch:d.write;
      model=t.model;
      tip=miss?'Compare your words with this example. '+t.hint:t.hint;
    }else{
      model=d[skill].sw;tip=d[skill].why;
    }
    return chip(heading)+
      (answer?`<p class="ch-context">Your answer · ${esc(answer)}</p>`:'')+
      sw(model,true)+speechTools(model,false,true)+`<p>${tip}</p>`+
      (skill==='write'&&miss&&answer?link('accept','My wording also fits'):'')+
      (miss||result==='assisted'?'<p class="small muted">We’ll offer another try after a short break.</p>':'')+
      continueButton(reviewing?'Back to chapter':'Continue');
  }
  function pause(v){
    const d=V.lesson(v.day),line=V.lastScene(v),later=v.pause!=='break';
    const reminder=line?`<p>${line===d.scenes.at(-1)?d.recap:d.start}</p><div class="ch-recap"><b>${line[0]}</b>${sw(line[1],true)}
      ${english(line[2],false)}${speechTools(line[1],false,true)}</div>`:`<p>${d.start}</p>`;
    return chip('Day '+v.day+' · '+d.title)+`<h2>${later?'Where we left off':'A good place to pause'}</h2>
      ${reminder}<p class="up-next">${icon('bookmark')} <span><small>Up next</small><strong>${v.feedback?'Your answer · ':''}${taskName(v)}</strong></span></p>
      <div class="ch-tools">${button('resume',later?'Continue':'Keep going')}${outline('time','Change time',v.day)}
      </div>`;
  }
  function finish(){
    const v=closing,n=v.day,d=V.lesson(n);
    const again=Object.keys(v.results).filter(k=>['assisted','miss'].includes(v.results[k]));
    const last=n===8 && count()===8, next=n===8?V.next(data()):n+1;
    return bar('Karibu Nyumbani',n-1,8,'map')+frame(n,d.art,
      chip('Day '+n+' · '+(last?'Your first chapter':'Looking back'))+`<h2>${last?'You hosted Bibi':d.title}</h2>
      <p>${d.ending}</p><div class="ch-recap">${chip(d.pattern.name)}${sw(d.pattern.sentence.replace('___',d.pattern.correct),true)}
      ${speechTools(d.pattern.sentence.replace('___',d.pattern.correct),false,true)}</div>
      ${again.length?`<p class="muted">To practise again · ${again.map(k=>steps[segment(k)]||'Earlier exercise').join(' · ')}</p>`:''}
      <p>${n===8&&!last?'You can still return to the other days with Nia.':d.next}</p>
      <div class="ch-tools">${last?button('juma','Meet Juma'):button('open','Day '+next+' · '+dayTitle(next),next)}
      ${goMap()}${n===1?link('baseline','First call'):''}</div>`);
  }
  function player(){
    if(shared)return family();
    if(closing)return finish();
    const v=reviewing||active();
    if(!v)return index();
    if(!reviewing&&V.away(v,Date.now())){v.pause='away';persist();}
    const n=V.task(v).id,d=V.lesson(n);
    const sceneNum=+V.part(v).split('/')[1];
    const art=v.pause?V.lastScene(v)?.[3]||todayArt(v.day):V.kind(v)==='scene'?sceneArt(n,sceneNum):d.art;
    const header=bar(reviewing?'Revisit · '+d.title:V.lesson(v.day).title,v.index,v.steps.length,'leave',
      reviewing?'':button('time',icon('clock')+' '+v.minutes+' min',v.day,'lesson-pace','aria-label="Change time"'));
    const body=v.pause?pause(v):exercise(v);
    const options=reviewing?'':`<div class="ch-tools ch-under">${link('leave',icon('bookmark')+' Save for later')}${link('settings',icon('plan')+' Support')}${goMap()}</div>`;
    if(!reviewing)persist();
    return header+frame(v.pause?v.day:n,art,body,!!v.pause||(!['scene','culture','drink'].includes(V.kind(v))))+options;
  }
  function restore(){
    const input=document.querySelector('#ch-writing textarea,.ch-reply textarea');
    const v=reviewing||active();
    if(!input||!v)return;
    input.value=draft(v);
    input.oninput=()=>{draft(v,input.value);v.updated=Date.now();};
    const form=$('#ch-writing');
    if(form)form.onsubmit=e=>{
      e.preventDefault();
      const answer=input.value.trim();
      if(!answer)return;
      const d=V.lesson(V.task(v).id),hit=V.gradeWriting(d,answer,v.route);
      V.score(data(),v,{answer,result:hit?(v.hint?'assisted':'pass'):'miss'});
      refresh();
    };
  }
  function move(v){
    if(!v)return;
    draft(v,null);
    const type=V.advance(data(),v,Date.now());
    if(reviewing){persist();go('karibu');return;}
    if(type==='done')closing=v;
    refresh(false);
  }
  function open(n) {
    if(!known(n))return;
    const c=data(),existing=c.visits[n];
    if(!existing)return pace(n);
    if(active()&&active()!==existing)active().pause='saved';
    closing=shared=reviewing=null;c.active=n;
    existing.pause='saved';persist();go('visit');
  }
  function handle(cmd,value,el){
    const c=data(),v=reviewing||active(),num=+value;
    const close=()=>$('#panel').close();
    switch(cmd){
      case 'close':close();return;
      case 'map':close();go('karibu');return;
      case 'open':open(num);return;
      case 'settings':Voices.stop();settings();return;
      case 'baseline':Voices.stop();baseline();return;
      case 'juma':close();go('explore');JourneyUI.openStory('matatu');return;
      case 'time':pace(num);return;
      case 'begin':{
        const [n,minutes]=value.split('/').map(Number);
        close();closing=shared=reviewing=null;
        V.begin(learner,n,minutes,Date.now());
        persist();go('visit');return;
      }
      case 'family':{
        close();
        const n=known(num)?num:1;
        if(active())active().pause='saved';
        shared={day:n,page:c.shared===n?c.sharedPage||0:0};closing=reviewing=null;
        c.shared=shared.day;c.sharedPage=shared.page;persist();go('pamoja');return;
      }
      case 'family-next':case 'family-prev':
        shared.page=Math.max(0,Math.min(V.lesson(shared.day).scenes.length,shared.page+(cmd==='family-next'?1:-1)));
        c.sharedPage=shared.page;refresh(false);return;
      case 'family-exit':
        if(shared.day===8&&shared.page===D.days[7].scenes.length){delete c.shared;delete c.sharedPage;}
        persist();go('karibu');return;
      case 'books':go('together');return;
      case 'leave':
        if(!reviewing&&v){v.pause='saved';persist();}
        go(reviewing?'karibu':'nyumbani');return;
      case 'review':{
        const first=V.due(c,Date.now())[0];
        if(!first)return;
        closing=shared=null;
        reviewing={review:true,day:first.id,steps:['recall/'+first.id+'/'+first.skill],index:0,results:{}};
        go('visit');return;
      }
      case 'resume':V.plan(v,v.minutes,Date.now());refresh();return;
      case 'previous':
        if(v.index&&v.steps[v.index-1].startsWith('scene/')){v.index--;delete v.transcript;refresh();}return;
      case 'skip-call':V.skipCall(c,v,Date.now());refresh();return;
      case 'advance':
        if(v.day===4&&V.kind(v)==='culture')delete c.guess;
        move(v);return;
      case 'term':{
        const d=V.lesson(v.day),row=d.scenes[+V.part(v).split('/')[1]];
        Voices.stop();modal(esc(value),`<p>${esc(d.words[value])}</p>${speechTools(value)}
          <button type="button" class="btn primary" id="ch-card">Add to flashcards</button>`);
        $('#ch-card').onclick=()=>{close();addWord(value,d.words[value],row[1],row[2]);};
        return;
      }
      case 'hint':
        v.hint=true;
        if($('#ch-before')){
          el.hidden=true;
          $('#ch-before').insertAdjacentHTML('afterend',`<p class="reminder" lang="sw">${esc(hintFor(v))}</p>`);
          const rate=$('[data-do="ch-rate"][data-value="pass"]');
          if(rate){rate.dataset.value='cue';rate.textContent='Used the cue';}
          persist();
        }else refresh();
        return;
      case 'show':v.transcript=true;refresh();return;
      case 'choose':{
        if(v.feedback||!v.options?.includes(value))return;
        const {id,skill}=V.task(v),d=V.lesson(id);
        if(skill==='listen'&&!v.heard&&!v.transcript)return;
        const right=skill==='pattern'?d.pattern.correct:d[skill].options[0];
        const skip=skill==='listen'&&v.transcript;
        V.score(c,v,{result:skip?'skip':right===value?(v.hint?'assisted':'pass'):'miss',answer:value});refresh();return;
      }
      case 'guess':
        if(v.day===4&&V.kind(v)==='culture'&&guesses[num]){c.guess=num;move(v);}
        return;
      case 'drink':V.score(c,v,{result:'choice',choice:num});refresh();return;
      case 'model':case 'compare':
        v.model=cmd==='model'?'shown':'after';
        $('#ch-before').hidden=true;
        if(cmd==='model')$('#ch-model .btn.primary').hidden=true;
        $('#ch-model').hidden=false;persist();
        $('#ch-model').scrollIntoView({block:'nearest'});return;
      case 'rate':{
        const result=V.kind(v)==='call'?value:value==='cue'||value==='model'?'assisted':value;
        V.score(c,v,{result});move(v);return;
      }
      case 'reveal':V.score(c,v,{result:'assisted'});refresh();return;
      case 'accept':v.feedback.result=v.hint?'assisted':'pass';move(v);return;
    }
  }
  function hintFor(v){
    const idx=+V.part(v).split('/')[1];
    if(V.kind(v)==='call')return D.call[idx][2];
    if(V.kind(v)==='talk')return D.talk[v.day-1][idx][2].split(' ')[0]+'…';
    return speakingTask(V.lesson(V.task(v).id),v.route).hint;
  }
  function onRoute(tab){
    if(tab==='pamoja'){
      const c=data();
      const day=known(c.shared)?c.shared:1;
      shared={day,page:c.sharedPage||0};closing=reviewing=null;
      if(active())active().pause='saved';
      persist();
    }else if(tab==='visit'){shared=null;}else{
      if(U.tab==='visit'&&active()&&!reviewing&&!shared&&!closing){active().pause='saved';persist();}
      shared=closing=reviewing=null;
    }
  }
  function reenter(){
    if(U.tab!=='visit'||shared||closing||reviewing||!V.away(active(),Date.now()))return;
    if($('#panel').open)$('#panel').close();
    active().pause='away';refresh(false);
  }
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)reenter();});
  window.addEventListener('pageshow',reenter);
  return {featured,hero,strip,banner,index,progress,available,player,restore,heard,handle,onRoute};
})();
