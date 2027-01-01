# Prototype Instructions

Run the local server yourself and open the preview in the browser available to this environment. Do not give the user server-start instructions when you can run it.

Before making substantial visual changes, use the Product Design plugin's `get-context` skill when the visual source is unclear or no longer matches the current goal. When the user gives durable prototype-specific design feedback, preferences, or decisions, record them in `AGENTS.md`.

When implementing from a selected generated mock, treat that image as the source of truth for layout, component anatomy, density, spacing, color, typography, visible content, and hierarchy.

Build app UI in `src/`. Keep `.openai/hosting.json`, `worker/index.js`, `scripts/prepare-sites-build.mjs`, and `tests/sites-worker.test.mjs` intact so the same local prototype can be handed to Sites. Before a Sites handoff, run `npm run build` and `npm run test:sites`; the build must leave `dist/client/index.html`, `dist/server/index.js`, and `dist/.openai/hosting.json`.

## User art-room decisions (2026-09-30)
- Present four clickable tools in a visible tool palette: paint bucket, crayon, coloured pencil, marker. A dropdown alone does not satisfy this interaction.
- Only the paint bucket fills a complete region on a tap. The other tools paint actual pointer strokes, clipped to the region where the stroke begins.
- Show about ten colour wells, keeping flag recommendations and a custom-colour picker.
- Loading failures must show an actionable retry state, without a second “준비됐어요...” overlay concealing errors.
- While flag-colouring mode is active, show only the art room; the map, country postcard and exploration intro must be unmounted below it.
- Reuse the established GitHub lipis/flag-icons SVGs for every country. Keep the original SVG as the visual reference and preserve very small heraldic details that are impractical to tap.
- Show recognizably different crayon grain, pencil hatching and translucent marker ink, including layering when strokes overlap. Persist the texture in gallery and exported art.
- Capital dots must remain anchored by their centres to the exact longitude/latitude; labels are absolutely positioned and must not change marker anchor dimensions.
- Country selection highlights only that country's mapped territory. Split antimeridian polygons before planar rendering; do not connect +180° and -180° through the whole map.
- Search results belong under the map search input. Selecting a result (or Enter) updates the country and frames its main landmass/nearby islands centrally; repeat selection must recenter after manual zoom/pan, and searches during loading must wait for map readiness.

## User completion decisions (2026-10-01)
- Add a fifth visible tool, a pen eraser with adjustable width; it restores white paper within the starting region, supports undo and gallery persistence.
- Unpainted white paper counts as correct in white flag regions; wrong ink still lowers the score.
- All 197 roster countries need bilingual capital text, capital coordinates, map/word quizzes and three learning stories. Postcard artwork may follow later; never substitute a country's centroid for its capital.
- Map capital labels show the country's flag, localized country name, and localized capital/seat label. The 20-pixel geographic anchor remains unchanged.
- Fit exploration and colouring into the viewport as much as possible. Use story pagination and collapsed gallery/collection overlays; retain scrolling on unusually short screens for access to controls.
- Suppress native image/text dragging and cancelled pointer gestures. Panning and pinch zoom remain available on the map, without triggering country selection or a quiz answer.
- Ship a 1200×630 OG image and absolute OG/Twitter metadata in static HTML.

## Country postcard generation decisions (2026-10-01)
- Fill the 157 missing postcards from the current 197-country learning descriptions while retaining the 40 existing postcards.
- Generate in manageable batches of about 10 countries. Each country gets a separate image and exact scene caption; do not use generic shared imagery or count missing files as completed.
- Preserve the established cheerful, detailed gouache/watercolour travel-book style, landscape 3:2. Use recognizable places actually mentioned in the country's text; capital/neighbourhood scenes may illustrate the capital story where no landmark is named.
- Avoid text, invented flags, overlays, watermarks and unrelated landmarks inside the illustration.
- Keep per-country generation prompts, primary factual source references and review notes. Provide high-quality image bundles in groups of up to 50 countries with a country index, while serving compressed WebP in the app.
- Use contain sizing for new postcards so compact cards cannot cut off tall monuments.

## Priority learning cards (2026-10-01)
- Prioritize the user's reference set of 48 countries in `src/priority-countries.js`. Keep all other 149 countries available.
- Classify Dominican Republic, Costa Rica and Cuba under North America. The supplied printed reference grouped them under South America; preserve the country membership, not that error.
- Use the supplied rounded card anatomy for the next visual iteration: capital/seat at the top, a large official SVG flag in the centre, and Korean plus English country names in a solid continent-coloured footer. Poster magnification circles and arrows are explanatory annotations, not app UI.
- Keep three visible learning indicators tied to the three stories or actual progress; do not invent difficulty ratings from the reference's decorative marks.
- Use classroom labels 대한민국 / Republic of Korea, 몽골, 튀르키예 and 남아프리카공화국, while preserving earlier names as search aliases.
- All 48 priority cards now have 10 bilingual keywords and 3 bilingual stories. The 17 additions are maintained in `src/priority-learning-data.js` with primary reference URLs.
- Generate the remaining 15 priority-country postcards before returning to the general missing-country queue, in batches of up to 10. Do not renumber the original postcard catalogue or count ungenerated files as complete.
- Do not claim the reference card redesign is complete until the local preview can be opened and compared in the browser. This turn's data and quiz-order changes do not implement that visual redesign.

## Single-page UX and work tracking (2026-10-01)
- The user's UI/UX concept is one intuitive, fun page for all core learning activities. Use mode switches for map exploration, capital quizzes, flag colouring and custom flag creation; keep the selected country and saved progress across modes.
- Retain the existing rule that colouring mode replaces the map with the palette/easel. A single page does not mean showing every mode or all 197 cards simultaneously.
- Keep search, language and mode switching easy to find. Use compact story pagination and collection/gallery panels to minimise page scrolling, while retaining access to every control on short screens.
- Use friendly discoveries, stamps, hints and short feedback that reflects real progress. Keep tool names beside icons and selected states clear; do not rely on colour alone.
- `TASKS.md` is the canonical Markdown work tracker. Update its task checkboxes, evidence and progress log after work; keep artwork counts consistent with `artwork/postcard-progress.json`.
- Resume missing postcard production after the known 2026-10-01 15:20:15 Asia/Seoul limit-reset estimate is confirmed by an actual successful tool response. A one-time reminder is set for 15:21; it does not mean images will automatically be generated or completed.

