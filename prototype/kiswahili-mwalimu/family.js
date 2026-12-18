// Read together uses the credited page recordings only. It has no grading or microphone.
const Family = (() => {
  let page = 0;
  const bookFor = route => BOOKS.find(b => 'book-'+b.id === route);
  const media = path => window.MIZIZI_BOOKS?.[path] || 'books/'+path;
  const art = ([id,,,alt]) => `<img src="${media(id+'.jpg')}" alt="${esc(alt)}">`;
  function position(book) {
    const index = learner.reading?.[book.id];
    return Number.isInteger(index) && book.pages[index] ? index : 0;
  }
  function feature() {
    return `<button class="family-feature" data-act="go" data-tab="together">
      ${artwork('together','','loading="lazy"')}<span><small class="category" lang="sw">Tusome pamoja</small>
      <strong>Read together</strong><span>Take turns with your child or listen to a storyteller.</span></span>${icon('right')}</button>`;
  }
  function library() {
    return `<button class="link" data-act="go" data-tab="explore">${icon('back')} Explore</button>
      <div class="family-welcome">${artwork('together')}<div><span class="category" lang="sw">Tusome pamoja</span>
      <h1>Read together</h1><p>Find a cosy spot and take turns reading. Let your child join in with a word, a sound or a guess about the next page.</p>
      <p class="small muted">Two picture books from African Storybook, read in Kiswahili by Lauwo George.</p></div></div>
      <div class="book-grid">${BOOKS.map(book=>`<button class="book-cover" data-act="go" data-tab="book-${book.id}">
        ${art(book.pages[0])}<span><small class="category">${book.tag} · ${book.pages.length} pages</small>
        <strong lang="sw">${book.title}</strong><span>${book.blurb}</span>
        <span class="link">${position(book)?'Continue on page '+(position(book)+1):'Open book'} ${icon('arrow')}</span></span>
      </button>`).join('')}</div>
      <p class="subtitle">Mizizi remembers your page on this profile. There’s no score or recording.</p>`;
  }
  function credits(book) {
    return `<details class="credits"><summary>Story credits</summary>
      <p><a href="https://africanstorybook.org/reader.php?id=${book.original}" target="_blank" rel="noopener noreferrer">${book.english}</a>
      by ${book.author}. Illustrated by ${book.illustrator}. Translated by ${book.translator}. Read by ${book.reader}.</p>
      <p>African Storybook via <a href="https://global-asp.github.io/storybooks-kenya/stories/sw/${book.id}/" target="_blank" rel="noopener noreferrer">Storybooks Kenya</a> ·
      <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener noreferrer">CC BY 3.0</a>.
      Original text, pictures and audio. Mizizi added the reading prompts and image descriptions.</p></details>`;
  }
  function reader(book) {
    page = position(book);
    const [,sw,en,,prompt,invite] = book.pages[page];
    const last = page === book.pages.length-1;
    return `<div class="lesson-bar">
        <button class="round" data-act="go" data-tab="together" aria-label="Back to books">${icon('back')}</button>
        <div class="lesson-track"><strong lang="sw">${book.title}</strong></div><span>${page+1} / ${book.pages.length}</span>
      </div>
      <article class="spread">
        <div class="book-art">${art(book.pages[page])}</div>
        <div class="script">
          <h1 lang="sw" class="line-sw">${esc(sw)}</h1>
          <details class="translation"><summary>Show English</summary>${esc(en)}</details>
          <div class="controls book-sound">
            <button class="audio-play" data-do="book-audio" aria-pressed="false">${icon('voice')}<span>Listen</span><span>Stop</span></button>
            <button class="slow" data-do="book-slow" aria-pressed="false" aria-label="Listen slowly">0.75×</button>
            <button class="link story-play" data-do="book-all" aria-pressed="false">${icon('listen')} <span>${page?'Read from here':'Read to us'}</span><span>Stop reading</span></button>
          </div>
          <small class="muted">Read by ${book.reader}</small>
          <p class="audio-error" role="status"></p>
          <aside class="invite"><span class="category">Your turn</span><strong lang="sw">${prompt}</strong>${invite}</aside>
          <div class="player-actions">
            ${page?`<button class="round" aria-label="Previous page" data-do="book-back">${icon('back')}</button>`:''}
            <button class="btn primary" data-do="${last?'book-finish':'book-next'}">${last?'Finish book':'Next page'} ${icon('arrow')}</button>
          </div>
          ${page?'<button class="link" data-do="book-restart">Read from the start</button>':''}
        </div>
      </article>${credits(book)}`;
  }
  function move(book, index) {
    Voices.stop();
    if (!book.pages[index]) return;
    learner.reading = {...learner.reading,[book.id]:index};
    persist();
    paint();
    $('#view').focus({preventScroll:true});
    window.scrollTo(0,0);
  }
  function handle(cmd, button) {
    const book = bookFor(U.tab);
    if (!book) return;
    if (cmd === 'book-finish') {
      learner.reading = {...learner.reading, [book.id]:0};
      persist();
      return go('together');
    }
    if (cmd === 'book-restart') return move(book,0);
    if (cmd === 'book-back') return move(book,page-1);
    if (cmd === 'book-next') return move(book,page+1);
    if (button.classList.contains('playing')) return Voices.stop();
    const [key, text] = book.pages[page];
    $('.audio-error').textContent = '';
    Voices.play(text, null, cmd === 'book-slow', button, () => {
      if (cmd !== 'book-all' || page === book.pages.length-1) return;
      move(book,page+1);
      handle('book-all',$('[data-do="book-all"]'));
    }, () => {
      $('.audio-error').textContent = 'This page couldn’t play. Try again or take a turn reading aloud.';
    }, {type:'book', url:media(key+'.mp3')});
  }
  return {art, credits, media, feature, bookFor, library, reader, handle};
})();
