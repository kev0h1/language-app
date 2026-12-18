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
  const due=(c,now)=>L.due(c,now);
  function support(state,skill) {
    const c=chapter(state);
    const override=c.prefs[skill];
    const manual=override&&override!=='auto'?override:c.mode;
    if(manual && manual!=='auto') return manual;
    const base=['','guided','independent','immersion'][L.level(state)];
    if(state.adaptive===false) return base;
    const history=L.evidence(c,skill).sort((a,b)=>b.due-a.due);
    const recent=history.filter(x=>x.last==='pass');
    if(skill==='speak' && recent.length<2) {
      const first=Object.values(c.opening);
      if((history.some(x=>!x.box)&&L.evidence(c,'listen').some(m=>m.box>0)) || first.includes('cue'))return 'ear';
      if(!history.length && first.includes('model'))return 'guided';
      if(!history.length && base==='guided' && first.filter(r=>r==='pass').length>=3)return 'independent';
    }
    if(history.some(x=>!x.box)) return 'guided';
    if(recent.filter(x=>x.box>=2).length>=2) return 'immersion';
    if(recent.length>=2 && base==='guided') return 'independent';
    return base;
  }
  function sequence(state,n,now) {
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
    steps.push('pattern','culture');
    if(n===6) steps.push('drink');
    if(n===13)steps.push('landmark');
    if(n===15)steps.push('meeting');
    steps.push(...skills);
    // One due exercise from an earlier day. Preserve the original prompt and skill.
    const old=due(c,now).find(t=>+t.id!==n);
    if(old) steps.push('recall/'+old.id+'/'+old.skill);
    return steps;
  }
  function plan(v,time,now) {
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
    delete v.pause;
  }
  function begin(state,n,time,now) {
    const c=chapter(state);
    if(!lesson(n)) return;
    if(current(c)&&c.active!==n) current(c).pause='saved';
    c.active=n;
    const v=c.visits[n] ||= {day:n,steps:sequence(state,n,now),index:0,results:{},updated:now};
    v.extended=['independent','immersion'].includes(support(state,'speak'));
    plan(v,time,now);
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
        if(v.feedback.typed){
          // A typed substitute is useful practice, never proof of speaking.
          c.typed ||= {};
          c.typed[t.id]={last:result,at:now};
        }else if(!v.feedback.ungraded)L.grade(c,t,result,now);
        v.results[step]=result;
      }
    }
    v.index++;
    for(const k of ['feedback','hint','model','heard','transcript','options','draft','route','compared','tiles','built','english','shown','replyMode'])delete v[k];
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
  function lastScene(v) {
    const s=v.steps.slice(0,v.index).reverse().find(k=>k.startsWith('scene/'));
    if(!s)return;
    return lesson(v.day).scenes[+s.split('/')[1]];
  }
  function gradeWriting(d,answer,route) {
    const task=['immersion','independent'].includes(route)?d.stretch:d.write;
    const accepted=[task.model,...task.also,...(['guided','starter'].includes(route)?[d.gap]:[])];
    return L.matches(answer,accepted)||(task===d.stretch&&replies.matches(answer,task.model));
  }
  return {chapter,lesson,part,kind,task,support,supports,times,current,next,due,begin,plan,advance,skipCall,
    score,away,lastScene,gradeWriting};
})(typeof module!=='undefined'?require('./nyumbani.js'):Nyumbani,typeof module!=='undefined'?require('./learning.js'):Learning,typeof module!=='undefined'?require('./replies.js'):Replies);
if(typeof module!=='undefined')module.exports=Visits;