## Current non-image improvement checkpoint (2026-10-01)
- The user paused image production. Do not generate postcards merely because the earlier reminder or quota estimate has elapsed; wait for a renewed user request to resume. Counts remain 70 completed and 127 missing.
- Shared top search and four activity modes keep the selected country consistent. Country cards show the primary 48 by default and allow browsing all 197 without fabricated completion.
- Preserve country painting drafts separately and custom flag drafts separately; retain undo history during the visit and painting/settings across reloads. Historical undo snapshots are not persisted across a reload. Handle storage failure without losing the current in-memory drawing.
- Capital word/map questions use the correct capital/seat role. Quiz Next continues the quiz; solved stamps count unique persisted countries rather than repeated answers.
- The TV pin uses the government contact page Plus Code cell centre in Vaiaku. The capital remains Funafuti; do not replace an atoll capital name with its building name. Preserve the override and note in the data generator.
- Implementation is automatically checked; browser verification remains blocked by unavailable preview infrastructure. Do not label the reference-card visual QA as passed or claim all 197 pins independently verified.
- These non-image improvements and the earlier v10 priority content were published in v11 at `https://flags.zap15.chatgpt.site`, from source `4a283af3c0c50c9d4e000bea266bf180d1ab4795`. Native deployment `appgdep_6abdb624cab08191b6f69f619815e337` succeeded on 2026-10-01T01:24:04Z. Preserve the existing public audience. Browser QA remains open and must not be inferred from successful publication.

## User backup reconciliation (2026-10-01)
- The user supplied a 45-country image guide and a PC backup filename/size list, preserved in `artwork/references/user-image-generation-guide-45.md` and `artwork/references/user-backup-file-list.md`. Use `TASKS.md` and `artwork/user-backup-reconciliation.json` for the current generation scope. Do not recreate already-owned countries from the old 127-country missing-assets queue.
- The list has 168 WebP files: 166 country images (including 2 zero-byte files) and 2 UI assets. Deduplicate the 164 nonzero country images to 152 countries. This is filename/size evidence only; actual backup image decoding, visual checks and import remain pending.
- The guide's 43 missing countries plus 2 zero-byte replacements exactly match the 45 countries absent from the nonzero backup list. Preserve the guide's 1–45 work order and fixed filenames; those are not the existing catalogue numbers.
- Five guide countries (BH, AD, BY, BA, BS) already have valid decoded images in this app. Review BH/AD/BY/BA for reuse. BS is a confirmed scene mismatch: the app image is Nassau coast, whereas the guide requests Dean’s Blue Hole. Preserve Nassau; do not rename it as Dean’s Blue Hole. The country-coverage gap is 40, but following the guide scenes means 41 new images plus 4 reuse reviews, subject to actual backup/style checks. Another 87 countries need backup import. The app's actual connected count remains 70 until real files are integrated and verified.
- Keep external and app catalogue numbers separate: the guide labels SC 104 and BS 139, while this app's existing plan labels SC 165 and BS 50. Join by country code, not assumed matching numbers.
- Of the old 15 missing priority-country images, 14 are in the user's backup list; only AE needs a new image. Prioritize AE when generation is requested again, then follow the guide order in batches of about 10. Images remain paused by the user; this merge is documentation work only.
- Do not presume the referenced external prompt pack, manifest CSV or style-reference files were attached. Preserve original sources and record any new factual-source/caption checks during production.

## Compact toolbar and personal country assets (2026-10-01)
- Keep one top row in this order: brand, Explore / Capital quiz / Colour flags / Create flag, search, explorer stamps and language toggle. The stamp button opens country cards. Remove the duplicate activity row from the main workspace. Compact mobile controls use icons with accessible names; a narrow screen can pan the toolbar horizontally instead of adding another row. Search results use a fixed overlay so toolbar scrolling cannot clip them.
- Custom flags have direct rectangle/circle/line add buttons and a downward, scrollable motif picker. Reuse the existing flag-icons SVG geometry for five-point star, Taegeuk, crescent, cross, maple leaf, sun rays and six-point star. Preserve the source IDs and MIT attribution. Added shapes support move, resize, keyboard movement, deletion and undo; motifs also support rotation.
- Add a required country name and optional English name to custom flags. Names, motif geometry, paint and stable saved-card identity survive reopening and draft reloads. Updating a saved country replaces that card; New country creates a separate asset. Gallery storage continues the existing device-local model, with named SVG downloads for portable copies.
- Country cards include a My countries filter, with Edit / 3D wave / SVG actions. Personal countries remain separate from the real 197-country map and quiz roster.
- Saving a named custom flag opens its WebGL cloth preview. The left edge stays anchored; wind animates a subdivided 3D surface textured with the exact saved SVG. Provide pause, wind strength, reduced-motion support and a flat SVG fallback for unavailable/lost WebGL. Do not imply a video export or physical simulation.
- Browser QA is still blocked by the unavailable supervised preview. Automated persistence, geometry and cloth-mesh checks do not establish a successful GPU render or viewport/touch pass.

- The compact toolbar and personal country assets were published in v12 from source `09e8a62cdf2e91cd200a7ed38109faf1319bf826`. Native deployment `appgdep_6abdd623e4c8819187f786ec4c95a8c9` succeeded at 2026-10-01T03:40:36Z on the unchanged public URL. Build and 52 automated checks passed; browser/WebGL QA remains open.

## Neutral motifs and compound painting (2026-10-01)
- The user requests geometry only when adding a motif; never import official source fills. New shapes start as white paper with neutral visible outlines. Keep existing user-painted colours.
- Provide 16 common shapes: direct rectangle/circle/line plus 13 picker entries, including the original seven motifs and triangle, diamond, oval, pentagon, hexagon and eight-point star. Original source SVG attribution remains intact.
- Taegeuk has separate upper/lower paint regions. Keep numeric shape identity for editing, and optional part identity for fill colours, pointer/keyboard selection and pen/eraser masks. Palette changes in arrange mode affect the selected part. Moving, resizing, rotation, deletion, undo, gallery reopening and reload must preserve both parts. Legacy whole-shape strokes remain readable and split when one half is bucket-filled.
- Automated 55 checks plus SVG XML and offline raster verification passed; this is not a real browser/touch/WebGL QA pass. Image production stays paused.

- Published the neutral 16-shape library and independent Taegeuk painting in v13 from source `7602258923421d5e01388cbee4d3096c8ba869d1`. Native deployment `appgdep_6abddc1ba8848191b0fb0aa69a55f7fb` succeeded at 2026-10-01T04:06:02Z on the same public URL. Final build and Sites checks passed; browser QA remains open.

