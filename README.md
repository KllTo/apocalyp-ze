# Apocalyp-ze!

A zombie shooter for 1 to 4 players that runs in the browser. Hold a derelict plant through waves of the dead, buy guns between waves, beat the boss.

![In the generator hall](preview.jpg)

## Put it online with GitHub Pages

1. On github.com press **+**, then **New repository**. Name it `apocalyp-ze`, keep it **Public**, press **Create repository**.
2. On the next page press **uploading an existing file**.
3. Open the unzipped folder on your computer, select **everything inside it** (`index.html`, `README.md`, `preview.jpg` and the folders `css`, `js`, `data`) and drag it onto the page. Wait until all 71 files are listed, then press **Commit changes**.
4. Open **Settings**, then **Pages**. Under *Branch* choose **main** and **/ (root)**, press **Save**.
5. After a minute or two the game is at `https://YOUR-NAME.github.io/apocalyp-ze/`.

**Updating to a newer version:** open the repository, press **Add file**, then **Upload files**, drag in everything again and press **Commit changes**. Files with the same name are replaced. Wait two minutes, then press **Ctrl + F5** on the game page.

`index.html` has to sit at the top of the repository, not inside another folder. Opening it straight from your disk does not work, because browsers block game files loaded that way.

## The plant

Ten areas joined in loops: render hall, cold storage, loading dock, tissue lab, boiler room, generators, yard, freight line, filtration and the staff wing.

- **Break through.** Bricked-up and boarded doors, a roller shutter, plasterboard, windows, crates, sandbags, tables and concrete barriers all break under gunfire, explosives or melee. Doors marked with orange paint lead somewhere. The dead tear down everything but brick, steel and concrete, and the big ones charge through those too.
- **Traps.** Yellow levers call the freight train through the rail line, electrify the filtration pools or blow the boiler valves. They cost scrip and need time to recharge. They hurt you as well.
- **24 weapons**, four for each class.

## Play together

Press **Host an online match**, then **Copy invite link**, and send the link to up to three friends. They can also type the four-letter code under **Join a match**. Any friend with a modern browser can join, no account needed.

Browsers connect to each other directly. A free public server (PeerJS cloud) introduces them; no game data goes through it. Some office, school and mobile networks block direct connections. If a friend cannot get in, another network usually helps.

If the host leaves, somebody else takes over and the match goes on.

## If the picture fails or stutters

The game starts at a modest detail level and raises it only while your graphics card keeps up. If the browser loses the graphics card, the game says so and restarts with simpler graphics by itself.

If it still happens:

- Add `?safe` to the end of the address, for example `https://YOUR-NAME.github.io/apocalyp-ze/?safe`. This forces the simplest graphics.
- In Chrome open **Settings**, **System** and check that **Use graphics acceleration when available** is on, then restart Chrome.
- Update the graphics driver.
- Close other games and programs that use the graphics card.

## Controls

| Key | Action |
|---|---|
| W A S D, mouse | Move, look |
| Left / right button | Fire / aim |
| R, F | Reload, melee |
| Q, G, T | Heal, throwable, gadget |
| E | Use the pod, throw a trap lever, revive |
| V | First or third person |
| Tab | Scoreboard |

The full list is in the game under **Controls**. Phones get touch buttons. If it runs slowly, lower **Graphics** in **Settings**.

## Changing things

Nothing is minified. Weapons, enemies and perks are in `js/data.js`, everything that breaks and the three traps in `js/plant.js`, the look of menus and HUD in `css/game.css`, the matchmaking server address at the top of `js/p2p.js`.
