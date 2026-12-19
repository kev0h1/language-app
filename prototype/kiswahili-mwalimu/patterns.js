// Each side is a complete, playable line. A return visit can reverse the question.
// The marked word becomes a gap, leaving the rest of the sentence in context.
const Patterns = (() => {
  const line = (marked, en, foil, why) => {
    const [,before,word,after] = marked.match(/^([^[]*)\[([^\]]+)\](.*)$/);
    return {sw:before+word+after,before,word,after,en,foil,why};
  };
  const pair = (group,title,rule,a,b) => ({group,title,rule,lines:[a,b]});
  const entries = {
    rain:pair('Conditionals','What if it rains?',
      'In this plan, -ki- introduces the condition. The second verb uses -ta- for what we’ll do next.',
      line('Mvua [ikinyesha], tutacheza ndani.','If it rains, we’ll play inside.','ilinyesha','I-ki-nyesha means “if it rains” here. I-li-nyesha would tell us it rained.'),
      line('Mvua ikikoma, [tutacheza] nje.','If the rain stops, we’ll play outside.','tulicheza','Tu-ta-cheza is our plan. Tu-li-cheza would mean we already played.')),
    cups:pair('Ngeli · KI–VI','One cup or three?',
      'Ngeli are noun classes. Look for ki- on one cup and vi- on several. Here the number and the word for location agree with the noun.',
      line('Kikombe [kimoja] kiko mezani.','One cup is on the table.','mmoja','Ki-kombe takes ki-moja and ki-ko. Mmoja would fit one person.'),
      line('Vikombe [vitatu] viko mezani.','Three cups are on the table.','watatu','Hear the echo in vi-kombe, vi-tatu and vi-ko. Watatu would go with people.')),
    matatu:pair('Future tense','Whose stop is it?',
      'The first part tells us who is getting off. The -ta- stays in place because both stops are still ahead.',
      line('[Utashuka] wapi?','Where will you get off?','Nitashuka','U-ta-shuka asks about you. Ni-ta-shuka would ask about me.'),
      line('[Nitashuka] sokoni.','I’ll get off at the market.','Utashuka','Juma answers for himself. Ni- means “I”, -ta- marks the future and -shuka means “get off”.')),
    lamu:pair('Ngeli · M–MI','How many doors?',
      'Mlango belongs to the M–MI class. Compare what happens to “door”, the number and the location word when one door becomes three.',
      line('Mlango mmoja [uko] kushoto.','One door is on the left.','iko','Use u- with mlango here. Notice the m- on mmoja, too.'),
      line('Milango mitatu [iko] kushoto.','Three doors are on the left.','uko','With milango, the number becomes mitatu and the location word begins with i-.')),
    nyatiti:pair('Ngeli · A–WA','One player or a group?',
      'For a person doing something, listen for a- on the verb. When there are several people, listen for wa-.',
      line('Mwanamuziki [anapiga] nyatiti.','The musician is playing the nyatiti.','wanapiga','A-na-piga points to one player. The -na- tells us it’s happening now.'),
      line('Wanamuziki [wanapiga] nyatiti.','The musicians are playing the nyatiti.','anapiga','Wa-na-piga matches the group. Listen for wa- on both words.')),
    seedlings:pair('Past tense','My memory, our memory',
      'In a memory, -li- places the action in the past. Change the first part to tell us who was there.',
      line('[Nilipanda] mti jana.','I planted a tree yesterday.','Ninapanda','Ni-li-panda fits jana, yesterday. Ni-na-panda describes what I’m doing now.'),
      line('[Tulipanda] mti jana.','We planted a tree yesterday.','Nilipanda','Tu- includes the other person. Keep -li- because this is still a memory.')),
    rooftop:pair('Active & passive','Who chose the song?',
      'The active sentence starts with the person who chose. The passive starts with the song. Listen to chagua become chaguliwa.',
      line('Dada yangu [alichagua] wimbo.','My sister chose a song.','alichaguliwa','In the active form, your sister does the choosing. Alichaguliwa would mean she was chosen.'),
      line('Wimbo [ulichaguliwa] na dada yangu.','The song was chosen by my sister.','ulichagua','U- agrees with wimbo. The passive ending in -chaguliwa tells us the song was chosen. Na introduces the person who chose it.')),
    isukuti:pair('Invitations','Invite someone to dance',
      'To suggest doing something together, start with tu-. In these verbs, the final -a becomes -e. Compare it with the everyday present.',
      line('[Tunacheza] pamoja.','We’re dancing together.','Tucheze','Tu-na-cheza describes what we’re doing. It is a statement.'),
      line('[Tucheze] pamoja!','Let’s dance together!','Tunacheza','Drop -na- and let cheza end in -e to make an invitation.')),
    kaya:pair('Conditionals','Leave room for an answer',
      'Tuki- can introduce something that might happen. Tusipo- introduces the opposite condition. Listen for the change in the plan.',
      line('[Tukipata] ruhusa, tutaingia.','If we get permission, we’ll go in.','Tusipopata','Tu-ki-pata makes getting permission the condition for going in.'),
      line('[Tusipopata] ruhusa, tutasubiri.','If we don’t get permission, we’ll wait.','Tukipata','Tu-sipo-pata means “if we don’t get”. The plan changes to waiting.')),
    fort:pair('Active & passive','Who built the fort?',
      'In the active voice the builders come first. In the passive the fort comes first. Listen for the w in jengwa.',
      line('Wareno [walijenga] ngome hii.','The Portuguese built this fort.','walijengwa','Wa- matches the builders. -li- marks the past. Jenga is the action they carried out.'),
      line('Ngome hii [ilijengwa] na Wareno.','This fort was built by the Portuguese.','ilijenga','I- agrees with ngome. -jengwa means “be built”, and na introduces the builders.'))
  };
  return entries;
})();
if (typeof module!=='undefined') module.exports=Patterns;