## Image production resumed (2026-10-01)
- The user explicitly resumed the remaining work after 15:20 KST and requested the 45 guide items be finished. This overrides earlier image-pause notes. Produce 41 new scenes and reuse the four visually approved BH/AD/BY/BA scenes, preserving their originals. Do not regenerate the 87 unconnected countries listed in the user's backup.
- Guide batches 1 and 2 (20 new scenes) are reviewed, decoded and connected in the working tree. The public site remains v13 with 70 connected countries until the next native save and deployment. Working-tree counts and publication counts must remain distinct. Follow the live reconciliation for later progress.
- Originals stay in postcard-generation; the app gets optimized WebP. Guide ZIPs preserve fixed user filenames, original catalogue numbers, sources, prompts and new/reuse status. Browser inspection remains blocked by unavailable supervised preview infrastructure.

## Completed guide production and next input (2026-10-01)
- All 45 guide items are produced/reviewed/decoded/connected: 41 new scenes plus BH/AD/BY/BA reused. The working app now selects postcards for 110 countries; 87 user-owned backup countries still require real file import. Do not generate those 87 from the filename-only list.
- Preserve the Bahamas Nassau asset /assets/postcards/bs.webp, its high-quality export and artwork/postcards/bs-nassau-coast.json. The selected scene is /assets/postcards/bs-deans-blue-hole.webp with matching active bs.json metadata. Alternate scenes do not increase country coverage.
- GQ/SS/BS scene stories and artwork keywords are in src/postcard-scene-data.js, merged into learning data while preserving other fields. Capital names and coordinates remain unchanged. Sudd is on the UNESCO tentative list, not declared an inscribed World Heritage site. Basic-style story enrichment remains open for 137 countries.
- The 45-country high-quality ZIP and four intermediate 10-country ZIPs are saved; artwork/guide-bundle-index.json records sizes and hashes. The full ZIP contains exactly 45 decoded 1536×1024 WebPs with user fixed filenames. Guide order and app catalogue numbers remain separate.
- 58 automated checks passed. Offline checks cover files and scene bindings; supervised browser/viewport/touch/GPU QA is still blocked and open. Final publication evidence will be appended after native save/deploy.

- Guide postcards and scene text were published in v14 from source `b8b1f4375defebb02844f22529805b946001e3c6`. Native deployment `appgdep_6abe14c4ca988191b724bc4fff422adf` succeeded at 2026-10-01T08:07:50.059909+00:00 on https://flags.zap15.chatgpt.site, preserving public access. Build and final Sites checks passed. App country coverage is 110, backup import pending 87, and browser QA remains open.

## User-provided postcard originals and on-demand viewing (2026-10-01)
- User delivered postcard_assets.z01 and postcard_assets.zip as a 30MB split archive. Actual CRC verification and decoding completed for 166 files (164 country images, 2 UI assets); all 87 previously missing countries are connected. Do not continue the obsolete missing-image generation queue.
- Keep selected existing 110 scenes unchanged. Store 87 imports separately in src/postcard-imports.json; do not fabricate image-generation prompts for user-provided images. Record hashes and review levels. Preserve all alternate originals in the uploaded archive and extracted workspace.
- Every real country has a 640px, quality-78 WebP preview and a distinct full-size URL in src/postcard-media.json. Card UI loads only the preview; mount the selected full image only on explicit click in a native modal, with close/Escape/focus restoration, loading/error retry and a save link. Keep the one-page layout and contain sizing. Never upscale originals.
- Large images preserve uploaded bytes, existing original assets or full-resolution generated exports. BJ's damaged earlier export was restored from its preserved original PNG; the damaged copy and existing app asset were preserved.
- 197 selected countries, 394 media decodes and 61 automated tests passed. Browser network/touch/viewport/WebGL verification and all-country capital precision review remain open. Basic-story enrichment remains 137 countries.

- The 87-country backup import and on-demand full-size postcards were published as v15 from source `aa5e632c8f24d781261f2bf1a5a4a579b1ba2a22`. Native deployment `appgdep_6abe1c15ac208191b1ba696d147360cb` succeeded at 2026-10-01T08:39:16.448121+00:00 on https://flags.zap15.chatgpt.site, preserving public access. All 197 countries have postcard files. Browser QA remains open. Source backup: kids-world-atlas-v15-source-20261001.zip.

## Annotated custom-flag workflow decisions (2026-10-01)
- Use the five user-provided v15 browser crops in artwork/references/studio-annotation-01.png through -05.png as the baseline for this edit. They are selected-region screenshots, not a complete after-change browser QA pass.
- This custom studio update is published as v16 from source `09f8070948d6662b42b173c2333ba346984dacfa`. Native deployment `appgdep_6abe26e975d4819183d6c3d609e91e59` succeeded at 2026-10-01T09:25:22.257624+00:00 on the existing public URL. All 64 automated tests and the final build passed. Browser QA remains pending; the v15 ZIP stays a historical v15 backup.
- Move required country name and optional English name beside the custom studio title. Keep a single header row where space permits; stack only on narrow screens. Names remain in the same persisted draft and gallery model.
- The first left-panel action is New flag, followed by arrow-labelled Undo and Finish & save. Custom-mode feedback and gallery also belong in the left panel. Remove the custom canvas footer controls and hint so the 3:2 flag can grow with available height.
- Use the sixth palette slot for an eyedropper in both art modes. Pick the visible composite RGB, including texture, overlays and erased white paper; do not add drawing actions or undo entries. Resume the previous painting tool after picking. Persist the selected picker tool safely.
- The motif trigger reads 도형·문양 더 보기 / Shapes & motifs without a count and stays on one line. Keep all 16 shapes.
- Completion options (Wave flag, Print, Download SVG) appear in the left panel only after a successful named-country save. Use the saved SVG snapshot. Editing names or artwork hides these options until resaved; reopening an unchanged saved card restores them. A storage failure never promotes the draft to completed.
- Saving no longer opens the 3D viewer automatically; the user now chooses Wave flag from the completed options. This overrides the earlier automatic-open decision.
- Keep native flag-colouring grading/export actions available; the requested sidebar workflow applies to custom flag creation. Browser viewport/touch/async SVG sampling/GPU checks remain pending while the supervised preview mailbox is unavailable.

