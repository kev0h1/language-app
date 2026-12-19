// Original readings by Lauwo George, African Storybook via Storybooks Kenya.
// Each cut has its source edition/page and start/end in ms. See books/README.md.
const Lauwo = (() => {
  const editions = {
    "0324": ["Siku niliyoondoka nyumbani kuelekea mjini","Lesley Koyi, Ursula Nafula","Ursula Nafula","4.0"],
    "0296": ["Tom muuza ndizi","Humphreys Odunga","Matteo E. Mwita","4.0"],
    "0243": ["Likizo kwa bibi","Violet Otieno","Brigid Simiyu","4.0"],
    "0327": ["Kuhesabu wanyama","Zanele Buthelezi, Thembani Dladla, Clare Verbeek","Matteo E. Mwita","3.0"],
    "0027": ["Uamuzi","Ursula Nafula","Ursula Nafula","4.0"],
    "0089": ["Khalai azungumza na mimea","Ursula Nafula","Ursula Nafula","4.0"],
    "0066": ["Nozibele na nywele tatu","Tessa Welch","Matteo E. Mwita","3.0"],
    "0095": ["Zama ni mkubwa!","Michael Oguttu","Matteo E. Mwita","3.0"]
  };
  const words = [
    ["nauli","fare","0004-08",5595,6170],
    ["kituo","stop or station","0324-02",140,508],
    ["abiria","passenger or passengers","0324-05",342,876],
    ["dereva","driver","0004-05",108,647],
    ["chenji","change in money","0004-05",2354,2752],
    ["kupanda","to board","0324-03",9280,10060],
    ["kushuka","to get off","0324-11",3450,4310],
    ["mjini","in town","0324-03",260,1090],
    ["sokoni","at the market","0296-04",160,1020],
    ["njiani","on the way","0324-15",140,857],
    ["mapema","early","0243-04",180,724],
    ["jioni","evening","0243-11",3728,4510],
    ["pamoja","together","0243-17",2381,3190],
    ["tena","again","0324-12",8283,8940],
    ["ziwa","lake","0243-02",16071,16446],
    ["kubwa","large","0243-02",16540,17386],
    ["maji","water","0327-02",2093,2698],
    ["mti","tree","0027-14",4442,4898],
    ["maua","flowers","0089-05",5448,6214],
    ["mlango","door","0066-07",6269,7033],
    ["shule","school","0027-05",1710,2629],
    ["darasani","in class","0095-12",160,847]
  ].map(cut);
  // A card's example and picture always come from the very same page as its clip.
  const cards = [
    ["Mbuzi","goat","0004-02",80,870],
    ["Ng’ombe","cow","0004-03",5171,5789],
    ["Mbwa","dog","0004-04",95,418],
    ["bila kulipa chochote","without paying anything","0004-05",4970,6526],
    ["Dereva alikasirika sana.","The driver was very annoyed.","0004-06",100,2035],
    ["hadi leo","to this day","0004-07",1235,2259],
    ["gari","car","0004-08",2209,2930],
    ["bila wasiwasi","without worry","0004-09",5555,6660],
    ["kusoma","to read","0087-02",1035,1905],
    ["nani","who","0087-03",950,1852],
    ["amelala","is asleep","0087-04",1093,2040],
    ["Mama na bibi","Mother and grandmother","0087-06",115,1156],
    ["Baba na babu","Father and grandfather","0087-08",140,1178],
    ["Nijisomee mwenyewe!","Let me read to myself!","0087-09",2198,3950]
  ].map(row => {
    const card = cut(row);
    const book = BOOKS.find(b=>b.id===card.page.slice(0,4));
    const [,ex,exEn,alt] = book.pages.find(p=>p[0]===card.page);
    return {...card,book,ex,exEn,alt};
  });
  function cut([sw,en,page,start,end]) {
    return {sw,en,page,start,end,file:`lauwo-${page}-${start}.mp3`};
  }
  const media = file => window.MIZIZI_BOOKS?.[file] || 'books/'+file;
  const files = new Map(words.map(w=>[w.sw,w.file]));
  const story = new Map();
  for (const c of cards) {
    story.set(c.sw,c.file);
    story.set(c.ex,c.page+'.mp3');
  }
  function recording(text, includeCourse=true) {
    const file = story.get(text) || (includeCourse && files.get(text));
    if (file) return {type:'recording', speaker:'lauwo', label:'Lauwo George · Human recording', url:media(file)};
  }
  // A voice-picker demonstration is separate from playing the learner's line.
  // Never return a synthetic speaker for a tap on the human preview.
  function preview(currentLine) {
    if (recording(currentLine)) return currentLine;
    const parts = currentLine?.toLowerCase().match(/\p{L}+/gu) || [];
    return parts.find(word=>files.has(word)) || cards[0].ex;
  }
  function credits() {
    const entries = BOOKS.map(b=>[b.id,[b.title,b.author,b.translator,'3.0',b.illustrator]]).concat(Object.entries(editions));
    return `<details class="voice-credits narration-credits"><summary>Recording credits</summary>
      <p>Read by Lauwo George. African Storybook via Storybooks Kenya. Mizizi trimmed and levelled short clips for practice. The complete page recordings and illustrations are unchanged.</p>
      ${entries.map(([id,[title,author,translator,version,artist]])=>`<p>
        <a lang="sw" href="https://global-asp.github.io/storybooks-kenya/stories/sw/${id}/" target="_blank" rel="noopener noreferrer">${esc(title)}</a>
        by ${esc(author)}. Translated by ${esc(translator)}. ${artist?'Illustrated by '+esc(artist)+'. ':''}
        <a href="https://creativecommons.org/licenses/by/${version}/" target="_blank" rel="noopener noreferrer">CC BY ${version}</a></p>`).join('')}</details>`;
  }
  return {words,cards,recording,preview,media,credits,editions};
})();
