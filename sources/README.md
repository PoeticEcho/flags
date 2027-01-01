# Country learning database (reviewed 2026-10-01)

`src/basic-country-data.json` contains 197 bilingual country records. It is reproducibly authored by `node scripts/build-basic-country-data.mjs`; the pre-existing 40 detailed learning records and postcard assets take precedence in `src/learning-data.js` and `src/data.js`.

- Country names, regions, borders and languages: Mohammed Le Doze, [mledoze/countries](https://github.com/mledoze/countries), world-countries 5.1.0, Open Database License 1.0.
- Capital coordinate baseline: [World Bank country API](https://api.worldbank.org/v2/country?format=json&per_page=400), snapshot `worldbank-countries.json`. Reviewed city-coordinate overrides replace obvious country-centroid errors and outdated seats. City points identify the capital area, not a particular government building.
- Cultural/natural heritage: UNESCO World Heritage Centre country pages, recorded in `heritage-references.json`; per-record source URLs are retained. Places on a tentative list are not labelled inscribed World Heritage sites.
- Equatorial Guinea's 2026 capital change, Sri Lanka's legislative capital, and Nauru's lack of an official capital have additional primary sources in their records. Countries with multiple or disputed seats include explicit bilingual notes/role labels.

The baseline database and its ODbL notice are available as `/data/learning-basics.json` and `/data/country-data-license.txt`. New records do not invent population estimates or postcard assets. Detailed editorial stories retain the existing country-specific enrichment.

## All-country population snapshot

`un-wpp2024-population-2025-extract.json` contains the Country/Area rows for 2025 from the United Nations **World Population Prospects 2024, GEN/01/REV1**, Medium variant workbook. It records the exact source URL, original workbook SHA-256, source column names, UN location codes, retrieval date and CC BY 3.0 IGO license. The extraction retains the 1 July population column in thousands; it is a projection for 2025, rather than a 2026 live count. Source: [UN Population Division](https://population.un.org/wpp/).

`node scripts/build-population-data.mjs` joins all 197 roster entries by ISO2 code, asserts the country/year/variant and positive numeric values, multiplies by 1,000 and rounds to whole persons. Its output is `src/population-data.json`. VA (Holy See), TW and XK have identified source rows, without borrowed regional totals or substituted neighbouring countries. The new authoritative snapshot supersedes the earlier rounded forty-country population values while preserving stories and keywords. Cards display the year and UN attribution in both languages; small populations retain a nonzero whole-person display. Display values are approximate and are not presented as a census.

OG cover: generated specifically for this app, resized/cropped to 1200×630 from the 1730×909 illustration. `public/og.png` is an actual static image available to sharing crawlers; metadata is in `index.html`.

Validation: exhaustive 197-country text/coordinate/flag/quiz integrity checks, white-paper/eraser grading regression tests, antimeridian and map focus tests, Worker tests and production build. Browser preview infrastructure is unavailable in this environment; device interaction and layout were not browser-tested.

## Three-story education edition / v23 (2026-10-02)

`learning-stories-20261002.tsv` contains 137 individually authored country drafts: two new bilingual story pairs and nine bilingual keyword candidates per country. The first story retains the reviewed country/capital or government-seat explanation. `learning-enrichment-sources.json` identifies the primary references for the new stories, including UNESCO, official governments and tourism bodies, the Smithsonian collection and a conservation project organisation. World Heritage nominations and biosphere reserves are not represented as inscribed World Heritage sites.

The archived v23 edition contained three bilingual stories and ten unique keyword pairs for each of 197 countries. Existing detailed 60-country stories are retained; GQ/SS/BS gain missing keywords and Spain's construction-status sentence is replaced by stable information about branching columns. The prior detailed cards' retention is distinguished from a new factual review. Country roster, capital identities/notes/coordinates, population rows, quizzes and all postcard files remain intact.

The v23 package `/data/flags-197-learning-content-20261002.zip` contains the full three-story JSON, separate Korean/English Markdown, provenance, README and source notices. Its ZIP CRC and 197-country coverage were checked before publication. This text backup contains no postcard image files or executable app. The current generator preserves the v23 ZIP.

The new paragraphs use concrete comparisons, natural processes and cultural context rather than repeated generic heritage descriptions. First-person travel recommendations, current event predictions, unsourced superlatives and advertising are outside this edition. Data completeness and offline checks do not replace device/browser or independent all-capital coordinate review.


## Five-story education expansion (2026-10-02)

The original five-story edition preserved all three-story v23 passages and keywords. `learning-three-story-edition.json` is the exact 197-country comparison snapshot. `learning-extra-stories-20261002.tsv` contains two additional bilingual passages per country (394 pairs), giving five per country and 985 total. `learning-story-expansion-sources.json` records primary references for every country and distinguishes factual anchors from original explanatory comparisons and guided activities. Capital/country linkages reuse the existing roster and are not a new independent coordinate audit.

The archived seven-file package is `/data/flags-197-learning-content-5stories-20261002.zip`.

## Current explorer cards and quiz sources

The live cards preserve 459 of the original 591 passages, revise 132 introductions and retain the 394 extensions. All ten original keyword pairs stay in order. The five additional terms per destination are in `src/extra-keywords.js`. Local place names, food and culture clues are editorial selections. Regional, currency and language tags draw on the country profiles and allow multiple regions or languages to be explored across cards. They do not represent exhaustive official designations.

The 48 priority sets in `src/story-questions.js` follow the five stories in order. For 149 additional countries and Greenland, `src/story-clues.js` supplies the alternatives and the bilingual food or culture clue. The first two answers come from the first two new keyword pairs. Each remaining answer fills a gap in a numbered story. The older source lists document the stories. The separate review table covers the new keywords and clues. Antarctica retains five polar questions.

Run `npm run build:learning`, then `node scripts/build-polar-learning.mjs`. Verify with `npm run check:learning`, `node scripts/build-polar-learning.mjs --check` and `node --test tests/*.test.mjs`. The search tests check both translations of every pair and normalized uniqueness within each destination. The quiz tests restore each missing word in its source sentence and check that only one keyword answer belongs to the card.

Optional exports from `python3 scripts/package-learning-content.py` and `python3 scripts/package-polar-update.py` use new filenames ending in `-15keywords.zip` to preserve the archived releases.

### Reading the source review

[explorer-review.tsv](explorer-review.tsv) records the 995 additional keyword pairs (slots 11–15) and 150 quiz clues (단서). The two text columns reproduce the app wording. For food clues, read slot 12 of the same country to identify the answer. The Vatican has a culture clue. The final column records alternate spellings and qualifications.

Look up each source identifier in [explorer-references.json](explorer-references.json). A vertical bar separates citations. Slashes surrounded by spaces separate the identifier from the record, field or article. Use the row's country code to select a country record. For `factbook`, replace `{file}` in the URL with the first locator. For `voyage`, the number after the article title identifies the archived English Wikivoyage revision, for example [Angola](https://en.wikivoyage.org/w/index.php?oldid=2665752). For `rag`, search the article and matching term in the extract. Recipes use a title or slug. Species and plant lookups use scientific names where available.

The review combined matching against data records with checks of article and recipe text. 대조 indicates supporting evidence for the association or main clue. 보조 자료 indicates reliance on a community compilation, a local example or a regional variant. The review covers the core association, with no claim of exclusive geographic origin, a single canonical recipe or official Korean romanization. When editing, recheck the cited material first. The automated test checks the row keys, both languages and source identifiers. It cannot judge the truth of a statement.

### Korean quiz recordings

The 1,190 added lines use the [typhoon-lab engine](https://github.com/PoeticEcho/typhoon-lab/tree/9bd3f32cbf7054b577e875f0ac49b5c9248f9021/public/tts) with MongSil (F1), speed 0.97, five inference steps, CPU fp32 and 44.1 kHz mono MP3 at 64 kbps. The runtime loaded the [mirrored model and F1 preset](https://github.com/Zzzz-ok/local-reader/tree/a7c08fc3399aac5b034cda13b7d71cc9f660f097/model-ko) locally with Transformers.js 3.8.1. Git blob IDs were checked against the mirror. Access to the upstream Hugging Face revision was unavailable for a byte comparison. Only audio is packaged for playback.