## Intuitive controls and flag scene (2026-10-01)
- UI/UX remains a standing priority: keep frequent actions visible and concise, with feedback on the control rather than repeated explanatory paragraphs. Preserve readable bilingual labels, selected/focus states, meaningful error messages, reduced motion and screen-reader announcements.
- Keep New flag first, followed by 되돌리기 / Undo and 완료하기 / Finish. Remove normal workflow hints and saved-success paragraphs; saving gives a check icon and brief control response. Errors still show and an unnamed save focuses the name input.
- Use sidebar order Tools → Colours → Add shapes in desktop and mobile. Shape addition is less frequent; never force its mobile grid row back to the top. All 16 shapes and saved artwork stay intact.
- The eyedropper shows the actual last sampled RGB in its filled library icon and swatch, even after a different palette colour is chosen. Picking resumes the prior painting tool, creates no art/history changes and cancels stale asynchronous reads. This visual sample is session feedback, not extra persisted drawing data.
- The WebGL preview has a shared camera for a metal pole, finial, hoist collars and cloth. The entire hoist remains fixed at the pole tangent; the free edge has bounded folds, contraction and sag. Keep the exact saved SVG, pause/wind/reduced-motion and flat fallback behavior.
- Use the original generated sky-only scene in public/assets/scenes/flag-sky.webp. The user’s watermarked stock photo is a composition reference only; do not use it in the app or remove its watermark. Sky provenance is artwork/flag-preview-scene.json. It does not increase postcard counts.
- 66 tests and bilingual server-rendered structural review passed. Browser/GPU QA remains open; reference screenshots are before-change evidence, not a full audit. The latest source ZIP must include app assets and work records without node_modules/dist/Git metadata.

- This scene and control update is published as v17 from source `d74d90d84185b910cdd9c44d838543a4e5dada1f`. Native deployment `appgdep_6abe2e9128648191800e35bea7f98f29` succeeded at 2026-10-01T09:58:06.379273+00:00 on the unchanged public URL. Build and final Sites server checks passed; actual browser/GPU verification remains pending.

## Shared colouring and creation structure (2026-10-01)
- Both modes use unified-flag-studio layout: header selection/names, left workflow and tool/colour panels, and a full-height easel with no footer buttons/hints/gallery. This supersedes the earlier custom-only sidebar limitation.
- Country selector is beside the colouring title and remains visible on mobile. Left actions are Start again, Undo, Finish and the separate existing Check flag action. The original flag reference and gallery belong in the sidebar. Keep all 197 local official flags, six tools, ten colour wells, region clipping, texture, tiny retained emblems and white-paper grading.
- Colouring completion uses savedArtworkId, country code and unchanged paint content to expose left Print/Download options. Editing hides them; undo/reopen/reload restores them; saving updates the same artwork and failed saves do not enable options. Start again clears the identity but can be undone. Name exported country artwork using actual bilingual country names.
- Preserve original official 4:3 paper and custom 3:2 paper. Do not add editable shapes to official flags or stretch official flags into the custom 3D renderer. Wave remains the personal-country option.
- Cancel an official canvas's active draft gesture before reset, undo, grading or saving. This prevents an abandoned stroke becoming a later command; browser multi-touch verification remains pending.
- 67 tests and four bilingual server-rendered mode cases passed. Supervised browser/viewport/touch QA remains blocked. The existing v17 ZIP is a historical backup and does not contain this later update.

- Shared studios were published as v18 from source `7c646cd94f3b46b33e388cf8380051aea59ba44e`. Native deployment `appgdep_6abe3898bc7c819194f77b2e30f7e9d4` succeeded at 2026-10-01T10:40:50.690769+00:00 on the existing public URL. Final build/server checks passed; Q08 browser verification remains open.


## Colouring country search and earned waving (2026-10-01)
- Replace the colouring header's native select with a searchable, bilingual country/capital combobox. Show the selected official flag and each result's flag before its localized name, with capital and alternate country name. Empty input lists all 197 countries; exact country/capital matches rank before partial matches. Share normalized search with the map; keep existing aliases and preserve map framing/draft behavior.
- Support arrows/Enter/Escape/Tab, IME composition protection, outside dismissal and a viewport-positioned scrollable portal. Keep the selected country visible again after dismissal. Browser focus/touch/layout checks are still pending.
- After Check flag, offer Wave flag when the actual overall semantic correct area is >=90%. White paper credit, texture-independent coverage and tiny retained emblem exclusions remain. Do not unlock on rounded 89.9%, absent/invalid scores or failed serialization. Per-region completion is still a separate success criterion.
- Bind earned waving to the checked country and paint content, and use that exact serialized painted SVG. Saving alone does not unlock it; storage is not required for this preview. Edits hide the reward until rechecked or returned to the exact checked painting. New paper, country changes/reopening and model-not-ready states invalidate it. Keep saved-country Print/Download and personal saved-flag completion behavior.
- This supersedes the previous personal-country-only waving rule. Derive cloth width from the SVG viewBox/aspect (official 4:3, personal 3:2), and move the pole by the same amount so its tangent stays fixed to the entire hoist. Keep the shared camera, sky, reduced motion, controls and fallback.
- 74 automated checks and four bilingual offline SSR cases passed. Real combobox interaction, gesture cancellation, visual density, shader/GPU and mobile-keyboard checks remain Q09 while supervised preview infrastructure is unavailable.

- Colouring search and earned waving were published as v19 from source `dbc09621c6169622a8c0ead178894ce30ddb6275`. Native deployment `appgdep_6abe40b38e608191953480659b96209b` succeeded at 2026-10-01T11:15:18.130459+00:00 on the unchanged public URL. Final build and Sites checks passed; browser/GPU verification remains Q09.


## Collection and direct shape editing (2026-10-01)
- The user reports overlapping cards in the collection and requests search. Keep the heading, filters and search fixed; a dedicated scrolling region owns the natural-height grid rows. All/priority/visited search Korean/English country names and capitals; My countries searches only saved personal names. Keep counts, empty/error states, keyboard access, lazy images, and short-screen access. Browser overlap/overflow validation remains open.
- Personal cards expose a trash action and in-card confirmation. Delete only the selected custom gallery item after a successful storage write. Never remove official cards or hide cards on unavailable/read/write failures. Preserve current drafts; an explicit Finish can save them again. Refresh gallery listeners and move focus to collection search after deletion.
- Hold any personal flag shape for 480ms to select editing and expose a trash icon on the paper; it can then move/resize or be deleted with undo. Enter also enters editing and Escape cancels it. Short taps paint/sample; movement beyond 8 client pixels before the hold turns into pen drawing, while bucket/eyedropper drags are abandoned. Cancel timers on pointer cancellation, competing tools/actions, resetting, saving and unmount. Ignore other pointer IDs. A selection-only hold creates no paint or undo entry. Remove editor controls and uncommitted preview paths from serialized SVG.
- Add neutral cloud, heart, multiply and divide motifs: 17 picker entries plus 3 basic shapes = 20 choices. This supersedes the earlier 16-choice count. Keep all existing motif geometry, Taegeuk parts, sources and saved artwork compatible. The four new shapes are functional SVG geometry, without imported colours or flag attribution.
- Display KP as 북한 / North Korea across map/cards/search/quiz and related learning text, retaining 조선 as a search alias and leaving Pyongyang coordinates unchanged. Preserve unrelated shipyard text containing 조선소.
- 83 tests passed, four bilingual collection SSR cases verified the full roster/search/scroll region/lazy flags and personal delete action, and all four new SVG masks passed 15 offline raster samples and a shape review. Browser/touch/zoom/GPU evidence remains unavailable due to the supervised preview mailbox infrastructure error; Q10 remains open.

