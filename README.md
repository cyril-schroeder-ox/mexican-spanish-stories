# Mexican Spanish Stories

A story game for intermediate learners of Mexican Spanish. There are four stories: *La casa de Narvarte* (telenovela), *El caso de la Roma* (detective), *Rumbo al sur* (road trip) and *Los suegros* (the in-laws). You play by typing the verbs in your own lines. When the tense is wrong, the characters understand what you actually said and answer that. It covers tenses, irregular verbs, small connecting words, Mexico against Spain, and vocabulary a little beyond the basics, with comparisons to French and Latin. It runs in the browser, installs as an app, and works entirely offline after the first visit. There is no audio.

- `src/data/t1.txt` to `t6.txt`, `d1` to `d6`, `r1` to `r6`: the episodes. `{conocer.pret.0}` is a gap (verb, tense, person 0 to 4 for yo, tú, él, nosotros, ellos), `/imp` also accepts that tense, `^ser` makes the choice between two verbs the question, `=dímelo;…` gives the answers directly. ` !imp CHAYO: …` is what somebody says when the player uses that tense, ` why:` the explanation, `? ` a choice, `@flag` a line that depends on one, `«o|a»` the player's own ending, `[word|card]` a phrase with a word card, `> ` the last line. A flag stays known in later episodes; `@a+!b` asks for a without b, and several last lines with flags are several endings. The skill `usted` makes tú or usted the question, with ` !tu` and ` !usted` as replies.
- `src/data/spain.txt`, `glue.txt`, `pairs.txt`, `signs.txt`, `trato.txt`, `albur.txt`: decks of small things to tell apart; the four kinds of item are described in `src/parse.mjs`. `lies.txt`: contradictions (`!` marks the false statement). `said.txt`, `whatif.txt`: a sentence and what becomes of it. `streets.txt`: directions. `gossip.txt`, `phrases.txt`, `check.txt`: the other games and the level check. `react.txt`: what characters say to a wrong answer when the line has no reply of its own.
- `guide.txt`: the grammar notes. `vocab.txt`: word cards. `words.txt`, `verbs.txt`: meanings of all other words.
- `src/parse.mjs` reads and checks all of this. The build stops if a word has no meaning.
- `src/js/01-verbs.js`: conjugation. `02-lookup.js`: what a tapped word is. `03-store.js`: progress, skills, repetition. `04-art.js`: drawings and the list of stories. `05-ui.js`: screens and cards. `06-answer.js`: judging what was typed. `07-story.js`: the episode player. `08-drill.js`: games, level check, revision. `08b-cases.js`: contradictions and asking the way. `08d-domino.js`: verb dominoes. `09-home.js`: home, notebook, settings.

      node src/build.mjs     # writes the repository root (GitHub Pages) and dist/claude/ (Claude artifact)
      node src/icons.mjs     # redraws the icons; needs playwright
      npm install --no-save playwright && node tests/run.mjs

Do not edit the built files (`index.html`, `sw.js`, `manifest.webmanifest`, icons in the root) by hand.

Fonts: Shrikhand and Instrument Sans (SIL Open Font License).
