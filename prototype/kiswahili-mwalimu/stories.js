// Original fictional scenes in Kenyan Kiswahili. Sources below cover the cultural notes.
// Each page is [speaker, Kiswahili, translation, optional illustration]. The first
// option is the key in the source only. Choices are shuffled before presentation.
const STORIES = [
  {
    id: 'matatu', title: 'Matatu to town', sw: 'Matatu ya kwenda mjini', region: 'Nairobi',
    recap: 'Juma took a matatu to buy mangoes for Grandma. She beat him to the market.',
    topic: 'Modern life', level: 1, goal: 'Ask the fare and say where you’d like to get off.',
    pages: [
      ['Juma', 'Ninasubiri matatu. Nataka kwenda sokoni kumnunulia bibi yangu maembe.', 'I’m waiting for a matatu. I want to go to the market to buy my grandmother some mangoes.', 'stage'],
      ['Juma', 'Samahani, nauli ya kwenda mjini ni shilingi ngapi?', 'Excuse me, how much is the fare to town?', 'fare'],
      ['Kondakta', 'Ni shilingi themanini. Utashuka wapi?', 'It’s eighty shillings. Where will you get off?', 'matatu'],
      ['Juma', 'Nishushe sokoni, tafadhali. Aisee, bibi yuko hapa tayari!', 'Drop me at the market, please. Oh wow, Grandma is already here!', 'market']
    ],
    words: {matatu:'a public minibus', sokoni:'at the market', maembe:'mangoes', nauli:'fare', mjini:'in town', themanini:'eighty', utashuka:'you will get off', nishushe:'drop me off'},
    noteTitle: 'Who painted your ride?',
    note: 'Nairobi’s matatu artists turn a vehicle into a moving mural. A portrait on the back, a nickname across the windscreen and the music inside can give a bus its own following. You may hear an especially flashy one called a nganya.',
    source: ['The Star · Matatu culture','https://www.the-star.co.ke/sasa/lifestyle/2026-01-20-culture-on-wheels-nairobi-matatus-turn-public-transport-into-mobile-art-installations'],
    listen: [2, 'How much does the conductor ask for?', 'Eighty shillings', 'Eighteen shillings', 'Eight shillings'],
    read: ['Nitashuka sokoni. Bibi ananisubiri karibu na duka la matunda.', 'Where is Grandma waiting?', 'Near the fruit shop', 'Inside the matatu', 'At home'],
    say: ['The conductor asks “Utashuka wapi?” Ask to get off at the market.', 'Nishushe sokoni, tafadhali.', 'Try two beats of speech. Pause briefly after sokoni.'],
    write: ['Ask how much the fare is.', 'Nauli ni kiasi gani?', 'Nauli', 'A fare is nauli. Kiasi gani asks “how much?”', 'Nauli ni shilingi ngapi?', 'Nauli ni ngapi?'],
    transfer: {
      cue: "Utaenda wapi?",
      say: ["Tell the conductor you’re going to town.","Ninaenda mjini.","Use the destination form mjini, from mji."],
      write: ["Write “Drop me here, please.”","Nishushe hapa, tafadhali.","hapa","Hapa is where you are standing. Pale points farther away.","Tafadhali nishushe hapa."]
    },
    home: 'Imagine the market has gone by. How would you ask to get off here instead? Try using hapa.'
  },
  {
    id: 'lamu', title: 'The doors of Lamu', sw: 'Milango ya Lamu', region: 'Lamu',
    recap: 'Amina found three carved doors. Grandpa opened the middle one.',
    topic: 'History', level: 1, goal: 'Find your way through the old town using landmarks.',
    pages: [
      ['Amina', 'Jahazi linafika Lamu. Nina picha ya nyumba ya babu, lakini sijui njia.', 'The dhow arrives in Lamu. I have a photo of Grandpa’s house, but I don’t know the way.'],
      ['Mvuvi', 'Pita hapa, kisha ugeuke kushoto. Tafuta mlango wa mbao wenye maua.', 'Go this way, then turn left. Look for a wooden door with flowers on it.'],
      ['Amina', 'Ninaona milango mitatu yenye maua! Babu anacheka na kufungua ule wa katikati.', 'I see three doors with flowers! Grandpa laughs and opens the middle one.']
    ],
    words: {jahazi:'a sailing dhow', njia:'way or path', kushoto:'left', mlango:'door', mbao:'wood or timber', maua:'flowers', katikati:'middle'},
    noteTitle: 'A clue carved in wood',
    note: 'On Lamu Island, Swahili builders have worked with coral stone and mangrove timber for centuries. Many homes in the old town open onto an inner courtyard. A carved wooden doorway can be the most elaborate part you see from the street.',
    source: ['UNESCO · Lamu Old Town','https://whc.unesco.org/en/list/1055/'],
    listen: [1, 'Which way should Amina turn?', 'Left', 'Right', 'Back towards the boat'],
    read: ['Ukipita mlango wa kwanza, utaona ua wa nyumba yetu.', 'What comes into view after the first door?', 'Our courtyard', 'A boat', 'The sea'],
    say: ['Give someone directions to turn left here.', 'Geuka kushoto hapa.', 'Say ku-SHO-to. Keep all three vowels clear.'],
    write: ['Write “The door is on the left.”', 'Mlango uko kushoto.', 'kushoto', 'The direction begins with ku-. Its opposite is kulia.', 'Mlango upo kushoto.'],
    transfer: {
      cue: "Mlango uko wapi?",
      say: ["Explain that the door is on the right.","Mlango uko kulia.","Contrast ku-LI-a with ku-SHO-to."],
      write: ["Write “Turn left here.”","Geuka kushoto hapa.","kushoto","Use geuka followed by the direction.","Hapa geuka kushoto."]
    },
    home: 'Describe the way from the nearest bus stop to your front door. Where would you use kushoto?'
  },
  {
    id: 'nyatiti', title: 'Eight strings in Kisumu', sw: 'Nyuzi nane', region: 'Kisumu',
    recap: 'Atieno heard a beat by the lake and spotted the ring on the musician’s toe.',
    topic: 'Communities', level: 2, goal: 'Listen for numbers and describe what you hear.',
    pages: [
      ['Atieno', 'Tukiwa kando ya ziwa, nasikia muziki. Sioni anayepiga ngoma.', 'By the lake, I hear music. I can’t see who’s playing the drum.'],
      ['Mjomba', 'Sikiliza vizuri. Hiyo ni nyatiti. Ina nyuzi nane.', 'Listen closely. That’s a nyatiti. It has eight strings.'],
      ['Atieno', 'Sasa naona pete kwenye kidole cha mguu wa mwanamuziki. Kumbe mdundo unatoka hapo!', 'Now I see a ring on the musician’s toe. So that’s where the beat comes from!']
    ],
    words: {ziwa:'lake', muziki:'music', ngoma:'drum or dance', nyuzi:'strings', nane:'eight', pete:'ring', mdundo:'beat'},
    noteTitle: 'Listen for a second instrument',
    note: 'In Luo musical traditions, a nyatiti player can play a melody and keep time at once. Listen for the eight strings of the lyre, then for a metal toe ring tapping the wood. Bells at the ankle add another layer.',
    source: ['Singing Wells · Nyatiti','https://www.singingwells.org/instruments/nyatiti/'],
    listen: [1, 'How many strings does the player have?', 'Eight', 'Four', 'Nine'],
    read: ['Mwanamuziki anapiga nyatiti huku akiimba hadithi ya familia yetu.', 'What is the musician doing while playing?', 'Singing a family story', 'Tuning the strings', 'Calling people to dance'],
    say: ['Ask how many strings the nyatiti has.', 'Nyatiti ina nyuzi ngapi?', 'Treat ny at the start of nyuzi as one sound, as in canyon.'],
    write: ['Write “The nyatiti has eight strings.”', 'Nyatiti ina nyuzi nane.', 'nane', 'The number follows the noun. Eight starts with na-.'],
    transfer: {
      cue: "Unasikia nini?",
      say: ["Say that you can hear music.","Ninasikia muziki.","Keep the i and a in sikia distinct."],
      write: ["Write “How many strings does it have?”","Ina nyuzi ngapi?","ngapi","Put the question word after nyuzi."]
    },
    home: 'Tap a steady pulse and name a sound you hear above it. Ask someone which instrument they remember hearing at home.'
  },
  {
    id: 'seedlings', title: 'A seedling for tomorrow', sw: 'Mche wa kesho', region: 'Nyeri',
    recap: 'Wanjiru found the tree she had planted with Grandma behind the school.',
    topic: 'History', level: 2, goal: 'Tell a family memory in the past tense.',
    pages: [
      ['Wanjiru', 'Nilipokuwa mtoto, nilipanda mti na nyanya yangu. Kila siku nilibeba maji.', 'When I was a child, I planted a tree with my grandmother. Every day I carried water.'],
      ['Wanjiru', 'Jana nilirudi kijijini na mwanangu. Hakukuwa na kivuli pale nilipokumbuka.', 'Yesterday I returned to the village with my child. There was no shade where I remembered it.'],
      ['Nyanya', 'Umesahau njia! Angalia nyuma ya shule. Sasa watoto wanasoma chini ya mti wako.', 'You’ve forgotten the way! Look behind the school. Children now study under your tree.']
    ],
    words: {nilipanda:'I planted', mti:'tree', maji:'water', jana:'yesterday', kivuli:'shade', nyuma:'behind', shule:'school'},
    noteTitle: 'The history behind a seedling',
    note: 'In 1977 Wangari Maathai founded the Green Belt Movement with the National Council of Women of Kenya. Rural women had described long walks for firewood and streams drying up. Growing trees together was one practical response.',
    source: ['Green Belt Movement · History','https://www.greenbeltmovement.org/history/'],
    listen: [1, 'When did Wanjiru go back?', 'Yesterday', 'Last year', 'This morning'],
    read: ['Tulipanda miti miwili. Mmoja ulikauka, lakini mwingine bado unakua.', 'What happened to the two trees?', 'One is still growing', 'Both dried up', 'Both are growing'],
    say: ['Tell a relative you carried water yesterday.', 'Jana nilibeba maji.', 'Hear the past tense in ni-li-beba. Keep the li short.'],
    write: ['Write “I planted a tree yesterday.”', 'Nilipanda mti jana.', 'Nilipanda', 'Combine ni- for “I”, -li- for past time and -panda for “plant”.', 'Jana nilipanda mti.'],
    transfer: {
      cue: "Ulipanda nini jana?",
      say: ["Say you planted two trees yesterday.","Nilipanda miti miwili jana.","Listen for the two mi- sounds in miti miwili."],
      write: ["Write “We planted a tree yesterday.”","Tulipanda mti jana.","Tulipanda","Change the person from ni- to tu-. Keep -li- for past time.","Jana tulipanda mti."]
    },
    home: 'Ask an older relative what used to grow near their home. Tell the story starting with Nilipokuwa mtoto.'
  },
  {
    id: 'rooftop', title: 'Nairobi after dark', sw: 'Usiku wa Nairobi', region: 'Nairobi',
    recap: 'Imani wanted the song played again. Her sister arrived just in time.',
    topic: 'Modern life', level: 2, goal: 'Request a song and pick out a change of plan.',
    pages: [
      ['Imani', 'Nimefika mapema. Juu ya paa, rafiki yangu anajaribu spika mpya.', 'I’ve arrived early. On the rooftop, my friend is testing a new speaker.'],
      ['Imani', 'Tafadhali, cheza wimbo ule tena. Dada yangu yuko njiani.', 'Please play that song again. My sister is on her way.'],
      ['Zawadi', 'Angalia nyuma yako! Nimefika kabla ya wimbo kuisha.', 'Look behind you! I’ve made it before the song ends.']
    ],
    words: {mapema:'early', paa:'roof', rafiki:'friend', wimbo:'song', tena:'again', njiani:'on the way', kabla:'before'},
    noteTitle: 'Which words belong to the city?',
    note: 'A Nairobi playlist can move between Kiswahili and Sheng in the same verse. Listen to how an artist like Lil Maina switches register in music that draws on gengetone and rap. The dialogue here uses standard Kiswahili.',
    source: ['Music In Africa · Lil Maina','https://musicinafrica.net/node/382990'],
    listen: [1, 'Why request another play?', 'Her sister is on the way', 'The speaker broke', 'She missed the song'],
    read: ['Tulitaka kurudi nyumbani, lakini tulibaki kusikiliza wimbo mmoja zaidi.', 'What changed?', 'They stayed for one more song', 'They went straight home', 'They stopped the music'],
    say: ['Politely ask the DJ to play that song again.', 'Cheza wimbo ule tena, tafadhali.', 'Hold the w in wimbo together with the i. Pause before tafadhali.'],
    write: ['Write “My sister is on the way.”', 'Dada yangu yuko njiani.', 'njiani', 'Njia is “way”. The ending -ni places someone on it.', 'Dada yangu yu njiani.'],
    transfer: {
      cue: "Dada yako amefika?",
      say: ["Say your sister is still on the way.","Dada yangu bado yuko njiani.","Keep ba-do together before yuko."],
      write: ["Write “Play that song again.”","Cheza wimbo ule tena.","tena","Tena usually comes after the object.","Cheza tena wimbo ule."]
    },
    home: 'Choose a Kenyan song you love. Write down one phrase you recognise and ask a friend how they would say it in conversation.'
  },
  {
    id: 'isukuti', title: 'Follow the drums', sw: 'Fuata mdundo', region: 'Western Kenya',
    recap: 'Linet was nervous about dancing. Her aunt took her hand and pointed out the small drum.',
    topic: 'Communities', level: 1, goal: 'Compare sizes and invite a friend to join in.',
    pages: [
      ['Linet', 'Ninasikia ngoma tatu. Moja ni kubwa, nyingine ni ya kati, na ya mwisho ni ndogo.', 'I hear three drums. One is large, another is medium and the last is small.'],
      ['Linet', 'Ninaogopa kukosea hatua. Shangazi ananipa mkono.', 'I’m afraid of getting a step wrong. Auntie offers me her hand.'],
      ['Shangazi', 'Njoo tucheze pamoja! Sikiliza ile ngoma ndogo.', 'Come and dance with me! Listen to that small drum.']
    ],
    words: {ngoma:'drums', tatu:'three', kubwa:'large', ndogo:'small', hatua:'step', pamoja:'together'},
    noteTitle: 'Three drums, many feet',
    note: 'For Isukha and Idakho communities of western Kenya, isukuti is a dance and a way of marking occasions together. Its name comes from the drums. Players use a large, a medium and a small one as singers and dancers respond.',
    source: ['UNESCO · Isukuti dance','https://ich.unesco.org/en/RL/isukuti-dance-of-isukha-and-idakho-communities-of-western-kenya-00981'],
    listen: [2, 'Which drum should Linet listen to?', 'The small one', 'The large one', 'The middle one'],
    read: ['Watoto wanaimba na wazazi wao wanacheza.', 'Who is singing?', 'The children', 'The parents', 'Everyone'],
    say: ['Invite your friend to come and dance with you.', 'Njoo tucheze pamoja!', 'Let the double o in njoo ring out.'],
    write: ['Write “Let’s dance together.”', 'Tucheze pamoja.', 'pamoja', 'The last word is also used for doing things as a group.'],
    transfer: {
      cue: "Utacheza na nani?",
      say: ["Say you will dance with your aunt.","Nitacheza na shangazi yangu.","Listen for future -ta- in nitacheza."],
      write: ["Write “I hear three drums.”","Ninasikia ngoma tatu.","tatu","Use the form tatu with ngoma.","Nasikia ngoma tatu."]
    },
    home: 'Name three things you can do pamoja this weekend. Try starting with tu- and ending the verb with -e.'
  },
  {
    id: 'kaya', title: 'At the forest’s edge', sw: 'Pembezoni mwa msitu', region: 'Kilifi',
    recap: 'Rehema waited for permission at the forest’s edge and heard a story there.',
    topic: 'Communities', level: 3, goal: 'Ask permission and understand a reason to wait.',
    pages: [
      ['Rehema', 'Tumefika pembezoni mwa msitu. Ninamwuliza mwenyeji wetu, “Tunaweza kuingia?”', 'We’ve reached the forest’s edge. I ask our host, “May we enter?”'],
      ['Mwenyeji', 'Tusubiri hapa. Lazima tuombe ruhusa kwanza.', 'Let’s wait here. We have to ask permission first.'],
      ['Rehema', 'Tunaketi nje ya msitu. Tukiwa hapo, nasikia hadithi ambayo sijasoma katika kitabu chochote.', 'We sit outside the forest. There, I hear a story I’ve never read in any book.']
    ],
    words: {msitu:'forest', mwenyeji:'host', kuingia:'to enter', tusubiri:'let’s wait', ruhusa:'permission', kwanza:'first', hadithi:'story'},
    noteTitle: 'Who decides what can be shared?',
    note: 'Mijikenda is a collective name for nine communities. Coastal Kaya forests hold the sites of ancestral settlements and remain sacred. Community custodians look after these places. Let local guidance determine what may be visited, recorded or retold.',
    source: ['UNESCO · Mijikenda Kayas','https://ich.unesco.org/en/RL/traditions-and-practices-associated-with-the-kayas-in-the-sacred-forests-of-the-mijikenda-00313'],
    listen: [1, 'What has to happen first?', 'Ask permission', 'Take a picture', 'Enter the forest'],
    read: ['Hatukupiga picha kwa sababu hatukuwa tumepewa ruhusa.', 'Why did they put the camera away?', 'They had no permission', 'They were late', 'They had already taken a photo'],
    say: ['Ask if you may record someone’s voice.', 'Naweza kurekodi sauti yako?', 'Listen for the break between sa-u in sauti.'],
    write: ['Write “We must ask for permission.”', 'Lazima tuombe ruhusa.', 'tuombe', 'After lazima, change the final -a of tuomba to -e.'],
    transfer: {
      cue: "Tufanye nini kwanza?",
      say: ["Suggest asking permission first.","Tuombe ruhusa kwanza.","Keep the final -e in tuombe."],
      write: ["Write “Let’s wait here.”","Tusubiri hapa.","Tusubiri","Subiri ends in -i. Keep that ending after tu-."]
    },
    home: 'Ask a relative whether there is a story they would like to keep in the family. Practise asking for permission before recording.'
  },
  {
    id: 'fort', title: 'The view from the fort', sw: 'Mandhari ya bandari', region: 'Mombasa',
    recap: 'From the wall of Fort Jesus, Salim could see the ships entering Mombasa’s harbour.',
    topic: 'History', level: 3, goal: 'Describe a historic place using the passive voice.',
    pages: [
      ['Salim', 'Tulisoma kuhusu Ngome ya Yesu darasani. Leo nimesimama karibu na ukuta wake.', 'We read about Fort Jesus in class. Today I’m standing beside its wall.'],
      ['Mwelekezi', 'Ngome hii ilijengwa na Wareno ili kulinda bandari ya Mombasa.', 'This fort was built by the Portuguese to protect the port of Mombasa.'],
      ['Salim', 'Kutoka hapa ninaona meli zikiingia bandarini. Sasa ninaelewa kwa nini walichagua mahali hapa.', 'From here I see ships entering the port. Now I understand why they chose this place.']
    ],
    words: {ngome:'fort', darasani:'in class', ukuta:'wall', ilijengwa:'it was built', kulinda:'to protect', bandari:'port', meli:'ships'},
    noteTitle: 'Control of a harbour',
    note: 'Portuguese forces built Fort Jesus between 1593 and 1596. Its position above Mombasa’s harbour helps explain the long struggle to control trade across the Indian Ocean. Think of the same view from a ship approaching the coast.',
    source: ['UNESCO · Fort Jesus','https://whc.unesco.org/en/list/1295/'],
    listen: [1, 'What was the fort built to protect?', 'The port', 'A school', 'A forest'],
    read: ['Ukuta ulijengwa zamani, lakini lango lilitengenezwa jana.', 'Which feature was worked on yesterday?', 'The gate', 'The wall', 'The port'],
    say: ['Ask when the fort was built.', 'Ngome ilijengwa lini?', 'Keep the w in -jengwa. It changes “built” to “was built”.'],
    write: ['Write “The fort was built long ago.”', 'Ngome ilijengwa zamani.', 'ilijengwa', 'Use i- for ngome, -li- for the past and -jengwa for the passive.', 'Zamani ngome ilijengwa.'],
    transfer: {
      cue: "Ngome ilijengwa lini?",
      say: ["Say the fort was built long ago.","Ngome ilijengwa zamani.","Keep the passive -w- before the final a."],
      write: ["Write “When was the fort built?”","Ngome ilijengwa lini?","lini","Use lini after the passive verb.","Ni lini ngome ilijengwa?"]
    },
    home: 'Choose an old building you know. Ask when it was built and what it was used for.'
  },
  {
    id:'rain', series:1, title:'Before the rain', sw:'Kabla ya mvua', region:'Nairobi',
    recap: 'When rain kept Nia inside, Dad made a football out of two socks.',
    topic:'Home', level:1, goal:'Make a plan for a rainy afternoon with Nia and her dad.',
    pages:[
      ['Nia','Baba, mvua ikinyesha, tutacheza wapi?','Dad, if it rains, where will we play?'],
      ['Baba','Tutacheza sebuleni. Niletee soksi mbili.','We’ll play in the living room. Bring me two socks.'],
      ['Nia','Mbili tu? Na wewe utavaa nini?','Just two? And what will you wear?'],
      ['Baba','Hizi ni za kutengeneza mpira! Mimi nitakuwa kipa.','These are for making a ball! I’ll be the goalkeeper.','goal'],
      ['Nia','Goli! Kumbe hapa ndipo soksi zangu zinapotelea!','Goal! So this is where my socks disappear to!','goal']
    ],
    words:{mvua:'rain',ikinyesha:'if it rains',tutacheza:'we will play',sebuleni:'in the living room',niletee:'bring me',soksi:'socks',mbili:'two',mpira:'ball',kipa:'goalkeeper',goli:'goal'},
    noteTitle:'When do the rains come?',
    note:'In Nairobi, the long rains usually fall from March to May. A second, shorter rainy season often comes between October and December. The timing varies across Kenya. What did your family do when a downpour interrupted a game?',
    source:['Kenya Meteorological Department · Seasons','https://meteo.go.ke/documents/105/SoC_Kenya_2023_final.pdf#page=6'],
    listen:[1,'Where does Dad suggest playing?','In the living room','In the kitchen','In the garden'],
    read:['Mvua ikikoma, tutacheza nje. Kwa sasa, Baba ni kipa sebuleni.','When will they go outside?','When the rain stops','As soon as it rains','When Dad scores'],
    say:['Ask Dad where you’ll play if it rains.','Baba, mvua ikinyesha, tutacheza wapi?','Pause after ikinyesha. The question comes in the second half.'],
    write:['Write “If it rains, we’ll play inside.”','Mvua ikinyesha, tutacheza ndani.','ikinyesha','Use i-ki-nyesha for the condition and tu-ta-cheza for the plan.','Tutacheza ndani mvua ikinyesha.','Ikiwa mvua itanyesha, tutacheza ndani.'],
    transfer:{
      cue:'Mvua ikikoma, tutacheza wapi?',
      say:['Say that if the rain stops, we’ll play outside.','Mvua ikikoma, tutacheza nje.','Keep the -ki- in ikikoma. Change the plan to nje.'],
      write:['Write “If the rain stops, we’ll go outside.”','Mvua ikikoma, tutatoka nje.','tutatoka','Use tu- for we and -ta- for what happens next.','Tutatoka nje mvua ikikoma.']
    },
    home:'Finish “Mvua ikinyesha…” with a plan of your own. Then ask someone what they used for a ball when they were small.'
  },
  {
    id:'cups', series:2, title:'The third cup', sw:'Kikombe cha tatu', region:'Nairobi',
    recap: 'The spare cup belonged to Bibi. She came to referee Nia’s match.',
    topic:'Home', level:1, goal:'Find out who is coming for tea by counting the cups.',
    pages:[
      ['Baba','Nia, tafadhali weka vikombe vitatu mezani.','Nia, please put three cups on the table.'],
      ['Nia','Vikombe vitatu? Lakini sisi ni wawili tu!','Three cups? But there are only two of us!'],
      ['Baba','Kikombe hiki cha bluu ni cha nani? Unakumbuka?','Whose blue cup is this? Do you remember?'],
      ['Nia','Ni cha Bibi! Baba, kuna mtu anagonga mlango!','It’s Grandma’s! Dad, someone is knocking at the door!'],
      ['Bibi','Hodi! Nimesikia kuna mechi. Nimekuja kuwa mwamuzi!','May I come in? I hear there’s a match. I’ve come to be the referee!','bibi']
    ],
    words:{weka:'put or set down',vikombe:'cups',vitatu:'three, with vikombe',mezani:'on the table',wawili:'two people',kikombe:'cup',bluu:'blue',anagonga:'is knocking on',mlango:'door',hodi:'may I come in?',mwamuzi:'referee'},
    noteTitle:'How do you take your chai?',
    note:'In Nia’s kitchen, Baba brews black tea with milk. Other Kenyan tea drinkers take it black or add spices. At your table, would you offer chai ya maziwa (tea with milk) or chai ya tangawizi (ginger tea)?',
    source:['Tea Board of Kenya · Kenyan teas','https://www.teaboard.or.ke/images/downloads/dealer-profiles/Melvins-Teas-Product-Catalouge.pdf#page=33'],
    listen:[4,'What role has Grandma come to play?','Referee','Goalkeeper','Coach'],
    read:['Kikombe kimoja kiko jikoni. Vikombe viwili viko mezani.','Where are the two cups?','On the table','In the kitchen','At the door'],
    say:['Invite Grandma in and offer her tea.','Karibu, Bibi. Utakunywa chai?','Answer Hodi with Karibu. Pause, then offer tea.'],
    write:['Write “Three cups are on the table.”','Vikombe vitatu viko mezani.','vitatu','The vi- of vikombe appears in vitatu and viko too.','Mezani kuna vikombe vitatu.','Kuna vikombe vitatu mezani.','Vikombe vitatu vipo mezani.'],
    transfer:{
      cue:'Nilete vikombe vingapi?',
      say:['Ask someone to bring two cups.','Leta vikombe viwili, tafadhali.','Hear vi- twice in vikombe viwili.'],
      write:['Write “One cup is on the table.”','Kikombe kimoja kiko mezani.','kimoja','Use ki- for one cup, including on the number.','Kikombe kimoja kipo mezani.','Kuna kikombe kimoja mezani.','Mezani kuna kikombe kimoja.']
    },
    home:'Set a real table. Name one cup, then two, then three. Who would you love to put the third cup out for?'
  }
];
if (typeof module !== 'undefined') module.exports = STORIES;