- Collection search/deletion, long-press editing, 20 shapes and the 북한 display label were published as v20 from source `fceb33b309165fea0d6f375b83b25aeea7096f62`. Native deployment `appgdep_6abe559a98fc8191b209f88d99cdc3b9` succeeded at 2026-10-01T12:44:29.019870+00:00 on the unchanged public URL. Final build and Sites checks passed; Q10 browser/touch verification remains open.


## Population and playful capital questions (2026-10-01)
- Hide only the on-paper shape trash prompt about two seconds after each selection/add/hold. Reselecting reopens it. Preserve editing selection, move/resize, sidebar deletion and undo. Cancel its timer on editing exit/reset/unmount.
- Use the identified UN WPP 2024 Medium-variant 1 July 2025 population rows for all 197 roster entries. Cards and the collection display localized counts, 2025 projection labels and UN attribution directly. Keep the exact extract, original workbook hash and reproducible ISO2 join; microstate counts must not round to zero. These are projections, not live 2026 counts or censuses.
- Each capital question snapshots the correct capital plus two random real capitals from the same roster continent. Split the Americas into North (including Central America/Caribbean) and South. Word choices and map pins always share the same three cities/order/correct identity. Prefer adequately separated triples, fit all three on entry/resize/reset, and unwrap Pacific longitudes. Do not reveal the correct capital in the quiz map's exploration caption.
- Show city names with A/B/C pins and matching name buttons. Wrong answers identify that capital's country and flag in an inline tooltip and map tooltip; maintain localized exceptional capital/seat roles. Correct answers celebrate once with stars, wrong answers shake briefly. Text/icon feedback remains with reduced motion.
- All 87 checks, 394 bilingual population card SSR cases and six quiz answer/result states pass offline. Real map fit, long-name collision, touch, feedback motion and the two-second interaction remain Q11 while managed preview infrastructure is unavailable. No full-app completion claim follows from these checks.

- Population and playful capital questions were published as v21 from source `3ac7f25d04494ae61126e6f576322d5fb6bfa988`. Native deployment `appgdep_6abe6e6f63908191bcc999b66f589364` succeeded at 2026-10-01T14:30:39.719417+00:00 on the unchanged public URL. Final build and Sites checks passed; Q11 browser/touch verification remains open.


## Fair quizzes and final review (2026-10-02)
- Quiz mode must hide both selected-country fill and outline, including initial asynchronous map creation and immediate mode/selected-country changes. Keep exploration highlighting. Do not let answer-colour geography become a hint before a choice. A/B/C city labels and the requested country/flag remain.
- A correct answer automatically advances once after 550ms of success feedback; a wrong answer stays for feedback/retry. Cancel pending advance synchronously for explicit navigation/new questions/search/panels and on cleanup. Hidden tabs pause; visibility return can queue only the still-current correct question. Guard native/React repeated answers and late timer callbacks. Keep manual Next as recovery and preserve unique progress stamps.
- Focus each new quiz heading for keyboard continuity. Ignore IME composing/229 Enter in global country search; choosing/dismissing search restores the appropriate input/compact trigger. If the timed on-paper trash held keyboard focus, move that focus to its selected SVG shape before hiding it. Browser/AT interaction still requires real verification.
- The attached current user screenshot (1080×842) is preserved at artwork/references/quiz-answer-highlight-20261002.jpg. It proves the prior answer highlight and unnatural Korean question split; it is not an after-change screenshot or full-flow audit. UIUX_FINAL_REVIEW.md explicitly separates this visible evidence, source/automated review and blocked browser checks.
- Reuse the established Phosphor globe for SVG/PNG/touch favicons, retain its MIT license and provenance. No new postcard imagery or country-count change. All 91 tests and current bilingual collection/answer SSR states passed. Q12 remains open while the supervised preview request mailbox is absent.
- Keep compact country search open state synchronized with the app, including empty input, shortcut entry and breakpoint dismissal, so a pending correct-answer advance cannot run behind an open mobile search.
- Fair quizzes and final review fixes were published as v22 from source `223216212949b862bb34431dee56241e8e8b8b2b`. Native deployment `appgdep_6abe7f15bb848191b40b5e22184481c7` succeeded at 2026-10-01T15:41:27.960671+00:00 on the unchanged public URL. Final build and Sites checks passed; Q12 actual browser/touch verification remains open. UIUX_FINAL_REVIEW.md preserves the evidence and limitations.

## Full education edition (2026-10-02)
- The user explicitly dropped advertising and requested enrichment of all 197 countries. Do not add exit advertising. This turn does not alter personal flag limits or storage models.
- 137 previously generic cards now have two individually written bilingual nature/culture/history/science stories alongside the preserved country/capital explanation. Retain the existing 60 detailed cards; expand GQ/SS/BS to ten words and use stable Sagrada Família column information instead of a construction-status sentence.
- Every country has three bilingual stories and ten distinct bilingual explorer words (591 story pairs and 1,970 keyword pairs). Source drafts are sources/learning-stories-20261002.tsv; new-story primary references and review scope are in sources/learning-enrichment-sources.json. Retained detailed text is explicitly distinguished from a new factual or coordinate audit. Tentative sites/biosphere reserves are not inscribed World Heritage sites.
- npm run build:learning reproducibly generates src/country-learning-enrichment.json and public/data/learning-content.json. npm run check:learning detects drift. This overlay changes educational fields; preserve roster/capital roles and coordinates, authoritative population, postcard assets/captions, quiz behavior and saved progress.
- python3 scripts/package-learning-content.py creates the complete education ZIP with JSON, separate Korean/English Markdown, provenance, source notices and README. It contains text/captions, not app binaries or postcard images. CRC and 197-country coverage passed.
- All 95 automated tests and data regeneration checks passed. Managed preview still lacks its mailbox; actual longer-story layout/touch/browser verification remains open. D01/D02 are complete; all-capital precision and existing browser QA remain separate.

- Education edition was published as v23 from source `d05a44ff4cd07453a5c8464634eed20fb4d01d2e`. Native deployment `appgdep_6abf45dede888191bc56bcab0c17ab65` succeeded at 2026-10-02T05:49:44.087231+00:00 on the unchanged public URL. Final build and Sites checks passed. Education ZIP bytes match the deployed build; browser layout QA remains open.


