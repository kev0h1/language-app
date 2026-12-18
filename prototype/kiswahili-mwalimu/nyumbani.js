// Karibu Nyumbani · scripted prompts, with one source for script and recordings.
const Nyumbani = ((stories) => {
  const rain = stories.find(s=>s.id==='rain');
  const cups = stories.find(s=>s.id==='cups');
  const rainPlan = rain.write[1];
  const outdoors = rain.transfer.say[1];
  const offer = cups.say[1], pair = cups.transfer.say[1];
  const table = cups.write[1], one = cups.transfer.write[1];
  const line = (who, sw, en, art) => [who, sw, en, art];
  const call = [
    ['Unaitwa nani?', 'What’s your name?', 'Ninaitwa…', 'Ninaitwa Amani.', 'Name'],
    ['Uko wapi leo?', 'Where are you today?', 'Niko…', 'Niko nyumbani.', 'Place'],
    ['Unapenda kunywa nini?', 'What do you like to drink?', 'Ninapenda…', 'Ninapenda kunywa chai.', 'Drink'],
    ['Ulifanya nini jana?', 'What did you do yesterday?', 'Jana…', 'Jana nilicheza mpira.', 'Memory'],
    ['Mvua ikinyesha, tutacheza wapi?', 'If it rains, where will we play?', 'Tutacheza…', 'Tutacheza sebuleni.', 'Change of plan']
  ];
  // A challenge invites another answer in the same setting. These are examples,
  // never an exhaustive list of valid ways of saying something.
  const ask = (task, model, hint, ...also) => ({task,model,hint,also});
  const pick = (sw, task, right, other, third, why) => ({sw,task,options:[right,other,third],why});
  const grammar = (name, sentence, correct, other, why) => ({name,sentence,correct,other,why});
  const drinks = [
    ['Milk tea','Chai ya maziwa','Ninapenda chai ya maziwa.','Bibi, utakunywa chai ya maziwa?'],
    ['Ginger tea','Chai ya tangawizi','Ninapenda chai ya tangawizi.','Bibi, utakunywa chai ya tangawizi?'],
    ['Water','Maji','Ninapenda kunywa maji.','Bibi, utakunywa maji?']
  ];
  const days = [
    {
      title:'Nia calls', art:'call', goal:'Answer a call from Nairobi. Tell Nia a little about yourself.',
      start:'Nia has borrowed Baba’s phone before breakfast. What would you like her to call you?',
      scenes:[line('Nia','Habari! Ninaitwa Nia. Unaitwa nani?','Hello! I’m Nia. What’s your name?'),
        line('Nia','Niko nyumbani. Na wewe?','I’m at home. And you?')],
      words:{habari:'hello, how are things?',ninaitwa:'my name is',unaitwa:'you are called',niko:'I am, in a place',nyumbani:'at home',wewe:'you'},
      listen:pick('Niko nyumbani. Na wewe?','Where is Nia calling from?','Home','School','The market','Nyumbani means at home. She asks you back with Na wewe?'),
      read:pick('Uko wapi leo?','What does Nia want to know?','Where you are','Your name','What you like to drink','Wapi asks where. Uko points to the person she is talking to.'),
      speak:ask('Say where you are. You can invent a place.','Niko nyumbani.','Niko…'),
      write:ask('Write “My name is Amani.”','Ninaitwa Amani.','Use ni- for yourself.','Naitwa Amani.','Jina langu ni Amani.'),
      stretch:ask('Introduce yourself, then ask Nia where she is today.','Ninaitwa Amani. Uko wapi leo?','Switch from ni- to u- when you ask her.'),
      pattern:grammar('Me and you','___ nyumbani.','Niko','Uko','Niko means I am here or there. Uko asks about you in Uko wapi?'),
      meaning:'I’m at home.',
      culture:['What should I call you?','A name can sound different at home. Think of a greeting or nickname you would enjoy hearing from someone you miss. You can use a made-up name here.'],
      family:['A spoon becomes a phone','Pretend to call each other. Let your listener wave or tell you a name, then swap roles.','Unaitwa nani?','What’s your name?'],
      ending:'Nia has someone she wants you to meet. A football rolls across the room.',
      next:'Use niko for yourself and yuko for the other person.'
    },
    {
      title:'Who is in the picture?',art:'goal',goal:'Meet Baba and introduce someone you know.',
      start:'Nia turns the phone around. Someone is trying to stop the ball.',
      scenes:[line('Nia','Huyu ni baba yangu. Yuko sebuleni.','This is my dad. He’s in the living room.'),
        line('Baba','Leo mimi ni kipa!','Today I’m the goalkeeper!')],
      words:{huyu:'this person',baba:'dad',yangu:'my, here with baba',yuko:'he or she is, in a place',sebuleni:'in the living room',kipa:'goalkeeper',leo:'today'},
      listen:pick('Leo mimi ni kipa!','What is Baba doing today?','Keeping goal','Refereeing','Making tea','Kipa is a goalkeeper. Listen for it again when the rain comes.'),
      read:pick('Huyu ni baba yangu. Yuko sebuleni.','Who is in the living room?','Nia’s father','Her friend','Her grandmother','Baba yangu means my father. Yuko tells us where he is.'),
      speak:ask('Introduce your dad or an imaginary goalkeeper and say where he is.','Huyu ni baba yangu. Yuko sebuleni.','Huyu ni…'),
      write:ask('Write “He is at home.”','Yuko nyumbani.','Yuko describes where one other person is.','Yeye yuko nyumbani.'),
      stretch:ask('Introduce a friend. Say you are at home and they are at school.','Huyu ni rafiki yangu. Niko nyumbani. Yuko shuleni.','Use niko for yourself, yuko for your friend and shuleni for at school.'),
      pattern:grammar('Where is he?','Baba ___ sebuleni.','yuko','niko','Niko is about you speaking for yourself. Yuko is about someone else, here Baba.'),
      meaning:'Dad is in the living room.',
      culture:['A familiar name','Nia calls her father Baba. How do you address someone close to you? Use their name or the family term that feels natural to you.'],
      family:['Guess the goalkeeper','Point to someone in a photo, a drawing or a line of toys. Take turns naming the goalkeeper.','Huyu ni nani?','Who is this?'],
      ending:'Baba has claimed the goal. Nia spots dark clouds outside.',
      next:'Listen for where they plan to play.'
    },
    {
      title:'Before the rain',art:'rain',goal:'Make a plan for a match as the rain starts.',
      start:'Baba is ready to play goalkeeper. Nia holds out her hand to catch the first drops.',
      scenes:rain.pages, words:rain.words,
      listen:pick(rain.pages[1][1],'What should Nia bring?','Two socks','Two cups','A football','Niletee means bring me. Soksi mbili is the pair that Baba rolls into a ball.'),
      read:pick(rain.read[0],rain.read[1],...rain.read.slice(2),'Ikikoma means if it stops. The second half tells us where Baba is right now.'),
      speak:ask('Ask Baba where you will play if it rains.',rain.pages[0][1],'Baba, mvua…'),
      write:ask('Write “If it rains, we’ll play inside.”',rainPlan,rain.write[3],...rain.write.slice(4)),
      stretch:ask('The clouds clear. Change the plan to “If the rain stops, we’ll play outside.”',outdoors,'Use ikikoma for if it stops and nje for outside.','Tutacheza nje mvua ikikoma.'),
      pattern:grammar('A plan for the rain','Mvua ___, tutacheza ndani.','ikinyesha','ikikoma','I-ki-nyesha means if it rains. Tu-ta-cheza gives our plan. Compare ikikoma, if it stops.'),
      meaning:'If it rains, we’ll play inside.',
      culture:[rain.noteTitle,rain.note,rain.source],
      family:['A ball from two socks','Roll up a pair of clean socks. Pick a goalkeeper. Try a slow roll and call Goli! when it goes in.','Niletee soksi mbili.','Bring me two socks.'],
      ending:'Baba’s sock ball works. Now he wants Nia to help lay the table.',
      next:'Remember the two in soksi mbili. Will it sound the same with cups?'
    },
    {
      title:'The third cup',art:'cups',goal:'Two people, three cups. Work out who else is coming.',
      start:'The match can wait. Baba has a strange request for Nia.',
      scenes:cups.pages.slice(0,3),words:{...cups.words,viwili:'two, with vikombe',kimoja:'one, with kikombe'},
      listen:pick(cups.pages[0][1],'How many cups did Baba ask for?','Three','Two','One','Vikombe vitatu means three cups. Nia counts two people, wawili.'),
      read:pick(cups.read[0],cups.read[1],...cups.read.slice(2),'Kimoja goes with the single cup in the kitchen. Viwili goes with the two on the table.'),
      speak:ask('Only two people are staying now. Ask someone to bring two cups.',pair,'Leta vikombe…'),
      write:ask('Write “Three cups are on the table.”',table,cups.write[3],...cups.write.slice(4)),
      stretch:ask('Write the order for one cup on the table, then change it to three.',one+' '+table,'Change kikombe kimoja kiko to vikombe vitatu viko.'),
      pattern:grammar('Ngeli · counting cups','Vikombe ___ viko mezani.','vitatu','tatu','Ngeli are noun classes. Hear vi- three times in vikombe vitatu viko. Two socks are soksi mbili, two cups are vikombe viwili.'),
      meaning:'Three cups are on the table.',
      culture:['A clue in the cupboard','Nia recognises a blue cup. Is there a particular mug, chair or place at your table that makes you think of someone? Who do you think is coming?'],
      family:['A mystery guest','Put three safe objects on the table for two toys. Who might the third be for? Leave it a mystery until the next story.','Kikombe hiki cha bluu ni cha nani?','Whose blue cup is this?'],
      ending:'There’s a knock at the door. Nia looks at the blue cup again.',
      next:'Keep your guess in mind. You get to answer the door.'
    },
    {
      title:'The referee at the door',art:'bibi',goal:'Answer a knock and offer your visitor a drink.',
      start:'There were three cups for two people. Someone is at the door.',
      scenes:[cups.pages[3],cups.pages[4],line('Your turn',offer,'Welcome, Grandma. Will you have tea?','bibi')],
      words:{...cups.words,karibu:'welcome',bibi:'grandmother in this story',utakunywa:'will you drink?',chai:'tea',mechi:'match'},
      listen:pick(cups.pages[4][1],cups.listen[1],...cups.listen.slice(2),'Mwamuzi is the referee. Baba is the kipa, the goalkeeper.'),
      read:pick(offer,'What is the host offering?','Tea','Water','A seat','Utakunywa asks whether someone will drink. Chai is tea.'),
      speak:ask('Bibi calls Hodi! Welcome her and offer tea.',offer,'Karibu…'),
      write:ask('Offer water instead. Write “Will you drink water?”','Utakunywa maji?','Start with u- for you. Use maji for water.','Je, utakunywa maji?'),
      stretch:ask('Bibi has a minute before the match. Welcome her and offer tea or water.','Karibu, Bibi. Utakunywa chai au maji?','Join the two choices with au.'),
      pattern:grammar('A welcome and an offer','Karibu, Bibi. ___ chai?','Utakunywa','Nitakunywa','U-ta-kunywa asks about you. Ni-ta-kunywa would be my plan. Compare tu-ta-cheza, we’ll play.'),
      meaning:'Welcome, Grandma. Will you have tea?',
      culture:['At the door','Bibi calls Hodi! and waits to hear Karibu! How would a visitor let you know they’d arrived where you grew up?'],
      family:['Who’s knocking?','Knock softly on the table. One person calls Hodi! and the other replies Karibu! Now swap.','Karibu, Bibi.','Welcome, Grandma.'],
      ending:'Bibi wants tea before the match. Baba reaches for the milk.',
      next:'Find out what Bibi likes before you pour.'
    },
    {
      title:'Ginger or milk?',art:'chai',goal:'Take Bibi’s order and choose a drink for your own visit.',
      start:'Baba has the milk ready. Bibi points to something else on the table.',
      scenes:[line('Nia','Unapenda chai ya maziwa au ya tangawizi?','Do you like milk tea or ginger tea?'),
        line('Bibi','Ninapenda chai ya tangawizi, asante.','I like ginger tea, thank you.')],
      words:{unapenda:'you like',ninapenda:'I like',chai:'tea',maziwa:'milk',tangawizi:'ginger',au:'or',asante:'thank you'},
      listen:pick('Ninapenda chai ya tangawizi, asante.','Which drink did Bibi choose?','Ginger tea','Milk tea','Water','Listen for tangawizi, ginger. Maziwa means milk.'),
      read:pick('Unapenda chai ya maziwa au ya tangawizi?','Which word connects the choices?','au','ya','chai','Au means or. Ya links the tea to its ingredient.'),
      speak:ask('Tell Baba what Bibi likes.','Bibi anapenda chai ya tangawizi.','Bibi anapenda…'),
      write:ask('Write “I like milk tea.”',drinks[0][2],'Ni-na-penda means I like.','Napenda chai ya maziwa.'),
      stretch:ask('Write your order for milk tea and report Bibi’s choice to Baba.',drinks[0][2]+' Bibi anapenda chai ya tangawizi.','Change ni-na-penda to a-na-penda for Bibi.'),
      pattern:grammar('Whose preference?','Bibi ___ chai ya tangawizi.','anapenda','ninapenda','Ni-na-penda means I like. U-na-penda is about you. A-na-penda tells us what another person likes.'),
      meaning:'Grandma likes ginger tea.',
      culture:[cups.noteTitle,cups.note,cups.source],
      family:['Tea for two','Pretend to pour a drink for one another. Invent a flavour if you like. Who would like ginger?','Unapenda kunywa nini?','What do you like to drink?'],
      ending:'Nia draws your choice on her invitation. The tea is ready, but something is missing.',
      next:'Bring back the vi- from vikombe viwili.'
    },
    {
      title:'The spoon test',art:'chai',goal:'Try the cup pattern with a new object before you hear the answer.',
      start:'The tea is ready. Two spoons are missing. One is kijiko. More than one are vijiko.',
      scenes:[line('Nia','Niletee vijiko viwili, tafadhali.','Bring me two spoons, please.'),
        line('Baba','Hivi hapa. Unataka kingine?','Here they are. Would you like another one?')],
      words:{niletee:'bring me',vijiko:'spoons',kijiko:'spoon',viwili:'two, with vijiko',tafadhali:'please',kingine:'another one, with kijiko',hapa:'here'},
      listen:pick('Hivi hapa. Unataka kingine?','What does Baba offer?','Another spoon','A drink','A different cup','Kingine refers back to one kijiko. He offers one more.'),
      read:pick('Kijiko kimoja kiko mezani.','How many spoons are on the table?','One','Two','Three','Kijiko kimoja kiko uses ki- three times for one spoon.'),
      speak:ask('Ask for two spoons. Try before listening to Nia.','Niletee vijiko viwili, tafadhali.','Niletee vijiko…'),
      write:ask('Write “Two spoons are on the table.”','Vijiko viwili viko mezani.','Try vi- on the noun, number and verb.','Mezani kuna vijiko viwili.','Vijiko viwili vipo mezani.'),
      stretch:ask('Baba brought three. Politely correct him and ask for two.','Asante, Baba. Ninahitaji vijiko viwili tu.','Use ninahitaji for I need and end with tu, only.'),
      pattern:grammar('Ngeli · a new noun','Vijiko ___ viko mezani.','viwili','mbili','Keep vi- from vikombe viwili when you say vijiko viwili. Soksi mbili belongs to a different noun class.'),
      meaning:'Two spoons are on the table.',
      culture:['Your own table','The host in each household might put out a different tray. What would you offer a guest? Who would help?'],
      family:['Play café','Count out two spoons or draw them. Ask for a pair, then change the order. Take turns being the guest.','Niletee vijiko viwili, tafadhali.','Bring me two spoons, please.'],
      ending:'The tray is ready. Bibi hands over the referee’s whistle and offers you her seat.',
      next:'This time you are the host. Listen for a change of order.'
    },
    {
      title:'Bibi takes your seat',art:'bibi',goal:'Take over the call, welcome Bibi and handle a change of plan.',
      start:'Bibi wants to play a game. She’ll knock again and you’ll answer this time.',
      scenes:[line('Bibi','Hodi! Kuna chai?','May I come in? Is there tea?')],
      words:{hodi:'may I come in?',kuna:'there is or there are',chai:'tea',maji:'water',tafadhali:'please',karibu:'welcome',asante:'thank you'},
      listen:pick('Leo nitakunywa maji, tafadhali.','Bibi had ginger tea earlier. What does she want now?','Water','Milk tea','Ginger tea','Listen for maji. Bibi can choose something different today.'),
      read:pick('Vikombe viwili viko mezani.','Which tray matches this message?','Two cups','Two spoons','Three cups','Vikombe means cups. Viwili gives the number.'),
      speak:ask('Welcome Bibi and ask which tea she likes.','Karibu! Unapenda chai gani?','Karibu! Unapenda…'),
      write:ask('Message Baba. Write “Bring me two cups, please.”','Niletee vikombe viwili, tafadhali.','Think of vijiko viwili. Change the object.','Tafadhali niletee vikombe viwili.',pair),
      stretch:ask('Offer water, then ask Bibi to be the referee.','Karibu, Bibi. Utakunywa maji? Utakuwa mwamuzi wetu?','Use u-ta- for each question. Wetu means our.'),
      pattern:grammar('Your turn to host','Hodi!   —   ___, Bibi!','Karibu','Asante','Karibu welcomes the guest in. Asante means thank you. Try a question next, like Utakunywa chai?'),
      meaning:'May I come in? Welcome, Grandma!',
      culture:['A place at the table','Nia is making a card for a guest who lives far away. What small thing on a video call would make you feel at home?'],
      family:['Your guest arrives','Let a toy do the knocking. Offer a drink, let your guest change their mind and start again with a new host.','Karibu! Unapenda chai gani?','Welcome! What kind of tea do you like?'],
      ending:'You’ve welcomed Bibi. Nia starts drawing a route on her invitation. She needs someone who knows how to get across Nairobi.',
      next:'Meet Juma at the matatu stage and listen for his destination.'
    }
  ];
  // In a workshop the learner takes one side of a five-turn conversation.
  const [name,place,drink,memory,weather]=call;
  const tea = days[5].scenes[0][1], welcome=days[7].speak.model;
  const water=days[7].listen.sw, twoSpoons=days[6].speak.model;
  const spoon=days[6].read.sw;
  const person='Huyu ni nani?', blue='Kikombe hiki cha bluu ni cha nani?';
  const match='Tutacheza wapi?', where='Baba yuko wapi?', tray='Vikombe vingapi viko mezani?';
  const actors = [
    ...days.flatMap(d=>d.scenes), ...call.map(([sw,en])=>line('Nia',sw,en)),
    line('Bibi',water,'I’ll have water today, please.'),
    line('Nia',person,'Who is this?'), line('Baba',blue,'Whose blue cup is this?'),
    line('Nia',match,'Where will we play?'), line('Nia',where,'Where is Dad?'),
    line('Baba',tray,'How many cups are on the table?'),
    line('Bibi','Asante! Sasa tucheze.','Thank you! Now let’s play.')
  ];
  const count=[tray,'Tell Baba there are three cups on the table.',table];
  const guest=[blue,'Say it belongs to Grandma.','Ni cha Bibi!'];
  const bring=[cups.transfer.cue,'Ask for two cups.',pair];
  const who=[person,'Introduce your dad.',days[1].speak.model];
  const host=[days[7].scenes[0][1],'Welcome your visitor. Ask which tea they like.',welcome];
  const change=[water,'Ask someone to bring two cups for water.',pair];
  const choose=[tea,'Choose ginger tea politely.',days[5].scenes[1][1]];
  const other=[drink[0],'Tell your host which drink you like.',drink[3]];
  const forecast=[weather[0],'Make a plan if it rains.',rainPlan];
  const dry=[rain.transfer.cue,'Move the match outside.',outdoors];
  const spoons=[twoSpoons,'Hand them over and offer one more.',days[6].scenes[1][1]];
  const missing=[spoon,'There’s only one spoon. Ask for two.',twoSpoons];
  const talk = [
    call.map(([sw,en,,model])=>[sw,en,model]),
    [who,[where,'Say he’s at home.',days[1].write.model],[place[0],'Say where you are.',place[3]],
      ['Leo mimi ni kipa!','Ask the goalkeeper about the rain.',rain.pages[0][1]],forecast],
    [[where,'Tell Nia where the goalkeeper is.','Baba yuko sebuleni.'],forecast,
      [rain.pages[1][1],'Ask what Baba will wear.',rain.pages[2][1]],
      [rain.pages[2][1],'Play Baba. Explain why you need socks.',rain.pages[3][1]],dry],
    [count,guest,[one,'Correct the number to three cups.',table],bring,host],
    [guest,[cups.pages[4][1],'Welcome Bibi and offer her tea.',offer],choose,change,[match,'Suggest the living room.',weather[3]]],
    [host,choose,other,[days[5].scenes[1][1],'Report the order to Baba.',days[5].speak.model],change],
    [bring,count,missing,spoons,[days[6].scenes[1][1],'Say you need only two.',days[6].stretch.model]],
    [host,other,change,[days[6].write.model,'Invite Bibi to referee.',days[7].stretch.model],
      ['Asante! Sasa tucheze.','Suggest a plan now that the rain has stopped.',outdoors]]
  ];
  // Only reveal these after the last line in the scene.
  const recaps=[
    'Nia introduced herself and told you she’s at home. She wants to know where you are.',
    'That was Baba in the living room. He wants to be the goalkeeper.',
    'The rain moved the game indoors. Baba turned a pair of socks into a football.',
    'Nia counted two people, but Baba asked for three cups. Who uses the blue one?',
    'The blue cup belongs to Bibi. She’s come to referee the match.',
    'Baba had the milk ready, but Bibi asked for ginger tea.',
    'Nia asked for two spoons and Baba offered her another one.',
    'Bibi is at the door again. This time you’re the host.'
  ];
  const gaps=['Ninaitwa','Yuko','ikinyesha','vitatu','Utakunywa','Ninapenda','viwili','viwili'];
  days.forEach((d,i)=>{d.gap=gaps[i];d.recap=recaps[i];});
  const extend=typeof module!=='undefined'?require('./mtaani.js'):Mtaani;
  const landmarks=extend({stories,days,talk,actors,pick,ask,grammar,line});
  (typeof module!=='undefined'?require('./mwongozo.js'):Mwongozo)(days);
  const prompts=new Set(actors.map(row=>row[1]));
  for(const d of days) {
    for(const w of Object.keys(d.words)) prompts.add(w);
    for(const t of [d.listen.sw,d.read.sw,d.speak.model,d.write.model,d.stretch.model,
      d.family[2],d.pattern.sentence.replace('___',d.pattern.correct)]) prompts.add(t);
  }
  for(const row of drinks) row.slice(1).forEach(v=>prompts.add(v));
  for(const turns of talk) for(const [cue,,model] of turns) { prompts.add(cue); prompts.add(model); }
  return {days,call,drinks,talk,actors,landmarks,prompts:[...prompts]};
})(typeof module!=='undefined' ? require('./stories.js') : STORIES);
if(typeof module!=='undefined') module.exports=Nyumbani;
