// Paired instructions for the same activity. Choice keys are always the original
// values, so an English hint or a language switch never changes the right answer.
function Mwongozo(days) {
  const text=[
    ['Simu ya Nia','Nia amechukua simu ya Baba ili akupigie kabla ya kiamsha kinywa.','Nia yuko wapi?|Nyumbani|Shuleni|Sokoni','Nia anataka kujua nini?|Uliko|Jina lako|Kinywaji unachopenda',
      'Mwambie Nia ulipo. Unaweza kubuni mahali.','Jitambulishe, kisha muulize Nia alipo leo.','Mimi na wewe','Niko hueleza nilipo. Uko hueleza ulipo wewe.','Unapenda uitwe nani nyumbani? Unaweza kubuni jina.','Nia amejitambulisha. Sasa anataka kujua ulipo.'],
    ['Huyu ni nani?','Nia anageuza simu. Mtu mmoja anajaribu kuzuia mpira.','Baba anafanya nini leo?|Anadaka mpira|Ni mwamuzi|Anapika chai','Nani yuko sebuleni?|Baba yake Nia|Rafiki yake|Bibi yake',
      'Mtambulishe Baba au kipa mwingine. Eleza alipo.','Mtambulishe rafiki yako. Wewe uko nyumbani, mwenzako yuko shuleni.','Kumzungumzia mtu mwingine','Unapozungumzia mtu mwingine, tumia yuko badala ya niko.','Nia anamwita babake Baba. Wewe humwitaje mtu wa karibu?','Baba ndiye kipa wa leo. Nia ameona mawingu.'],
    ['Kabla ya mvua','Baba yuko tayari kuwa kipa. Nia anahisi matone ya kwanza.','Nia alete nini?|Soksi mbili|Vikombe viwili|Mpira','Watatoka nje lini?|Mvua ikikoma|Mvua ikianza|Baba akifunga bao',
      'Muulize Baba mtacheza wapi mvua ikinyesha.','Mvua inakaribia kukoma. Eleza mtakachofanya nje ikikoma.','Sharti na mpango','I-ki-nyesha ni sharti. Tu-ta-cheza ni jambo mtakalofanya.','Nairobi hupata mvua nyingi kuanzia Machi hadi Mei na tena kati ya Oktoba na Desemba. Mvua ilipokatiza mchezo, mlifanya nini?','Mvua imewafanya wacheze ndani. Baba ametengeneza mpira kwa soksi.'],
    ['Kikombe cha tatu','Baba anaomba kitu cha ajabu kabla ya mchezo kuendelea.','Baba aliomba vikombe vingapi?|Vitatu|Viwili|Kimoja','Vikombe viwili viko wapi?|Mezani|Jikoni|Mlangoni',
      'Wamebaki watu wawili tu. Omba vikombe vya kuwatosha.','Andika kwamba kikombe kimoja kiko mezani. Kisha badili idadi iwe tatu.','Idadi na ngeli','Sikiliza vi- katika vikombe vitatu viko. Linganisha watu wawili na vikombe viwili.','Nia amekitambua kikombe cha bluu. Unadhani nani anakuja?','Baba aliomba vikombe vitatu. Nia anahesabu watu wawili tu.'],
    ['Hodi!','Kuna mtu anagonga mlango. Kikombe cha tatu ni cha nani?','Bibi anataka kuwa nani?|Mwamuzi|Kipa|Kocha','Mwenyeji anampa mgeni nini?|Chai|Maji|Kiti',
      'Mkaribishe Bibi na umuulize kama atakunywa chai.','Mkaribishe Bibi. Mpe nafasi ya kuchagua kati ya chai na maji.','Kumkaribisha mgeni','U-ta-kunywa humhusu mwenzako. Ni-ta-kunywa hunihusu mimi.','Bibi anasema Hodi! na kusubiri. Mgeni hutangazaje kuwa amefika kwenu?','Bibi amefika kuwa mwamuzi. Kikombe cha bluu ni chake.'],
    ['Wakati wa chai','Baba ameshika maziwa. Bibi anaonyesha kitu kingine mezani.','Bibi amechagua nini?|Chai ya tangawizi|Chai ya maziwa|Maji','Neno gani linaunganisha chaguo hizi?|au|ya|chai',
      'Mwambie Baba aina ya chai anayopenda Bibi.','Wewe unapenda chai ya maziwa. Andika chaguo lako na la Bibi.','Mapendeleo','Ni-na-penda hunihusu mimi, u-na-penda hukuhusu wewe na a-na-penda humhusu Bibi.','Nyumbani kwa Nia, Baba huandaa chai ya maziwa. Wewe humwandalia mgeni kinywaji gani?','Baba alikuwa tayari na maziwa. Bibi ameomba chai ya tangawizi.'],
    ['Mezani','Nia amesahau vijiko viwili kwenye orodha.','Baba anamuuliza Nia kama anataka nini?|Kijiko kingine|Kinywaji|Kikombe kingine','Kuna vijiko vingapi mezani?|Kimoja|Viwili|Vitatu',
      'Omba vijiko vya watu wawili, kimoja kwa kila mtu.','Baba ameleta vijiko vitatu. Mshukuru na umwambie unahitaji viwili tu.','Ngeli katika matumizi','Vikombe na vijiko vinaanza kwa vi-. Sema vijiko viwili. Linganisha na soksi mbili.','Ungeweka nini kingine mezani kwa ajili ya mgeni? Nani angekusaidia?','Nia aliomba vijiko viwili. Baba ameuliza kama anahitaji kingine.'],
    ['Mgeni wetu','Bibi anagonga mlango tena. Sasa wewe ndiye mwenyeji.','Bibi alikunywa chai ya tangawizi. Sasa anataka nini?|Maji|Chai ya maziwa|Chai ya tangawizi','Mjumbe anataka nini?|Vikombe viwili|Vijiko viwili|Vikombe vitatu',
      'Mkaribishe Bibi na umuulize aina ya chai anayopenda.','Mkaribishe Bibi, mpe maji, kisha umwombe awe mwamuzi wenu.','Zamu yako','Karibu ni mwaliko. Asante ni shukrani.','Ni jambo gani dogo linalokufanya ujisikie nyumbani mtu akikupigia simu?','Wewe ndiye mwenyeji. Bibi amebadili kinywaji.'],
    ['Nauli ya kwenda mjini','Nia anatafuta njia ya kumwelekeza mgeni. Katika picha ya kwanza, Juma anasubiri matatu.','Nauli ya safari hii ni kiasi gani?|Shilingi 80|Shilingi 18|Shilingi 100','Kondakta anahitaji kujua nini sasa?|Kituo|Kiasi cha pesa|Jina',
      'Muulize kondakta gharama ya kufika mjini.','Hukusikia bei. Omba radhi kisha umwombe kondakta arudie kiasi alichosema.','Bei au mahali?','Ngapi huuliza idadi au kiasi. Wapi huuliza mahali.','Wasanii wa matatu za Nairobi hutumia maandishi na picha. Ungeitambuaje matatu ya Juma? Bei hii ni ya hadithi tu.','Juma amesikia bei. Sasa kondakta anataka kujua atakaposhuka.'],
    ['Bibi amefika kwanza','Matatu inapunguza mwendo. Juma anaona uso anaoufahamu sokoni.','Juma anashangaa kwa nini?|Bibi amefika tayari|Amepita kituo|Soko limefungwa','Juma anaeleza nini?|Mpango wake|Ombi|Swali',
      'Mwombe kondakta akushushe sokoni.','Andika ujumbe kwa Bibi kuhusu kituo chako, kisha mwombe kondakta akushushe huko.','Mpango au ombi?','Nitashuka ni mpango wangu. Nishushe ni ombi langu kwa kondakta.','Juma anashangaa na kusema Aisee! Ungeandikaje ujumbe huohuo kwa Bibi kwa utulivu?','Juma ameomba ashushwe sokoni. Bibi amefika kabla yake.'],
    ['Maembe ya watu wawili','Juma anataka embe moja kwa kila mtu. Muuzaji ana habari nyingine.','Ni maembe mangapi yaliyoiva?|Moja|Mawili|Matatu','Muuzaji anataka kujua nini?|Idadi|Bei|Mahali',
      'Mwombe muuzaji maembe ya watu wawili, embe moja kwa kila mtu.','Embe moja tu ndilo limeiva. Badili agizo lako, kisha uliza bei yake.','Idadi sokoni','Watu wawili, vikombe viwili, maembe mawili. Idadi ni ileile lakini ngeli imebadilika.','Bibi amemwachia Juma kazi ya kuchagua. Ungemchagulia mwenzako embe la aina gani?','Juma ameomba maembe mawili. Moja tu ndilo limeiva.'],
    ['Milango mitatu','Nia anatazama picha ya Lamu. Amina ana picha ya nyumba ya Babu. Ataitambuaje?','Amina anapaswa kugeuka upande gani?|Kushoto|Kulia|Nyuma','Mlango wa Babu ni upi?|Wa katikati|Wa kwanza|Wa mwisho',
      'Mwelekeze Amina aupate mlango wa Babu ulio katikati.','Amina amejaribu mlango wa kwanza. Msahihishe na utaje mlango unaofaa.','Umoja na wingi','Mlango mmoja huwa milango mitatu. Kiambishi mi- kinaonekana katika milango na mitatu.','Katika Mji Mkongwe wa Lamu kuna milango ya mbao iliyochongwa kwa ustadi. Ni alama gani ingemsaidia mgeni?','Milango yote mitatu ina maua. Wa katikati ndio wa Babu.'],
    ['Ramani ya Nia','Tone la chai limefuta mshale kwenye ramani ya Nia. Baba hajui aelekee wapi.','Kuna nini upande wa kushoto?|Mlango|Njia ya kugeukia|Soko','Utafanya nini kwanza?|Kupita soko|Kugeuka kulia|Kuingia nyumbani',
      'Mwelekeze Baba ageuke kulia. Mwambie mlango wa bluu uko upande gani.','Baba anataka kugeuka kushoto. Mzuie, mpe mwelekeo sahihi, kisha utaje upande wa mlango.','Hatua kwa hatua','Kwanza huonyesha hatua ya mwanzo. Kisha huonyesha hatua inayofuata.','Amina alihitaji alama ya kipekee. Chagua alama kwenye ramani ya kubuni ya Nia.','Baba atageuka kulia baada ya soko. Mlango uko kushoto.'],
    ['Nani alilipa nauli?','Nia ana swali kuhusu safari ya teksi. Kumbuka mwisho wa safari.','Nia anauliza kuhusu nini?|Aliyelipa kwanza|Kiasi cha nauli|Kituo kinachofuata','Kitendo hiki kimefanyika lini?|Wakati uliopita|Wakati ujao|Ni ombi',
      'Mwambie Nia ni mnyama gani aliyelipa kwanza.','Jifanye dereva. Simulia ulivyoomba walipie safari kisha taja aliyelipa kwanza.','Wakati uliopita','A-li-lipa hueleza kilichotokea. A-ta-lipa hueleza kitakachotokea.','Lauwo George anasoma hadithi ya wanyama. Safari ya Juma ni hadithi tofauti. Ni swali gani linafaa kwa safari zote mbili?','Dereva aliomba nauli. Ng’ombe alilipa kwanza.'],
    ['Tukutane wapi?','Nia anakupigia simu kujaribu ramani yake. Mlipanga kukutana karibu na shule.','Unapaswa kwenda wapi sasa?|Sokoni|Shuleni|Kwenye teksi','Nani anamsubiri mwenzake?|Mimi nitakusubiri|Wewe utanisubiri|Sisi tutamsubiri Juma',
      'Thibitisha kuwa utamsubiri mgeni sokoni karibu na mlango wa bluu.','Thibitisha kituo kipya, mwelekeze mgeni kulia, kisha umkaribishe.','Mimi au wewe?','Ni-ta-ku-subiri na u-ta-ni-subiri hubadilisha anayesubiri na anayesubiriwa.','Karibu ni mwaliko. Karibu na huonyesha mahali. Jaribu kutumia maana zote mbili.','Mkutano umehamishwa kutoka shuleni hadi sokoni.']
  ];
  const first=[
    ['nyumbani','at home','at school'],['baba','dad','friend'],['mvua','rain','a football'],['vikombe','cups','socks'],
    ['hodi','may I come in?','thank you'],['maziwa','milk','water'],['vijiko','spoons','cups'],['chai','tea','milk'],
    ['nauli','fare','stop'],['sokoni','at the market','at school'],['maembe','mangoes','spoons'],['mlango','door','market'],
    ['kulia','to the right','to the left'],['nauli','fare','taxi'],['sokoni','at the market','at home']
  ];
  const cues=[
    'Jitambulishe.|Taja ulipo.|Taja kinywaji unachopenda.|Eleza ulichofanya jana.|Pendekeza mahali pa kucheza.',
    'Mtambulishe Baba.|Eleza alipo.|Sema ulipo.|Uliza kuhusu mvua.|Pendekeza mahali pa kucheza.',
    'Eleza alipo kipa.|Jibu kuhusu mchezo.|Baba atavaa nini?|Eleza kazi ya soksi.|Mvua imekoma. Badili mpango.',
    'Taja idadi ya vikombe.|Kikombe ni cha nani?|Sahihisha idadi iwe tatu.|Omba vikombe viwili.|Mkaribishe mgeni.',
    'Kikombe ni cha nani?|Mkaribishe Bibi.|Chagua tangawizi.|Omba vikombe viwili.|Pendekeza mahali pa kucheza.',
    'Mkaribishe Bibi.|Chagua tangawizi.|Taja kinywaji unachopenda.|Eleza chaguo la Bibi.|Omba vikombe viwili.',
    'Omba vikombe viwili.|Taja idadi ya vikombe.|Omba vijiko viwili.|Mpe vijiko kisha umwulize kama anataka kingine.|Mshukuru Baba. Sema unahitaji viwili tu.',
    'Mkaribishe Bibi.|Taja kinywaji unachopenda.|Omba vikombe viwili.|Mwombe Bibi awe mwamuzi.|Mvua imekoma. Pendekeza mpango.',
    'Taja kituo chako.|Taja nauli ya safari.|Hakikisha umesikia bei vizuri.|Umelipa mia moja. Omba chenji ya safari ya shilingi themanini.|Omba kushuka sokoni.',
    'Eleza mpango wako.|Geuza mpango huo uwe ombi.|Muulize abiria atashuka wapi.|Uliza bei kwanza.|Omba kushuka sokoni.',
    'Omba maembe mawili.|Kubali moja na uulize bei.|Muuzaji mwingine anayo mengi. Omba matatu na uulize bei.|Badili idadi iwe mbili.|Mwambie Bibi umemletea maembe mawili.',
    'Taja mlango wa Babu.|Uliza ulipo mlango wa bluu.|Mwelekeze na ueleze mlango ulipo.|Mwelekeze apite soko kisha ageuke kulia.|Mwelekeze kushoto.',
    'Mwelekeze kulia.|Eleza mlango ulipo na upande wa kugeukia.|Mwelekeze kushoto baada ya soko.|Badili upande.|Pendekeza mlango wa bluu.',
    'Taja aliyelipa kwanza.|Muulize mwenzako swali hilo.|Taja nauli ya safari ya Juma.|Hakikisha umesikia bei vizuri.|Simulia Juma alichofanya.',
    'Omba kushuka sokoni.|Mwelekeze apite soko kisha ageuke kulia.|Eleza upande wa kugeukia na ulipo mlango.|Thibitisha mahali pa kukutana sokoni.|Mkaribishe mgeni ndani.'
  ];
  // Short English anchors for a learner composing their first spoken line.
  const chunks=[
    'Niko · I am here|nyumbani · at home',
    'Huyu ni · This is|baba yangu · my father|Yuko sebuleni · He’s in the living room',
    'Baba · Dad|mvua ikinyesha · if it rains|tutacheza wapi · where will we play?',
    'Leta · Bring|vikombe viwili · two cups|tafadhali · please',
    'Karibu, Bibi · Welcome, Grandma|Utakunywa chai · Will you have tea?',
    'Bibi anapenda · Grandma likes|chai ya tangawizi · ginger tea',
    'Niletee · Bring me|vijiko viwili · two spoons|tafadhali · please',
    'Karibu · Welcome|Unapenda · You like|chai gani · what kind of tea?',
    'Samahani · Excuse me|nauli ya kwenda mjini · fare to town|ni shilingi ngapi · how many shillings is it?',
    'Nishushe · Drop me off|sokoni · at the market|tafadhali · please',
    'Ninataka · I want|maembe mawili · two mangoes|tafadhali · please',
    'Mlango wa katikati · The middle door|ni wa Babu · belongs to Grandpa',
    'Geuka kulia · Turn right|Mlango wa bluu · The blue door|uko kushoto · is on the left',
    'Ng’ombe · Cow|alilipa · paid|kwanza · first',
    'Nitakusubiri · I’ll wait for you|sokoni · at the market|karibu na mlango wa bluu · near the blue door'
  ];
  days.forEach((d,i)=>{
    const [title,context,l,r,speak,write,topic,grammar,culture,recap]=text[i];
    d.ke={title,context,listen:l.split('|'),read:r.split('|'),speak,write,topic,grammar,culture,recap,turns:cues[i].split('|')};
    d.first=first[i];
    d.chunks=chunks[i].split('|').map(chunk=>chunk.split(' · '));
  });
}
if(typeof module!=='undefined')module.exports=Mwongozo;
