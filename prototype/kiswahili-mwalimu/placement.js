// Six low-stakes samples. Responses are held only while this dialog is open.
const Placement = (() => {
  const items = [
    {skill:'read', id:'isukuti', question:'Who is singing?', answers:['The children','The parents','Everyone']},
    {skill:'listen', id:'matatu', question:'How much is the fare?', answers:['80 shillings','18 shillings','8 shillings']},
    {skill:'write', question:'Complete “We planted a tree yesterday.” Use the past tense of kupanda.',
      end:'mti jana.', answer:'Tulipanda'},
    {skill:'read', id:'kaya', question:'Why didn’t the group take photos?',
      answers:['They hadn’t been given permission','They had forgotten the camera','They were waiting for the light']},
    {skill:'listen', id:'fort', question:'Why was the fort built?', answers:['To protect the harbour','To build a school','To guard a forest']},
    {skill:'speak', id:'matatu', question:'You’re on a matatu. Politely ask the conductor to drop you off at the market.'}
  ];
  const support = ['','Short answers and English alongside the dialogue.','Full sentences with English a tap away.','Kiswahili prompts and new situations to try.'];
  function assess(attempts) {
    const answered = attempts.filter(a=>a.score != null);
    const skills = [...new Set(answered.map(a=>a.skill))];
    const results = skills.map(skill=>{
      const group = answered.filter(a=>a.skill === skill);
      return {skill, score:group.reduce((n,a)=>n+a.score,0)/group.length};
    });
    const mean = results.reduce((n,a)=>n+a.score,0)/Math.max(results.length,1);
    const practice = results.sort((a,b)=>a.score-b.score)[0];
    // A single strong skill or one speaking result cannot place someone alone.
    const enough = answered.length >= 3 && skills.length >= 2;
    const productive = results.some(r=>['speak','write'].includes(r.skill) && r.score===1);
    const stretch = enough && answered.length >= 5 && productive && mean >= .85;
    return {level:!enough ? null : stretch ? 3 : mean >= .55 ? 2 : 1,
      total:answered.length, focus:practice?.score < 1 ? practice.skill : null};
  }
  function begin() {
    Voices.stop();
    const responses = [];
    function next(score,substitute=false) {
      Voices.stop();
      responses.push({skill:items[responses.length].skill,score,substitute});
      if (responses.length === items.length) return result(responses);
      step();
    }
    function step() {
      const item = items[responses.length];
      const story = item.id && byId(item.id);
      const listen = item.skill === 'listen';
      let prompt = '';
      if (item.answers) {
        prompt = listen ? speechTools(story.pages[story.listen[0]][1],true)+
          `<button id="placement-read" class="link">Read instead</button><p id="placement-text" lang="sw" class="line-sw compact" hidden>${esc(story.pages[story.listen[0]][1])}</p>
          <p id="placement-support" class="small muted" hidden>This will be practice only. It won’t affect your listening level.</p>` :
          `<p lang="sw" class="line-sw">${story.read[0]}</p>`;
        prompt += `<p>${item.question}</p><div class="stack">${shuffle(item.answers.slice()).map(choice=>
          `<button class="option" data-score="${Number(choice===item.answers[0])}" ${listen?'disabled':''}>${choice}</button>`).join('')}</div>`;
      } else if (item.skill === 'write') {
        prompt = `<form class="stack"><label for="try-word">${item.question}</label>
          <div class="finish-phrase" lang="sw"><input id="try-word" type="text" required maxlength="40" autocomplete="off" spellcheck="false" placeholder="…"> ${item.end}</div>
          <button class="btn primary">Check word</button></form>`;
      } else {
        prompt = `<p>${item.question}</p>${Replies.widget()}
          <p class="small muted">Use the keyboard for practice. Only an unedited spoken answer counts towards speaking.</p>`;
      }
      modal('Find my starting point',`<div id="placement" class="stack">
        <span class="category">${labels[item.skill]} · ${responses.length+1} of ${items.length}</span>
        ${responses.length===0?'<p class="small muted">Skip any prompt. Your plan only changes if you choose to save it.</p>':''}
        ${prompt}
        <div class="controls">${item.skill==='speak'?'':'<button class="link" data-score="0">I’m not sure</button>'}<button class="link" id="skip-item">Skip this one</button></div></div>`);
      const panel=$('#placement');
      let reading=false;
      panel.querySelectorAll('[data-score]').forEach(el=>el.onclick=()=>next(reading?null:+el.dataset.score,reading));
      $('#skip-item').onclick=()=>next(null);
      if (listen) {
        $('#placement-read').onclick=()=>{
          reading=true;
          $('#placement-read').hidden=true;
          $('#placement-text').hidden=$('#placement-support').hidden=false;
          panel.querySelectorAll('.option').forEach(el=>el.disabled=false);
        };
        if(learner.nyumbani?.quiet)$('#placement-read').click();
        const listenButtons=panel.querySelectorAll('[data-do="play"],[data-do="slow"]');
        listenButtons.forEach(button=>button.onclick=e=>{
          e.stopPropagation();
          if (button.classList.contains('playing')) return Voices.stop();
          const status = panel.querySelector('.audio-error');
          status.textContent = '';
          Voices.play(button.dataset.value,courseVoice(),button.dataset.do==='slow',button,()=>{
            panel.querySelectorAll('.option').forEach(el=>el.disabled=false);
          },()=>{status.textContent='Read instead, try again or skip this prompt.';});
        });
        if (panel.querySelector('.missing')) $('#skip-item').focus();
      }
      if (item.skill==='write') {
        panel.querySelector('form').onsubmit=e=>{
          e.preventDefault();
          const word = $('#try-word').value.trim();
          if (!word) return;
          next(Number(Learning.matches(word,[item.answer,item.answer+' '+item.end])));
        };
      }
      if (item.skill==='speak') Replies.mount({model:story.say[1]},false,({ok,fromMic,aided})=>{
        if(ok)return next(fromMic?Number(!aided):null,!fromMic);
        modal('One way to ask',`<div class="stack"><p lang="sw" class="line-sw">${story.say[1]}</p>${speechTools(story.say[1],true)}
          <p>${esc(story.say[2])}</p><button class="btn primary" id="show-results">See my starting point</button></div>`);
        $('#show-results').onclick=()=>next(fromMic?0:null,!fromMic);
      });
    }
    step();
  }
  function result(responses) {
    const advice = assess(responses);
    const suggested = advice.level || Learning.level(learner);
    const focus = learner.focus==='auto' ? advice.focus : null;
    const canAdapt = Learning.level({...learner,adaptive:true,level:1}) <= suggested;
    modal(advice.level?'Your starting point':'Choose a starting point',`<form class="stack" id="starting-point">
      <p>${advice.level?`We suggest <strong>${levels[suggested]}</strong> based on ${advice.total} of 6 prompts.${focus?' Try '+labels[focus].toLowerCase()+' first.':''}`:'Try at least three prompts across two skills for a suggestion. You can also pick a level yourself.'}</p>
      <details><summary>What you tried</summary>${items.map((item,i)=>{
        const score = responses[i].score;
        const answer = item.answers?.[0] || item.answer || byId(item.id).say[1];
        return `<p class="small"><b>${labels[item.skill]} · ${responses[i].substitute?'Practice only':score==null?'Skipped':score?'Matched':'Try again'}</b><br>${item.question} ${score==null&&!responses[i].substitute?'':`<strong>${answer}</strong>`}</p>`;
      }).join('')}</details>
      <label>Starting support<select id="start-level">${levelOptions(suggested)}</select></label>
      <label class="check"><input type="checkbox" id="start-adapt" ${canAdapt && learner.adaptive!==false?'checked':''}> Adapt support as I practise</label>
      <div id="suggested-story" aria-live="polite"></div>
      <span class="muted small">Choose Adaptive on the chapter map to follow this plan. You can still open any day. ${learner.session?'Your current session stays saved.':''}</span>
      <button class="btn primary">Use this plan</button>
      <div class="controls"><button type="button" class="link" data-do="check-level">Try again</button><button type="button" class="link" data-do="close">Keep my plan</button></div>
    </form>`);
    const selection = () => ({level:+$('#start-level').value,adaptive:$('#start-adapt').checked});
    function preview() {
      const state = {...learner,...selection()};
      const story = Learning.recommend(state, STORIES);
      const level = Learning.level(state);
      $('#suggested-story').innerHTML=`<div class="suggestion">${artwork(story.id)}
        <span><small class="category">${levels[level]}</small><strong>${story.title}</strong>${support[level]}</span></div>`;
    }
    $('#start-level').onchange = () => {
      if (Learning.level({...learner,level:1,adaptive:true}) > +$('#start-level').value) $('#start-adapt').checked=false;
      preview();
    };
    $('#start-adapt').onchange = preview;
    preview();
    $('#starting-point').onsubmit=e=>{
      e.preventDefault();
      Object.assign(learner,selection(),{planChosen:true,suggestedSkill:advice.level?focus:null});
      persist();
      $('#panel').close();
      go('nyumbani');
    };
  }
  return {assess,begin,items};
})();
if (typeof module !== 'undefined') module.exports = Placement;
