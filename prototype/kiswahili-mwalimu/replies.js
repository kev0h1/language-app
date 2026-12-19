// A short utterance is an answer to a specific question. Match words, never grade
// the sound of a learner’s accent. A transcript only lives in the current form.
const Replies=(()=>{
  const norm=s=>String(s||'').normalize('NFC').toLowerCase().replace(/[’']/g,'')
    .replace(/[^\p{L}\p{N}]+/gu,' ').trim().replace(/\b80\b/g,'themanini').replace(/\b20\b/g,'ishirini')
    .replace(/\b100\b/g,'mia moja').replace(/\b2\b/g,'mbili').replace(/\b1\b/g,'moja');
  const plain=s=>norm(s).replace(/\b(tafadhali|asante|samahani)\b/g,' ').replace(/\s+/g,' ').trim();
  const accepted=[
    [/^niko nyumbani$/, /^(?:mimi )?niko (nyumbani|shuleni|sokoni|kazini|hapa|mjini|sebuleni|nairobi|lamu|mombasa)$/],
    [/^ninaitwa amani$/, /^(?:mimi )?(?:ninaitwa|naitwa|jina langu ni) [\p{L}]+(?: [\p{L}]+)?$/u],
    [/^ninapenda kunywa chai$/, /^(?:mimi )?(?:ni)?napenda (?:kunywa )?(?:chai|maji|kahawa|maziwa|juisi)(?: ya (maziwa|tangawizi))?$/],
    [/^jana nilicheza mpira$/, /^(?:jana )?nili(?:cheza mpira|soma|pika|fanya kazi|enda (?:sokoni|kazini|shuleni)|panda matatu|lala)(?: jana)?$/],
    [/^tutacheza sebuleni$/, /^(?:mvua ikinyesha )?tutacheza (?:nyumbani|ndani|sebuleni)$/],
    [/^karibu bibi utakunywa chai$/, /^karibu(?: bibi)? (?:utakunywa|ungependa|unataka) (?:kunywa )?chai$/],
    [/^karibu unapenda chai gani$/, /^karibu(?: bibi)? (?:unapenda|ungependa|unataka) (?:kunywa )?chai (?:ya aina )?gani$/],
    [/^ni shilingi themanini$/, /^(?:nauli )?(?:ni )?(?:shilingi )?themanini$/],
    [/^utashuka wapi$/, /^(?:wewe )?utashuka wapi$/],
    [/^nitashuka sokoni$/, /^(?:mimi )?nitashuka (?:pale )?sokoni$/],
    [/^nishushe sokoni$/, /^(?:naomba )?(?:uni|ni)shushe (?:pale )?sokoni$/],
    [/^bibi utakunywa maji$/, /^(?:bibi )?(?:utakunywa|ungependa|unataka) (?:kunywa )?maji(?: bibi)?$/],
    [/^huyu ni baba yangu yuko sebuleni$/, /^(?:huyu ni |huyu ndiye )(?:baba yangu|baba|kipa(?: wetu)?)(?: na)? (?:yuko|ako) (?:sebuleni|nyumbani|hapa|uwanjani)$/],
    [/^baba mvua ikinyesha tutacheza wapi$/, /^(?:baba )?(?:mvua ikinyesha tutacheza wapi|tutacheza wapi mvua ikinyesha)$/],
    [/^ninaitwa amani uko wapi leo$/, /^(?:mimi )?(?:ninaitwa|naitwa|jina langu ni) [\p{L}]+(?: [\p{L}]+)? (?:na )?(?:wewe |nia )?uko wapi(?: leo)?$/u],
    [/^karibu bibi utakunywa chai au maji$/, /^karibu(?: bibi)? (?:utakunywa|ungependa|unataka) (?:kunywa )?(?:chai au maji|maji au chai)$/],
    [/^basi nipe embe moja ni shilingi ngapi$/, /^(?:basi )?(?:nipe|naomba|niletee|ningependa|ninataka|nataka) (?:lile )?embe moja(?: tu)? (?:bei (?:yake )?ni (?:ngapi|gani)|(?:ni )?(?:shilingi )?ngapi|linauzwa (?:shilingi )?ngapi)$/],
    [/^ninataka maembe matatu ni shilingi ngapi$/, /^(?:nipe|naomba|ningependa|niletee|ninataka|nataka) maembe matatu (?:bei (?:yake )?ni (?:ngapi|gani)|(?:ni )?(?:shilingi )?ngapi)$/],
    [/^umesema shilingi themanini sivyo$/, /^umesema (?:ni )?(?:shilingi )?themanini(?: sivyo| au siyo| si ndiyo)?$/],
    [/^nirudishie shilingi ishirini$/, /^(?:naomba )?(?:nirudishie|unirudishie|nipe|naomba) (?:chenji (?:ya )?)?shilingi ishirini$/],
    [/^mlango wa katikati ni wa babu$/, /^(?:na )?(?:(?:ule )?(?:mlango )?wa katikati (?:ni|ndio|ndiyo) wa babu|mlango wa babu (?:ni|ndio|ndiyo) (?:ule )?wa katikati)$/],
    [/^mlango uko wapi$/, /^(?:je )?(?:mlango(?: wa babu)? (?:u(?:ko|po) )?wapi|(?:uko|upo) wapi mlango(?: wa babu)?)$/],
    [/^geuka kushoto hapa$/, /^(?:hapa )?(?:u?geuk[ae]|pinda) (?:upande wa )?kushoto(?: hapa)?$/],
    [/^milango mitatu iko kushoto$/, /^(?:milango mitatu (?:iko|ipo) (?:upande wa )?kushoto|(?:huko )?kushoto (?:kuna|iko|ipo) milango mitatu|kuna milango mitatu (?:upande wa )?kushoto)$/],
    [/^ninaona milango mitatu yenye maua$/, /^(?:mimi )?(?:ninaona|naona|nimeona|kuna) milango mitatu(?: yenye maua)?$/],
    [/^si wa kwanza mlango wa babu ni ule wa katikati$/, /^(?:(?:mlango wa babu )?(?:si|sio|siyo) (?:ule )?(?:mlango )?wa kwanza) (?:(?:bali |ni )?(?:ule )?(?:mlango )?wa katikati(?: ni wa babu)?|mlango wa babu ni (?:ule )?wa katikati)$/],
    [/^pita hapa kisha ugeuke kushoto tafuta mlango wa mbao wenye maua$/, /^(?:pita hapa )?(?:kisha )?(?:u?geuk[ae]|pinda) (?:upande wa )?kushoto(?: hapa)? (?:kisha |na )?(?:u?tafut[ae]|utaona|angalia) mlango (?:wa mbao )?wenye (?:nakshi za )?maua$/],
    [/^mlango uko kushoto$/, /^(?:(?:mlango(?: wa bluu)? )?u(?:ko|po) )?(?:upande wa )?kushoto(?: kwako)?$/],
    [/^geuka kulia mlango wa bluu uko kushoto$/, /^(?:pinda|geuka) (?:upande wa )?kulia (?:kisha )?(?:mlango wa bluu uko|utaona mlango wa bluu) (?:upande wa )?kushoto(?: kwako)?$/],
    [/^kwanza pita soko kisha geuka kushoto$/, /^(?:kwanza pita soko|pita soko(?: kwanza)?|ukipita soko) (?:kisha |halafu )?(?:u?geuk[ae]|pinda) (?:upande wa )?kushoto$/],
    [/^pita soko kisha geuka kulia$/, /^(?:kwanza pita soko|pita soko(?: kwanza)?|ukipita soko) (?:kisha |halafu )?(?:u?geuk[ae]|pinda) kulia$/],
    [/^nitakusubiri sokoni karibu na mlango wa bluu$/, /^(?:mimi )?nitaku(?:subiri|ngojea) (?:sokoni karibu na mlango wa bluu|karibu na mlango wa bluu sokoni)$/],
    [/^tukutane sokoni badala ya shuleni$/, /^(?:tukutane|tutakutana) (?:sokoni badala ya shuleni|sokoni si shuleni)$/],
    [/^ngombe alilipa kwanza$/, /^(?:ni )?ngombe (?:ndiye )?(?:alilipa|aliyelipa)(?: nauli(?: yake)?)? kwanza$/]
  ];
  function matches(input,model){
    const a=plain(input),m=plain(model);
    if(!a||!m)return false;
    if(a===m)return true;
    const offer=m.match(/^bibi utakunywa chai ya (maziwa|tangawizi)$/);
    if(offer)return new RegExp('^(?:bibi )?(?:utakunywa|ungependa|unataka) (?:kunywa )?chai ya '+offer[1]+'(?: bibi)?$').test(a);
    const order=m.match(/^(?:nipe|niletee|leta|ninataka|naomba) (vikombe viwili|vijiko viwili|maembe mawili)$/);
    if(order)return ['nipe','niletee','leta','ninataka','nataka','naomba','ningependa','naomba uniletee','naomba unipe'].some(v=>a===v+' '+order[1]);
    const fare=m.match(/^nauli ya kwenda (mjini|sokoni) ni shilingi ngapi$/);
    if(fare)return new RegExp('^nauli (?:ya )?(?:kwenda )?'+fare[1]+' (?:ni )?(?:shilingi )?ngapi$').test(a);
    return accepted.some(([q,r])=>q.test(m)&&r?.test(a));
  }
  function check(input,target,sw=false) {
    const a=plain(input),m=plain(target.model);
    const say=(en,ks)=>sw?ks:en;
    if(!a)return {ok:false,tip:say('Try a few words in Kiswahili.','Jaribu kusema maneno machache.')};
    if([target.model,...target.also||[]].some(s=>matches(input,s)))return {ok:true,tip:say('That fits this exchange.','Jibu lako linafaa hapa.')};
    if((m.includes('mlango wa bluu uko')||m==='mlango uko kushoto')&&/\bmlango wa (blue|bluu) (?:huko|ukoo)\b/.test(a))return {ok:false,
      tip:say('Check the transcript near “mlango wa bluu uko”. Bluu means blue. Uko tells us where the door is. Finish with the side.','Kagua maneno “mlango wa bluu uko”. Uko huonyesha mahali ulipo mlango. Malizia kwa kutaja upande.')};
    if(m.includes('milango mitatu')&&a.includes('milango')&&!/\bmitatu\b/.test(a))return {ok:false,
      tip:say('Three doors have flowers. Pair milango with mitatu.','Kuna milango mitatu yenye maua. Tumia mitatu pamoja na milango.')};
    if(m.includes('wa katikati')&&/\bwa (kwanza|mwisho)\b/.test(a)&&!m.startsWith('si wa kwanza'))return {ok:false,
      tip:say('Grandpa’s door is between the others. Try wa katikati.','Mlango wa Babu uko kati ya ile mingine miwili. Jaribu wa katikati.')};
    if(m.includes('kushoto')&&!m.includes('kulia')&&a.includes('kulia'))return {ok:false,
      tip:say('The turn is left here. Try kushoto.','Hapa unageuka kushoto. Kulia ni upande mwingine.')};
    if(target.lines?.length===2){
      const [first,second]=target.lines,words=a.split(' ');
      let found=false;
      for(let i=1;i<words.length;i++){
        if(!matches(words.slice(0,i).join(' '),first))continue;
        if(matches(words.slice(i).join(' '),second))return {ok:true,tip:say('Both parts of the message came through.','Umetaja mambo yote mawili.')};
        found=true;
      }
      if(found){
        if(m.includes('milango mitatu'))return {ok:false,tip:say('You have the count. Add which door belongs to Grandpa.','Idadi ni sahihi. Ongeza mlango ulio wa Babu.')};
        return {ok:false,tip:say('The first part works. Check what the person needs to hear next.','Sehemu ya kwanza ni sahihi. Angalia kinachofuata.')};
      }
      if(matches(a,first)||matches(a,second))return {ok:false,tip:say('Include both parts of the message in one reply.','Unganisha sehemu zote mbili katika jibu moja.')};
    }
    const two=m.match(/\b(vikombe|vijiko|maembe|watu) (viwili|mawili|wawili)\b/);
    if(two&&a.includes(two[1])&&!a.includes(two[2]))return {ok:false,tip:say(
      'For two, use “'+two[0]+'”. Match the number to the noun.',
      'Sema “'+two[0]+'”. Linganisha idadi na ngeli.')};
    if(m.includes('nishushe')&&a.includes('nitashuka')&&!a.includes('nishushe'))return {ok:false,tip:say(
      'Nitashuka states a plan. Ask the conductor directly with nishushe.',
      'Nitashuka ni mpango wako. Mwombe kondakta akushushe kwa kusema nishushe.')};
    if(m.includes('embe moja')&&a.includes('maembe'))return {ok:false,tip:say(
      'Only one is ripe. Try embe moja, then ask the price.','Limeiva moja tu. Sema embe moja, kisha uliza bei.')};
    if(m.includes('ngapi')&&a.includes('wapi'))return {ok:false,tip:say('Wapi asks where. For an amount, ask ngapi.','Wapi huuliza mahali. Uliza bei kwa kutumia ngapi.')};
    if(m.includes('themanini')&&!a.includes('themanini'))return {ok:false,tip:say('The fare is eighty. Try themanini.','Nauli ni shilingi themanini. Sikiliza tena.')};
    if(m.includes('alilipa')&&a.includes('atalipa'))return {ok:false,tip:say('Payment is in the past. Change -ta- to -li-.','Malipo yalifanyika. Badili -ta- kuwa -li-.')};
    if(m.includes('sokoni')&&!a.includes('sokoni'))return {ok:false,tip:say('The destination here is the market. Include sokoni.','Unakoenda ni sokoni. Taja kituo hicho.')};
    if(m.includes('kulia')&&!a.includes('kulia')&&a.includes('kushoto'))return {ok:false,tip:say(
      'The turn is to the right. Use kulia.','Mgeni anatakiwa kugeuka kulia.')};
    const missing=m.split(' ').filter(w=>!a.split(' ').includes(w));
    const hint=missing.length&&missing.length<=2? say('Check this part','Angalia sehemu hii')+' · '+missing.join(' '):'';
    return {ok:false,tip:hint||say('I couldn’t match that wording. Check the transcript or compare with the example.','Sikutambua jibu hilo. Hakiki maandishi au linganisha na mfano.')};
  }

  // No microphone session is created by rendering the widget or typing.
  // An utterance boundary is not a submit action. In continuous mode a
  // browser can still disconnect between phrases. Preserve earlier parts,
  // but never re-open after Stop, cancellation, a hard error or navigation.
  function vocabulary(target){
    return [...new Set(plain([target.model,...target.also||[]].join(' ')).split(' ').filter(Boolean))];
  }
  function spokenText(value,target){
    const words=vocabulary(target);
    return value.replace(/\b(peter|blue)\b/gi,original=>{
      const key=original.toLowerCase(),sw=key==='peter'?'pita':'bluu';
      return words.includes(sw)&&!words.includes(key)?sw:original;
    });
  }
  function listen(Engine,events,clock=globalThis){
    let active=true,stopping=false,engine=null,limit,restart,settle;
    let base='',part='',final=false,allFinal=true,emptyEnds=0,started=false;
    const transcript=()=>[base,part].filter(Boolean).join(' ').slice(0,280);
    function finish(code='',abort=false){
      if(!active)return;
      active=false;
      for(const handle of [limit,restart,settle])if(handle!==undefined)clock.clearTimeout(handle);
      const current=engine;engine=null;
      if(abort)try{current?.abort();}catch{}
      if(code)events.error(code);
      const value=transcript();
      events.end({value,code,stopped:stopping,complete:!!value&&stopping&&!code&&allFinal&&(!part||final)});
    }
    const cancel=()=>{stopping=false;finish('',true);};
    function stop(){
      if(!active||stopping)return;
      stopping=true;
      if(!engine)return finish();
      // Some implementations never emit end if Stop arrives during startup.
      settle=clock.setTimeout(()=>finish('',true),1600);
      try{engine.stop();}catch{finish('',true);}
    }
    let useHints=true;
    function connect(){
      if(!active||stopping)return;
      try{
        const api=engine=new Engine();
        api.lang='sw-KE';
        api.continuous=true;
        api.interimResults=true;
        api.maxAlternatives=1;
        const Phrase=globalThis.SpeechRecognitionPhrase;
        if(useHints && Phrase && 'phrases' in api && events.vocabulary){
          try{api.phrases=events.vocabulary.map(word=>new Phrase(word,3));}
          catch{useHints=false;}
        }
        api.onstart=()=>{
          if(active&&api===engine&&!started&&!stopping){started=true;events.start();}
        };
        api.onresult=e=>{
          if(!active||api!==engine)return;
          // The result list is cumulative for this engine, including revisions
          // of an interim phrase. Replace the current part instead of appending.
          const results=Array.from(e.results);
          const text=results.map(r=>r[0]?.transcript?.trim()||'').filter(Boolean).join(' ');
          if(!text)return;
          part=text;
          final=results.every(r=>r.isFinal);
          events.text(transcript(),final);
          if(transcript().length>=280)stop();
        };
        api.onerror=e=>{
          if(!active||api!==engine||e.error==='no-speech')return;
          if(e.error==='phrases-not-supported'&&useHints&&!stopping){
            useHints=false;engine=null;connect();return;
          }
          if(stopping&&e.error==='aborted')return finish();
          finish(e.error||'unsupported',true);
        };
        api.onend=()=>{
          if(!active||api!==engine)return;
          engine=null;
          if(stopping)return finish();
          if(part){
            base=transcript();allFinal=allFinal&&final;
            part='';final=false;emptyEnds=0;
          }else if(++emptyEnds>=3)return finish('no-speech');
          restart=clock.setTimeout(connect,250);
        };
        api.start();
      }catch(e){finish(e.name==='NotAllowedError'?'not-allowed':'unsupported',true);}
    }
    if(!Engine)finish('unsupported');
    else{
      limit=clock.setTimeout(()=>finish('timeout',true),120000);
      limit?.unref?.();
      connect();
    }
    return {cancel,stop};
  }
  let live=null;
  function clear(){const r=live;live=null;r?.cancel();}
  function restriction(env){
    if(env.isSecureContext===false)return 'insecure';
    const policy=env.document?.permissionsPolicy||env.document?.featurePolicy;
    if(policy?.allowsFeature?.('microphone')===false)return 'policy';
    if(!env.navigator?.mediaDevices?.getUserMedia)return 'unavailable';
    return '';
  }
  // Only after an explicit tap. Never record, retain or send a test stream.
  async function probe(env){
    const blocked=restriction(env);
    if(blocked)return blocked;
    const nav=env.navigator;
    try{
      if((await nav.permissions?.query({name:'microphone'}))?.state==='denied')return 'denied';
    }catch{/* Some browsers allow capture without the permissions query. */}
    let stream;
    try{
      stream=await nav.mediaDevices.getUserMedia({audio:true});
      return 'ok';
    }catch(e){
      if(['NotAllowedError','SecurityError'].includes(e.name))return 'denied';
      if(e.name==='NotFoundError')return 'missing';
      if(['NotReadableError','AbortError'].includes(e.name))return 'busy';
      return 'unavailable';
    }finally{
      stream?.getTracks().forEach(track=>track.stop());
    }
  }
  function diagnosis(result,t,engine){
    const outcomes={
      insecure:t('Open the HTTPS link in a browser.','Fungua kiungo cha HTTPS kwenye kivinjari.'),
      policy:t('This view blocks the microphone. Open Mizizi directly in Chrome.','Ukurasa huu umezuia maikrofoni. Fungua Mizizi moja kwa moja kwenye Chrome.'),
      denied:t('Mic access was denied. Check the app and site permissions below.','Maikrofoni haikuruhusiwa. Kagua ruhusa za programu na tovuti hapa chini.'),
      missing:t('No microphone was found. Check the connected device.','Maikrofoni haikupatikana. Kagua kifaa kilichounganishwa.'),
      busy:t('Close other apps using the mic, then try again.','Funga programu zinazotumia maikrofoni, kisha ujaribu tena.'),
      unavailable:t('This view cannot test the microphone. Try Chrome.','Hapa huwezi kujaribu maikrofoni. Jaribu Chrome.'),
      ok:engine?t('Mic access works. Tap Start mic again. If transcription fails, try Chrome or Kiswahili keyboard dictation.','Maikrofoni inafanya kazi. Bonyeza Washa maikrofoni tena. Ikiwa maneno hayaandikwi, jaribu Chrome au maikrofoni ya kibodi ya Kiswahili.'):
        t('The mic works. This view has no speech recognition. Try your keyboard mic.','Maikrofoni inafanya kazi lakini hapa hakuna huduma ya utambuzi wa sauti. Tumia maikrofoni ya kibodi.')
    };
    return outcomes[result];
  }
  function widget(sw=false,chapter='karibu'){
    const t=(en,ks)=>sw?ks:en;
    return `<form id="spoken-answer" class="answer-form" autocomplete="off">
      <div class="answer-modes"><button type="button" class="btn primary" data-mic>${icon('speak')} <span>${t('Start mic','Washa maikrofoni')}</span></button>
      <button type="button" class="link" data-erase hidden>${t('Clear','Futa')}</button></div>
      <div class="answer-message" role="status"></div>
      <label>${t('Your reply','Jibu lako')}<textarea lang="sw-KE" rows="2" maxlength="280" autocapitalize="sentences" autocorrect="off" spellcheck="false" placeholder="${t('Speak or type in Kiswahili','Jibu kwa Kiswahili')}"></textarea></label>
      <button class="btn primary answer-check" type="submit" disabled>${t('Check reply','Hakiki jibu')}</button>
      <div class="answer-review" aria-live="polite" hidden></div>
      <button type="button" class="link" data-type>${icon('write')} ${t('Type instead','Andika')}</button>
      <p class="answer-notice">${t('Your browser may send speech to its recognition service. Mizizi doesn’t save your voice here.','Kivinjari kinaweza kutuma sauti kwa huduma ya utambuzi. Mizizi haihifadhi sauti yako hapa.')}</p>
      <details class="mic-check"><summary>${t('Mic help','Msaada wa maikrofoni')}</summary>
        <button type="button" class="btn" data-probe>${t('Test microphone','Jaribu maikrofoni')}</button>
        <p role="status" data-diagnosis>${t('Checks access, then releases the mic. Nothing is recorded.','Hukagua ruhusa kisha huzima maikrofoni. Hakuna sauti inayorekodiwa.')}</p>
        <ol>
          <li>${t('Inside another app? Open this link in Chrome. Progress stays in the browser you used.','Upo ndani ya programu nyingine? Fungua kiungo hiki kwenye Chrome. Maendeleo hubaki kwenye kivinjari ulichotumia.')}</li>
          <li>${t('On Android, turn on Mic access. In Settings → Apps → Chrome → Permissions → Microphone, allow while using the app.','Washa maikrofoni kwenye Android. Nenda Mipangilio → Programu → Chrome → Ruhusa → Maikrofoni. Ruhusu wakati wa kutumia programu.')}</li>
          <li>${t('Chrome → Settings → Site settings → Microphone. Allow requests and unblock this site. Reload, tap Start mic and allow access.','Chrome → Mipangilio → Mipangilio ya tovuti → Maikrofoni. Ruhusu maombi na uondoe kizuizi cha tovuti. Fungua upya, bonyeza Washa maikrofoni kisha uruhusu.')}</li>
        </ol>
        <button type="button" class="link" data-do="copy-app">${t('Copy lesson map link','Nakili kiungo cha masomo')}</button>
        <input class="app-url" type="text" readonly hidden aria-label="App link" value="${esc(location.origin+location.pathname+'#'+chapter)}">
      </details>
    </form>`;
  }
  function mount(target,sw,finish,exampleVisible=false){
    const form=document.getElementById('spoken-answer');
    if(!form||!target)return;
    const field=form.querySelector('textarea'),mic=form.querySelector('[data-mic]'),type=form.querySelector('[data-type]');
    const send=form.querySelector('[type=submit]'),result=form.querySelector('.answer-review'),message=form.querySelector('.answer-message');
    const t=(en,ks)=>sw?ks:en;
    const Engine=window.SpeechRecognition||window.webkitSpeechRecognition;
    const idle=t('Start mic','Washa maikrofoni'),help=form.querySelector('.mic-check');
    const test=form.querySelector('[data-probe]'),status=form.querySelector('[data-diagnosis]');
    if(test)test.onclick=async()=>{
      clear();Voices.stop();
      test.disabled=mic.disabled=true;
      status.textContent=t('Checking mic access…','Nakagua ruhusa…');
      const result=await probe(window);
      if(!form.isConnected)return;
      status.textContent=diagnosis(result,t,Engine);
      test.disabled=false;mic.disabled=!Engine;
    };
    let fromMic=false,running=false,aided=false;
    const fallback=t('Type below or tap the microphone on your keyboard with Kiswahili selected.','Andika hapa au tumia maikrofoni ya kibodi ya Kiswahili.');
    const explain=code=>{
      const block=restriction(window);
      const issue=block==='policy'||block==='insecure'?diagnosis(block,t,Engine):
        code==='not-allowed'?t('Speech access was denied. Test your mic below.','Utambuzi wa sauti haukuruhusiwa. Jaribu maikrofoni hapa chini.'):
        code==='service-not-allowed'?t('This browser blocked the speech service.','Kivinjari kimezuia huduma ya utambuzi wa sauti.'):
        code==='language-not-supported'?t('This speech service can’t transcribe Kiswahili.','Huduma hii haitambui Kiswahili.'):
        code==='audio-capture'?t('The mic could not start.','Maikrofoni haikuwaka.'):
        code==='no-speech'||code==='timeout'?t('I didn’t catch that. Try speaking again.','Sikusikia vizuri. Jaribu tena.'):
        code==='network'?t('The speech service couldn’t connect.','Huduma ya sauti haipatikani.'):
        t('Speech recognition is unavailable here.','Utambuzi wa sauti haupatikani hapa.');
      message.textContent=issue+' '+fallback;
      message.hidden=false;
      if(help&&['not-allowed','service-not-allowed','audio-capture'].includes(code))help.open=true;
    };
    const erase=form.querySelector('[data-erase]');
    function reset(){
      const hasText=!!field.value.trim();
      result.hidden=true;send.disabled=!hasText||running;send.hidden=false;
      if(erase)erase.hidden=!hasText||running;
      if(!running)mic.querySelector('span').textContent=hasText?t('Add speech','Ongeza kwa sauti'):idle;
    }
    if(erase)erase.onclick=()=>{
      clear();field.value='';fromMic=false;message.textContent='';reset();field.focus();
    };
    function checkReply(){
      if(!field.value.trim()||running)return;
      const r=check(field.value,target,sw);
      const edit=!r.ok&&exampleVisible;
      const reviewText=edit?t('Edit reply','Hariri jibu'):t('See an example','Ona mfano');
      result.hidden=false;result.classList.toggle('valid',r.ok);send.hidden=true;
      result.innerHTML=`<strong>${r.ok?'Sahihi!':t('Check again','Jaribu tena')}</strong><p>${esc(r.tip)}</p>
        <button type="button" class="btn ${r.ok?'primary':''}" data-reply-next>${r.ok?t('Continue','Endelea'):reviewText}</button>`;
      result.querySelector('button').onclick=()=>{
        if(edit){field.focus();return;}
        clear();finish({ok:r.ok,fromMic,aided});
      };
      if(!r.ok)aided=true;
      if(typeof Kamusi!=='undefined')Kamusi.words(result,sw);
      result.scrollIntoView({block:'nearest'});
    }
    field.oninput=()=>{fromMic=false;reset();if(Engine)message.textContent='';};
    form.onsubmit=e=>{e.preventDefault();checkReply();};
    type.onclick=()=>{clear();field.focus();if(!Engine)message.textContent=fallback;};
    if(!Engine){mic.disabled=true;mic.hidden=type.hidden=true;form.querySelector('.answer-notice').hidden=true;explain('unsupported');}
    mic.onclick=()=>{
      if(running){
        mic.disabled=true;
        message.textContent=t('Finishing this phrase…','Namalizia kuandika…');
        live?.stop();return;
      }
      clear();Voices.stop();
      if(['policy','insecure'].includes(restriction(window))){explain('not-allowed');return;}
      if(help)help.open=false;
      const before=field.value.trim(),spokenOnly=!before||fromMic;
      if(before.length>=280){message.textContent=t('Your reply is full. Edit or clear it first.','Jibu limejaa. Hariri au ufute kwanza.');return;}
      running=true;
      reset();field.readOnly=true;mic.setAttribute('aria-pressed','true');
      mic.querySelector('span').textContent=t('Stop mic','Zima maikrofoni');
      message.textContent=t('Starting the mic…','Maikrofoni inawashwa…');
      const events={
        vocabulary:vocabulary(target),
        start(){message.textContent=t('Listening. Pause as you need, then tap Stop mic.','Nasikiliza. Unaweza kutulia, kisha ubonyeze Zima maikrofoni.');},
        text(value){
          field.value=[before,spokenText(value,target)].filter(Boolean).join(' ').slice(0,280);
          field.scrollTop=field.scrollHeight;
        },
        error:explain,
        end({value,complete,code,stopped}){
          running=false;field.readOnly=false;mic.disabled=!Engine;
          mic.setAttribute('aria-pressed','false');
          if(value){
            fromMic=spokenOnly&&complete;
            if(!code||code==='no-speech'||code==='timeout')message.textContent=t('Read what I heard. Add more, edit or check your reply.','Soma nilichosikia. Ongeza, hariri au hakiki jibu lako.');
          }else if(stopped&&!code)explain('no-speech');
          else if(!code)message.textContent='';
          reset();
        }
      };
      live=listen(Engine,events);
    };
  }
  return {widget,mount,clear,spokenText,listen,check,matches,probe,diagnosis};
})();
if(typeof module!=='undefined')module.exports=Replies;
