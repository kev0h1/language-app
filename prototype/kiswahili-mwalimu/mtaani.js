// Illustrated postcards for Nia’s invitation, days 9–15. The fare is fictional.
// The first option is the key. All alternatives are shuffled by the reader.
function Mtaani({stories,days,talk,actors,pick,ask,grammar,line}) {
  const ride=stories.find(s=>s.id==='matatu'), coast=stories.find(s=>s.id==='lamu');
  const fare=ride.pages[1][1],cost=ride.pages[2][1],stop='Utashuka wapi?';
  const askMarket='Samahani, nauli ya kwenda sokoni ni shilingi ngapi?';
  const again='Samahani, sikusikia. Umesema ni shilingi ngapi?';
  const eighty='Ni shilingi themanini.',plan='Nitashuka sokoni.',request='Nishushe sokoni, tafadhali.';
  const three='Ninataka maembe matatu. Ni shilingi ngapi?',pair='Ninataka maembe mawili, tafadhali.';
  const door='Mlango wa katikati ni wa Babu.',crowd='Ninaona milango mitatu yenye maua!';
  const order='Kwanza pita soko, kisha geuka kushoto.';
  const turn='Geuka kulia. Mlango wa bluu uko kushoto.',where='Nikipita soko, nigeuke wapi?';
  const animal='Nani alilipa nauli kwanza?',paid='Ng’ombe alilipa kwanza.';
  const wait='Utanisubiri wapi?',market='Nitakusubiri sokoni, karibu na mlango wa bluu.';
  const newStop='Tukutane sokoni badala ya shuleni.',school='Nitakusubiri karibu na shule.';
  const which='Unataka maembe mangapi?',ripe='Nina embe moja tu lililoiva.';
  const one='Basi nipe embe moja. Ni shilingi ngapi?';
  const guide='Pita soko, kisha geuka kulia.', gate='Mlango wa bluu uko wapi?';
  const fruit='Bibi, nimekuletea maembe mawili.',thanks='Asante! Tutakutana wapi?';
  const price='Nauli ni shilingi ngapi?', take='Ni shilingi mia moja.',change='Nirudishie shilingi ishirini, tafadhali.';
  const confirm='Umesema shilingi themanini, sivyo?',left='Geuka kushoto.',right='Geuka kulia.';
  const missing='Nimepotea. Niko sokoni.',clarify='Samahani, urudie tafadhali.';
  const blue='Nitakusubiri karibu na mlango wa bluu.',guest='Karibu! Njoo ndani.';
  const fareWords={...ride.words,samahani:'excuse me',ngapi:'how many or how much',shilingi:'shillings',kwenda:'to go',wapi:'where'};
  const pathWords={...coast.words,geuka:'turn',kulia:'to the right',soko:'market',kisha:'then',bluu:'blue',uko:'is located',wapi:'where'};
  const add=(day,turns)=>{
    days.push(day);
    actors.push(...day.scenes);
    talk.push(turns);
  };
  add({
    title:'Juma checks the fare',sw:'Nauli ya kwenda mjini',art:'matatu',place:'Nairobi',unit:'Price or place?',
    goal:'Catch the fare, ask again, then check your change.',
    start:'Nia needs a route for her invitation. On the first postcard, Juma is looking for a matatu to town.',
    recap:'Juma heard eighty shillings. The conductor is waiting for him to name a stop.',
    scenes:ride.pages.slice(0,3),words:fareWords,
    listen:pick(cost,'What is the fare on this ride?','80 shillings','18 shillings','100 shillings','Themanini means eighty. Kumi na nane means eighteen.'),
    read:pick(stop,'What does the conductor need now?','A stop','An amount','A name','Wapi asks for a place. Ngapi asks for a number.'),
    speak:ask('Ask how much it costs to go to town.',fare,'Samahani, nauli…','Nauli ya kwenda mjini ni shilingi ngapi?','Nauli ya kwenda mjini ni ngapi?'),
    write:ask('Ask how much the ride to the market costs.',askMarket,'Replace mjini with sokoni.','Nauli ya kwenda sokoni ni shilingi ngapi?'),
    stretch:ask('You missed the price. Apologise and ask the conductor to repeat the amount.',again,'Sikusikia means I didn’t hear.','Samahani, nauli ni shilingi ngapi?','Sikusikia. Umesema shilingi ngapi?'),
    gap:'sokoni',pattern:grammar('A price or a place?', 'Nauli ni shilingi ___?', 'ngapi','wapi','The price is a number, so ask ngapi. Ask wapi about a place.'),
    meaning:'How much is the fare?',
    culture:['A moving landmark','Nairobi matatu artists use lettering and portraits. Pick one detail on Juma’s vehicle that would help you find it again. The fare belongs to this story.',ride.source],
    family:['A matatu at home','Arrange two seats. Take turns calling a stop and collecting pretend coins.',stop,'Where will you get off?'],
    ending:'Juma has the fare ready. He looks through the window and spots someone he knows.',
    next:'Will he tell the conductor his plan or ask to be let off?'
  },[
    [stop,'Say you’ll get off at the market.',plan],[price,'Tell the passenger the price.',eighty],
    [eighty,'Confirm the amount you heard.',confirm],[take,'You paid 100 for an 80-shilling ride. Ask for your change.',change],
    [stop,'Ask to be dropped at the market.',request]
  ]);
  add({
    title:'Grandma got there first',sw:'Bibi amefika kwanza',art:'market',place:'Nairobi',unit:'Plans and requests',
    goal:'Tell Grandma your plan and ask the conductor to stop.',
    start:'The matatu slows down. Juma sees someone familiar between the fruit stalls.',
    recap:'Juma asked to get off at the market. His grandmother had already arrived.',
    scenes:[line('Kondakta',stop,'Where will you get off?','fare'),ride.pages[3]],words:{...fareWords,aisee:'wow',bibi:'grandmother here',hapa:'here',tayari:'already',yuko:'she is here or there'},
    listen:pick(ride.pages[3][1],'What surprised Juma?','Grandma was there already','He missed the stop','The market was closed','Yuko hapa tayari means she’s already here.'),
    read:pick(plan,'Which kind of message is this?','My plan','A request','A question','Ni-ta-shuka describes my plan. Nishushe asks someone to let me off.'),
    speak:ask('Ask the conductor to drop you at the market.',request,'Nishushe…','Tafadhali nishushe sokoni.','Nishushe sokoni.'),
    write:ask('Tell Grandma you’ll get off at the market.',plan,'Ni-ta- means I will.','Bibi, nitashuka sokoni.'),
    stretch:ask('Send Grandma your plan. Then make a request to the conductor.','Bibi, nitashuka sokoni. Nishushe sokoni, tafadhali.','Change the person you’re speaking to.','Nitashuka sokoni. Tafadhali nishushe sokoni.'),
    gap:'Nitashuka',pattern:grammar('Plan or request?', 'Tafadhali ___ sokoni.', 'nishushe','nitashuka','Nishushe asks for help. Nitashuka tells someone your plan.'),
    meaning:'Please drop me at the market.',
    culture:['A familiar face','Juma says Aisee! when he spots his grandmother. Try using surprise with a friend, then send a calmer message to Grandma.'],
    family:['Call the stop','Take turns playing the conductor. Point to a pretend stop before naming it.',stop,'Where will you get off?'],
    ending:'Grandma waves from the fruit stall. She has left the shopping to Juma.',
    next:'How would you ask for just enough mangoes for two people?'
  },[
    [stop,'Tell the conductor your plan.',plan],[plan,'Make that a request instead.',request],
    [request,'Ask where the passenger will get off.',stop],[stop,'Ask for the fare first.',price],
    [cost,'You can see the market now. Ask to get off.',request]
  ]);
  add({
    title:'Mangoes for two',sw:'Maembe ya watu wawili',art:'market',place:'Nairobi',unit:'Counting fruit',
    goal:'Change an order when the seller has only one ripe mango.',
    start:'Juma’s grandmother wants a mango each. The seller has a problem.',
    recap:'Juma asked for two mangoes. The seller only has one ripe one.',
    scenes:[line('Muuzaji',which,'How many mangoes would you like?'),line('Juma',pair,'I’d like two mangoes, please.'),line('Muuzaji',ripe,'I only have one ripe mango.')],
    words:{embe:'mango',maembe:'mangoes',mangapi:'how many, for mangoes',mawili:'two, for mangoes',ninataka:'I want',nina:'I have',moja:'one',lililoiva:'that is ripe',tafadhali:'please'},
    listen:pick(ripe,'How many ripe mangoes are available?','One','Two','Three','Moja tu means only one. Juma asked for two.'),
    read:pick(which,'What should Juma give the seller?','A quantity','A price','A destination','Mangapi goes with maembe. The seller wants a quantity.'),
    speak:ask('Ask the seller for two mangoes.',pair,'Ninataka maembe…','Nipe maembe mawili, tafadhali.','Naomba maembe mawili.'),
    write:ask('Change the order to three mangoes and ask the price.',three,'Use ma- for this number too.','Naomba maembe matatu. Ni shilingi ngapi?'),
    stretch:ask('Only one is ripe. Change the order and ask how much it costs.',one,'Embe moja for one. End with a price question.','Nipe embe moja, tafadhali. Ni shilingi ngapi?'),
    gap:'matatu',pattern:grammar('Two of what?','Ninataka maembe ___, tafadhali.','mawili','viwili','Vikombe viwili, watu wawili, maembe mawili. Each noun changes the form of two.'),
    meaning:'I’d like two mangoes, please.',
    culture:['At the stall','Grandma lets Juma choose. What would you look for in a mango for someone else? Let the seller tell you what is available.'],
    family:['A fruit stall','Draw mangoes on paper and pass the right number to your customer. Swap roles.',which,'How many mangoes would you like?'],
    ending:'The two of them share one ripe mango. Nia draws a fruit stall on her invitation.',
    next:'On the next postcard, Amina has a picture of a house but no directions.'
  },[
    [which,'Ask for two mangoes.',pair],[ripe,'Accept one, then ask the price.',one],
    [eighty,'The next stall has plenty. Ask for three and check the price.',three],
    [which,'Change back to two.',pair],[pair,'Tell Grandma you brought her two.',fruit]
  ]);
  add({
    title:'Three doors in Lamu',sw:'Milango mitatu',art:'doors',place:'Lamu',unit:'Details and direction',
    goal:'Help Amina pick the right doorway from three similar ones.',
    start:'Nia turns to a postcard from Lamu. Amina has a photograph of Babu’s house. The directions sound easy.',
    recap:'All three doors have flowers. The middle one belongs to Babu.',
    scenes:[line(...coast.pages[0].slice(0,3),'lamu'),coast.pages[1],line('Amina',crowd,'I see three doors with flowers!'),line('Mvuvi',door,'The middle door is Grandpa’s.')],
    words:{...pathWords,milango:'doors',mitatu:'three, for doors',babu:'grandfather',yenye:'with',picha:'picture',pita:'go past'},
    listen:pick(coast.pages[1][1],'Which way should Amina turn?','Left','Right','Back','Kushoto is left. The carving alone doesn’t identify the door.'),
    read:pick(door,'Which door belongs to Babu?','The middle one','The first one','The last one','Katikati locates the door among the others.'),
    speak:ask('Tell Amina the middle door belongs to Babu.',door,'Mlango wa…','Mlango wa Babu ni ule wa katikati.'),
    write:ask('Describe three doors with flowers.',crowd,'Use milango mitatu for three doors.','Milango mitatu yenye maua.'),
    stretch:ask('Amina tried the first door. Correct her and identify the middle one.','Si wa kwanza. Mlango wa Babu ni ule wa katikati.','Start by ruling out the first one.'),
    gap:'mitatu',pattern:grammar('One door, three doors','Ninaona milango ___ yenye maua!','mitatu','vitatu','Mlango mmoja becomes milango mitatu. Compare vikombe vitatu.'),
    meaning:'I see three doors with flowers!',
    culture:['Carved doors','Lamu Old Town is known for its carved wooden doors and courtyards. Which detail in the picture would help a visitor find this particular door?',coast.source],
    family:['Find the key','Draw three doors. Hide a paper key behind one. Give a clue, then swap.',door,'The middle door is Grandpa’s.'],
    ending:'Babu opens the middle door. On her own drawing, Nia adds a blue door to help her guest.',
    next:'A drop of tea is about to change Nia’s map.'
  },[
    [crowd,'Identify Babu’s door.',door],[door,'Ask where the blue door is.',gate],
    [gate,'Give the turn and location.',turn],[missing,'Send the visitor past the market to the right.',guide],
    [where,'Give the opposite turn.',left]
  ]);
  add({
    title:'The smudged invitation',sw:'Ramani ya Nia',art:'invite',place:'Nairobi',unit:'Giving directions',
    goal:'Repair the missing turn and choose a landmark for your guest.',
    start:'Back in Nairobi, tea has washed an arrow off Nia’s drawing. Baba tries following her route.',
    recap:'Baba needs to turn right after the market. The blue door will be on his left.',
    scenes:[line('Baba',where,'If I go past the market, where should I turn?'),line('Nia',turn,'Turn right. The blue door is on the left.')],
    words:{...pathWords,nikipita:'if I go past',nigeuke:'should I turn'},
    listen:pick(turn,'What is on the left?','The door','The turn','The market','The turn is right. After the turn the door is on the left.'),
    read:pick(guide,'What happens first?','Pass the market','Turn right','Enter the house','Kisha means then. It introduces the next action.'),
    speak:ask('Tell Baba to turn right and look for a blue door on the left.',turn,'Geuka…','Geuka kulia. Utaona mlango wa bluu kushoto.'),
    write:ask('Change the route. First pass the market, then turn left.',order,'Use kwanza and kisha.','Kwanza pita soko, kisha ugeuke kushoto.'),
    stretch:ask('Correct Baba. The turn is right, the door is on the left.','Usigeuke kushoto. Geuka kulia. Mlango uko kushoto.','Usigeuke tells someone not to turn.'),
    gap:'kushoto',pattern:grammar('First and then','Kwanza pita soko, ___ geuka kushoto.','kisha','kwanza','Kwanza introduces the first step. Kisha puts the next one in order.'),
    meaning:'First go past the market, then turn left.',
    culture:['A clue for a friend','Amina needed a detail that picked out one door. Which landmark should Nia put on her imaginary map? Choose a fictional place.'],
    family:['A map under your feet','Make a route between two cushions. One person gives directions and the other walks.',right,'Turn right.'],
    ending:'Nia adds your landmark. Baba can follow the route again.',
    next:'Bibi wants a story to tell on the ride. Who paid the taxi fare?'
  },[
    [where,'Give a right turn.',right],[gate,'Explain the turn and the location.',turn],
    [missing,'Give a different route. Send the guest left after the market.',order],
    [left,'Reverse the turn.',right],[thanks,'Arrange to meet by the blue door.',blue]
  ]);
  add({
    title:'Who paid for the ride?',sw:'Nani alilipa nauli?',art:'matatu',place:'Hadithi',unit:'Talking about the past',page:'0004-03',
    goal:'Hear a human storyteller, then retell one event to Nia.',
    start:'Nia has a question about the taxi story. Look back at the end of the ride.',
    recap:'The driver asked for the fares. Cow paid first.',
    scenes:[line('Nia',animal,'Who paid the fare first?'),line('Baba',paid,'Cow paid first.')],
    words:{nani:'who',alilipa:'paid',nauli:'fare',kwanza:'first',dereva:'driver',yake:'his or her, for nauli'},
    listen:pick(animal,'What is Nia asking about?','The first passenger to pay','The size of the fare','The next stop','Nani asks who. Kwanza asks who came first here.'),
    read:pick(paid,'When did this happen?','It already happened','It will happen','It is a request','The -li- in alilipa marks an event in the past.'),
    speak:ask('Tell Nia who paid first.',paid,'Ng’ombe…','Ng’ombe alilipa nauli kwanza.'),
    write:ask('Write that Juma paid his fare.','Juma alilipa nauli yake.','Keep -li- to mark a past event.','Juma alilipa nauli.'),
    stretch:ask('Imagine you’re the driver. Say that you asked the passengers to pay and Cow paid first.','Niliwaomba walipe nauli. Ng’ombe alilipa kwanza.','Niliwaomba means I asked them.'),
    gap:'alilipa',pattern:grammar('Looking back','Juma ___ nauli yake.','alilipa','atalipa','A-li-lipa is in the past. A-ta-lipa means he will pay.'),
    meaning:'Juma paid his fare.',
    culture:['Two journeys','Lauwo George reads the animal tale. Juma is on a different ride in a fictional Nairobi story. What question about the fare could you ask in both?'],
    family:['Tell it again','Choose an animal each. Make its sound, then pass an imaginary coin to the driver.',animal,'Who paid the fare first?'],
    ending:'Nia draws a taxi beside the matatu. She calls to test the invitation.',
    next:'Listen carefully. The meeting place is about to change.'
  },[
    [animal,'Name the passenger and say who paid first.',paid],[paid,'Ask the question in return.',animal],
    [price,'Tell the passenger the price from Juma’s story.',eighty],[eighty,'Ask for confirmation.',confirm],
    [confirm,'Retell what Juma did afterwards.','Juma alilipa nauli yake.']
  ]);
  add({
    title:'Meet me at the blue door',sw:'Tukutane wapi?',art:'doors',place:'Nairobi',unit:'Changing the plan',
    goal:'Give a route and respond when the guest changes the meeting point.',
    start:'Nia calls to try out her picture map. The plan is to meet near the school.',
    recap:'The meeting point has moved from the school to the market. Let the guest know you heard.',
    scenes:[line('Nia',wait,'Where will you wait for me?','invite'),line('Baba',school,'I’ll wait for you near the school.','invite'),line('Nia',newStop,'Let’s meet at the market instead of the school.')],
    words:{...pathWords,utanisubiri:'will you wait for me',nitakusubiri:'I’ll wait for you',karibu:'near, with na',shule:'school',tukutane:'let’s meet',badala:'instead, with ya',sokoni:'at the market'},
    listen:pick(newStop,'Where should you go now?','To the market','To the school','To the taxi','Badala ya introduces the place being replaced.'),
    read:pick(market,'Who is waiting for whom?','I’m waiting for you','You’re waiting for me','We’re waiting for Juma','Ni-ta-ku-subiri means I will wait for you.'),
    speak:ask('Confirm the new meeting point at the market by the blue door.',market,'Nitakusubiri…','Nitakusubiri karibu na mlango wa bluu sokoni.'),
    write:ask('Change the meeting point back to the school. Tell your guest you’ll wait nearby.',school,'Use karibu na for near.','Nitakusubiri karibu na shule yetu.'),
    stretch:ask('Confirm the new meeting point. Give the turn, then welcome your guest.','Nitakusubiri sokoni. Geuka kulia. Karibu!','Confirm the market first. Use a right turn.'),
    gap:'shule',pattern:grammar('Me or you?', '___ sokoni, karibu na mlango wa bluu.','Nitakusubiri','Utanisubiri','Ni-ta-ku-subiri means I will wait for you. U-ta-ni-subiri reverses our roles.'),
    meaning:'I’ll wait for you at the market by the blue door.',
    culture:['Two ways to use karibu','Nia used karibu at the door to welcome Bibi. Here karibu na helps a guest locate a place. Try both when your guest arrives.'],
    family:['Change the stop','Move the pretend stop while the guest travels. Give one new clue, then welcome them.',wait,'Where will you wait for me?'],
    ending:'The guest finds the blue door. Nia adds the route to her invitation and sets down her pencil.',
    next:'You can revisit the route or choose another Kenyan story in Explore.'
  },[
    [stop,'Ask the conductor to stop at the market.',request],[missing,'Send the guest past the market and to the right.',guide],
    [gate,'Explain the turn and location.',turn],[wait,'Confirm the meeting place at the market by the blue door.',market],
    ['Nimefika!','Welcome the guest inside.',guest]
  ]);
  // Each closing message joins two intentions from different scenes in one reply.
  // Keep clauses separate for exact recording playback, including at slow speed.
  const messages=[
    ['Nauli ni 80. Umempa kondakta 100. Hakikisha umesikia bei vizuri, kisha uombe chenji yako. Taja kiasi.',
      'You paid 100 for an 80-shilling ride. Confirm the fare, then ask for the correct change.',[confirm,change]],
    ['Unataka kushuka sokoni lakini huna uhakika wa nauli. Uliza bei ya safari hiyo kisha uombe kushushwa hapo.',
      'Check the fare to the market, then ask to be let off there.',[askMarket,request]],
    ['Badili mawazo mbele ya muuzaji. Anza kwa kuomba maembe mawili. Kisha kubali lile moja lililoiva na uulize bei yake.',
      'Start by ordering two mangoes. Then change your mind, accept one and ask the price.',[pair,one]],
    ['Amina anaona milango mingapi yenye maua? Jibu kama Amina, kisha useme upi ni wa Babu.',
      'As Amina, describe how many doors have flowers. Then say which one is Grandpa’s.',[crowd,door]],
    ['Mgeni anatoka sokoni. Mwambie apite soko kisha ageuke kulia. Malizia kwa kumwambia utamsubiri karibu na mlango wa bluu.',
      'Send your guest past the market and to the right, then promise to wait beside the blue door.',[guide,blue]],
    ['Simulia safari zote mbili. Anza na Juma na nauli yake, kisha taja mnyama aliyelipa kwanza kwenye teksi.',
      'Retell both rides. Say Juma paid his fare, then name the animal who paid first in the taxi.',[days[13].write.model,paid]],
    ['Mgeni bado anaelekea shuleni. Badili mpango na umwambie mahali hasa utakapomsubiri sokoni.',
      'The guest is still heading to school. Change the meeting point to the market, then specify exactly where you’ll wait.',[newStop,market]]
  ];
  messages.forEach(([ke,task,lines],i)=>{
    days[i+8].message={ke,task,lines,model:lines.join(' '),hint:lines[0].split(' ')[0]+'…'};
  });
  actors.push(line('Kondakta',eighty),line('Kondakta',take),line('Baba',gate),line('Nia',missing),line('Nia','Nimefika!'),line('Baba',guide));
  return {blue,school,market};
}
if(typeof module!=='undefined')module.exports=Mtaani;
