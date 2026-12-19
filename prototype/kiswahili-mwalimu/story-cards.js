// Adult listening practice. Browsing never grades, advances a family bookmark,
// or replaces a course session. Only saved cards enter spaced review.
const StoryCards = (() => {
  const groups = [
    ['Taxi ride', Lauwo.cards.filter(c=>c.book.id==='0004')],
    ['At home', Lauwo.cards.filter(c=>c.book.id==='0087')],
    ['Course words', Lauwo.words]
  ];
  function position() {
    const saved = learner.storyCards;
    const group = Number.isInteger(saved?.group) && groups[saved.group] ? saved.group : 0;
    const items = groups[group][1];
    const index = Number.isInteger(saved?.index) && items[saved.index] ? saved.index : 0;
    return {group,items,index};
  }
  function playButtons(text, label) {
    const t = esc(text);
    return `<div class="controls">
      <button class="audio-play" data-do="study-play" data-value="${t}" aria-pressed="false" aria-label="${label} · ${t}">${icon('voice')}<span>${label}</span><span>Stop</span></button>
      <button class="slow" data-do="study-slow" data-value="${t}" aria-label="Listen slowly · ${t}" aria-pressed="false">0.75×</button>
    </div>`;
  }
  function saveLabel(saved) {
    return saved ? icon('check')+' In flashcards' : icon('bookmark')+' Save card';
  }
  function card(items, index) {
    const c = items[index];
    const saved = allCards().some(x=>cmp(x.sw)===cmp(c.sw));
    const [before,after] = c.ex.split(c.sw);
    return `<article class="spread study-card">
      <div class="book-art"><img src="${Lauwo.media(c.page+'.jpg')}" alt="${esc(c.alt)}"></div>
      <div class="script">
        <div class="study-head"><span lang="sw">${esc(c.book.title)}</span><span>${index+1} / ${items.length}</span></div>
        <h2 lang="sw">${esc(c.sw)}</h2>
        <div class="focus-actions">${playButtons(c.sw,'Listen')}
          <button class="link" data-do="study-save" ${saved?'disabled':''}>${saveLabel(saved)}</button></div>
        <p class="context-line" lang="sw">${esc(before)}<mark>${esc(c.sw)}</mark>${esc(after)}</p>
        ${playButtons(c.ex,'Hear the page')}
        <p class="audio-error" role="status"></p>
        <details class="translation"><summary>Show meaning</summary>
          <strong>${esc(c.en)}</strong><p>${esc(c.exEn)}</p></details>
        <div class="player-actions">${index?`<button class="round" aria-label="Previous card" data-do="study-prev">${icon('back')}</button>`:''}
          <button class="btn primary" data-do="study-next">${index+1===items.length?'Next set':'Next card'}</button>
        </div>
      </div></article>`;
  }
  function wordList(items) {
    return `<section class="recorded-list"><h2>${items.length} words from your course</h2>
      <p class="muted">Hear each word on its own, then try saying it at the same pace.</p>
      ${items.map(c=>`<div class="recorded-word">
        <div><strong lang="sw">${esc(c.sw)}</strong><small class="muted">${esc(c.en)}</small></div>
        ${playButtons(c.sw,'Listen')}<p class="audio-error" role="status"></p>
      </div>`).join('')}</section>`;
  }
  function settingsLabel() {
    return icon('voice') + (learner.voice==='lauwo'?' Lauwo selected · Voice settings':' Choose Lauwo for course words');
  }
  function view() {
    const {group,items,index} = position();
    return `<div class="lesson-bar">
      <button class="round" aria-label="Back to practice" data-act="go" data-tab="practice">${icon('back')}</button>
      <div class="lesson-track"><h1>Practise with Lauwo</h1><small class="muted">Lauwo George · Human recordings</small></div>
      <button class="round" data-do="voices" aria-label="Kiswahili voice settings">${icon('voice')}</button>
      </div>
      <div class="filters" aria-label="Practice sets">${groups.map(([label],i)=>`<button data-do="study-set" data-value="${i}" aria-pressed="${group===i}">${label}</button>`).join('')}</div>
      ${items===Lauwo.words?wordList(items):card(items,index)}
      <div class="study-footer">
        <button class="link" data-do="voices">${settingsLabel()}</button>
        <button class="link" data-act="go" data-tab="together">${icon('book')} Read together</button>
      </div>
      ${Lauwo.credits()}`;
  }
  function move(group,index) {
    learner.storyCards = {group,index};
    persist();
    go('lauwo',false);
  }
  function handle(cmd,value,el) {
    const {group,items,index} = position();
    if (cmd==='study-set') return move(Number(value),0);
    if (cmd==='study-next') return index+1===items.length ? move(group+1,0) : move(group,index+1);
    if (cmd==='study-prev') return move(group,index-1);
    if (cmd==='study-save') {
      const {sw,en,ex,exEn} = items[index];
      addWord(sw,en,ex,exEn);
      el.disabled = true;
      el.innerHTML = saveLabel(true);
      return;
    }
    if (el.classList.contains('playing')) return Voices.stop();
    const model = Lauwo.recording(value);
    const error = el.closest('.script, .recorded-word').querySelector('.audio-error');
    error.textContent = '';
    const failed = ()=>{ error.textContent='This recording couldn’t play. Tap to retry.'; };
    if (!model) return failed();
    Voices.play(value,null,cmd==='study-slow',el,null,failed,model);
  }
  return {view,handle,settingsLabel};
})();
