// Short, optional help around the recorded dialogue. None of these choices
// substitutes for producing a reply. Keep the course audio bound to exact lines.
const Coach=(()=>{
  // Kiswahili feedback mirrors the skill being checked. The noun-class rule
  // belongs to the pattern question, not every response in the same lesson.
  const feedback=[
    ['Nyumbani ndipo alipo Nia. Anaposema “Na wewe?” anakurudishia swali.','Wapi huuliza mahali. Uko humrejelea mtu unayemwuliza.','Ukijitambulisha, anza na “Ninaitwa” kisha taja jina.','Tumia ni- kujitambulisha na u- kumuuliza Nia alipo.'],
    ['Kipa hulinda lango. Hapa Baba ndiye kipa.','Baba yangu ni mtu ninayemtaja. Yuko hutaja mahali alipo.','Unapozungumza kuhusu Baba, sema yuko.','Sema niko kuhusu wewe mwenyewe, kisha yuko kuhusu rafiki yako.'],
    ['Baba anaomba soksi mbili ili atengeneze mpira.','Ikikoma ni sharti. Sehemu ya pili inataja mahali alipo Baba sasa.','Ikinyesha ni sharti. Fuata kwa kutaja mtakachofanya.','Mvua ikikoma, mnaweza kucheza nje. Tumia -ta- kwa mpango wenu.'],
    ['Nia anahesabu vikombe vitatu lakini watu wawili.','Kimoja kiko jikoni. Viwili viko mezani.','Taja vikombe, idadi yake, kisha mahali vilipo.','Umoja ni kikombe kimoja kiko. Wingi ni vikombe vitatu viko.'],
    ['Bibi ndiye mwamuzi. Baba ndiye kipa.','Utakunywa ni swali kuhusu kinywaji. Hapa ni chai.','Anza na utakunywa, kisha taja kinywaji.','Unganisha vinywaji viwili kwa neno au.'],
    ['Bibi anapenda tangawizi. Maziwa ni chaguo tofauti.','Au hutenganisha chaguo mbili. Ya huunganisha chai na kiungo chake.','Anza na unachopenda, kisha taja aina ya chai.','Unapomzungumzia Bibi, badili ninapenda kuwa anapenda.'],
    ['Kingine kinamaanisha kijiko kimoja zaidi.','Angalia ki- katika kijiko kimoja kiko.','Vijiko, viwili na viko vinaanza kwa vi-.','Tumia ninahitaji. Malizia na tu ili kuonyesha hutaki zaidi.'],
    ['Leo Bibi anaomba maji. Anaweza kubadili chaguo lake.','Viwili hutuambia idadi ya vikombe.','Niletee humwomba mtu akuletee kitu. Kisha taja idadi.','Anza kila swali na u-ta-. Wetu inawahusu wachezaji wote.'],
    ['Themanini ni 80. Kumi na nane ni 18.','Wapi huuliza mahali. Ngapi huuliza kiasi.','Taja safari ya kwenda sokoni kabla ya kuuliza kiasi.','Eleza kuwa hukusikia, kisha omba kiasi kirudiwe.'],
    ['Yuko hapa tayari maana yake ameshafika.','Nitashuka ni mpango. Nishushe ni ombi kwa kondakta.','Ni-ta-shuka hueleza mpango wako wa baadaye.','Mwambie Bibi mpango wako, kisha umwombe kondakta akushushe.'],
    ['Juma aliomba mawili lakini limeiva moja tu.','Muuzaji anauliza idadi ya maembe. Ndiyo maana anasema mangapi.','Taja maembe matatu, kisha uliza bei.','Omba embe moja badala ya mawili, kisha uliza bei.'],
    ['Mvuvi anasema “ugeuke kushoto”. Huo ndio upande wa kufuata.','Katikati ni kati ya milango ile mingine miwili. Maua yako kwenye yote mitatu.','Taja kitu, idadi, halafu sifa yake. Milango → mitatu → yenye maua.','Anza kwa kukataa mlango wa kwanza, kisha utaje ulio sahihi.'],
    ['Geuka kulia kwanza. Baada ya kugeuka, mlango uko kushoto.','Kisha hutanguliza jambo linalofuata.','Unaweza kusema “Kwanza pita soko” au “Pita soko kwanza”. Kisha huonyesha hatua ya pili.','Tumia usigeuke kuzuia kosa. Taja upande wa kugeukia, kisha ulipo mlango.'],
    ['Nani huuliza kuhusu mhusika. Kwanza huonyesha mpangilio wa malipo.','Katika alilipa, -li- huonyesha kuwa malipo yalifanyika.','Taja aliyelipa, kisha eleza alicholipa.','Niliwaomba ni kauli ya dereva. Halafu taja aliyelipa kwanza.'],
    ['Baada ya badala ya, taja mahali mlipoamua kuacha.','Katika nitakusubiri, ni- ni mimi, -ta- ni wakati ujao na -ku- ni wewe.','Karibu na hueleza eneo. Taja mahali baada ya na.','Thibitisha mahali pa kukutana, elekeza mgeni kulia, kisha umkaribishe.']
  ];
  function tip(id,skill,long){
    const col=skill==='listen'?0:skill==='read'?1:skill==='write'||skill==='rebuild'?long?3:2:-1;
    return feedback[id-1]?.[col];
  }

  // Nia wants to follow Amina's route. All five replies stay in Lamu.
  // Day 13 is the transfer to a new setting with a different turn.
  function lamu(i,d){
    const [,,crowd,door]=d.scenes;
    const rows=[
      ['Mlango uko wapi?','Nia imagines following you through Lamu. Tell her to turn left here.','Nia anajiwazia akikufuata Lamu. Mwambie ageuke kushoto hapa.','Geuka kushoto hapa.'],
      ['', 'Nia has turned. Tell her how many doors are on the left.','Nia amegeuka. Mwambie kuna milango mingapi upande wa kushoto.','Milango mitatu iko kushoto.'],
      [crowd[1],'Nia sees flowers on all of them. Which is Grandpa’s?','Nia ameona maua kwenye kila mlango. Upi ni wa Babu?',door[1]],
      ['','Nia reaches for the first handle. Stop her and correct the choice.','Nia anashika kitasa cha mlango wa kwanza. Mzuie na umwonyeshe ulio sahihi.',d.stretch.model],
      ['Mlango uko wapi?', 'Another visitor is at the corner. Pass on both clues from the fisherman, the turn and what to look for.','Mgeni mwingine yuko kwenye kona. Mpe vidokezo viwili vya mvuvi. Aelekee wapi na atafute nini?',d.scenes[1][1]]
    ];
    const [cue,task,ke,model]=rows[i];
    return {cue,task,ke,model,hint:model.split(' ')[0]+'…'};
  }

  // Each card invites a decision about the illustration, an exchange or a custom.
  // There is no score. A family habit is specific to this story.
  const kiko=['University of Georgia · KIKO','https://africa.uga.edu/Kiswahili/doe/unit_01/glossary.html'];
  const cards={
    1:[['A name for a call','Jina la kutumia kwa simu'],
      ['Nia wants to introduce you at home. What would you like her to use?','Nia anataka kukutambulisha nyumbani. Ungependa atumie jina gani?'],
      ['My given name','Jina langu'],['A nickname','Jina la utani'],
      ['Choose a name you like, even a made-up one. In this family, Nia calls her father Baba. How would you introduce yours?','Chagua jina unalopenda, hata la kubuni. Katika familia hii, Nia humwita babake Baba. Wewe ungemtambulishaje wako?']],
    2:[['One person, two names','Mtu mmoja, majina mawili'],
      ['Nia calls from the goal. Which name tells the other players what her father is doing?','Nia anaita akiwa langoni. Jina gani linawaambia wachezaji kazi ya babake uwanjani?'],
      ['Baba','Baba'],['Kipa','Kipa'],
      ['Kipa names his job in this match. Baba tells you who he is to Nia. What does your family call you when you play together?','Kipa ni nafasi yake mchezoni. Baba ni uhusiano wake na Nia. Watu wa nyumbani hukuitaje mnapocheza pamoja?']],
    3:[['When the pitch gets wet','Mvua uwanjani'],
      ['March to May is Kenya’s long rains season. How could Nia keep playing indoors?','Nchini Kenya, miezi ya Machi hadi Mei ni msimu wa mvua za masika. Nia anawezaje kuendelea kucheza ndani?'],
      ['Roll up socks','Akunje soksi'],['Wait for sunshine','Asubiri jua'],
      ['Baba rolls up two socks to make a ball. Which games change with the weather where you live?','Baba anakunja soksi mbili kuwa mpira. Kwenu, ni michezo gani hubadilika hali ya hewa inapobadilika?']],
    5:[['A voice at the door','Sauti mlangoni'],
      ['Bibi calls “Hodi!” and waits outside. You’re the host. What do you call back?','Bibi amebisha hodi na anasubiri nje. Wewe ni mwenyeji. Utamjibuje?'],
      ['Karibu!','Karibu!'],['Hodi!','Hodi!'],
      ['Hodi announces a visitor. Karibu is the invitation to come in. What would someone at your door hear?','Mgeni hubisha hodi. Mwenyeji akisema karibu, anamwalika aingie. Kwenu mgeni angesikia nini?'],kiko],
    6:[['Chai in Nia’s kitchen','Chai jikoni kwa Nia'],
      ['Baba has milk ready. Which ingredient would you bring for Bibi?','Baba ameandaa maziwa. Ungemletea Bibi kiungo gani?'],
      ['Maziwa','Maziwa'],['Tangawizi','Tangawizi'],
      ['Bibi likes ginger. Some Kenyan tea producers blend ginger into their tea. Which flavour reminds you of home?','Bibi hupenda tangawizi. Hata baadhi ya watengenezaji wa chai nchini Kenya huchanganya chai na tangawizi. Ni ladha gani inakukumbusha nyumbani?'],
      ['Melvins Tea · Tangawizi','https://melvinstea.com/product/green-tea-with-tangawizi/']],
    7:[['Room at the table','Nafasi mezani'],
      ['Baba offers another spoon. You have enough. How would you answer him?','Baba anakupa kijiko kingine. Vile ulivyo navyo vinatosha. Utamjibuje?'],
      ['Asante, viwili tu.','Asante, viwili tu.'],['Niletee kingine.','Niletee kingine.'],
      ['Asante lets you acknowledge his offer even when you decline it. Nia adds tu to say two will do.','Unaweza kushukuru hata ukikataa alichokupa. Nia anaongeza tu kuonyesha kuwa viwili vinatosha.']],
    8:[['Hosting Bibi','Kumkaribisha Bibi'],
      ['Last time Bibi chose ginger tea. Today she asks for water. What will you pour?','Mara iliyopita Bibi alichagua chai ya tangawizi. Leo ameomba maji. Utammiminia nini?'],
      ['Chai','Chai'],['Maji','Maji'],
      ['In this family, an offer gives the guest a choice. Today it’s water. What would you offer someone who had travelled far?','Katika familia hii mgeni anachagua. Leo ni maji. Wewe ungempa nini mgeni aliyetoka mbali?']],
    9:[['Art on the move','Sanaa barabarani'],
      ['Nairobi artists give some matatus distinctive lettering, portraits and colours. A friend is looking for Juma’s ride. What would you describe?','Wasanii wa Nairobi hupamba baadhi ya matatu kwa maandishi, picha na rangi. Rafiki yako anatafuta matatu ya Juma. Utataja nini?'],
      ['The artwork','Michoro'],['The fare','Nauli'],
      ['A painting helps a friend pick it out. Two matatus might charge the same fare. What would you paint on yours?','Mchoro unaweza kumsaidia kuitambua. Matatu mbili zinaweza kutoza nauli sawa. Wewe ungechora nini?']],
    10:[['Two listeners','Wasikilizaji wawili'],
      ['You see Bibi at the market. Which line asks the conductor to stop?','Umemwona Bibi sokoni. Ni kauli gani inayomwomba kondakta asimame?'],
      ['Nitashuka sokoni.','Nitashuka sokoni.'],['Nishushe sokoni, tafadhali.','Nishushe sokoni, tafadhali.'],
      ['Juma can tell Bibi his plan with nitashuka. Turning to the conductor, he asks for help with nishushe and adds tafadhali.','Juma anamweleza Bibi mpango wake kwa kusema nitashuka. Akimgeukia kondakta anaomba msaada kwa kusema nishushe na kuongeza tafadhali.']],
    11:[['A mango for Bibi','Embe la Bibi'],
      ['A Kenyan grower describes two varieties. Ngowe is long, Apple is rounder. Bibi asks for a long mango. Which one would you ask for?','Mkulima anaeleza aina mbili za maembe nchini Kenya. Ngowe ni refu. Apple ni la mviringo zaidi. Bibi anataka embe refu. Utaomba lipi?'],
      ['Apple','Apple'],['Ngowe','Ngowe'],
      ['Ask for embe moja la Ngowe. At another stall, try asking the seller the name of a favourite variety.','Omba embe moja la Ngowe. Ukifika kwenye kibanda kingine, mwulize muuzaji anapenda aina gani.'],
      ['KALRO · Mango varieties','https://agrificsapp.kalro.org/file_uploads/mongoes%20cultivation%20manual.pdf#page=2']],
    12:[['Flowers in the wood','Maua kwenye mbao'],
      ['Look above the blue door. Woodcarvers in Lamu Old Town have carved flowers into door frames. Amina finds that all three doors have them. What should she ask next?','Tazama sehemu ya juu ya mlango wa bluu. Katika Mji Mkongwe wa Lamu, mafundi wamechonga maua kwenye fremu za milango. Amina anakuta milango yote mitatu ina maua. Aulize nini sasa?'],
      ['Which one has flowers?','Upi una maua?'],['Which one belongs to Babu?','Upi ni wa Babu?'],
      ['Upi ni wa Babu? asks the fisherman to pick one out. The carving brought Amina to the right spot. Now she needs a position.','Upi ni wa Babu? Swali hili litamsaidia mvuvi kutaja mlango mmoja. Nakshi zimemfikisha Amina hapa. Sasa anahitaji kujua mlango ulipo.'],
      ['UNESCO · Lamu Old Town','https://whc.unesco.org/uploads/nominations/1055.pdf#page=52']],
    13:[['From Lamu to Nia’s map','Kutoka Lamu hadi kwenye ramani ya Nia'],
      ['In Lamu, flowers marked three doors. On Nia’s sketch, just one door is blue. What would help a guest pick it out?','Lamu, milango mitatu ilikuwa na maua. Kwenye ramani ya Nia, mlango mmoja tu ni wa bluu. Ni nini kitakachomsaidia mgeni kuutambua?'],
      ['The colour','Rangi'],['Flowers alone','Maua pekee'],
      ['On this map the colour is enough. Think of a local landmark you would use to guide someone to your home.','Kwenye ramani hii rangi inatosha. Fikiria alama unayoweza kutumia kumwelekeza mgeni hadi kwenu.'],
      ['UNESCO · Lamu Old Town','https://whc.unesco.org/en/list/1055/']],
    14:[['A story told aloud','Hadithi kwa sauti'],
      ['In the animal tale read by Lauwo George and in Juma’s matatu story, what could you ask your listener?','Katika hadithi ya wanyama anayosoma Lauwo George na ile ya Juma kwenye matatu, unaweza kumuuliza msikilizaji swali gani?'],
      ['Who paid the fare?','Nani alilipa nauli?'],['Who was the goalkeeper?','Nani alikuwa kipa?'],
      ['Both stories turn on paying a fare. Try retelling one at home. Pause before the payment and let someone guess what happens.','Hadithi zote mbili zinahusu nauli. Jaribu kusimulia moja nyumbani. Kabla ya malipo, mwache msikilizaji akisie kitakachotokea.']],
    15:[['At the threshold','Mlangoni'],
      ['Your guest has followed the map and called “Hodi!” You’re at the door. How do you invite them in?','Mgeni amefuata ramani na kubisha hodi. Uko mlangoni. Utamwalikaje ndani?'],
      ['Karibu na mlango.','Karibu na mlango.'],['Karibu!','Karibu!'],
      ['Karibu! welcomes a person, just as it did for Bibi. Karibu na mlango tells them where to stand. How do you welcome guests at home?','Karibu! ni mwaliko kama ule wa Bibi. Karibu na mlango huonyesha mahali. Wewe huwakaribishaje wageni kwenu?'],kiko]
  };

  // Clues recover the situation or the intended speech act, never entire
  // candidate answers. The first option is the key before display shuffling.
  const clues={
    name:['How do you introduce yourself?','Unajitambulishaje?','Ninaitwa…','Anaitwa…','Unaitwa…'],
    place:['Where are you in this example?','Katika mfano huu, uko wapi?','Nyumbani','Jana','Asubuhi'],
    tea:['Name a drink.','Kipi ni kinywaji?','Chai','Kikombe','Kijiko'],
    yesterday:['Which time does Nia ask about?','Nia anauliza kuhusu wakati gani?','Jana','Leo','Kesho'],
    indoors:['Rain starts. Where can you play?','Mvua ikinyesha, mtacheza wapi?','Sebuleni','Nje','Uwanjani'],
    father:['Who is the goalkeeper?','Kipa ni nani?','Baba','Bibi','Nia'],
    home:['Where is Dad?','Baba yuko wapi?','Nyumbani','Sokoni','Shuleni'],
    rain:['What might interrupt the game?','Nini kinaweza kusitisha mchezo?','Mvua','Kipa','Soksi'],
    socks:['What does Baba need for his ball?','Baba anahitaji nini ili atengeneze mpira?','Soksi mbili','Vikombe viwili','Viatu vitatu'],
    ball:['What will Baba make?','Baba atatengeneza nini?','Mpira','Kiatu','Kikombe'],
    out:['The rain stops. Where next?','Mvua imekoma. Mtaenda wapi?','Nje','Sebuleni','Jikoni'],
    three:['How many cups are on the table?','Mezani kuna vikombe vingapi?','Vitatu','Viwili','Kimoja'],
    bibi:['Who uses the blue cup?','Kikombe cha bluu ni cha nani?','Bibi','Nia','Baba'],
    cups:['Two guests. What do they need?','Wageni wawili wanahitaji nini?','Vikombe viwili','Vikombe vitatu','Kikombe kimoja'],
    welcome:['What do you say to a guest at the door?','Unamwambia nini mgeni mlangoni?','Karibu','Kwaheri','Hodi'],
    ginger:['What does Bibi like in her tea?','Bibi hupenda nini kwenye chai?','Tangawizi','Maziwa','Ndimu'],
    spoons:['How many spoons does Nia need?','Nia anahitaji vijiko vingapi?','Viwili','Vitatu','Kimoja'],
    another:['Which means one more spoon?','Kijiko kimoja zaidi ni kipi?','Kingine','Nyingine','Mwingine'],
    ref:['Which role will Bibi play?','Bibi atafanya kazi gani?', 'Mwamuzi','Kipa','Mchezaji'],
    market:['Where does Juma get off?','Juma anashuka wapi?','Sokoni','Shuleni','Nyumbani'],
    fare:['How much is the fare in this story?','Katika hadithi hii nauli ni kiasi gani?','Shilingi themanini','Shilingi kumi na nane','Shilingi mia moja'],
    change:['Paid 100 for an 80-shilling ride. How much back?','Umetoa mia kwa safari ya themanini. Utarudishiwa ngapi?','Ishirini','Themanini','Kumi'],
    where:['What asks for a place?','Ni neno lipi linalouliza mahali?','Wapi','Lini','Ngapi'],
    price:['How do you ask about the fare?','Unaulizaje kuhusu nauli?','Shilingi ngapi','Saa ngapi','Siku ngapi'],
    two:['How many mangoes did Juma want at first?','Juma alitaka maembe mangapi mwanzoni?','Mawili','Matatu','Moja'],
    one:['How many are ripe?','Yaliyoiva ni mangapi?','Moja','Mawili','Matatu'],
    plenty:['What quantity is the larger order?','Oda kubwa ni ya maembe mangapi?','Matatu','Mawili','Moja'],
    middle:['Which is Grandpa’s?','Upi ni wa Babu?','Wa katikati','Wa kwanza','Wa mwisho'],
    carving:['Which detail did the fisherman mention?','Mvuvi alitaja alama gani?','Maua','Namba','Rangi'],
    flowers:['How many doors have carved flowers?','Milango mingapi ina nakshi za maua?','Mitatu','Miwili','Mmoja'],
    left:['Which turn did the fisherman give?','Mvuvi alisema ugeuke upande gani?','Kushoto','Kulia','Nyuma'],
    right:['Which way after the market?','Ukipita soko ugeuke wapi?','Kulia','Kushoto','Nyuma'],
    blue:['After the turn, where is the blue door?','Baada ya kugeuka, mlango wa bluu uko wapi?','Kushoto','Kulia','Nyuma'],
    opposite:['Which is the opposite of right?','Kinyume cha kulia ni kipi?','Kushoto','Mbele','Nyuma'],
    meet:['Where will you wait for the guest?','Utamsubiri mgeni wapi?','Karibu na mlango wa bluu','Shuleni','Ndani ya matatu'],
    cow:['Who paid first in the taxi?','Nani alilipa kwanza kwenye teksi?','Ng’ombe','Mbuzi','Mbwa'],
    who:['Ask about a person or character.','Unaulizia mhusika kwa neno gani?','Nani','Wapi','Lini'],
    paid:['Who paid in the matatu story?','Nani alilipa kwenye hadithi ya matatu?','Juma','Ng’ombe','Dereva'],
    newplace:['Where are you meeting now?','Sasa mtakutana wapi?','Sokoni','Shuleni','Nyumbani'],
    friend:['Where is your friend?','Rafiki yako yuko wapi?','Shuleni','Nyumbani','Sokoni'],
    water:['Which drink does Bibi want today?','Leo Bibi anataka nini?','Maji','Chai','Maziwa']
  };
  const conversation=[
    'name place tea yesterday indoors','father home place rain indoors','home indoors socks ball out',
    'three bibi three cups welcome','bibi welcome ginger cups indoors','welcome ginger tea ginger cups',
    'cups three spoons another spoons','welcome tea cups ref out','market fare fare change market',
    'market market where price market','two one plenty two two','middle where right right opposite',
    'right right opposite right meet','cow who fare fare paid','market right right meet welcome'
  ];
  const speaking='place father rain cups welcome ginger spoons welcome price market two middle right cow meet'.split(' ');
  const challenge='name friend out three welcome ginger spoons ref price market one middle right cow newplace'.split(' ');
  const message={9:['fare','change'],10:['price','market'],11:['two','one'],12:['flowers','middle'],
    13:['right','meet'],14:['paid','cow'],15:['newplace','meet']};
  function hints(id,kind,i,immersed,arc,flow){
    let keys;
    if(kind==='message')keys=message[id];
    else if(kind==='talk'&&id===12&&arc===2)keys=[['left'],['flowers','left'],['middle'],['middle'],['left','carving']][i];
    else if(id===13&&kind==='talk'&&i===1&&flow===12)keys=['blue'];
    else if(kind==='talk'||kind==='call'){
      keys=[conversation[id-1].split(' ')[i]];
      if((id===12||id===15)&&i===2||id===13&&i===1)keys.push('blue');
    }else if(kind==='offer')keys=['welcome'];
    else if(id===13)keys=['right','blue'];
    else keys=[(immersed&&id!==8?challenge:speaking)[id-1]];
    return keys.map(k=>clues[k]);
  }
  const anchors=[
    ['Nia’s call','Simu ya Nia'],['Nia’s family photo','Picha ya familia ya Nia'],
    ['Baba’s rainy match','Mechi ya Baba wakati wa mvua'],['Nia sets the table','Nia anaandaa meza'],
    ['Bibi at the door','Bibi mlangoni'],['Tea for Bibi','Chai ya Bibi'],['Nia counts the spoons','Nia anahesabu vijiko'],
    ['Bibi joins the match','Bibi anajiunga na mchezo'],['Juma pays the conductor','Juma anamlipa kondakta'],
    ['Juma spots Bibi','Juma anamwona Bibi'],['Juma at the fruit stall','Juma kwenye kibanda cha matunda'],
    ['You’re Amina · Lamu','Wewe ni Amina · Lamu'],['Nia’s map · Nairobi','Ramani ya Nia · Nairobi'],
    ['Two journeys · one fare each','Safari mbili · kila moja ina nauli yake'],['Nia’s guest','Mgeni wa Nia']
  ];
  return {cards,tip,hints,lamu,anchors};
})();
if(typeof module!=='undefined')module.exports=Coach;