## Five-story expansion (2026-10-02)
- The user requested two additional Korean/English stories for every country: 197 countries, five pairs each, 985 total. This supersedes the older three-story count and three visible story selectors. No exit advertising or personal flag storage change is in scope.
- Preserve all v23 first-three story pairs and ten keywords exactly using sources/learning-three-story-edition.json. New individually authored stories 4/5 are in sources/learning-extra-stories-20261002.tsv; factual anchors and original teaching activity scope are documented in sources/learning-story-expansion-sources.json. Do not turn tentative nominations, biosphere reserves or geoparks into inscribed World Heritage properties.
- Keep one story visible at a time, dynamic previous/next wrapping, localized accessible names and numeric selectors 1–5. Keep touch targets at least 44px and allow the selector grid to wrap on narrow cards. Actual layout/touch testing remains Q13 while supervised preview infrastructure is unavailable.
- Generate the complete education export and a new public/data/flags-197-learning-content-5stories-20261002.zip (seven files, JSON plus Korean/English Markdown, both provenance records, README and source notices). Preserve the v23 six-file ZIP without overwriting it. This is an education manuscript backup, not the executable app or image bundle.
- Keep roster, capital roles/coordinates, population, 197 postcards, quizzes, 550ms correct-answer advance and saved progress unchanged. Existing browser/GPU and all-capital precision tasks remain open.
- All 97 automated checks and exact comparison with the v23 Git export passed. Offline SSR of 394 localized country screens verified 1/5, five accessible selectors, one selected button and exactly the first story. This does not verify browser layout or click behavior. Selectors use 14px text and 44px minimum dimensions, with wrapping; Q13 stays open because the supervised preview mailbox remains unavailable.
- The seven-file five-story education ZIP is 320,145 bytes, SHA-256 5a3b302041f1d269ff39c08146b4d2b94fe224998863576e352ca3f4be468a18. CRC, JSON equality and every Korean/English story in the Markdown were checked. The original three-story ZIP retains its earlier hash.

- The five-story education expansion was published as v24 from source `47a87fae744b38e3ab76db16dd6aac304cee1c8c`. Native deployment `appgdep_6abf8850df2481919145faf28c5f0747` succeeded at 2026-10-02T10:33:06.122594+00:00 on https://flags.zap15.chatgpt.site with unchanged public access. Final build and Sites checks passed. The deployed archive contains the exact verified education ZIP. Q13 browser/touch and prior GPU/capital-precision reviews remain open.

## Mobile postcards and compact story controls (2026-10-02)
- The user reports that the postcard cannot be seen in the mobile country panel and asks to open it directly, then dismiss the popup by pressing the photo. Their 384×623 element annotation and 1080×1737 attachment show the earlier layout. Preserve the attachment byte-for-byte in artwork/references/mobile-postcard-story-controls-20261002.jpg; it is before-change evidence, not an after-change browser pass.
- Show a 44px postcard thumbnail button in the country card header, beside the sound control. Open the full-size modal directly instead of placing the preview behind an expandable postcard drawer. Use a localized accessible name/title and a magnifier cue; the full image stays unmounted until requested.
- The popup photo is a native button that dismisses the viewer. Preserve X, Escape, backdrop dismissal, focus restoration, image loading/error retry, downloads and pinch zoom. The miniature preview can fail without removing the open action.
- The user's new request supersedes the numeric story selectors and visible story heading: use only previous icon, current fraction and next icon in one row. Preserve all five bilingual stories, cyclic navigation and resetting to the first story when the country changes. Keep localized accessible names and 44px buttons without extra visible instructions.
- All 97 automated checks passed. Offline SSR of 394 country/language combinations verified the header launcher, two story navigation buttons, current fraction, no numbered selector/drawer, and no eagerly mounted full image. The supplied screenshot does not establish the after-change viewport or touch behavior; managed preview still lacks its request mailbox. Q13/Q14 and prior browser/GPU/capital precision tasks remain open.

- Mobile postcards and compact story controls were published as v25 from source `797f973ecbf9f6fa68ed4690e841d46f76c4a8e1`. Native deployment `appgdep_6abf8e8bcca88191af40ee3f28175dc3` succeeded at 2026-10-02T10:59:40.361300+00:00 on https://flags.zap15.chatgpt.site, preserving public access. Final build/Sites checks passed; real viewport, touch and pinch-zoom QA remain Q13/Q14.

## Final Greenland and Antarctica update (2026-10-02)
- The user requests Greenland and Antarctica selection, one postcard each, bilingual details, quizzes and tags as the final update. Keep the original 197-country roster and exports. `explorationRoster` adds GL (self-governing territory within Denmark) and AQ (continent): 199 destinations, not 199 countries. No advertising or personal flag limit change.
- Extra records are maintained in `src/polar-data.js`: five Korean/English story pairs and ten keyword pairs each. Totals: 995 story pairs and 1,990 keyword pairs. Nuuk is Greenland's capital; GeoNames provides its representative city point with CC BY attribution. Greenland's 56,831 registered residents are the Statistics Greenland 1 July 2025 register count, labelled separately from the original 197 UN projections.
- Antarctica has no capital or permanent resident population. Keep `capitalPoints.AQ` absent. `explorationPoints.AQ` marks King Sejong Station at KOPRI's 62°13′S, 58°47′W, labelled research station. The Mercator map clips beyond about 85°; do not invent a South Pole or capital coordinate. A southern region button, valid polar framing and minimum zoom permit Antarctic exploration. Both geometries are selectable.
- Greenland uses the existing SVG source and real North American capital distractors. Antarctica uses an unofficial silhouette symbol; the supplied polar-grid image is the Antarctic Treaty emblem, not a national flag. All three supplied PNGs retain exact bytes. Both Antarctic references appear inside the expanded keyword area. Keep those classifications in cards, accessible names and colouring references.
- Five Antarctic knowledge questions have bilingual prompts, three shuffled choices and teaching feedback; no city coordinates or fabricated capitals. Retain 550ms advance, wrong retry, unique stamps, original 48/197 study order and settings. Add the 199-place study set and preserve GL/AQ art gallery entries across reload.
- New 1536×1024 gouache/watercolour postcards depict Ilulissat Icefjord and Antarctic Peninsula gentoo penguins, with distinct full-size WebP and 640px previews. Captions, exact prompts, hashes and image reviews are in `artwork/polar-postcards.json`. Preserve the original 197 scenes and track the two extra destinations separately in `artwork/postcard-progress.json`. Greenland landforms are generalized, not an exact surveyed viewpoint.
- `node scripts/build-polar-learning.mjs` produces the separate final export; `--check` detects drift. `python3 scripts/package-polar-update.py` bundles all 199 learning records, Korean/English Markdown, knowledge quizzes, original PNG postcards, supplied flags, SVGs, WebP media, prompts and notices. This is a content/artwork bundle, not an executable app. Preserve older education ZIPs. Originals can be recovered from the committed final ZIP on a fresh checkout.
- All 105 automatic checks and both data reproducibility checks passed. Four bilingual extra-place card/postcard cases and scientific wrong-answer states passed offline SSR. The supervised preview mailbox remains unavailable; actual map/GPU, mobile/touch and modal checks remain open. Publication does not imply full-app browser QA.

