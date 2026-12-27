# Mexican Spanish Stories

A story game for intermediate learners of Mexican Spanish. You play a telenovela, *La casa de Narvarte*, by typing the verbs in your own lines. When the tense is wrong, the family understands what you actually said and answers that. It covers tenses, irregular verbs, and vocabulary a little beyond the basics, with comparisons to French and Latin. It runs in the browser, works offline after the first visit and installs as an app. There is no audio.

- `src/data/t1.txt` to `t3.txt`: the episodes. `{conocer.pret.0}` is a gap (verb, tense, person 0 to 4 for yo, tú, él, nosotros, ellos), `/imp` also accepts that tense, `=dímelo;…` gives the answers directly. ` !imp CHAYO: …` is what somebody says when the player uses that tense, ` why:` the explanation, `? ` a choice, `@flag` a line that depends on one, `«o|a»` the player's own ending, `[word|card]` a phrase with a word card.
- `src/data/gossip.txt`, `whatif.txt`, `phrases.txt`, `glue.txt`, `check.txt`: the side games and the level check. `guide.txt`: the grammar notes. `vocab.txt`: word cards. `words.txt`, `verbs.txt`: meanings of all other words.
- `src/parse.mjs` reads and checks all of this. The build stops if a word has no meaning.
- `src/js/01-verbs.js`: conjugation. `02-lookup.js`: what a tapped word is. `03-store.js`: progress, skills, repetition. `04-art.js`: drawings. `05-ui.js`: screens and cards. `06-answer.js`: judging what was typed. `07-story.js`: the episode player. `08-drill.js`: games, level check, revision. `09-home.js`: home, notebook, settings.

      node src/build.mjs     # writes the repository root (GitHub Pages) and dist/claude/ (Claude artifact)
      node src/icons.mjs     # redraws the icons; needs playwright
      npm install --no-save playwright && node tests/run.mjs

Do not edit the built files (`index.html`, `sw.js`, `manifest.webmanifest`, icons in the root) by hand.

Fonts: Shrikhand and Instrument Sans (SIL Open Font License).
