// Only learner-facing Kiswahili. Keep English help and source credits out.
const D=require('../nyumbani'),G=require('../coach'),stories=require('../stories');
const fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync(require.resolve('../index.html'),'utf8');
const deck=vm.runInNewContext(html.match(/const DECK = \[[\s\S]*?\n\];/)[0]+'\n'+html.match(/DECK\.push\([\s\S]*?\n\);/)[0]+'\nDECK');
const words=new Set();
function add(...items){
  for(const x of items){
    if(typeof x==='string'){
      for(const word of x.toLowerCase().match(/\p{L}+(?:[’']\p{L}+)*/gu)||[])words.add(word.replaceAll('’',"'"));
    }else if(x&&typeof x==='object')add(...Object.values(x));
  }
}
D.days.forEach((d,i)=>{
  const id=i+1;
  add(d.ke,d.sw,d.first[0],d.scenes.map(r=>r[1]),d.read.sw,d.listen.sw,d.write.model,d.speak.model,d.stretch.model,d.pattern.sentence,d.pattern.correct,d.message?.ke,d.message?.model,G.anchors[i][1]);
  D.talk[i].forEach(([cue,,model],j)=>{
    add(cue,model);
    if(id===12){const q=G.lamu(j,d);add(q.ke,q.cue,q.model);}
    for(const row of G.hints(id,'talk',j,false,2,12))add(row.slice(1));
  });
  for(const level of [false,true]){
    for(const row of G.hints(id,'speak',0,level,2,12))add(row.slice(1));
    for(const skill of ['listen','read','write','rebuild'])add(G.tip(id,skill,level));
  }
  if(d.message)for(const row of G.hints(id,'message',0,true,2,12))add(row.slice(1));
  if(G.cards[id])for(const row of G.cards[id].slice(0,5))add(row[1]);
});
add(D.landmarks,D.call.map(r=>[r[0],r[3]]));
stories.forEach(story=>add(story.sw,story.cue,story.pages.map(r=>r[1]),story.read[0],story.write[1],story.say[1]));
module.exports={words,deck};