- The final polar update was published as v26 from source `f6b46af98a246575a302a84b7b82e2c593778909`. Native deployment `appgdep_6abfae73d5f08191a80047ed3bbdfc2d` succeeded at `2026-10-02T13:15:53.007142+00:00` on the unchanged public URL. Both content and compiled web app ZIPs have CRC and exact-byte checks; evidence is `artwork/final-polar-release.json`. Keep Q15 and earlier real browser/GPU/capital precision checks open.
- The compiled ZIP can be reproduced with `python3 scripts/package-final-web-app.py` from the unchanged final client; its preserved README and exact SHA check are committed alongside release evidence. Runtime artifacts are already retained with native v26; do not duplicate this Git-backed project into another file store.

## Mobile map, retry and waving backgrounds (2026-10-02)
- Keep the entire flag face, population information, optional capital details and quiz CTA in one natural-height vertical stack on mobile. Place the story reader beside that stack; long labels or expanded details must grow the stack and permit scrolling rather than overlap the quiz action. Preserve the desktop story-before-quiz presentation and 44px postcard/story controls.
- Mobile map zoom controls form a compact horizontal strip with 16px icons and 44px touch targets; pinch zoom remains enabled. World copies remain enabled during initialization, exploration, country focus, regional/reset views and quizzes. Shift bounds by whole 360-degree turns to the world closest to the current centre. Preserve geographic coordinates and split antimeridian polygons; MapLibre's installed Marker smartWrap follows the visible world.
- Wrong answers leave every name choice and map pin available on the same question. Show only the chosen wrong answer's hint; do not mark the correct option until it is selected. Restore focused map-answer buttons after wrong-state marker refresh. Lock only a correct answer synchronously and preserve single progress awards, 550ms advance, cancellation and reduced motion. The footer offers return to exploration rather than requiring a question reset.
- Waving previews default to the existing sky. Provide a second background option for the saved flag's associated country postcard, explicitly naming that country even for personal flags. Load the full postcard only on explicit selection, contain the picture behind the transparent WebGL canvas, preserve animation/pause/wind/SVG export and show sky plus actionable retry if the background fails. A lost WebGL context still falls back to the exact saved SVG.
- The user requested a tag-search review. Preserve the current bilingual country/capital search. `artwork/tag-search-review-20261002.json` records matches against all 1,990 keyword pairs and recommends explicit `#keyword` discovery with a matched-word label and access to all destinations. This is a recommendation, not an implemented search syntax.
- Preserve all 199 destinations, learning data, postcards, older ZIPs and device-local saved work. Package the changed compiled client separately using `scripts/package-mobile-web-app.py`; do not overwrite the v26 package or its strict reproduction evidence. Automated/SSR checks do not close actual mobile, touch, repeated-map or WebGL QA.

- Mobile map/retry/background improvements were published as v27 from source `75ae13ad24fe59ced1e8d1c4270b8ebe1d25b8f5`. Native deployment `appgdep_6abfb9ac50bc8191a33583697d95336f` succeeded at `2026-10-02T14:03:40.943179+00:00` on the unchanged public URL. All 111 automated checks, data regeneration, final build and Sites checks passed. The new compiled ZIP has CRC and exact-byte comparisons against all 698 client files in the actual saved/deployed archive; `artwork/mobile-update-release.json` records its hash. Preserve the v26 app and education ZIPs. Q16 and prior browser/GPU checks remain open.

## Plain bilingual tag search (2026-10-02)
- The user explicitly requests tags in ordinary search, overriding the previous #keyword recommendation. Do not require a prefix, toggle or separate search action. Search each destination's ten existing Korean/English keywords; do not broaden matches to stories, captions or sources.
- Preserve existing country/alias/capital ranking and put all of those matches before every tag match. Then rank exact tags, tag prefixes and tag substrings. One destination appears once; a name/capital match takes precedence over its matching tag. Return existing country objects from the collection API.
- The map search and colouring picker use the same grouped option component: country/capital group first, tag group second, with localized matched-keyword labels. Preserve country selection, focus restoration, IME handling and keyboard selection. Keyboard movement and active option indices span both groups. Remove the map's seven-result truncation; keep the existing scrollable popup to reach all matches.
- Real country-card search uses the same tag lookup, scoped to its selected collection. Personal-country cards continue searching their saved names. Update accessible names and placeholders to include tags without extra instruction blocks.
- Cuba already contains the existing keyword pair 석회암 / limestone. Preserve all 1,990 keyword pairs, 995 story pairs, postcards, capital/population data, device-local work and previous fixes. Tag-only limestone searches also find other destinations whose existing keywords match; do not silently narrow the query to Cuba.
- Keep old v26/v27 app ZIPs and all education ZIPs intact. The web packaging script accepts separate filename, README and metadata paths so the tag edition can be retained separately. Actual browser/touch QA remains open while the supervised preview is unavailable.
- Plain bilingual tag search was published as v28 from source `71acdcc9a1c4bca68f3126f449ed43acde0a3117`. Native deployment `appgdep_6abfc22eec0081918a8e9a8f057aa727` succeeded at `2026-10-02T14:40:00.928071+00:00` on the unchanged public URL. All 115 automated checks, data regeneration, final build and Sites checks passed. `flags-tag-search-update-20261002.zip` has CRC and exact-byte comparison against all 698 client files in the archive supplied for the saved/deployed version; `artwork/tag-search-release.json` separately records upload-archive and native saved-archive metadata. Old v26/v27 app and education ZIP hashes are unchanged. Q17 and earlier actual browser/touch/GPU checks remain open.

