const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const stories = require('../stories.js');
const phrases = require('../scripts/phrases.json');
const script = fs.readFileSync(require.resolve('../player.js'),'utf8');
const player = vm.runInNewContext(script+';({question,fullText})',
  {document:{addEventListener(){}},esc:t=>t});

test('new and resumed listening sessions always use the original scene',()=>{
  for (const story of stories) {
    for (const excerpt of [undefined,true,false]) {
      const q=player.question({id:story.id,skill:'listen',excerpt},story);
      assert.equal(q[0],story.pages[story.listen[0]][1]);
      assert.equal(q[1],story.listen[1]);
      assert.equal(q[2],story.listen[2]);
    }
  }
  assert.doesNotMatch(script,/EXCERPTS|translate\.google|globalstorybooks/);
});
test('read-along markup keeps the original words and gives each one a timing target',()=>{
  for (const story of stories) {
    for (const [,text] of story.pages) {
      const html=player.fullText(text,story.words);
      assert.equal(html.replace(/<[^>]+>/g,''),text);
      assert.equal(html.match(/data-word/g).length,text.match(/\p{L}+/gu).length);
      assert.ok(phrases.find(p=>p.text===text));
    }
  }
});
test('the exact Nairobi fare line retains its voice ID and its artwork',()=>{
  const [,text,,art] = stories[0].pages[1];
  assert.equal(text,'Samahani, nauli ya kwenda mjini ni shilingi ngapi?');
  assert.equal(phrases.find(p=>p.text===text).id,'dafa5081');
  assert.equal(art,'fare');
});
