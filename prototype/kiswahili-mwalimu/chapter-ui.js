// UI for the first connected chapter. Shared reading stays outside adult assessment.
const Chapter = (()=>{
  const V=Visits, D=Nyumbani, G=Coach, data=()=>V.chapter(learner);
  const modeNames={auto:'Adaptive',starter:'Beginner',guided:'Guided',ear:'Reconnecting',independent:'Intermediate',immersion:'Immersion'};
  const steps={message:'Final message',scene:'Story',call:'First call',pattern:'Grammar',culture:'At home',drink:'Your drink',
    offer:'Host Bibi',talk:'Conversation',book:'The taxi story',learn:'New word',recognise:'Word check',landmark:'Your map',meeting:'Your guest',rebuild:'Build a line',...labels};
  const total=D.days.length;
  const formats={2:'One turn',5:'Short',10:'Full',25:'Mwalimu'};
  const second=n=>n>8;
  const ks=route=>['independent','immersion'].includes(route);
  const basic=route=>['starter','guided'].includes(route);
  const mode=()=>data().mode||'auto';
  const isSw=()=>ks(mode())||mode()==='auto'&&ks(V.support(learner,'read'));
  const say=(en,sw)=>isSw()?sw:en;
  const courseTitle=n=>second(n)?'Mtaani':'Karibu Nyumbani';
  const place=n=>V.lesson(n).place||'Nairobi';
  const opt=(en,sw,use=isSw())=>use?sw:en;
  const units=['Names & places','Talking about others','If it rains','Counting & ngeli','A welcome','Preferences','Ngeli in practice','Hosting a guest'];
  const captions=['Simu ya Nia','Huyu ni nani?','Kabla ya mvua','Kikombe cha tatu','Hodi!','Wakati wa chai','Mezani','Mgeni wetu'];
  const guesses=['A friend','A grandparent','Someone else'];

  const known = n=>!!V.lesson(n);
  const sceneArt=(n,page)=>n===5&&page===0?'cups':V.lesson(n).scenes[page]?.[3]||V.lesson(n).art;
  const active=()=>V.current(data());
  const count=()=>Object.keys(data().finished).length;
  const chip=(text)=>`<div class="category">${text}</div>`;
  const button=(action,label,value='',cls='btn primary',extra='')=>`<button type="button" class="${cls}" data-do="ch-${action}" data-value="${esc(value)}" ${extra}>${label}</button>`;
  const link=(a,t,v,attr)=>button(a,t,v,'link',attr);
  const goMap=(n=0)=>link('map',say('All days','Masomo yote'),n);
  const outline=(a,t,v)=>button(a,t,v,'btn');
  const sw=(s,small=false)=>`<p lang="sw" class="line-sw${small?' compact':''}">${esc(s)}</p>`;
  const english=(en,shown)=>shown?`<p class="translation">${esc(en)}</p>`:`<details class="translation"><summary>${say('Show English','English')}</summary>${esc(en)}</details>`;
  const continueButton=(title='Continue')=>`<div class="player-actions">${button('advance',title)}</div>`;
  const taskName=v=>V.kind(v)==='call'?'First call · '+(+V.part(v).split('/')[1]+1)+' of 5':V.kind(v)==='recall'?'Remember · '+steps[V.task(v).skill]:steps[V.kind(v)];
  const todayArt=(n)=>n===5&&!data().finished[5]&&!learner.completed.cups?'cups':V.lesson(n).art;
  const dayTitle=n=>isSw()?V.lesson(n).ke.title:n===5&&todayArt(n)==='cups'?'Who’s knocking?':V.lesson(n).title;
  let closing=null, shared=null, reviewing=null;
  const available=()=>!!(closing||reviewing||active());
  function featured() {
    return !learner.session && !!V.next(data()) && (active()||count()||!learner.planChosen||['All','Home'].includes(learner.interest));
  }
  function hero() {
    const n=V.next(data()),d=V.lesson(n);
    return `<section class="hero ch-hero">
      ${artwork(todayArt(n),'landscape','fetchpriority="high"')}
      <div class="hero-copy"><div class="kicker">${icon('book')} ${courseTitle(n)} · ${say('Day','Siku')} ${n} / ${total}</div>
        <h2>${dayTitle(n)}</h2><p>${isSw()?d.ke.context:active()?'You left off at '+taskName(active()).toLowerCase()+'. '+d.goal:d.goal}</p>
        <div class="hero-actions">${button('open',active()?say('Continue','Endelea'):n===1?say('Answer Nia','Mjibu Nia'):say('Start day ','Anza siku ya ')+n,n,'start')}${goMap(n)}</div>
      </div><span class="location">${icon('pin')} ${place(n)}</span></section>`;
  }
  function strip(){
    const c=data(),n=V.next(c)||total,start=second(n)?9:1,end=start===9?total:8;
    return `<section class="ch-strip ${start===9?'town-days':''}" aria-label="${courseTitle(n)}">${D.days.slice(start-1,end).map((d,i)=>{
      const id=start+i,done=!!c.finished[id];
      return button('open',done?icon('check'):id,id,'ch-day',`aria-label="Day ${id}, ${dayTitle(id)}${done?', finished':''}" ${id===n?'aria-current="step"':''} ${done?'data-done':''}`);
    }).join('')}</section>`;
  }
  function banner(town=false){
    const n=town?9:V.next(data()),label=town?'Mtaani · 9–15':say('All stories · Days 1–15','Hadithi zote · Siku 1–15');
    return `<button class="ch-banner ${town?'town-link':''}" data-do="ch-map" data-value="${n||1}">${artwork(town?'doors':'call')}<span>
      <strong>${label}</strong><small>${town?say('Try an intermediate conversation','Jaribu mazungumzo ya kiwango cha kati'):n?(active()?say('Continue day ','Endelea · '):say('Day ','Siku '))+n+' · '+dayTitle(n):'Revisit your stories'}</small>
      </span>${icon(town?'arrow':'book')}</button>`;
  }
  function learningPath(){
    const now=Date.now();
    const reasons={
      manual:'You chose this support.',fixed:'Adaptation is off in your learning plan.',
      retained:'You recalled two different items after a delay.',practice:'You answered independently on at least two recent tasks.',
      cue:'Try listening first, with a cue if you need one.',model:'You used an example during the first call.',
      call:'You answered at least three questions aloud.',help:'You used help or missed two recent tasks.',
      learning:'Keep practising to see a pattern.',start:'Starting from your learning plan.',intermediate:'Starting at Intermediate.'
    };
    const c=data(),usingManual=mode()!=='auto'||Learning.skills.some(k=>c.prefs[k]&&c.prefs[k]!=='auto');
    const keep=mode()==='independent'||c.adaptiveStart==='independent';
    return `<div class="ch-path"><h2>How your practice changes</h2>
      <p>Adaptive looks at your last three different exercises in each skill. Two independent answers can move you to Intermediate. Recall two again when due to reach Immersion.</p>
      ${Learning.skills.map(k=>{
        const g=V.guidance(learner,k,now);
        const due=g.next===undefined?'':c.quiet&&k==='listen'?'Audio reviews paused':
          g.ready?'Review ready':'Next review · '+new Date(g.next).toLocaleString('en-KE',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});
        const count=g.attempted?g.passes+' of '+g.attempted+' independent':'No graded attempts yet';
        return `<div class="ch-path-skill"><strong>${labels[k]}</strong><span>${modeNames[g.mode]}</span>
          <small>${count} · ${reasons[g.reason]}</small>${due?`<small>${due}</small>`:''}</div>`;
      }).join('')}
      <p>Reading instead of listening and typing instead of speaking leave the original skill unchanged.</p>
      ${learner.adaptive===false?'<p>Turn on adaptation in My plan to use it here.</p>':
        usingManual?link('adapt',keep?'Start Adaptive at Intermediate for all four skills':'Use Adaptive for all four skills',keep?'independent':'plan'):
        keep?link('adapt','Use my plan’s starting level','plan'):link('adapt','Start Adaptive at Intermediate','independent')}</div>`;
  }
  function progress(){
    const c=data(),retrievals=V.due(c,Date.now());
    return `<section class="ch-progress">${banner()}${strip()}
      ${count()||active()?`<p>${count()} of ${total} days finished · ${retrievals.length} ${retrievals.length===1?'exercise':'exercises'} ready to revisit</p>
      <div class="ch-tools">${link('settings','Skill support')}${c.called?link('baseline','Your first call'):''}
      ${retrievals.length?link('review','Review one now'):''}</div>`:''}${learningPath()}</section>`;
  }
  const presets=n=>`<div class="ch-levels" role="group" aria-label="Lesson support">
    ${['starter','independent','auto'].map(k=>button('level',modeNames[k],k+'/'+n,'level-pill',`aria-pressed="${mode()===k}"`)).join('')}
    </div>${mode()==='auto'&&data().adaptiveStart==='independent'&&learner.adaptive!==false?`<p class="pace-fine">${say('Adaptive · Intermediate starting point','Adaptive · Kuanzia kiwango cha kati')}</p>`:''}`;
  function index(){
    const c=data(),town=U.tab==='mtaani',start=town?9:1,end=town?total:8,rows=D.days.slice(start-1,end);
    const fresh=rows.findIndex((_,i)=>!c.finished[i+start]);
    const next=c.active>=start&&c.active<=end?c.active:start+Math.max(0,fresh);
    return `<div class="ch-heading">${chip(town?'Nairobi · Lamu':'Nairobi')}${intro(courseTitle(start),link('settings',icon('plan')+' '+say('Support','Msaada')))}
      <div class="ch-chapters">${button('map','Nyumbani · 1–8',1,'link',`aria-pressed="${!town}"`)}${button('map','Mtaani · 9–15',9,'link',`aria-pressed="${town}"`)}</div>
      <p>${town?say('Ride with Juma, buy mangoes and guide Nia’s guest to the blue door.','Safiri na Juma, nunua maembe na umwelekeze mgeni wa Nia hadi kwenye mlango wa bluu.'):say('Join Nia’s family for a rainy Saturday. Start anywhere.','Jiunge na familia ya Nia Jumamosi yenye mvua. Anza popote.')}</p></div>
      ${presets(0)}
      <div class="ch-tools">${button('open',(c.visits[next]?say('Continue day ','Endelea · '):say('Start day ','Anza siku ya '))+next,next)}
        ${outline('family',icon('book')+' Pamoja',c.shared>=start&&c.shared<=end?c.shared:start)}
        ${!town&&c.called?link('baseline','First call'):''}${V.due(c,Date.now()).length?link('review',say('Revisit a phrase','Rudia sentensi')):''}</div>
      <div class="chapter-list">${rows.map((d,i)=>{
        const day=i+start,saved=c.visits[day];
        return `<button class="ch-entry" data-do="ch-open" data-value="${day}" ${day===next?'aria-current="step"':''}>
          ${artwork(todayArt(day))}<span><small>${say('Day','Siku')} ${day}${saved?say(' · Continue',' · Endelea'):c.finished[day]?say(' · Revisit',' · Rudia'):''}</small>
          <strong>${dayTitle(day)}</strong><span>${isSw()?d.ke.topic:d.unit||units[i]}</span></span>${icon(saved?'bookmark':c.finished[day]?'check':'play')}</button>`;
      }).join('')}</div>
      <p class="ch-foot">${count()} / ${total} · ${say('Your place is saved on this device.','Utakapoishia patahifadhiwa kwenye kifaa hiki.')}</p>`;
  }
  function settings(){
    const c=data();
    const select=(k,selected)=>`<select name="${k}">${selectOptions(Object.entries(modeNames).map(([id,name])=>[id,k!=='all'&&id==='auto'?'Follow chapter':name]),selected||'auto')}</select>`;
    modal('Choose your support',`<form class="stack" id="ch-settings"><label>All lessons${select('all',c.mode)}</label>
      <div class="ch-help"><p><b>Beginner</b> · Meet a word, hear it, then match its meaning. Use short replies.</p><p><b>Guided</b> · Pictures, short replies and missing words.</p>
      <p><b>Reconnecting</b> · Understand more than you speak? Listen first and try a reply before the text appears.</p>
      <p><b>Intermediate</b> · Kiswahili instructions, changes of plan and three extra replies in a full lesson.</p>
      <p><b>Immersion</b> · Work in Kiswahili first. Respond to a change in the story.</p></div>
      <details><summary>Choose by skill</summary>
        ${Learning.skills.map(k=>`<label>${labels[k]}${select(k,c.prefs[k])}</label>`).join('')}
      </details><p class="small muted">Adaptive follows your learning plan and adjusts each skill after practice. You can always change it.</p>
      <button class="btn primary">Save support</button></form>`);
    $('#ch-settings').onsubmit=e=>{
      e.preventDefault();
      const fields=new FormData(e.target);
      if(fields.get('all')==='auto'&&c.mode==='independent')c.adaptiveStart='independent';
      if(fields.get('all')!=='auto')delete c.adaptiveStart;
      c.mode=fields.get('all');
      c.prefs=Object.fromEntries(Learning.skills.map(k=>[k,fields.get(k)]));
      updateSupport();
      persist();$('#panel').close();paint();
    };
  }
  function pace(n){
    if(!known(n))return;
    Replies.clear();Voices.stop();
    const saved=data().visits[n],sw=isSw(),extended=V.extended(learner);
    const t=(a,b)=>opt(a,b,sw);
    const extra=extended&&V.lesson(n).message?t(' and a final message',' na ujumbe wa mwisho'):'';
    const descriptions=[
      t('Answer once, then finish or continue','Jibu mara moja, kisha maliza au endelea'),
      t('A scene and two skills','Tukio na mazoezi ya stadi mbili'),
      t('Story, grammar and all four skills','Hadithi, sarufi na stadi nne')+(extended?t(' · 3 replies',' · Zamu tatu'):'')+extra,
      t('Full lesson · 5 turns and 2 sentence puzzles','Somo zima · Zamu tano na sentensi mbili za kupanga')+(extra?t(' · Final message',' · Ujumbe wa mwisho'):'')];
    const titles=sw?['Jibu moja','Zoezi fupi','Somo zima','Mwalimu']:['One turn','Short practice','Full lesson','Mwalimu'];
    modal(t('Choose your practice','Chagua mazoezi'),`<div class="pace-intro">${artwork(todayArt(n))}<div><strong>${dayTitle(n)}</strong><small>${t('Day','Siku')} ${n} · ${modeNames[mode()]}</small></div></div>
      ${presets(n)}
      <div class="pace-list">${V.times.map((mins,i)=>button('begin',`<span class="pace-min">${icon(['voice','listen','book','write'][i])}</span>
        <span><strong>${titles[i]}</strong><small>${descriptions[i]}</small></span>`,n+'/'+mins,'pace-option')).join('')}</div>
      ${saved?`<p class="pace-fine">${t('Continue from your saved turn. Previous activities stay saved.','Endelea ulipoishia. Mazoezi yako yamehifadhiwa.')}</p>`:''}
      <div class="ch-tools">${link('settings',icon('plan')+' '+t('More options','Chaguo zaidi'))}${link('family',icon('book')+' Pamoja',n)}</div>`);
  }
  function baseline(){
    const c=data();
    modal('Your first call',`<p>Keep this as a starting point. An unanswered question tells us nothing about your ability.</p>
      <div class="ch-help">${D.call.map((q,i)=>`<p><b lang="sw">${q[0]}</b><br>${({pass:'Answered aloud',typed:'Answered in writing',cue:'With a cue',model:'Used the example'})[c.opening[i]]||'Skipped'}</p>`).join('')}</div>
      <p class="muted">The first call stores how much help you used. Your spoken answers aren’t saved.</p>${button('close','Done')}`);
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
    const pending=touch?$('#spoken-answer textarea')?.value:'';
    Replies.clear();Voices.clear();
    if(touch&&!reviewing&&!closing&&!shared&&active())active().updated=Date.now();
    persist();paint();
    const field=$('#spoken-answer textarea');
    if(field&&pending){field.value=pending;field.oninput();}
    $('#view').focus({preventScroll:true});window.scrollTo(0,0);
  }
  function bar(title,i,total,exit='leave',extra='') {
    return `<div class="lesson-bar ch-bar">
      ${button(exit,icon('close'),'','round','aria-label="Save and exit"')}
      <div class="lesson-track">${title}<div class="track" role="progressbar" aria-label="Current turn" aria-valuenow="${Math.min(i+1,total)}" ${i>=total?'aria-valuetext="100%"':''} aria-valuemin="1" aria-valuemax="${total}">
      ${Array.from({length:total},(_,k)=>`<i class="${k<i?'complete':k===i?'active':''}"></i>`).join('')}</div></div>${extra}</div>`;
  }
  function frame(n,art,body,compact=false,detail=false) {
    return `<article class="stage ch-stage${compact?' focused':''}"><div class="frame ${detail?'detail ':''}${art==='rain'?'rainy':''}">${artwork(art)}
      <div class="caption"><span>${say('Day','Siku')} ${n} · ${place(n)}</span><h2 lang="sw">${V.lesson(n).sw||captions[n-1]}</h2></div></div>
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
        ${end?(n<total?button('family','Next story',n+1):button('family-exit','Finish together')):button('family-next',shared.page===d.scenes.length-1?'Play together':'Next line')}</div>`)
        +`<div class="ch-tools ch-under">${link('family-exit','Save our page')}${link('books','Books with a storyteller')}</div>`;
  }
  function help(v,en) {
    return v.english?`<p class="translation">${esc(en)}</p>`:link('english','English');
  }
  function scene(v,d,i,route){
    const [who,text,en]=d.scenes[i],use=ks(route),t=(a,b)=>opt(a,b,use),guess=data().guess;
    const hide=(route==='ear'||route==='immersion')&&!v.transcript&&!data().quiet;
    const phrase=fullText(text,d.words).replaceAll('data-do="term"','data-do="ch-term"');
    const after=v.steps[v.index+1];
    const next=after==='pattern'?t('Try the grammar','Jaribu sarufi'):after==='culture'?t('Look closer','Tazama zaidi'):
      after==='listen'?(v.day===12?t('Hear the directions','Sikiliza maelekezo'):t('Listen next','Sikiliza jibu')):v.day===8?t('Answer Bibi','Mjibu Bibi'):t('Next line','Endelea');
    return chip(t('Scene ','Tukio ')+(i+1)+' / '+d.scenes.length)+
      (i===0?`<p class="ch-context">${v.day===7&&v.steps[v.index-1]==='speak'?t('Now compare your request with Nia’s.','Sasa linganisha ombi lako na la Nia.'):t(d.start,d.ke.context)}</p>`:'')+
      `<h2 class="speaker">${who}</h2>${hide?'':`<p class="line-sw" lang="sw">${phrase}</p>${english(en,basic(route))}`}
      ${v.day===5&&i===1&&guesses[guess]?`<p class="reminder">${t(guess===1?'You guessed it!':'You guessed '+guesses[guess].toLowerCase()+'.',guess===1?'Ulipatia!':'Ulikisia tofauti.') } ${t('The blue cup is Bibi’s.','Kikombe cha bluu ni cha Bibi.')}</p>`:''}
      ${speechTools(text)}${hide?link('show',t('Read instead','Soma badala yake')):''}
      ${!hide&&!i&&!use?'<p class="small muted">Tap a Kiswahili word for its meaning. You can save it for later.</p>':''}
      <div class="player-actions">${v.steps[v.index-1]?.startsWith('scene/')?outline('previous',t('Back','Rudi')):''}${button('advance',next)}</div>`;
  }
  function choice(v,d,skill,route){
    const listen=skill==='listen',q=d[skill],use=ks(route),t=(a,b)=>opt(a,b,use),words=d.ke[skill];
    if(listen&&data().quiet)v.transcript=true;
    const disabled=listen&&!v.heard&&!v.transcript;
    const group=basic(route)?q.options.slice(0,2):q.options;
    if(!v.options)v.options=shuffle([...group]);
    const controls=listen?`<div data-hearing>${speechTools(q.sw,true)}</div>${v.transcript?sw(q.sw,true):link('show',t('Read instead','Soma badala yake'))}
      <p class="small muted" id="ch-listen-info" role="status">${v.transcript?t('Reading mode · listening progress stays the same.','Unasoma. Mazoezi ya kusikiliza hayatahesabiwa.'):disabled?t('Listen to the end or read the line.','Sikiliza hadi mwisho au soma sentensi.'):t('Choose what you heard.','Chagua ulichosikia.')}</p>`:
      sw(q.sw,true)+speechTools(q.sw,false,true);
    return `<h2>${t(q.task,words[0])}</h2>${use?help(v,q.task):''}${controls}<div class="choices">${v.options.map(o=>{
      const word=words[q.options.indexOf(o)+1];
      return button('choose',esc(t(o,word))+(v.english&&use?`<small>${esc(o)}</small>`:''),o,'option',disabled?'disabled':'');
    }).join('')}</div>`;
  }
  function heard(){
    const v=reviewing||active();
    if(!v||!$('#ch-listen-info'))return;
    v.heard=true;persist();
    document.querySelectorAll('.ch-stage .option').forEach(el=>el.disabled=false);
    if(!v.transcript)$('#ch-listen-info').textContent=ks(v.route)?'Chagua ulichosikia.':'Choose what you heard.';
  }
  function pattern(v,d,use){
    const p=d.pattern;
    if(!v.options)v.options=shuffle([p.correct,p.other]);
    return `<h2>${use?d.ke.topic:p.name}</h2>${use?help(v,d.meaning):`<p>${d.meaning}</p>`}${sw(p.sentence)}
      <div class="pattern-options">${v.options.map(o=>button('choose',o,o,'option','lang="sw"')).join('')}</div>
      ${v.hint||v.route==='starter'?`<p class="reminder">${use?d.ke.grammar:p.why}</p>`:link('hint',use?'Kidokezo':'Show a hint')}`;
  }
  function writing(v,d,route){
    const guided=basic(route),use=ks(route),task=use?d.stretch:d.write;
    return `<h2>${use?d.ke.write:task.task}</h2>${use?help(v,task.task):''}${guided?sw(task.model.replace(d.gap,'_____'),true):''}
      <form id="ch-writing" class="stack"><label>${guided?'Missing word or full sentence':use?'Andika jibu lako':'Your Kiswahili'}
      <textarea name="answer" maxlength="280" lang="sw" autocomplete="off" spellcheck="false" rows="${use?3:2}" required></textarea></label>
      ${v.hint||route==='starter'?`<p class="reminder">${use?G.tip(V.task(v).id,'write',true):task.hint}</p>`:link('hint',use?'Kidokezo':'Give me a clue')}
      <div class="ch-tools"><button class="btn primary">${use?'Hakiki jibu':'Check my answer'}</button>${link('reveal',use?'Ona mfano':'See an example')}</div></form>`;
  }
  function spoken(v){
    const {id,skill}=V.task(v),d=V.lesson(id),i=+V.part(v).split('/')[1];
    if(skill==='call'){
      const [cue,task,hint,model]=D.call[i];
      return {cue,task,hint,model,ke:D.days[0].ke.turns[i]};
    }
    if(skill==='offer'){
      const pick=D.drinks[data().drink]||D.drinks[1];
      return {model:pick[3],hint:'Bibi, …',task:'Offer Bibi a drink. Ask a question using '+pick[1]+'.',
        ke:'Mkaribishe Bibi kwa kinywaji. Tunga swali ukitumia '+pick[1]+'.'};
    }
    if(skill==='message')return d.message;
    if(skill==='talk'&&id===12&&v.arc===2)return G.lamu(i,d);
    if(skill==='talk'){
      const [cue,task,model]=D.talk[id-1][i];
      if(id===13&&v.flow===12){
        if(i===1)return {cue,model:'Mlango uko kushoto.',also:['Mlango wa bluu uko kushoto.',model],
          task:'Baba has already turned. Tell him which side the door is on.',ke:'Baba ameshageuka. Mwambie mlango uko upande gani.'};
        if(i===3)return {cue,model:'Pita soko, kisha geuka kulia.',
          task:'Correct the route. Mention the market, then send the guest right.',ke:'Sahihisha njia. Taja soko, kisha umwelekeze mgeni kulia.'};
      }
      return {cue,task,model,hint:model.split(' ')[0]+'…',ke:d.ke.turns[i]};
    }
    const challenge=v.route==='immersion'&&id!==8;
    const t=challenge?d.stretch:d.speak;
    return {...t,ke:challenge?d.ke.write:d.ke.speak,hint:challenge?t.model.split(' ')[0]+'…':t.hint};
  }
  function prompts(v){
    const {id,skill}=V.task(v);
    return G.hints(id,skill,+V.part(v).split('/')[1],v.route==='immersion',v.arc,v.flow);
  }
  function promptCard(v){
    const use=ks(v.route),t=(a,b)=>opt(a,b,use),state=v.coach;
    if(!state)return link('coach',icon('book')+' '+t('Help me remember','Nikumbushe'));
    const rows=prompts(v),i=state.index;
    const picks=rows.slice(0,i).map(r=>esc(r[2])).join(' · ');
    if(i===rows.length)return `<p class="ch-clues"><b lang="sw">${picks}</b> · ${t('Now reply in your own words.','Sasa jibu kwa maneno yako.')}</p>`;
    const row=rows[i];
    return `<div class="ch-clues">
      ${chip(t('A clue','Kidokezo')+(rows.length>1?' · '+(i+1)+' / '+rows.length:''))}
      ${picks?`<b lang="sw">${picks}</b>`:''}
      <p>${t(row[0],row[1])}</p><div class="ch-tools" lang="sw">
      ${state.order.map(k=>button('clue',esc(row[k+2]),i+'/'+k,'btn',state.tried.includes(k)?'disabled':'')).join('')}</div>
      ${state.tried.length?`<p>${t('Try another clue.','Jaribu tena.')}</p>`:''}
      </div>`;
  }
  function clue(v,value){
    const box=$('#ch-coach');
    if(!box||v.feedback)return;
    let index=0;
    if(value){
      const [i,k]=value.split('/').map(Number);
      if(v.coach?.index!==i||!v.coach.order.includes(k))return;
      if(k)v.coach.tried.push(k);
      index=k?i:i+1;
    }
    if(v.coach?.index!==index)v.coach={index,order:shuffle([0,1,2]),tried:[]};
    v.hint=true;v.updated=Date.now();persist();
    box.innerHTML=promptCard(v);
    if(typeof Kamusi!=='undefined')Kamusi.words(box,ks(v.route));
    box.focus({preventScroll:true});
    box.scrollIntoView({block:'nearest'});
  }
  function reply(v,d,route){
    const kind=V.kind(v),call=kind==='call',dialog=kind==='talk',i=+V.part(v).split('/')[1];
    const {id,skill}=V.task(v);
    const use=ks(route),t=(a,b)=>opt(a,b,use),q=spoken(v),starter=route==='starter'&&skill==='speak';
    const hide=q.cue&&(route==='ear'||route==='immersion')&&!v.transcript&&!data().quiet;
    const anchor=id===12&&dialog&&v.arc!==2?t('Nia’s sketch','Ramani ya Nia'):t(...G.anchors[id-1]);
    const label=call?t('Nia asks','Nia anauliza'):anchor;
    const swap=dialog&&i>0&&q.cue===D.talk[id-1][i-1][2];
    const size=call?D.call.length:v.steps.filter(s=>s.startsWith('talk/')).length;
    return `${dialog||call?chip(label+' · '+(i+1)+' / '+size):kind==='message'?`<p class="ch-context">${anchor}</p>`:''}
      ${call&&!i?`<p class="ch-context">${t('Nia is calling from Nairobi. Use made-up details or skip any question.','Nia anakupigia simu kutoka Nairobi. Unaweza kubuni jina au kuruka swali.')}</p>`:''}
      ${id===7&&skill==='speak'&&!use?'<p class="ch-context">The tea is ready. One spoon is <b lang="sw">kijiko</b>. For more than one, say <b lang="sw">vijiko</b>.</p>':''}
      ${swap?`<p class="ch-context">${t('Switch roles. Answer the line you just gave.','Badilishaneni nafasi. Jibu swali au kauli uliyotoa.')}</p>`:''}
      ${q.cue?(hide?link('show',t('Read instead','Soma badala yake')):sw(q.cue,true))+speechTools(q.cue,false,true):''}
      ${!call||!hide?`<h2>${esc(t(q.task,q.ke))}</h2>${use?english(q.task,false):''}`:''}
      ${starter?`<div class="ch-chunks"><strong>Say it in parts</strong>
        ${d.chunks.map(([part,en])=>`<p><b lang="sw">${esc(part)}</b> · ${esc(en)}</p>`).join('')}
        ${speechTools(q.model,false,true)}</div>`:''}
      ${!starter&&!v.model?`<div id="ch-coach" tabindex="-1" aria-live="polite">${promptCard(v)}</div>`:''}
      ${v.model&&!starter?`<div class="ch-recap">${chip(t('One way to answer','Mfano wa jibu'))}${(q.lines||[q.model]).map(line=>sw(line,true)+speechTools(line,false,true)).join('')}</div>`:''}
      ${Replies.widget(use,second(id)?'mtaani':'karibu')}
      <div class="ch-tools">
      ${v.model||starter?link('pass-example',t('Move on with help','Endelea kwa msaada')):link('model',t('Show an example','Nionyeshe mfano'))}
      ${call?link('skip',t('Skip question','Ruka swali'))+link('skip-call',t('Go to the story','Anza hadithi')):''}</div>`;
  }
  function wordPlay(v,d,learn){
    const [word,meaning,wrong]=d.first;
    if(learn)return chip('First word')+sw(word)+`<h2>${meaning}</h2>${speechTools(word,false,true)}
      <p>Say it with the speaker, or read it to yourself.</p>`+continueButton('Let me try');
    if(!v.options)v.options=shuffle([meaning,wrong]);
    return chip('Your turn')+`<h2>What does this mean?</h2>${sw(word)}${speechTools(word,false,true)}
      <div class="choices">${v.options.map(o=>button('choose',esc(o),o,'option')).join('')}</div>`;
  }
  const tileWords=(v,d)=>(V.part(v)==='rebuild/1'?d.stretch:d.write).model.split(/\s+/);
  function assembled(v,words){
    const draft=v.built.map(j=>words[j]).join(' ');
    return v.day===13&&V.part(v)==='rebuild/0'?
      draft.replace(/^pita\b/,'Pita').replace(/^Pita soko, Kwanza/,'Pita soko kwanza,'):draft;
  }
  function rebuild(v,d,i){
    const bits=tileWords(v,d);
    if(!v.tiles){
      v.tiles=shuffle(bits.map((_,j)=>j));
      if(v.tiles.every((p,j)=>p===j))v.tiles.reverse();
      v.built=[];
    }
    return chip('Mwalimu · Sarufi')+`<h2>${say('Build the sentence','Panga maneno')}</h2>
      <div id="ch-builder" style="--reserve:${Math.max(2,Math.ceil(bits.join(' ').length/19))}">
        <div class="ch-basket" lang="sw" aria-live="polite" aria-atomic="true">${esc(assembled(v,bits))||'…'}</div>
        <div class="ch-tools" lang="sw">${v.tiles.map(j=>button('tile',esc(bits[j]),j,'btn',v.built.includes(j)?'disabled':'')).join('')}</div>
        <div class="ch-tools">${button('assembled',say('Check','Hakiki'),'','btn primary',v.built.length!==bits.length?'disabled':'')}
        ${link('undo',say('Undo','Ondoa neno'),'',v.built.length?'':'disabled')}
        ${link('tile-hint',say('Hint','Kidokezo'))}</div>
        <div id="ch-tile-hint" class="tile-hint" aria-live="polite"></div>
      </div>`;
  }
  // Keep focus, scroll, illustration and the individual buttons in place.
  // Indices, not words, disambiguate repeated tokens such as "ni".
  function puzzleOrders(v,words){
    const orders=[words];
    if(v.day===13&&V.part(v)==='rebuild/0'&&words[0]==='Kwanza'){
      orders.push([words[1],words[2],words[0],...words.slice(3)]);
    }
    return orders;
  }
  function updateBuilder(v,hint=false){
    const box=$('#ch-builder'),words=tileWords(v,V.lesson(v.day));
    const basket=box.querySelector('.ch-basket');
    basket.textContent=assembled(v,words)||'…';
    basket.scrollTop=basket.scrollHeight;
    let cue=-1,advice='';
    if(hint){
      const best=puzzleOrders(v,words).map(order=>{
        const wrong=v.built.findIndex((j,i)=>words[j]!==order[i]);
        return {order,length:wrong<0?v.built.length:wrong};
      }).sort((a,b)=>b.length-a.length)[0];
      const n=best.length,word=best.order[n];
      if(n<v.built.length){
        advice=say(`Go back to word ${n+1}. Try “${word}” there.`,`Rudi kwenye neno la ${n+1}. Jaribu “${word}” hapo.`);
      }else if(word){
        cue=v.tiles.find(j=>!v.built.includes(j)&&words[j]===word);
        advice=say('Next word','Neno linalofuata')+' · '+word;
      }else advice=say('Ready to check.','Sasa hakiki.');
      if(word)v.hint=true;
    }
    const help=box.querySelector('#ch-tile-hint');
    help.textContent=advice;
    if(advice&&typeof Kamusi!=='undefined')Kamusi.words(help,isSw());
    box.querySelectorAll('[data-do="ch-tile"]').forEach(b=>{
      b.disabled=v.built.includes(+b.dataset.value);
      b.dataset.cue=String(+b.dataset.value===cue);
    });
    box.querySelector('[data-do="ch-assembled"]').disabled=v.built.length!==words.length;
    box.querySelector('[data-do="ch-undo"]').disabled=!v.built.length;
    v.updated=Date.now();persist();
  }
  function taxiBook(){
    const book=Family.bookFor('book-0004'),row=book.pages.find(p=>p[0]==='0004-03');
    return chip(book.title+' · 2 / 8')+`<div class="taxi-art">${Family.art(row)}</div>`+
      sw(row[1],true)+english(row[2],false)+`<div class="controls book-sound">
      <button class="audio-play" data-do="ch-story" aria-pressed="false">${icon('voice')}<span>${say('Listen','Sikiliza')}</span><span>${say('Stop','Acha')}</span></button>
      <button class="slow" data-do="ch-story" data-value="slow" aria-pressed="false" aria-label="Listen slowly">0.75×</button></div>
      <p class="small">${say('Read by','Msomaji')} Lauwo George</p><p class="audio-error" role="status"></p>`+
      Family.credits(book)+continueButton(say('Back to Nia','Rudi kwa Nia'));
  }
  const kSteps={message:'Ujumbe wa mwisho',scene:'Hadithi',learn:'Neno jipya',recognise:'Maana',pattern:'Sarufi',call:'Simu ya Nia',
    culture:'Utamaduni',drink:'Kinywaji',offer:'Mkaribishe Bibi',talk:'Mazungumzo',book:'Hadithi ya teksi',
    landmark:'Ramani',meeting:'Mgeni wako',rebuild:'Panga maneno',listen:'Kusikiliza',speak:'Kuzungumza',read:'Kusoma',write:'Kuandika'};
  const points=Object.values(D.landmarks);
  function discovery(v,d){
    const id=v.day,use=ks(v.route),t=(a,b)=>opt(a,b,use);
    const [title,question,a,b,outcome,source=d.culture[2]]=G.cards[id];
    const choice=v.discovery;
    const explain=choice===0||choice===1;
    const reference=source?`<a class="source" href="${esc(source[1])}" target="_blank" rel="noopener noreferrer">${esc(source[0])}</a>`:'';
    return chip(t('Culture','Utamaduni')+' · '+place(id))+`<h2>${t(...title)}</h2>`+
      (explain?`<p class="ch-context">${t('Your choice','Umechagua')} · ${t(...[a,b][choice])}</p><p>${t(...outcome)}</p>${use?english(outcome[0],false):''}
        ${reference}${continueButton(t('Back to the story','Endelea'))}`:
        `<p>${t(...question)}</p>${use?english(question[0],false):''}
        <div class="choices">${[a,b].map((opt,i)=>button('notice',t(...opt),i,'option')).join('')}</div>`);
  }
  function exercise(v){
    const {id,skill}=V.task(v),d=V.lesson(id),kind=V.kind(v),i=+V.part(v).split('/')[1];
    const route=v.route ||= V.support(learner,Learning.skills.includes(skill)?skill:
      skill==='scene'?'listen':['culture','pattern'].includes(skill)?'read':'speak');
    v.routes ||= {};v.routes[V.part(v)]=route;
    const use=ks(route),t=(a,b)=>opt(a,b,use);
    const header=chip((kind==='recall'?t('Revisit day ','Rudia siku ya ')+id+' · ':'')+t(steps[skill],kSteps[skill])+' · '+
      t(modeNames[route],route==='immersion'?'Kiswahili':'Kiwango cha kati'));
    if(v.feedback)return feedback(v,d,skill);
    switch(skill){
      case 'scene':return scene(v,d,i,route);
      case 'book':return taxiBook();
      case 'learn':case 'recognise':return wordPlay(v,d,skill==='learn');
      case 'rebuild':return rebuild(v,d,i);
      case 'pattern':return header+pattern(v,d,use);
      case 'culture':{
        if(G.cards[id])return '<div id="ch-notice" tabindex="-1" aria-live="polite">'+discovery(v,d)+'</div>';
        const [name,text,source]=d.culture;
        const names=use?['Rafiki','Bibi au Babu','Mtu mwingine']:guesses;
        const prediction=id===4?`<div class="choices">${names.map((title,k)=>button('guess',title,k,'option')).join('')}</div>
          <div class="ch-tools">${link('advance',t('Keep it a surprise','Ngoja tuone'))}</div>`:continueButton(t('Continue','Endelea'));
        return chip(t('Culture','Utamaduni')+' · '+place(id))+`<h2>${use?d.ke.title:name}</h2><p>${use?d.ke.culture:text}</p>${use?help(v,text):''}
          ${source?`<a class="source" href="${esc(source[1])}" target="_blank" rel="noopener noreferrer">${esc(source[0])}</a>`:''}`+prediction;
      }
      case 'landmark':return header+`<h2>${t('Where should Nia meet her guest?','Nia amsubiri mgeni wapi?')}</h2>
        <p>${t('Choose a line for her invitation. Keep it for day 15.','Chagua sentensi ya mwaliko wake. Utaiona tena siku ya 15.')}</p>
        <div class="choices">${points.map((s,k)=>button('landmark',s,k,'option','lang="sw"')).join('')}</div>`;
      case 'meeting':{
        const old=points[data().landmark];
        return header+`<h2>${t('Check Nia’s invitation','Kagua mwaliko wa Nia')}</h2>
          <p>${old?t('You chose this line on day 13.','Siku ya 13 ulichagua sentensi hii.'):t('Here is the first plan.','Huu ndio mpango wa kwanza.')}</p>`+
          sw(old||D.landmarks.school,true)+speechTools(old||D.landmarks.school,false,true)+
          `<p>${t('The guest needs two details now. Mention both the market and the blue door.','Sasa mgeni anahitaji kujua mambo mawili. Taja soko na mlango wa bluu.')}</p>`+
          continueButton(t('Update the plan','Badili mpango'));
      }
      case 'drink':return header+`<h2>${t('What should Nia pour for you?','Nia akumiminie nini?')}</h2><p>${t('She’ll remember your choice when you host Bibi.','Atakumbuka utakachochagua utakapomkaribisha Bibi.')}</p>
        <div class="choices">${D.drinks.map(([en,word],k)=>button('drink',`<span lang="sw">${word}</span>${use?'':`<small>${en}</small>`}`,k,'option')).join('')}</div>`;
      case 'offer':return header+reply(v,d,route);
      case 'listen':case 'read':{
        const page=V.sceneIndex(v),who=d.scenes[page]?.[0];
        const name=use?who:({Mvuvi:'Fisherman',Muuzaji:'Seller',Kondakta:'Conductor'}[who]||who);
        const intro=page>=0?chip(t('Scene ','Tukio ')+(page+1)+' / '+d.scenes.length+' · '+name):header;
        return intro+choice(v,d,skill,route);
      }
      case 'write':return header+writing(v,d,route);
      case 'message':case 'call':case 'talk':case 'speak':return (['speak','message'].includes(skill)?header:'')+reply(v,d,route);
    }
  }
  function feedback(v,d,skill){
    const {result,answer,choice}=v.feedback,miss=result==='miss',use=ks(v.route),t=(a,b)=>opt(a,b,use);
    if(skill==='drink')return chip(t('Your drink','Kinywaji chako'))+`<h2>${t('Tell Nia your choice','Mwambie Nia ulichochagua')}</h2>`+
      sw(D.drinks[choice][2])+speechTools(D.drinks[choice][2])+continueButton(t('Continue','Endelea'));
    const heading=result==='skip'?(answer===d[skill].options[0]?t('Correct · read instead','Sahihi · Umesoma'):t('Read again','Soma tena')):result==='pass'?t('Sahihi · That’s right','Sahihi!'):miss?t('Try this version','Jaribu hivi'):t('With a little help','Kwa msaada');
    let model,tip;
    if(skill==='pattern'){
      model=d.pattern.sentence.replace('___',d.pattern.correct);tip=d.pattern.why;
    }else if(skill==='write'||skill==='rebuild'){
      const longer=skill==='rebuild'?V.part(v)==='rebuild/1':use;
      const q=longer?d.stretch:d.write;
      model=q.model;tip=(miss?'Compare your words with this example. ':'')+q.hint;
    }else if(skill==='recognise'){
      model=d.first[0];tip=d.first[1];
    }else{
      model=d[skill].sw;tip=d[skill].why;
    }
    const q=d[skill],answerKey=q?.options&&(miss||result==='skip')?(use?d.ke[skill][1]:q.options[0]):null,translated=use&&['listen','read'].includes(skill)?d.ke[skill][q.options.indexOf(answer)+1]:answer;
    const same=translated&&Learning.matches(translated,[model]);
    const variant=!same&&translated&&!miss&&['write','rebuild'].includes(skill)&&!Learning.matches(translated,[d.gap]);
    return chip(heading)+(translated&&!same?`<p class="ch-context">${t('Your answer','Jibu lako')} · ${esc(translated)}</p>`:'')+
      (variant?`<p class="ch-context">${t('Another way to say it','Njia nyingine ya kusema')}</p>`:'')+
      (V.sceneIndex(v)>=0?
        `<p lang="sw" class="line-sw compact">${fullText(model,d.words).replaceAll('data-do="term"','data-do="ch-term"')}</p>`:sw(model,true))+
      speechTools(model,false,true)+(answerKey?`<p><strong>${t('Answer','Jibu')} · ${esc(answerKey)}</strong></p>`:'')+`<p>${use?(skill==='pattern'?d.ke.grammar:G.tip(V.task(v).id,skill,skill==='write'||V.part(v)==='rebuild/1')||tip):tip}</p>`+(use?help(v,tip):'')+
      (miss&&['write','rebuild','recognise'].includes(skill)?link('retry',t('Try again','Jaribu tena')):'')+
      continueButton(reviewing?t('Back to chapter','Rudi kwenye sura'):t('Continue','Endelea'));
  }
  function pause(v){
    const d=V.lesson(v.day),line=V.lastScene(v);
    const title=chip(say('Day ','Siku ')+v.day+' · '+dayTitle(v.day));
    const next=`<p class="up-next">${icon('bookmark')} <span><small>${say('Up next','Ifuatayo')}</small><strong>${v.feedback?say('Your answer · ','Jibu lako · '):''}${say(taskName(v),kSteps[V.task(v).skill])}</strong></span></p>`;
    if(v.pause==='break')return title+
      `<h2>${v.minutes===2?say('One turn complete','Umemaliza zamu moja'):say('Short practice complete','Umemaliza zoezi fupi')}</h2>
      <p>${say('Your place is saved. Keep going to finish this lesson in one sitting, or come back later.','Ulipofika pamehifadhiwa. Unaweza kumaliza somo sasa au kurudi baadaye.')}</p>
      ${next}<div class="ch-tools">${button('resume',say('Continue lesson','Endelea na somo'))}
      ${outline('leave',say('Finish for now','Niishie hapa'))}</div>`;
    const context=line===d.scenes.at(-1)?say(d.recap,d.ke.recap):say(d.start,d.ke.context);
    return title+`<h2>${say('Where we left off','Tulipoishia')}</h2>
      <p>${context}</p>${line?`<div class="ch-recap"><b>${line[0]}</b>${sw(line[1],true)}${english(line[2],false)}${speechTools(line[1],false,true)}</div>`:''}
      ${next}<div class="ch-tools">${button('resume',say('Continue','Endelea'))}${outline('time',say('Change practice','Badili mazoezi'),v.day)}</div>`;
  }
  function finish(){
    const v=closing,n=v.day,d=V.lesson(n),next=n===total?V.next(data()):n+1;
    // One useful return to the actual task, regardless of the number of turns.
    const again=Object.keys(v.results).find(k=>!k.startsWith('recall/')&&v.results[k]==='miss')||
      Object.keys(v.results).find(k=>!k.startsWith('recall/')&&v.results[k]==='assisted');
    const task=again?{...v,index:v.steps.indexOf(again),route:v.routes?.[again]}:null;
    const kind=task&&V.kind(task);
    const model=d.pattern.sentence.replace('___',d.pattern.correct);
    let lines=[model],prompt=say(d.pattern.name,d.ke.topic);
    if(['message','talk','speak'].includes(kind)){
      const q=spoken(task);
      lines=q.lines||[q.model];prompt=say(q.task,q.ke);
    }else if(kind==='write'||kind==='rebuild'){
      const longer=kind==='write'?ks(task.route):again==='rebuild/1';
      const q=longer?d.stretch:d.write;
      lines=[q.model];prompt=say(q.task,longer?d.ke.write:d.ke.topic);
    }else if(kind==='read'||kind==='listen'){
      lines=[d[kind].sw];prompt=say(d[kind].task,d.ke[kind][0]);
    }
    const replay=lines.map(line=>sw(line,true)+speechTools(line,false,true)).join('');
    const practice=again?`<div class="ch-recap">${chip(say('For next time','Kwa mara nyingine'))}<p>${esc(prompt)}</p>
      <details><summary>${say('Compare with the line','Linganisha na mfano')}</summary>${replay}</details></div>`:
      `<div class="ch-recap">${chip(prompt)}${replay}</div>`;
    return bar(dayTitle(n),v.steps.length,v.steps.length,'map',`<span class="ch-done">${icon('check')} 100%</span>`)+frame(n,d.art,
      chip(say('Day ','Siku ')+n+say(' · Complete',' · Umemaliza somo'))+
      `<h2>${say(d.recap,d.ke.recap)}</h2>${practice}
      <div class="ch-next">${chip(say('Up next','Inayofuata'))}
      <div class="ch-tools">${next?button('open',say('Day ','Siku ')+next+' · '+dayTitle(next),next):button('explore',say('Explore stories','Soma hadithi zaidi'))}
      ${goMap(n)}${n===1&&data().called?link('baseline',say('First call','Simu ya kwanza')):''}</div></div>`,true);
  }
  function player(){
    if(shared)return family();
    if(closing)return finish();
    const v=reviewing||active();
    if(!v)return index();
    if(!reviewing&&V.away(v,Date.now())){v.pause='away';persist();}
    const n=V.task(v).id,d=V.lesson(n);
    const sceneNum=V.sceneIndex(v);
    const art=v.pause?V.lastScene(v)?.[3]||todayArt(v.day):sceneNum>=0?sceneArt(n,sceneNum):d.art;
    const name=v.keepGoing?say('Lesson','Somo'):say(formats[v.minutes],{2:'Jibu moja',5:'Fupi',10:'Somo zima',25:'Mwalimu'}[v.minutes]);
    const header=bar(reviewing?say('Revisit · ','Rudia · ')+dayTitle(n):dayTitle(v.day),v.index,v.steps.length,'leave',
      reviewing?'':button('time',icon('plan')+' '+name,v.day,'lesson-pace','aria-label="'+say('Change practice','Badili mazoezi')+'"'));
    const body=v.pause?pause(v):exercise(v);
    const options=reviewing||v.pause==='break'?'':`<div class="ch-tools ch-under">${link('leave',icon('bookmark')+' '+say('Save for later','Hifadhi'))}${link('settings',icon('plan')+' '+say('Support','Msaada'))}${link('quiet',data().quiet?say('Audio first','Sikiliza kwanza'):say('Reading mode','Soma kila mara'))}${goMap(v.day)}</div>`;
    if(!reviewing)persist();
    return header+frame(v.pause?v.day:n,art,body,!!v.pause||(!['scene','culture','drink'].includes(V.kind(v))),n===12&&V.kind(v)==='culture')+options;
  }
  function restore(){
    const v=reviewing||active();
    if(!v||closing||shared||v.pause)return;
    if($('#spoken-answer')){
      Replies.mount(spoken(v),ks(v.route),({ok,fromMic,aided:tried})=>{
        if(!ok){v.model='shown';refresh();return;}
        const aided=!!(tried||v.hint||v.model||v.route==='starter');
        V.score(data(),v,{result:V.kind(v)==='call'?(!fromMic?'typed':aided?'cue':'pass'):aided?'assisted':'pass',typed:!fromMic});
        move(v);
      },!!v.model||v.route==='starter');
    }
    const input=$('#ch-writing textarea');
    if(!input)return;
    input.value=draft(v);
    input.oninput=()=>{draft(v,input.value);v.updated=Date.now();};
    $('#ch-writing').onsubmit=e=>{
      e.preventDefault();
      const answer=input.value.trim();
      if(!answer)return;
      const d=V.lesson(V.task(v).id),hit=V.gradeWriting(d,answer,v.route);
      V.score(data(),v,{answer,result:hit?(v.hint||v.route==='starter'?'assisted':'pass'):'miss'});
      refresh();
    };
  }
  function move(v){
    if(!v)return;
    draft(v,null);
    const type=V.advance(data(),v,Date.now());
    if(reviewing){persist();go(second(v.day)?'mtaani':'karibu');return;}
    if(type==='done')closing=v;
    refresh(false);
    if(!closing&&!v.pause)LessonAudio.next();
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
      case 'map':close();go(second(num||closing?.day)?'mtaani':'karibu');return;
      case 'adapt':
        if(value==='independent')c.adaptiveStart='independent';
        else delete c.adaptiveStart;
        c.mode='auto';c.prefs={};updateSupport();persist();paint();return;
      case 'level':{
        const [mode,n]=value.split('/');
        if(!V.supports.includes(mode))return;
        if(mode==='auto'&&c.mode==='independent')c.adaptiveStart='independent';
        if(mode!=='auto')delete c.adaptiveStart;
        c.mode=mode;c.prefs={};
        updateSupport();
        persist();paint();if(+n)pace(+n);return;
      }
      case 'explore':go('explore');return;
      case 'story':{
        if(el.classList.contains('playing'))return Voices.stop();
        const row=Family.bookFor('book-0004').pages.find(p=>p[0]==='0004-03');
        $('.audio-error').textContent='';
        Voices.play(row[1],null,value==='slow',el,null,()=>{
          $('.audio-error').textContent=say('Couldn’t play this page. Read the passage above.','Soma ukurasa huu. Sauti haipatikani.');
        },{type:'book',url:Family.media(row[0]+'.mp3')});return;
      }
      case 'open':open(num);return;
      case 'settings':Voices.stop();settings();return;
      case 'baseline':Voices.stop();baseline();return;
      case 'time':pace(num);return;
      case 'begin':{
        const [n,minutes]=value.split('/').map(Number);
        close();closing=shared=reviewing=null;
        V.begin(learner,n,minutes,Date.now());
        persist();go('visit');LessonAudio.next();return;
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
        if(shared.day===total&&shared.page===D.days.at(-1).scenes.length){delete c.shared;delete c.sharedPage;}
        persist();go(second(shared.day)?'mtaani':'karibu');return;
      case 'books':go('together');return;
      case 'leave':
        if(!reviewing&&v){v.pause='saved';persist();}
        go(reviewing?(second(v.day)?'mtaani':'karibu'):'nyumbani');return;
      case 'review':{
        const first=V.due(c,Date.now())[0];
        if(!first)return;
        closing=shared=null;
        reviewing={review:true,day:first.id,steps:['recall/'+first.id+'/'+first.skill],index:0,results:{}};
        go('visit');return;
      }
      case 'resume':V.resume(v,Date.now());refresh();LessonAudio.next();return;
      case 'previous':
        if(v.index&&v.steps[v.index-1].startsWith('scene/')){v.index--;delete v.transcript;refresh();}return;
      case 'skip-call':V.skipCall(c,v,Date.now());refresh();return;
      case 'advance':
        if(v.day===4&&V.kind(v)==='culture')delete c.guess;
        move(v);return;
      case 'term':{
        const d=V.lesson(V.task(v).id),row=d.scenes[V.sceneIndex(v)];
        Voices.stop();modal(esc(value),`<p>${esc(d.words[value])}</p>${speechTools(value)}
          <button type="button" class="btn primary" id="ch-card">${say('Add to flashcards','Ongeza kwenye kadi')}</button>`);
        $('#ch-card').onclick=()=>{close();addWord(value,d.words[value],row[1],row[2]);};
        return;
      }
      case 'coach':clue(v);return;
      case 'clue':clue(v,value);return;
      case 'notice':{
        if(V.kind(v)!=='culture'||![0,1].includes(num))return;
        v.discovery=num;v.updated=Date.now();persist();
        const card=$('#ch-notice');
        card.innerHTML=discovery(v,V.lesson(v.day));
        if(typeof Kamusi!=='undefined')Kamusi.words(card,isSw());
        card.focus({preventScroll:true});card.scrollIntoView({block:'nearest'});return;
      }
      case 'hint':v.hint=true;refresh();return;
      case 'english':v.english=true;refresh();return;
      case 'quiet':c.quiet=!c.quiet;refresh();return;
      case 'landmark':
        if(V.kind(v)==='landmark'&&points[num]){V.score(c,v,{result:'choice',choice:num});move(v);}
        return;
      case 'tile-hint':updateBuilder(v,true);return;
      case 'tile':
        if(!v.tiles.includes(num)||v.built.includes(num))return;
        v.built.push(num);updateBuilder(v);return;
      case 'undo':v.built.pop();updateBuilder(v);return;
      case 'assembled':{
        if(v.built.length!==v.tiles.length)return;
        const d=V.lesson(v.day),line=(V.part(v)==='rebuild/1'?d.stretch:d.write).model,bits=line.split(/\s+/);
        const answer=assembled(v,bits);
        const correct=puzzleOrders(v,bits).some(order=>order.every((word,i)=>bits[v.built[i]]===word));
        V.score(c,v,{result:correct?(v.hint?'assisted':'pass'):'miss',answer});refresh();return;
      }
      case 'show':v.transcript=true;refresh();return;
      case 'choose':{
        if(v.feedback||!v.options?.includes(value))return;
        const {id,skill}=V.task(v),d=V.lesson(id);
        if(skill==='listen'&&!v.heard&&!v.transcript)return;
        const right=skill==='recognise'?d.first[1]:skill==='pattern'?d.pattern.correct:d[skill].options[0];
        const skip=skill==='listen'&&v.transcript;
        V.score(c,v,{result:skip?'skip':right===value?(v.hint||skill==='pattern'&&v.route==='starter'?'assisted':'pass'):'miss',answer:value});refresh();return;
      }
      case 'guess':
        if(v.day===4&&V.kind(v)==='culture'&&guesses[num]){c.guess=num;move(v);}
        return;
      case 'drink':V.score(c,v,{result:'choice',choice:num});refresh();return;
      case 'model':v.model='shown';refresh();return;
      case 'skip':V.score(c,v,{result:'skip'});move(v);return;
      case 'pass-example':
        V.score(c,v,{result:V.kind(v)==='call'?'model':'assisted',ungraded:true});move(v);return;
      case 'reveal':V.score(c,v,{result:'assisted'});refresh();return;
      case 'retry':delete v.feedback;v.hint=true;v.built=[];refresh();return;
    }
  }
  function updateSupport(){
    for(const v of [...Object.values(data().visits),reviewing].filter(Boolean)){
      v.extended=V.extended(learner);
      if(!v.feedback){delete v.route;delete v.options;}
      if(!v.review){
        const {updated,pause,keepGoing}=v;
        V.plan(v,v.minutes,updated);
        if(keepGoing){v.keepGoing=true;v.stop=v.steps.length;}
        if(pause)v.pause=pause;
      }
    }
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
  return {isSw,featured,hero,strip,banner,index,progress,available,player,restore,heard,handle,onRoute};
})();
