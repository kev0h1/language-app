const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const stories = require('../stories');
const read = file=>fs.readFileSync(require.resolve(file),'utf8');
const helpers = read('../index.html').match(/const esc = [\s\S]*?const words = .*?;/)[0];

function library(items=stories) {
  const noop=()=>{};
  return vm.runInNewContext(helpers+'\n'+read('../mizizi.js')+
    ';({browse,learner,lessonPage,explore,lessonResults})', {
    STORIES:items, Patterns:require('../patterns'), Learning:require('../learning'),
    document:{addEventListener:noop},window:{addEventListener:noop},
    localStorage:{getItem:()=>null}, Visits:{next:()=>9,chapter:noop},
    JourneyUI:{find:noop},icon:()=>'',brand:''
  });
}

test('Explore lists each lesson once, without a second featured series',()=>{
  const {browse,explore,lessonPage}=library();
  const found=[];
  for (let page=0;page<lessonPage().pages;page++) {
    browse.page=page;
    const view=explore();
    assert.match(view,/<h1>Explore<\/h1>/);
    assert.doesNotMatch(view,/Saturday with Nia|ch-banner|family-feature/);
    assert.equal((view.match(/data-do="ch-map"/g)||[]).length,1);
    assert.match(view,/data-tab="together"/);
    const ids=Array.from(view.matchAll(/data-do="start" data-value="([^"]+)"/g),m=>m[1]);
    assert.ok(ids.length>0 && ids.length<=4);
    assert.equal((view.match(/data-do="bookmark"/g)||[]).length,ids.length);
    found.push(...ids);
  }
  assert.deepEqual(found,stories.map(s=>s.id));
});

test('search covers Swahili, locations, grammar and topics across pages',()=>{
  const {browse,lessonPage,learner,lessonResults,explore}=library();
  for (const [query,id] of [['NYATITI','nyatiti'],['Milango ya Lamu','lamu'],
    ['nauli','matatu'],['Mombasa passive','fort'],['kikombe cha tatu','cups']]) {
    browse.query=query;
    assert.ok(lessonPage().items.some(s=>s.id===id),query);
  }
  learner.saved=['nyatiti','fort'];
  Object.assign(browse,{saved:true,query:'',topic:'History'});
  assert.deepEqual(Array.from(lessonPage().items,s=>s.id),['fort']);
  browse.query='Nairobi';
  assert.match(lessonResults(),/No lessons found/);
  browse.query='"><img src=x>';
  assert.doesNotMatch(explore(),/<img src=x>/);
});

test('large catalogues stay bounded and removing the last bookmark clamps the page',()=>{
  const items=Array.from({length:101},(_,i)=>({...stories[0],id:'lesson-'+i}));
  const {browse,learner,lessonPage,lessonResults}=library(items);
  learner.saved=items.map(s=>s.id);
  Object.assign(browse,{saved:true,page:25});
  assert.equal(lessonPage().items.length,1);
  assert.match(lessonResults(),/>101 of 101</);
  learner.saved.pop();
  assert.match(lessonResults(),/97–100 of 100/);
  assert.equal(browse.page,24);
  learner.saved=[];
  assert.match(lessonResults(),/No saved lessons yet/);
  assert.equal(browse.page,0);
});
