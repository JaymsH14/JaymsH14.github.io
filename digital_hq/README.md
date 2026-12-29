# Digital HQ

A small pixel-art game on the DigitalStone AI site. Visitors walk through an office, play a short challenge for each service, then try the result with their own numbers. It lives at `/digital-hq/`.

## How a visit works

1. **Lobby.** Maya asks which problem sounds familiar and takes the visitor straight there. Each door has an INFO button that explains the office in plain words. The kiosk and the Offices button open a map.
2. **Intro.** On a first visit the specialist gives one screen: the problem, how to play, and **Play the game** as the first choice. "Tell me more" has the full story.
3. **Game.** At **PLAY** the visitor makes three or four decisions an AI would make, then sees the score, the point and a before and after on one screen.
4. **Numbers.** **YOUR NUMBERS** has examples to click, plain labels and a sentence saying what the result means. It saves a PDF. **HOW IT WORKS** shows the steps behind the scenes. Both lead to the contact form with a matching message started.

"Talk to us about this" and the PDF button also bring the visitor's numbers and results. They travel after the `#` in the link, so they reach no server until the visitor sends the form. `readHqDetails` in `assets/js/main.js` adds them to Project details and sets the email subject to "Digital HQ inquiry: <office>". Unchanged numbers are labeled "Example".

Visitors whose problem isn't shown can tell Maya "Something else", or use the last tile in the Offices panel. That opens the contact form with prompts (`starter=challenge`).

| Office | Problem | The challenge | What the visitor sees change |
| --- | --- | --- | --- |
| AI Receptionist | We miss phone calls | Answer the night line | What each caller gets with and without AI |
| Event Inquiries | Requests pile up | Sort requests against house rules | Rule checks on each request, and the reply it leads to |
| Business Knowledge | Same questions daily | Pick the source that proves the answer | The pages the AI found, and the one behind each answer |
| Task Automation | Too much busywork | Process, skip, or ask a manager | Why each decision matters, with a count on the wall |
| Inventory and Stock | Stock goes missing | Compare sales with the count | What adds up, what is missing, and what to order |
| Computer Vision | Too much footage | Alert, review, or ignore | What their own alert rule catches and misses |

The **Systems Room** (`/digital-hq/systems/`) explains how systems are built and whether they run in the cloud, on site, or both. Instead of numbers it has four questions that suggest a setup, and three example builds. The old `/digital-hq/cloud-operations/` address redirects there.

All results come from simple simulations with sample data. They are estimates, not promises.

## Files

| Path | Purpose |
| --- | --- |
| `pages/` | One small page per address. `_shell.html` is the shared page. |
| `game/main.js` | Game loop, movement, camera, doors, conversations |
| `game/rooms.js` | Room layouts and furniture positions |
| `game/offices.js` | All dialogue, challenge rounds and office wording |
| `game/contact.js` | The contact form link, with the visitor's numbers |
| `game/briefs.js`, `report.js` | What the two-page PDF says, and how it is drawn |
| `game/systems.js` | Everything the Systems Room panels say, and how the suggestion is made |
| `game/models.js` | The calculations behind every result |
| `game/panels.js`, `explain.js` | Map, numbers and how it works |
| `game/ui.js`, `pixels.js`, `people.js`, `art.js` | Dialogue boxes, pixel font, characters and props, all drawn in code |
| `game/sound.js` | Original music and sound effects, written as notes and played by the browser |
| `tests/verify.mjs` | Checks rooms, wording and calculations |
| `service/` | Optional live demo and event counts. Not deployed; the game works without it. |

## Visits by office

Each room has its own address, and walking in counts as a page view in Cloudflare Web Analytics (already on). Open the site in the Cloudflare dashboard and look at the paths under `/digital-hq/`. Google Search Console can't see this; it only shows visits that start from a Google search.

## Shared links

"Share with my team" makes a link such as `/digital-hq/inventory/#items=150&loss=6`. It opens that office with those numbers filled in. The numbers sit after the `#`, so they are never sent to a server. PDF reports carry the same link.

## Working on it

```
python tools/preview.py --port 8123
node digital_hq/tests/verify.mjs
```

`tools/preview.py` is a local helper and is not in the repository. With Ruby installed, `jekyll serve` works too.

- **Change wording:** edit `game/offices.js`. The pixel font covers plain keyboard characters only; the tests catch anything else.
- **After any change in `game/`:** raise every `?v=` in `pages/_shell.html`, and the `digital_hq` ones in the home page (`index.html`), to the same new number so browsers load the new files.
- **Live demo:** deploy `service/worker.mjs`, then set `hq_live_knowledge_url` and `hq_analytics_url` in `_config.yml`.

Only `game/` and the pages are published. The README, tests and service are excluded in `_config.yml`. The concept brief and sample pictures stay on the owner's computer through `.gitignore`.

`game/vendor/` holds pdf-lib (MIT, licence included).
