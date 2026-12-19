# Amina at the door

The learning goal for Day 12 is to guide someone to the correct door in Lamu. A learner can understand each sentence and still forget whether the middle door belongs to Babu. Treat recalling the scene and forming a reply as separate difficulties.

## What informed the design

| Course or study | What to borrow | A decision in Mizizi |
| --- | --- | --- |
| German · [DW, Nicos Weg](https://blogs.dw.com/insider/2017/10/17/learn-german-with-dws-new-series-nicos-weg/) | Let an ongoing story carry language and culture. | The directions are the next line the learner needs. New Mtaani lessons fold a matching question into the scene. Beginners can still meet the line before the question. |
| Japanese · [Japan Foundation, Marugoto](https://www.marugoto.jpf.go.jp/en/about/marugoto/) | Describe what someone can do in a real situation. Link language to culture. | Getting to Babu’s door is the goal. A detail about carving changes which question is useful. Nia’s map is a separate challenge on Day 13. |
| Spanish · [Coffee Break Spanish To Go](https://coffeebreaklanguages.com/2018/07/como-estas-asking-how-are-you-in-spanish-coffee-break-spanish-to-go-episode-1-02/) | Let people hear responses before revealing captions. Recognise different ways to answer the same question. | Offer the spoken line and the option to read immediately. Let a learner ask for one missing fact before revealing a model. Accept several wordings for the same meaning. |
| Second-language research · [Kim and Webb, The Effects of Spaced Practice on Second Language Learning](https://doi.org/10.1111/lang.12479) | Revisit material across sessions and check it again after a delay. | Only a correct answer when due can advance an interval. A quick replay is welcome and leaves that interval alone. |

The course examples are design precedents. The study supports spacing in general. The thresholds, day intervals and hint design below are product hypotheses to try with learners.

## One visit to Lamu

1. **Set a purpose.** Amina has a photograph. She needs a route. Hear the fisherman’s directions and identify the turn. If audio is inconvenient, read the same line. The answer explains *kushoto*.
2. **Look closely.** See the detail above the door. In the fictional scene all three doors have flowers. Which question will distinguish one house? A learner can try either question before seeing why *Upi ni wa Babu?* helps.
3. **Find the house.** Read the fisherman’s reply. The explanation of *katikati* is about position. Only the number question asks for *milango mitatu*. Correcting Amina’s first choice gives a reason to use the negative form.
4. **Guide someone else.** Act as Amina while Nia imagines following the same route. Mwalimu includes five exchanges and two sentence puzzles. Shorter visits can stop at a natural response. Coming back replays the last completed line, including one used as a question.
5. **Send one message.** Give the number of doors and identify Babu’s. *Nikumbushe* offers a choice about each fact, one at a time. *Mitatu* and *wa katikati* still have to become an original spoken or written answer. The learner can also reveal the recorded example.
6. **Close.** Show all lesson segments complete. Offer a single practice item from the visit. Keep the next day on a separate button so the tea stain on Nia’s map never reads like feedback on the Lamu visit.

The most recent one to three graded tasks are considered separately for each skill. A task is a lesson and skill pair. Early passes do not advance the schedule. The four core checks and one grammar task create scheduled work. A typed substitute never raises speaking. A transcript read in place of audio never raises listening. An assisted conversation is useful for the recap. Five such turns cannot generate five independent speaking successes. When audio work is due, completing a substitute defers that review for a day. Reading mode pauses listening reviews.

## A simulated month

The deterministic test in [visits.test.js](../prototype/kiswahili-mwalimu/tests/visits.test.js) advances a clock and supplies the following inputs. Day here means a day elapsed in the experiment, with Day 1 at time zero. It does not imply that the course has 30 published lessons.

| When | Reading evidence | Result for reading |
| --- | --- | --- |
| Day 1 | One miss on a profile starting with Guided | Guided |
| Days 2–3 | Two new tasks answered independently | Intermediate |
| Day 3, later | Replay one before it is due | Same interval |
| Day 4 | Both due tasks recalled independently | Immersion |
| Days 7 and 14 | Both recalled on schedule | Next return for those two tasks is Day 35 |
| Days 17–18 | Help on a new task, then a miss on another | Guided |
| Days 19–20 | Independent answers on the two recent tasks | Intermediate |
| Day 21 | Both recalled again after a delay | Immersion |
| Day 30 | Reopen the saved profile with another review due | Immersion, with review available |

Speaking remains Guided in this simulation. A manual override still wins. A missed item can remain in the review queue without holding the whole skill at Guided. These are software checks. They cannot establish learning gains or the best interval for an individual.

## Sources and guardrails

- The [Lamu Old Town nomination, page 52](https://whc.unesco.org/uploads/nominations/1055.pdf#page=52) shows an example of a decorated arch. [UNESCO’s site overview](https://whc.unesco.org/en/list/1055/) describes the built environment. The blue door is an illustration. The family, three similar doors and directions are fiction.
- The [Kenyan mango cultivation manual, page 2](https://agrificsapp.kalro.org/file_uploads/mongoes%20cultivation%20manual.pdf#page=2) distinguishes Ngowe and Apple by shape. A seller or grower can supply local names and preferences. Fruit names alone do not determine ripeness.
- The [University of Georgia KIKO glossary](https://africa.uga.edu/Kiswahili/doe/unit_01/glossary.html) supports the doorstep exchange. [Melvins](https://melvinstea.com/product/green-tea-with-tangawizi/) supplies a commercial example of ginger in tea. The family’s drink choices are their own. Nairobi’s [matatu artwork](https://www.the-star.co.ke/sasa/lifestyle/2026-01-20-culture-on-wheels-nairobi-matatus-turn-public-transport-into-mobile-art-installations) is a visual clue and the price in the scene is fictional.
- The stories in the [cultural board](10-cultural-board.md) remain proposals. Have a fluent Kenyan reviewer check natural variants and a Lamu contributor review the depiction, wording and local context before any public launch. Keep the credits accompanying the human reading on Day 14.
- Browser speech recognition can mishear a correct reply. The checker compares the transcript with authored patterns. It does not assess accent. See [speech recognition errors](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognitionErrorEvent/error), [microphone policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Permissions-Policy/microphone) and the [runbook](../prototype/kiswahili-mwalimu/README.md). Verify physical access separately in the Android host and Chrome.

## What to observe in a real pilot

Ask a first-time learner and a returning speaker to follow the same picture. After an interruption, ask for directions using a new landmark. Observe where each learner asks for a clue, which detail helped, whether they can later give directions without the model and which valid phrases the checker missed. Ask what they remember about the place. Measure time spent speaking or composing separately from total visit time. Get permission before collecting examples. This release adds no analytics or remote learner records.
