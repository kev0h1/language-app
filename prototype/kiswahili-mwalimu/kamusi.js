// Gloss the form people actually see, including agreement and tense. A root
// alone would hide the difference between e.g. ukipita and nikipita.
const Kamusi=(()=>{
  const gloss=`
a=he or she (subject prefix)|acha=stop, leave|aelekee=which way they should head|ageuke=they should turn|agizo=instruction
aina=kind, variety|aingie=let them enter|ajabu=strange, surprising|ajili=purpose (kwa ajili ya means for)
akifunga=if they score or close|akiimba=while singing|akikufuata=following you|akikupigia=if they call you
akimgeukia=turning towards them|akisema=when they say|akisie=let them guess|akiwa=when they are|akuletee=they should bring you
akumiminie=they should pour for you|akunje=they should fold or curl|akupigie=that they call you|akushushe=that they drop you off
alama=sign, landmark|alete=let them bring|alichagua=chose|alichofanya=what they did|alichokupa=what they gave you
alicholipa=what they paid|alichosema=what they said|alihitaji=needed|alikunywa=drank|alikuwa=was|aliomba=asked for
alipo=where they are|alisema=said|alitaja=mentioned|alitaka=wanted|alitumia=used|aliwaomba=asked them|aliyelipa=the one who paid
aliyetoka=the one who left|amani=peace, also a name|ameandaa=has prepared|amebadili=has changed|amebisha=has knocked
amechagua=has chosen|amechukua=has taken|amefika=has arrived|amefuata=has followed|amegeuka=has turned|amejaribu=has tried
amejitambulisha=has introduced themselves|amekitambua=has recognised it|ameleta=has brought|amemwachia=has left for someone
ameomba=has asked for|ameona=has seen|amepita=has passed|amesahau=has forgotten|ameshafika=has already arrived
ameshageuka=has already turned|ameshika=has taken hold of|amesikia=has heard|ametengeneza=has made or fixed|ameuliza=has asked
amina=Amina, a person’s name|amsubiri=let them wait for someone|ana=has|anaandaa=is preparing|anachagua=is choosing
anacheka=is laughing|anadaka=catches|anaelekea=is heading towards|anaeleza=is explaining|anafanya=is doing
anageuza=turns something around|anahesabu=is counting|anahisi=feels|anahitaji=needs|anaita=is calling|anaitwa=is called
anajaribu=is trying|anajiunga=joins in|anajiwazia=imagines themselves|anakuja=is coming|anakunja=is folding or curling
anakupa=gives you|anakupigia=calls you (simu)|anakurudishia=gives back to you|anakuta=finds, discovers|anamlipa=pays someone
anampa=gives someone|anamsubiri=is waiting for someone|anamuuliza=asks someone|anamwalika=invites someone
anamweleza=explains to someone|anamwita=calls someone|anamwona=sees someone|ananipa=gives me|ananisubiri=waits for me
anaomba=asks for|anaona=sees|anaongeza=adds|anaonyesha=shows|anaoufahamu=that they recognise|anapaswa=should|anapenda=likes
anapiga=hits, or makes a call (simu)|anapika=is cooking|anaposema=when they say|anasema=says|anashangaa=is surprised or wonders
anashika=holds|anashuka=gets off|anasoma=reads or studies|anasubiri=is waiting|anatafuta=is looking for|anataka=wants
anatazama=is looking at|anatoka=comes from or leaves|anauliza=asks|anaweza=can, is able to|anawezaje=how can they…?
anayepiga=the one calling or hitting|anayesubiri=the one waiting|anayesubiriwa=the one being waited for|anayo=has it
anayopenda=that they like|anayosoma=that they read|andika=write|angalia=check, look|angekusaidia=would help you
angesikia=would hear|anza=start|apite=they should go past|apple=Apple, a mango variety here|arudie=let them repeat
ashushwe=be dropped off|asimame=let them stop or stand|asubiri=they should wait|asubuhi=morning|atafanya=will do
atafute=they should look for|atageuka=will turn|ataitambuaje=how will they recognise it?|atakaposhuka=when they get off
atakumbuka=will remember|atakunywa=will drink|atashuka=will get off|atatengeneza=will make or repair|atavaa=will wear
atengeneze=they should make or fix|atumie=they should use or send|au=or|aulize=they should ask|aupate=that they find it
awe=that they be
baada=after (baada ya)|baadaye=later|baadhi=some of|baba=father|babake=his or her father|babu=grandfather
badala=instead (badala ya)|badili=change|badilishaneni=swap with each other|bado=still, yet|bandarini=at the harbour
bao=goal in a game, board|barabarani=on the road|basi=bus, or so/then|bei=price|bibi=grandmother here|bluu=blue|bonyeza=press, tap
cha=of (ki- nouns)|chagua=choose|chaguo=choice|chake=his or her (ki- nouns)|chako=your (ki- nouns)|cheza=play or dance
chini=below, down|chochote=anything
dada=sister|desemba=December|dogo=small|duka=shop
elekeza=direct, point|eleza=explain|endelea=continue|eneo=area
familia=family|fikiria=imagine, think about|fremu=frame|fuata=follow|fuatilia=follow|funga=close|fungua=open|fupi=short
futa=clear, erase
gani=which, what kind of|george=George, a name|geuza=turn something|gharama=cost
hadi=up to, until|haihifadhi=doesn’t save|haikupatikana=was unavailable|haikuruhusiwa=wasn’t allowed|haikuwaka=didn’t turn on
haipatikani=is unavailable|haitambui=doesn’t recognise|hajui=doesn’t know|hakiki=check, verify|hakikisha=make sure
hakukuwa=there wasn’t|hakuna=there is no|halafu=then, after that|hali=state or condition|hamisha=move, transfer|hapa=here
hapo=there, at that point|hariri=edit|hasa=especially, exactly|hata=even|hatimaye=finally|hatua=step
hatukupiga=we didn’t hit or call|hatukuwa=we were not|haukuruhusiwa=wasn’t allowed|haupatikani=is unavailable
hayaandikwi=aren’t written down|hayatahesabiwa=won’t be counted|hewa=air (hali ya hewa means weather)|hicho=that one|hifadhi=save
hii=this|hiki=this (ki- nouns)|hili=this (e.g. swali)|hilo=that|hivi=like this, these|hiyo=that|hizi=these|huandaa=usually prepares
hubadilika=changes|hubadilisha=changes something|hubaki=remains|hubisha=usually knocks|huchanganya=mixes|huduma=service
hueleza=explains or describes|hujibu=answers|hukagua=checks|huko=over there|huku=over here, while|hukuhusu=concerns you
hukuitaje=what do they call you?|hukusikia=you didn’t hear|hulinda=guards|humhusu=concerns them|humrejelea=refers to them
humwandalia=usually prepares for them|humwita=usually calls them|humwitaje=what do you call them?|humwomba=asks them
huna=you don’t have|hunihusu=concerns me|huo=that|huohuo=that very same|huonyesha=shows, indicates|hupamba=decorates
hupata=usually gets|hupenda=usually likes|hutaja=names or mentions|hutaki=you don’t want|hutangazaje=how do you announce…?
hutanguliza=puts first, introduces|hutenganisha=separates|hutuambia=tells us|hutumia=uses|huu=this|huuliza=asks
huunganisha=joins, connects|huwa=usually is|huwakaribishaje=how do you welcome them?|huwezi=you cannot|huzima=turns off
i=subject prefix as in inafuata|ibadilishe=change it|idadi=number or quantity|ifuatayo=next|ikianza=if it starts
ikikoma=if it stops|ikiwa=if|iko=it is located|ile=that one over there|ileile=the very same one|ili=so that|ilikuwa=was
ilipokatiza=when it cut across|iliyochongwa=that was carved|iliyopita=previous, last|imebadilika=has changed|imekoma=has stopped
imetosha=it’s enough|imewafanya=has made them|ina=has|inafanya=does, makes|inakaribia=is approaching|inakukumbusha=reminds you
inapobadilika=when it changes|inapunguza=reduces|inataja=mentions|inatosha=is enough|inawahusu=concerns them or you all
inawashwa=is being switched on|inayofuata=next, which follows|inayomwomba=that asks someone|inayorekodiwa=that is being recorded
ingemsaidia=would help them|ishirini=twenty|iwe=let it be
jambo=thing, matter or greeting|jaribu=try|jibu=answer, reply|jifanye=pretend to be|jikoni=in the kitchen|jina=name|jinsi=how
jipya=new|jitambulishe=introduce yourself|jiunge=join|jua=sun, or know|juma=Juma, a name, also a week|jumamosi=Saturday
juu=above, on top
kadi=card, cards|kagua=check, inspect|kama=like, as, if|kamusi=dictionary|kando=beside|karibuni=welcome (plural)
kati=middle, between|katika=in, within|kauli=statement, voice of a verb|kazi=work|kenya=Kenya|kesho=tomorrow
ki=noun prefix, or if in a verb|kiambishi=affix, part attached to a word|kiamsha=kiamsha kinywa means breakfast|kiasi=amount
kiatu=shoe|kibanda=stall, kiosk|kibodi=keyboard|kidogo=a little, briefly|kidokezo=hint|kidole=finger or toe|kifaa=device
kiingereza=English|kijijini=in the village|kiko=is located (ki- noun)|kila=each, every|kilichotokea=what happened
kilichounganishwa=that has been connected|kimefanyika=has been done|kimezuia=has blocked|kinachofuata=what comes next
kinamaanisha=means|kinaonekana=is visible, seems|kinaweza=can|kinyume=opposite|kinywa=mouth, in kiamsha kinywa (breakfast)
kinywaji=drink|kipekee=unique, distinctive|kipi=which one?|kipya=new|kirudiwe=should be repeated|kisha=then, next
kiswahili=the Swahili language|kitabu=book|kitakachomsaidia=that will help them|kitakachotokea=what will happen
kitasa=door handle or latch|kitendawili=riddle|kitendo=action|kiti=chair|kitu=thing|kituo=stop, station
kiungo=link, ingredient or midfielder|kivinjari=browser|kiwango=level|kizuizi=restriction|kocha=coach|kona=corner
kondakta=conductor|kosa=mistake|ku=to (infinitive prefix)|kuacha=to leave or stop|kuandika=to write|kuanzia=starting from
kubadili=to change|kubali=accept|kubisha=to knock|kubuni=to invent, make up|kuchagua=to choose|kucheza=to play or dance
kuendelea=to continue|kuendeleza=to continue|kufanya=to do|kufika=to arrive|kufuata=to follow|kufungua=to open|kugeuka=to turn
kugeukia=to turn towards|kuhusu=about|kuisha=to end|kuitambua=to identify it|kujaribu=to try|kujitambulisha=to introduce yourself
kujua=to know|kukataa=to refuse|kukoma=to stop|kukosea=to make a mistake|kukutambulisha=to introduce you|kukutana=to meet
kumaliza=to finish|kumbe=oh, as it turns out|kumbuka=remember|kumi=ten|kumkaribisha=to welcome someone
kumnunulia=to buy for someone|kumsaidia=to help someone|kumuuliza=to ask someone|kumwambia=to tell someone
kumwelekeza=to give someone directions|kumwita=to call someone|kumzungumzia=to talk about someone|kunywa=to drink|kuomba=to ask for
kuongeza=to add|kuonyesha=to show|kupanga=to put in order or plan|kupita=to go past|kurekodi=to record|kurudi=to return
kurudia=to repeat, review|kuruka=to skip, jump or fly|kusahihisha=to correct|kusema=to say|kushukuru=to thank
kushushwa=to be dropped off|kusikiliza=to listen|kusimulia=to tell a story|kusitisha=to interrupt or halt|kusoma=to read
kusubiri=to wait|kutaja=to name|kutengeneza=to make or fix|kutoka=from, to come out|kutoza=to charge a fee
kutulia=to pause or settle|kutuma=to send|kutumia=to use|kuuliza=to ask|kuutambua=to recognise it|kuwa=to be
kuwatosha=to be enough for them|kuzuia=to prevent|kuzungumza=to speak|kwa=for, by, with or to|kwaheri=goodbye
kwako=your place, to you|kwamba=that (introduces a clause)|kwanza=first|kwenu=your home, your place|kwenye=in, on, at
la=of|ladha=flavour|lake=his or her|lakini=but|lako=your|lamu=Lamu, on Kenya’s coast|lango=gate or goal|langoni=at the gate or goal
langu=my|lauwo=Lauwo, the narrator’s name|lazima=must, necessary|leta=bring|li=past tense marker or noun agreement
lile=that one over there|lilitengenezwa=was made or repaired|limefungwa=has been closed or scored|limefuta=has erased
limeiva=is ripe or cooked|limejaa=is full|linafaa=is suitable|linafika=arrives|linalofuata=next, that follows
linalokufanya=that makes you|linalouliza=that asks|linaunganisha=connects|linawaambia=tells them or you all|linganisha=compare
lini=when?|lipa=pay|lipi=which one?|litamsaidia=will help them
maana=meaning, reason|maandishi=written text|machache=a few|machi=March|maelekezo=directions or instructions|maendeleo=progress
mafundi=skilled craftspeople|mahali=place|mahojiano=interview|maikrofoni=microphone|majina=names|malipo=payment|malizia=finish with
mambo=things, matters|mandhari=scene, setting|maneno=words|maombi=requests|mapendeleo=preferences|mara=time, occasion
masika=long rainy season|masomo=lessons|matone=drops|matumizi=use, usage|matunda=fruit|maua=flowers|mawazo=thoughts, ideas
mawili=two (ma- nouns)|mawingu=clouds|mazoezi=exercises, practice|mazungumzo=conversation|mbadala=alternative|mbali=far away
mbele=ahead, in front|mbili=two|mbuzi=goat|mbwa=dog|mche=seedling|mchezaji=player|mchezo=game, match|mchezoni=in the game
mchoro=drawing, design|mei=May|mengi=many|meza=table|mfano=example|mgeni=guest, visitor|mguu=leg, foot
mhusika=character or participant|mi=plural prefix as in milango|mia=hundred|michezo=games, sports|michoro=drawings, designs
miezi=months|milango=doors|mimi=I, me|mingapi=how many? (mi- nouns)|mingine=other, more|mipangilio=settings|miti=trees
miwili=two (mi- nouns)|mizizi=roots|mji=town|mjibu=answer them|mjumbe=messenger, representative|mkakati=plan
mkaribishe=welcome them|mkongwe=old, historic|mkono=hand, arm|mkulima=farmer|mkutano=meeting|mlango=door|mlangoni=at the door
mlifanya=you all did|mlipanga=you all planned|mlipoamua=when you all decided|mmoja=one person or thing|mnapocheza=when you all play
mnaweza=you all can|mnyama=animal|moja=one|mombasa=Mombasa, a city on Kenya’s coast|mpangilio=order, arrangement|mpango=plan
mpe=give them|mpya=new|msaada=help|msahihishe=correct them|mshale=arrow|mshukuru=thank them|msikilizaji=listener|msimu=season
msomaji=reader|mtacheza=you all will play|mtaenda=you all will go|mtakachofanya=what you all will do
mtakalofanya=that you all will do|mtakutana=you all will meet|mtambulishe=introduce them|mtoto=child|mtu=person|muulize=ask them
muuzaji=seller|mviringo=round|mvuvi=fisher|mwa=of, within|mwache=let them, leave them|mwaliko=invitation|mwalimu=teacher
mwambie=tell them|mwanamuziki=musician|mwanangu=my child|mwanzo=start|mwanzoni=at the start|mwelekeo=direction
mwelekeze=give them directions|mwendo=speed, movement|mwenyewe=in person, oneself|mwenzake=their companion|mwenzako=your companion
mwingine=another|mwisho=last, end|mwombe=ask them for something|mwulize=ask them a question|mzuie=stop them
na=and, with|nafasi=space, position or role|nairobi=Nairobi, Kenya’s capital|nakagua=I’m checking|nakili=copy
nakshi=ornamental carving or design|namalizia=I’m finishing|namba=number|namna=way, manner|naona=I see|nasikia=I hear
nasikiliza=I’m listening|nataka=I want|navyo=with them (vi- nouns)|naweza=I can|nchini=in the country|ndani=inside
ndilo=it’s the one|ndimu=lime or lemon|ndio=yes, or the very one|ndipo=that’s where or when|ndivyo=that is so
ndiye=that’s the person|ndiyo=yes, that’s the one|nenda=go|neno=word|ng'ombe=cow, cattle|ngeli=noun class|ngoja=wait
ngowe=Ngowe, a mango variety|ni=is, am or are|nia=Nia, a name meaning purpose|niishie=let me stop|nikumbushe=remind me
nilete=should I bring…?|nilibeba=I carried|nilicheza=I played|nilichosikia=what I heard|nilipo=where I am
nilipokumbuka=where or when I remembered|nilipokuwa=when I was|nilirudi=I came back|niliwaomba=I asked them|nimefika=I’ve arrived
nimekuja=I’ve come|nimekuletea=I’ve brought you|nimepotea=I’m lost|nimesikia=I’ve heard|nimesimama=I’m standing, I’ve stopped
ninaelewa=I understand|ninahitaji=I need|ninamwuliza=I’m asking them|ninaogopa=I’m afraid|ninaona=I see|ninasikia=I hear
ninasubiri=I’m waiting|ninayemtaja=whom I’m referring to|nini=what?|nionyeshe=show me|nipe=give me|nirudishie=give back to me
nitakunywa=I’ll drink|nitakuwa=I’ll be|nitashuka=I’ll get off|nje=outside|njia=way or path|njoo=come|nne=four|nunua=buy
nyanya=grandmother, also tomato|nyatiti=an eight-stringed lyre|nyesha=rain (as a verb)|nyingi=many, much|nyingine=another, other
nyumba=house
oda=order|oktoba=October|omba=ask for, request|ombi=request|ona=see|ondoa=remove|ongeza=add|orodha=list|otomatiki=automatic
pa=of a place, at|pale=over there|pamehifadhiwa=has been saved|pamoja=together|panga=arrange|patahifadhiwa=the place will be saved
pekee=only, alone|pembezoni=at the edge|penda=like, love|pendekeza=suggest|pesa=money|pili=second|pita=pass, go past
popote=anywhere|programu=app, program|pumzika=rest, take a break
radhi=pardon, forgiveness|ramani=map|rangi=colour|refu=long or tall|rudi=go back|rudia=repeat|ruhusu=allow|ruka=skip or jump
saa=hour, clock, time|sababu=reason|safari=journey|safiri=travel|sahau=forget|sahihi=correct|sahihisha=correct a mistake|sanaa=art
sarufi=grammar|sasa=now|sauti=voice, sound|sawa=okay, equal|sehemu=part or place|sema=say|sentensi=sentence|shangazi=paternal aunt
sharti=condition, requirement|shuka=get off, go down|shukrani=thanks|shuleni=at or to school|si=am not, is not
sifa=feature, quality|sijasoma=I haven’t read or studied|sijui=I don’t know|sikiliza=listen|siku=day|sikusikia=I didn’t hear
sikutambua=I didn’t recognise|simu=phone, call|simulia=tell, narrate|sioni=I don’t see|sisi=we, us|sivyo=isn’t that so?
sokoni=at or to the market|soma=read|somo=lesson|spika=loudspeaker|stadi=skill|subiri=wait|sura=chapter|swali=question
ta=future tense marker|tafuta=look for|taja=name, mention|tano=five|tazama=look, watch|teksi=taxi|tena=again|thibitisha=confirm
tofauti=different, difference|tone=drop of liquid|tovuti=website|tu=only, just|tucheze=let’s play|tukio=scene, event
tukiwa=when we are|tukutane=let’s meet|tulibaki=we stayed|tulipanda=we boarded or planted|tulipoishia=where we left off
tulisoma=we read or studied|tulitaka=we wanted|tumefika=we’ve arrived|tumepewa=we’ve been given|tumia=use|tunaketi=we sit
tunaweza=we can|tuombe=let us ask for|tuone=let’s see|tutakutana=we will meet|tutamsubiri=we’ll wait for them
u=you, or agreement prefix|ua=flower, courtyard or fence|ubonyeze=you should tap|ueleze=you should explain|ufute=you should clear
ugeuke=you should turn|uhakika=certainty|uhusiano=relationship|uingize=include|uitwe=be called|ujao=coming, next
ujaribu=you should try|ujisikie=that you feel|ujumbe=message|ukijitambulisha=when you introduce yourself|ukikataa=if you decline
ukipita=if you go past|ukitaja=if you mention|uko=you are, or it is located (as in mlango uko)|ukoo=clan or extended family
ukurasa=page|ule=that one over there|ulichagua=you chose|ulichochagua=what you chose|ulichofanya=what you did
ulichosikia=what you heard|ulichotumia=that you used|ulifanya=you did|ulijengwa=was built|ulikauka=dried up|ulikisia=you guessed
uliko=where you are|ulilosema=that you said|ulio=which is|uliochagua=that you chose|uliopita=last, previous
ulipatia=you got it right|ulipo=where you are|ulipofika=where you reached|ulipoishia=where you left off
ulivyo=as you are, which you have|ulivyoomba=how you asked|uliyosema=what you said|uliyotoa=that you gave|uliza=ask
umechagua=you’ve chosen|umefanya=you’ve done|umehamishwa=has been moved (e.g. a meeting)|umelipa=you’ve paid
umemaliza=you’ve finished|umemletea=you’ve brought them|umempa=you’ve given them|umemwona=you’ve seen them
umesahau=you’ve forgotten|umesema=you’ve said|umesikia=you’ve heard|umesoma=you’ve read|umetaja=you’ve mentioned
umetoa=you’ve given|umezuia=you’ve blocked|umkaribishe=you should welcome them|umoja=singular, unity|umuulize=you should ask them
umwambie=you should tell them|umwelekeze=you should direct them|umwombe=you should request from them
umwonyeshe=you should show them|umwulize=you should ask them|una=you have|unachopenda=what you like|unadhani=you think
unageuka=you turn|unahitaji=you need|unajitambulishaje=how do you introduce yourself?|unakoenda=where you are going
unakua=you’re growing|unakumbuka=you remember|unalopenda=that you like|unamwambia=you tell them|unaofaa=that fits, suitable
unaona=you see|unaotakiwa=that is needed|unapaswa=you should|unapomzungumzia=when you talk about them|unapozungumza=when you talk
unapozungumzia=when you discuss|unasoma=you’re reading|unataka=you want|unatoka=you come from|unaulizaje=how do you ask?
unaulizia=you inquire about|unaweza=you can|unayemwuliza=whom you ask|unayoweza=that you can|unganisha=join, connect
ungeandikaje=how would you write?|ungechora=you would draw|ungeitambuaje=how would you recognise it?
ungemchagulia=you would choose for them|ungemletea=you would bring them|ungempa=you would give them
ungemtambulishaje=how would you introduce them?|ungependa=you would like|ungeweka=you would put|uombe=you should ask for
uondoe=you should remove|upande=side, direction|upi=which one?|upo=you’re at|upya=again, afresh|uruhusu=you should allow
ushahidi=evidence|usigeuke=don’t turn|usiku=night|usitumie=don’t use|uso=face|ustadi=skill|utafanya=you will do
utaiona=you will see it|utaje=you should mention|utakachochagua=what you will choose|utakapoishia=where you will stop
utakapomkaribisha=when you welcome them|utakapomsubiri=where or when you’ll wait for them|utakuwa=you’ll be|utamaduni=culture
utambuzi=recognition|utamjibuje=how will you answer them?|utammiminia=you’ll pour for them|utamsubiri=you’ll wait for them
utamwalikaje=how will you invite them?|utani=teasing, joke|utaomba=you’ll ask for|utaona=you’ll see
utarudishiwa=will be returned to you|utataja=you’ll name|utavaa=you’ll wear|utulivu=calm, quiet|uulize=you should ask
uwanjani=on the pitch, in the field|uwe=that you be
vi=plural prefix as in vikombe|viatu=shoes|vidokezo=hints|viko=they are located (vi- nouns)|vile=those (vi- nouns)
vilipo=where they are (vi- nouns)|vinaanza=they start|vinatosha=they’re enough|vingapi=how many? (vi- nouns)|vinywaji=drinks
vizuri=well, good|vya=of (vi- nouns)
wa=of, or a plural prefix for people|wachezaji=players|wacheze=let them play|wageni=visitors, guests|wakati=time, when
wake=his or her|wako=your or they are located|walichagua=they chose|walipe=they should pay|walipie=they should pay for
walipofika=when they arrived|wamebaki=they remain|wamechonga=they’ve carved|wanacheza=they’re playing or dancing
wanahitaji=they need|wanaimba=they’re singing|wanaotaka=those who want|wanasoma=they read or study|wangu=my|wanyama=animals
wao=they, them|wareno=Portuguese people|wasanii=artists|washa=turn on|wasikilizaji=listeners|watatoka=they’ll come from or leave
watengenezaji=makers|watoto=children|watu=people|wazazi=parents|wenu=your (plural)|wenye=who have, with|wetu=our
wingi=plural, abundance|wote=all, whole
ya=of|yake=his or her|yako=your|yalifanyika=happened, were made|yaliyoiva=that are ripe|yamehifadhiwa=have been saved|yao=their
yesu=Jesus|yetu=our|yote=all, whole
za=of (plural)|zaidi=more|zamani=long ago|zamu=turn, round|zangu=my|zao=their|zikiingia=when they enter|zima=whole or turn off
zimemfikisha=they’ve brought them to|zinahusu=they concern|zinapotelea=they disappear|zinaweza=they can|zinazotumia=that use
ziwe=that they be|zoezi=exercise|zote=all`;
  const token=/\p{L}+(?:[’']\p{L}+)*/gu;
  const key=w=>w.normalize('NFC').toLowerCase().replaceAll('’',"'");
  let dictionary;
  function meaning(word){
    if(!dictionary){
      dictionary=new Map();
      if(typeof DECK!=='undefined')for(const c of DECK)dictionary.set(key(c.sw),c.en);
      for(const lesson of [...Nyumbani.days,...STORIES]){
        for(const [w,en] of Object.entries(lesson.words))dictionary.set(key(w),en);
      }
      for(const item of gloss.trim().split(/[|\n]/)) {
        const [w,en]=item.split('=');
        dictionary.set(w,en);
      }
    }
    return dictionary.get(key(word));
  }

  const t=(en,sw)=>U.tab==='visit'&&Chapter.isSw()?sw:en;
  // Do not turn a tile or an answer into two competing buttons. Include
  // these words in the card's dictionary, without selecting an answer.
  function words(root,sw=false){
    if(!root||root.closest('#panel'))return;
    const walker=document.createTreeWalker(root,4);
    const nodes=[];
    while(walker.nextNode())nodes.push(walker.currentNode);
    const shortcut=!!document.querySelector('.lesson-tools');
    for(const node of nodes){
      const p=node.parentElement;
      if(p.closest('button,a,label,summary,textarea,select,[role="button"],.sound,.answer-message,.answer-notice,.mic-check,.audio-error,.ch-basket,.source,.controls,.translation,.player-actions,.up-next'))continue;
      const isSw=p.closest('[lang]')?.lang==='sw'||sw;
      const frag=document.createDocumentFragment();
      let end=0;
      for(const match of node.data.matchAll(token)){
        const w=match[0],id=key(w);
        // In mixed prompts, e.g. “Use kwanza and kisha”, keep the English plain.
        if(!isSw&&(!meaning(id)||['a','i','u','apple','george','tone','tu'].includes(id)))continue;
        const b=document.createElement('button');
        b.type='button';b.className='look-word';b.dataset.do='lookup';
        b.dataset.value=w;b.lang='sw';b.textContent=w;
        b.setAttribute('aria-description',sw?'Tafuta maana':'Look up word');
        if(shortcut&&p.closest('.stage'))b.tabIndex=-1;
        frag.append(node.data.slice(end,match.index),b);
        end=match.index+w.length;
      }
      if(end){frag.append(node.data.slice(end));node.replaceWith(frag);}
    }
  }
  function onCard(){
    const all=new Map();
    const visible='#view .script :is([data-do=lookup],.term,.option,[data-do=ch-tile],[data-do=ch-clue])';
    for(const el of document.querySelectorAll(visible)){
      if(el.closest('[hidden],details:not([open])'))continue;
      for(const word of el.textContent.match(token)||[]){
        if(meaning(word)||el.lang==='sw'||el.closest('[lang="sw"]'))all.set(key(word),word);
      }
    }
    return [...all.values()];
  }
  function open(word=''){
    Voices.stop();
    const list=onCard();
    modal(t('Word meanings','Kamusi'),`<form id="word-search" class="word-search">
      <input required type="search" maxlength="60" lang="sw" autocomplete="off" spellcheck="false"
        placeholder="${t('Enter a Kiswahili word','Andika neno')}" aria-label="${t('Kiswahili word','Neno la Kiswahili')}">
      <button class="btn">${t('Look up','Tafuta')}</button></form>
      <div id="definition" aria-live="polite"></div>
      ${list.length?`<p class="word-subtitle">${t('Words on this card','Maneno kwenye kadi hii')}</p>
        <div class="word-list">${list.map((w,i)=>`<button class="btn" lang="sw" data-entry="${i}">${esc(w)}</button>`).join('')}</div>`:''}`);
    const form=$('#word-search'),field=form.querySelector('input'),out=$('#definition');
    function show(w){
      const term=w.trim().match(token)?.[0];
      if(!term)return;
      field.value=term;
      const id=key(term),en=meaning(id);
      Voices.stop();
      const hasAudio=en&&Voices.source(id,courseVoice(id)).type!=='none';
      const saved=en&&allCards().some(c=>cmp(c.sw)===cmp(id));
      const action=saved?t('In flashcards','Tayari kwenye kadi'):t('Save word','Hifadhi neno');
      out.innerHTML=`<h3 class="line-sw compact" lang="sw">${esc(term)}</h3>${en?
        `<p lang="en">${esc(en)}</p>${hasAudio?speechTools(id,false,true,false):''}
        <button class="link" type="button" id="word-save" ${saved?'disabled':''}>${icon('bookmark',saved)} ${action}</button>`:
        `<p>${t('This form is missing from the offline dictionary.','Neno hili halipo kwenye kamusi ya hapa.')}</p>
        <a href="https://translate.google.com/?sl=sw&amp;tl=en&amp;text=${encodeURIComponent(term)}&amp;op=translate" target="_blank" rel="noopener noreferrer">${t('Look up this word on Google Translate','Tafuta neno hili kwenye Google Translate')} ↗</a>`}`;
      if(en&&!saved)$('#word-save').onclick=()=>{
        // Avoid copying a learner's reply, transcript or other context to cards.
        addWord(id,en,id);
        const save=$('#word-save');save.disabled=true;
        save.textContent=t('In flashcards','Tayari kwenye kadi');
      };
      $('#panel').scrollTop=0;
    }
    form.onsubmit=e=>{e.preventDefault();field.blur();show(field.value);};
    $('#panel').querySelectorAll('[data-entry]').forEach(el=>el.onclick=()=>show(list[+el.dataset.entry]));
    if(word)show(word);
  }
  return {words,meaning,open};
})();

// Play a single eligible line, synchronously from a navigation gesture.
// Repaints, translations, tips, feedback and saved drafts never trigger audio.
const LessonAudio=(()=>{
  const adult=()=>U.tab==='visit'||U.tab==='lesson';
  function next(){
    if(!adult()||!learner.autoRead||learner.nyumbani?.quiet||document.hidden||$('#panel').open)return;
    if($('#view [data-mic][aria-pressed=true],#view .playing'))return;
    const line=$('#view .script .audio-play:is([data-do=play],[data-do=ch-story])');
    if(!line||line.disabled||line.closest('[hidden],details:not([open]),.missing,.ch-recap,.ch-chunks,.answer-review,.translation'))return;
    line.click();
  }
  function toggle(el){
    if(learner.nyumbani?.quiet){
      toast(U.tab==='visit'&&Chapter.isSw()?'Chagua “Sikiliza kwanza” ili kusikia sauti.':'Switch off reading mode to hear narration.');
      return;
    }
    learner.autoRead=!learner.autoRead;persist();
    el.setAttribute('aria-pressed',String(learner.autoRead));
    if(learner.autoRead)next();else Voices.stop();
  }
  function install(view){
    const frame=view.querySelector('.stage .frame .caption');
    if(!frame||!adult())return;
    const sw=view.lang==='sw';
    const quiet=!!learner.nyumbani?.quiet;
    const name=sw?'Sauti otomatiki':'Auto-read';
    frame.insertAdjacentHTML('beforeend',`<div class="lesson-tools">
      <button type="button" data-do="lookup">${icon('book')} ${sw?'Kamusi':'Words'}</button>
      <button type="button" data-do="auto-read" aria-pressed="${!!learner.autoRead&&!quiet}"
        aria-label="${name}" title="${name}">${icon('listen')} ${sw?'Sauti otomatiki':'Auto-read'}<i aria-hidden="true"></i></button>
    </div>`);
  }
  return {install,toggle,next};
})();
