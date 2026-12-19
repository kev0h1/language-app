// Chapter progress is separate from individual stories. Neither interrupts the other.
// The ordered activities are persisted so a return never repeats a completed turn.
const Visits = ((course,L,replies)=>{
  const supports=['auto','starter','guided','ear','independent','immersion'];
  const times=[2,5,10,25];
  const chapter=state=>state.nyumbani ||= {active:0,visits:{},finished:{},memory:{},prefs:{},opening:{}};
  const lesson=n=>course.days[n-1];
  const part=visit=>visit.steps[visit.index];
  const kind=visit=>part(visit)?.split('/')[0]||'done';
  const current=c=>c.visits[c.active];
  const next=c=>current(c)?.day || course.days.findIndex((_,i)=>!c.finished[i+1])+1;
  const due=(c,now)=>L.due(c,now).filter(t=>
    !(c.deferred?.[L.key(t)]>now) && !(c.quiet && t.skill==='listen'));
  // Only the latest attempt per distinct task counts. Sort by when it happened,
  // not when the next review falls due (which favours long streaks).
  function guidance(state,skill,now=Date.now()) {
    const c=chapter(state),override=c.prefs[skill];
    const manual=override&&override!=='auto'?override:c.mode;
    const plan=L.level(state);
    const base=['','guided','independent','immersion'][state.adaptive!==false&&c.adaptiveStart==='independent'?Math.max(2,plan):plan]||'guided';
    const history=L.evidence(c,skill).sort((a,b)=>L.attemptedAt(b)-L.attemptedAt(a));
    const recent=history.slice(0,3),passes=recent.filter(r=>r.last==='pass');
    const retained=passes.filter(r=>r.box>=2).length;
    const next=history.map(r=>Math.max(r.due,c.deferred?.[L.key(r)]||0)).sort((a,b)=>a-b)[0];
    const info=(mode,reason)=>({mode,reason,attempted:recent.length,passes:passes.length,retained,
      next,ready:next!==undefined&&next<=now});
    if(manual && manual!=='auto')return info(manual,'manual');
    if(state.adaptive===false)return info(base,'fixed');
    if(passes.length>=2){
      if(retained>=2)return info('immersion','retained');
      return info(base==='guided'?'independent':base,'practice');
    }
    if(skill==='speak'){
      const first=Object.values(c.opening);
      if((recent[0]?.box===0&&L.evidence(c,'listen').some(m=>m.box>0)) ||
        (!recent.length&&first.includes('cue')))return info('ear','cue');
      if(!recent.length&&first.includes('model'))return info('guided','model');
      if(!recent.length&&base==='guided'&&first.filter(r=>r==='pass').length>=3)return info('independent','call');
    }
    if(recent.filter(r=>!r.box).length>=2)return info('guided','help');
    return info(base,recent.length?'learning':c.adaptiveStart==='independent'?'intermediate':'start');
  }
  const support=(state,skill)=>guidance(state,skill).mode;
  function extended(state){
    return ['speak','read'].some(k=>['independent','immersion'].includes(support(state,k)))&&
      support(state,'speak')!=='starter';
  }
  function sequence(state,n,time,now) {
    const c=chapter(state);
    const steps=lesson(n).scenes.map((_,i)=>'scene/'+i);
    const starter=support(state,'read')==='starter';
    if(n===1 && !c.called&&!starter) steps.unshift(...course.call.map((_,i)=>'call/'+i));
    // Say it before hearing it on the spoon day. Host before hearing the changed order.
    if(n===7) steps.unshift('speak');
    if(n===8) steps.push('speak','offer','listen');
    if(lesson(n).page)steps.unshift('book');
    if(starter)steps.unshift('learn','recognise');
    const first=state.focus!=='auto'?state.focus:state.suggestedSkill;
    const order=L.order({...c,focus:first||'auto'});
    const skills=order.filter(s=>!steps.includes(s));
    // When the next *line* is the question, let it do both jobs. Preserve
    // the first scene's setting and keep the slower modelling pass for starters.
    if(n>=9&&!starter){
      for(const key of ['listen','read']){
        const i=lesson(n).scenes.findIndex(row=>row[1]===lesson(n)[key].sw);
        const at=steps.indexOf('scene/'+i);
        if(i>0&&at>=0&&skills.includes(key)){
          steps[at]=key;
          skills.splice(skills.indexOf(key),1);
        }
      }
    }
    if(n===12&&steps.includes('read'))steps.splice(steps.indexOf('read'),0,'culture');
    else if(n!==4)steps.push('culture');
    steps.push('pattern');
    if(n===4)steps.push('culture');
    if(n===6) steps.push('drink');
    if(n===13)steps.push('landmark');
    if(n===15)steps.push('meeting');
    steps.push(...skills);
    // Full visits can start with a single due prompt. A short visit must
    // reach the lesson the learner actually picked.
    const old=due(c,now).find(t=>+t.id!==n);
    if(old&&time>=10&&!starter)steps.unshift('recall/'+old.id+'/'+old.skill);
    return steps;
  }
  // Avoid asking for a sentence immediately after showing or building it.
  // Move only the independent skill prompts and the two puzzles. Preserve
  // story events, learned preferences, dialogue order and all saved visits.
  function spaceTasks(state,v){
    const d=lesson(v.day);
    const turns=course.talk[v.day-1];
    const models={
      pattern:d.pattern.sentence.replace('___',d.pattern.correct),
      listen:d.listen.sw,read:d.read.sw,
      speak:support(state,'speak')==='immersion'&&v.day!==8?d.stretch.model:d.speak.model,
      write:['independent','immersion'].includes(support(state,'write'))?d.stretch.model:d.write.model,
      'rebuild/0':d.write.model,'rebuild/1':d.stretch.model
    };
    turns.forEach((row,i)=>models['talk/'+i]=row[2]);
    if(v.day===12){
      const guide=typeof module!=='undefined'?require('./coach'):Coach;
      turns.forEach((_,i)=>models['talk/'+i]=guide.lamu(i,d).model);
    }
    if(v.day===13){
      models['talk/1']='Mlango uko kushoto.';
      models['talk/3']='Pita soko, kisha geuka kulia.';
    }
    const start=v.steps.findLastIndex(step=>['pattern','landmark','meeting','culture','drink'].includes(step))+1;
    const rest=v.steps.slice(start);
    const end=rest.findIndex(step=>!L.skills.includes(step));
    const core=rest.slice(0,end<0?rest.length:end);
    const extra=rest.slice(core.length);
    const cost=order=>{
      let score=0;
      const lines=[models[v.steps[start-1]],...order.map(step=>models[step])];
      for(let i=1;i<lines.length;i++){
        if(!lines[i])continue;
        if(lines[i]===lines[i-1])score+=100;
        if(lines[i]===lines[i-2])score+=4;
      }
      return score;
    };
    let best=rest,min=cost(rest);
    function tryOrder(prefix,pending){
      if(pending.length){
        pending.forEach((step,i)=>tryOrder([...prefix,step],pending.filter((_,j)=>i!==j)));
        return;
      }
      const order=[...prefix,...extra];
      const consider=(list,penalty=0)=>{
        const score=cost(list)+penalty;
        if(score<min){min=score;best=list;}
      };
      consider(order);
      if(min<100||!order.includes('rebuild/1'))return;
      // Place puzzles between skills or after the conversation. Never
      // insert a word game between one speaker's question and the reply.
      const exchanges=extra.filter(k=>k.startsWith('talk/'));
      const wrap=extra.filter(k=>k==='message');
      const slots=[...prefix,exchanges];
      for(let a=0;a<=slots.length;a++)for(let b=0;b<=slots.length;b++){
        if(a===b)continue;
        const placed=slots.flatMap((item,i)=>[...(a===i?['rebuild/0']:b===i?['rebuild/1']:[]),item]);
        if(a===slots.length)placed.push('rebuild/0');
        if(b===slots.length)placed.push('rebuild/1');
        consider([...placed.flat(),...wrap],a<b?1:2);
      }
    }
    tryOrder([],core);
    v.steps.splice(start,rest.length,...best);
  }
  function plan(v,time,now,initialState) {
    const steps=v.steps;
    v.minutes=times.includes(time)?time:10;
    // Lengths are internal formats retained for saved v9 visits. A longer
    // visit adds work to the end. Shortening never throws away an answer.
    if(v.minutes===25||(v.minutes===10&&v.extended)){
      const workshop=v.minutes===25;
      const include=s=>{if(!steps.includes(s))steps.push(s);};
      if(workshop)include('rebuild/0');
      for(let turn of (workshop?[0,1,2,3,4]:[0,1,2]))include('talk/'+turn);
      if(workshop)include('rebuild/1');
      if(v.extended&&lesson(v.day).message)include('message');
    }
    if(initialState)spaceTasks(initialState,v);
    const remain=steps.slice(v.index+Number(!!v.feedback));
    const base=steps.length-remain.length;
    // Short visits stop after a reply, longer ones include the story and two skills.
    const stop=remain.findIndex((s,i)=>{
      if(v.minutes===2) return s==='offer'||s==='message'||s==='recognise'||s.startsWith('rebuild/')||s==='pattern'||s.startsWith('call/')||L.skills.includes(s)||s.startsWith('talk/')||s.startsWith('recall/');
      if(v.minutes===5) return remain.slice(0,i+1).filter(x=>L.skills.includes(x)||x.startsWith('talk/')||x.startsWith('recall/')).length>=2;
      return false;
    });
    v.stop=stop<0?steps.length:base+stop+1;
    v.updated=now;
    delete v.keepGoing;
    delete v.pause;
  }
  function resume(v,now){
    // A checkpoint is an invitation to finish here, never a recurring timer.
    // Continue runs to the end unless the learner requests another short visit.
    if(v.pause==='break'||v.index>=v.stop||v.keepGoing){
      v.keepGoing=true;
      v.stop=v.steps.length;
    }
    v.updated=now;
    delete v.pause;
  }
  function begin(state,n,time,now) {
    const c=chapter(state);
    if(!lesson(n)) return;
    if(current(c)&&c.active!==n) current(c).pause='saved';
    c.active=n;
    const fresh=!c.visits[n];
    const v=c.visits[n] ||= {day:n,arc:2,flow:12,steps:sequence(state,n,time,now),index:0,results:{},updated:now};
    v.extended=extended(state);
    plan(v,time,now,fresh?state:null);
    return v;
  }
  function task(v) {
    const [key,id,skill]=part(v).split('/');
    return {id:key==='recall'?+id:v.day,skill:key==='recall'?skill:key};
  }
  function score(c,v,result) {
    if(v.feedback) return;
    v.feedback=result;
  }
  function advance(c,v,now) {
    if(!part(v)||v.pause) return;
    const step=part(v), type=kind(v), i=step.split('/')[1];
    if(!['scene','culture','learn','book','meeting'].includes(type)&&!v.feedback) return;
    if(v.feedback) {
      const {result}=v.feedback;
      const t=task(v);
      if(type==='call') {
        c.opening[i]=result;
        if(+i===course.call.length-1)c.called=true;
      } else if(type==='drink') c.drink=v.feedback.choice;
      else if(type==='landmark')c.landmark=v.feedback.choice;
      else if(type==='message'||type==='talk')v.results[step]=result;
      else if(L.skills.includes(t.skill)||t.skill==='pattern') {
        // A reader or typist can leave a due audio task for later. It should
        // neither monopolise the next review nor give unearned credit.
        if(type==='recall'&&(v.feedback.typed||v.feedback.ungraded||result==='skip')){
          c.deferred ||= {};
          c.deferred[L.key(t)]=now+864e5;
        }else if(c.deferred)delete c.deferred[L.key(t)];
        if(v.feedback.typed){
          // A typed substitute is useful practice, never proof of speaking.
          c.typed ||= {};
          c.typed[t.id]={last:result,at:now};
        }else if(!v.feedback.ungraded)L.grade(c,t,result,now);
        v.results[step]=result;
      }
    }
    v.index++;
    for(const k of ['feedback','coach','discovery','hint','model','heard','transcript','options','draft','route','compared','tiles','built','english','shown','replyMode'])delete v[k];
    v.updated=now;
    if(!part(v)) {
      if(v.review)return 'done';
      c.finished[v.day]=now;
      delete c.visits[v.day];
      c.active=Object.values(c.visits).sort((a,b)=>b.updated-a.updated)[0]?.day||0;
      return 'done';
    }
    if(v.index===v.stop)v.pause='break';
    return kind(v);
  }
  function skipCall(c,v,now) {
    if(kind(v)!=='call')return;
    c.called=true;
    while(kind(v)==='call'){score(c,v,{result:'skip'});v.stop=v.steps.length;advance(c,v,now);}
    plan(v,v.minutes,now);
  }
  function away(v,now) {
    return v && !v.pause && now-v.updated>=30*60000;
  }
  function sceneIndex(v,step=part(v)){
    if(step?.startsWith('scene/'))return +step.split('/')[1];
    if(v.arc!==2||v.day<9||!['listen','read'].includes(step))return -1;
    const d=lesson(v.day),i=d.scenes.findIndex(row=>row[1]===d[step].sw);
    return i>0&&!v.steps.includes('scene/'+i)?i:-1;
  }
  function lastScene(v) {
    for(let i=v.index-1;i>=0;i--){
      const j=sceneIndex(v,v.steps[i]);
      if(j>=0)return lesson(v.day).scenes[j];
    }
  }
  function gradeWriting(d,answer,route) {
    const task=['immersion','independent'].includes(route)?d.stretch:d.write;
    const accepted=[task.model,...task.also,...(['guided','starter'].includes(route)?[d.gap]:[])];
    return L.matches(answer,accepted)||((task===d.stretch||d===lesson(13))&&replies.matches(answer,task.model));
  }
  return {chapter,lesson,part,kind,task,support,guidance,extended,supports,times,current,next,due,begin,plan,resume,advance,skipCall,
    score,away,lastScene,sceneIndex,gradeWriting};
})(typeof module!=='undefined'?require('./nyumbani.js'):Nyumbani,typeof module!=='undefined'?require('./learning.js'):Learning,typeof module!=='undefined'?require('./replies.js'):Replies);
if(typeof module!=='undefined')module.exports=Visits;