## Final UX and playful quizzes (2026-10-03)
- The user requests final review findings to be implemented, randomized app entry, a more enjoyable children's quiz, publication to the existing Sites project and a new downloadable ZIP. This supersedes review-only scope. No advertising.
- Exploration launches choose from all 199 destinations and avoid the previously selected country when one is saved. Colour/custom launches preserve their selected country and device-local artwork. Settings decoding stays backward compatible.
- Add session correct-answer count and three-star discovery rounds, truthful new-stamp messages and retry praise. Wrong answers remain available and do not reveal the correct choice. Correct answers lock once, award unique stamps once and auto-advance after 900ms; manual next, stale cancellation, hidden tabs and reduced motion remain supported.
- Optional synthesized success chime defaults off, starts only from an enabled user answer and releases audio nodes. Never force background music, incorrect-answer punishment or a timer.
- Fit seven 44px mobile controls in 320px using compact single language switching; keep desktop labels. Personal card actions use icons with item-specific accessible names. Save labels describe their actual save behavior. Restore collection/wave caller focus as the postcard viewer already does.
- Keywords open the existing ordered bilingual search, including the compact mobile popup. Distinguish unsupported graphics from data-loading failures and preserve a country-card/name-quiz route on unsupported devices.
- Official bucket painting supports keyboard region cycling and Enter/Space filling, excluding protected fine details. Keyboard selection outlines are DOM-only and never enter artwork serialization, grading or eyedropper pixels.
- All 125 automated tests passed. Real responsive, browser and GPU results must be recorded separately; do not turn a deployment or unit test result into a full mobile/3D pass. Preserve existing content, artwork and v26/v27/v28 ZIP release evidence.

- v29 post-publication review exposed cached v28 HTML requesting `/assets/index-CoO41y-_.js` and `/assets/index-DUONtCPl.css`, which returned 404 after replacement. Preserve exact observed legacy paths through small generated entries pointing at the current built JS/CSS. `prepare-release-compat.mjs` runs after the unchanged Sites build preparation; do not patch the Worker or hosting identity. Declare entry/alias revalidation in `public/_headers`. Verify the existing browser's cached entry, not only a fresh URL, after publication.

- Final desktop visual review found clipped country-save labels and overlapping English tool names. Wrap localized labels inside their own controls. Search Escape returned focus and inadvertently reopened the popup through onFocus; suppress opening only during programmatic return, while a deliberate pointer press or ArrowDown can reopen it. Confirm both visually on the final publication.

- Final public release is v31 from source `e41f3599777a76d7773fd67a5b1f211c60145ea5`; native deployment `appgdep_6abfdf0ad9348191aeae65b161b94efe` succeeded at `2026-10-02T16:43:08.285087+00:00`. All 125 tests and final build/Sites checks passed. `artwork/final-release.json` retains the exact version/archive/ZIP metadata. The 706-entry compiled ZIP has CRC and exact comparison against all 705 client files in the archive actually submitted for this release.
- Public 1363×936 desktop representative flows were now directly checked: randomized entry, tag/grouped keyboard search, postcard, retries/three stars/advance, optional sound toggle, VN keyboard painting grade 100 and save, postcard waving background with flat fallback, modal focus, custom art save/reload/release preservation, final KO/EN label wrapping and Escape without reopening. Evidence and accepted screenshots are in `artwork/ux-final-update-20261003`; the full review is `UIUX_FINAL_REVIEW_V31_20261003.md` and self-contained `flags-uiux-final-review.html`. Keep actual phone/touch/WebGL2/3D/audibility/screen-reader/OS reduced-motion QA open.
- The first v31 reload at the unparameterized URL retained a working v30 client; final v31 entry and new controls were verified at the safe version link `https://flags.zap15.chatgpt.site/?v=31`. Do not describe the compatibility files or `_headers` configuration as proof that every existing browser cache immediately refreshes. The v29 404 recovery and v31 current-version verification are separate bounded observations.

## Custom flag completion decisions (2026-10-22)
- Clamp line movement by endpoint coordinates, not the padded selection box; endpoints must reach all four flag-paper edges. Keep positive padded bounds for editing and stroke transformations.
- A blank custom-country name is optional: assign one of 20 colour × 20 animal Korean names at save time, avoiding names of other saved custom cards in the current browser. After all 400 names are used, append an unused number. Preserve manual names, optional English names, stable card IDs, drafts and SVG titles.
- Prepare a GitHub source ZIP with README, assets, tests and notices, excluding node_modules, build output, Git history and internal runtime state.

## Approved browser icon
- Keep the raster globe with a red pennant as the favicon. Preserve the existing social preview and the country flag artwork.

## First visit and installation

- Start at an illustrated five-activity chooser on the base URL. Keep explicit activity links usable and preserve saved art and progress when returning home.
- Offer install help on first visit and keep it accessible afterward. On Android Samsung Internet, explain both web app installation and the Home screen shortcut. No separate APK download is required.
- Keep the fifth song linked to `jhipskc0q-Q` and check displayed durations against the selected YouTube video.

## Portrait phones

- On portrait phones, keep the five main activities usable without page scrolling. Preserve the iPad and desktop activity layouts.
- Keep map questions, all answer choices, hints, the flag canvas and the active drawing tray accessible in the visible viewport. Longer references, song browsing and galleries can open in a separate panel.
- Make portrait controls intuitive for children. Keep the same illustrated shortcuts in a stable order across activities, label actions clearly and show feedback where children are already looking.

## Tablet navigation

- Keep the five illustrated activities, home, search, stamp collection and both languages reachable without scrolling the toolbar in either orientation. Keep the map, quiz and drawing area at their existing height.

## Korean narration
- Use the typhoon-lab TTS engine for Korean sentence narration. Keep quiz speech aligned with the visible question on phones and larger screens. Never announce the answer to a mystery flag question.

## Quiz menu
- Start each quiz menu visit with a random mix. Keep the existing native question-type selector available on phones and larger screens so a learner can focus on a single type, including postcards and continents, or review mistakes.
- Default to the priority 48. Never remove previously solved countries from a new round. Use each target once per round, including reviews, and keep other mistakes for later passes.
- Start a fresh round on a type or study size change, restart, reload, or return from another page. Preserve stamps and pending review questions.
- Keep all 199 destinations searchable by 15 bilingual keyword pairs each. Preserve the original ten on each card and maintain the additional five in `src/extra-keywords.js`.
- On mobile the home screen should not scroll into empty space. Keep real overflow and installation instructions reachable on short screens.
- Cross-check added explorer terms and quiz clues against sources. Keep both languages and the source locations in `sources/explorer-review.tsv` current.
- Use the existing typhoon-lab MongSil voice (F1, speed 0.97) for new Korean quiz questions. Update the MP3 files and manifest together and read blanks without revealing their answers.
- On a wrong story-linked quiz answer, show the matching country passage in the quiz HUD. Keep all five stories browsable in both directions with wraparound, preserving the question, choices and score.
- Show the country's flag in spare quiz space when the prompt names the country, including in the right panel on iPad. Prioritize the question, story hint and choices on compact screens. Avoid flag clues that reveal answers.
