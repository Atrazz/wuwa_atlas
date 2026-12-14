# Resonance Atlas — Wuthering Waves relationship graph

An interactive, animated map of who knows whom in Wuthering Waves. Every line is backed by evidence quoted from the
[Wuthering Waves Fandom wiki](https://wutheringwaves.fandom.com/wiki/).

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # static site in dist/
```

## Relationships (what they are to each other)

Each line has a relationship from the companion lore map **Echo Codex** (`../WuwaLore`): a general type, a specific
name ("Old friends", "Guide in the Domain") and one line of context, marked **Stated in game** (written from their
own quotes, voice lines, stories or conversations) or **Inferred** (read from shared quests and affiliations).

Types: Family · Other self · Close friends · Friends · Allies · Mentor & student · Colleagues ·
Superior & subordinate · Rivals · Enemies · Acquaintances · Mentioned in game text · Crossed paths.

Rules shared with Echo Codex:
- Only a **named speaker** bringing the other up in the game text adds a mention; a passage that names two people
  adds context, never a meeting. Narration and anonymous voices never count.
- Pairs that only share quests are **Crossed paths** and hidden until turned on.
- When a quest's cast lists only a qualified name such as "Lily (Rinascita)", its lines and name-drops belong to
  that namesake, not the Resonator.

The map can colour lines by relationship or by evidence, find the chain between two characters (**Connect two**),
and open a random stated relationship (**Surprise me**).

## Evidence: how bonds are classified (strongest → weakest)

| Tier | Rule | Source on the wiki |
|---|---|---|
| ◆ Kinship | Listed as family/guardian/ward in the infobox | `Character` page infobox (`sibling`, `child`, `relative` + note) |
| ❖ Story: direct conversation | A and B speak to each other in a quest scene: they are the only two speaking, one names the other, or they go back and forth (A, B, A) without calling a third person present by name. Lines in a row from a group taking turns speaking to someone else (everyone saying goodbye to Rover) don't count | Quest pages, `==Dialogue==` section |
| ♪ Voice line | A dedicated "About X" voice line (with playable audio) | `Character/Voicelines` |
| ✦ Mention | Named in passing in another voice line or an official Character Story | `Character/Voicelines`, `Character/Backstory` |
| ○ Shared scene | Both in the same quest without talking directly | Quest infobox `characters` + speakers |

### Deeper analysis (per relationship)

- **Main-story timeline**: every main quest the pair shares, in story order (the order comes from each quest's
  `prev`/`next` links on the wiki), showing whether they talked or were only both present.
- **WavesLine vs in person**: lines inside `{{WavesLine}}` phone chats are counted separately and shown as a phone chat.
- **Name-drops**: every story line where one character says the other's name, so you can see who keeps whom on their mind.
- **Coverage**: quests plus event stories, overworld scenes and NPC dialogue: ~1,300 wiki pages.

Bond strength = family 40 · voice line 10 each · quest with dialogue 6–18 · mention 3 · shared scene 1.

## Data pipeline

`scripts/` downloads raw wikitext through the MediaWiki API (cached in `scripts/raw/`), then builds
`src/data/graph.json` and local portraits in `public/`.

Updating both projects, in order:

```bash
npm run data                                   # here: wiki → graph.json
cd ../WuwaLore && python3 -I scripts/import_bonds.py && python3 -I scripts/build_lore.py
cd ../WuwaInteract && npm run data:relations   # relationship names back from Echo Codex → scripts/relations.json
```

New pairs get reviewed names in `../WuwaLore/scripts/bond_context.json` (types in `bond_types.json`).

```bash
npm run data           # use cache, rebuild graph.json
npm run data:refresh   # re-download everything from the wiki (new characters/quests)
```

Each panel links to the Chinese [Huiji wiki](https://wuwa.huijiwiki.com/) and the
[WuWa text searcher](https://mc.yakitahome.com/) (the button copies the Chinese names to paste in). Both sites' robots.txt
ask AI agents not to collect their content (`ai-input=no` / Anthropic agents disallowed), so they are linked for
reading by hand, never scraped.

Fan project; game assets and text © Kuro Games, text via the Fandom wiki (CC BY-SA).

## Deploy (Cloudflare Pages)

Static site: build command `npm run build`, output directory `dist`, Node 22 (pinned in `.node-version`).

- **From a private GitHub repo:** Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git,
  choose the repo, preset *Vite*. Every push to `main` redeploys.
- **Without GitHub:** `npm run build && npx wrangler pages deploy dist --project-name wuwa-interact`

## Deploy (Netlify)

`netlify.toml` sets the build (`npm run build`) and publish directory (`dist`).
Connect the repo in Netlify, or for a manual deploy drag the **`dist`** folder (not the project folder)
onto Netlify's deploy page.
