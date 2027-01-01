# Shwimp’s Moving Company

**[Play in your browser](https://baby-grand-amusements.github.io/shwimps-moving-company/)** · [Download for offline play](https://github.com/dills122/shwimps-moving-company/releases/latest/download/shwimps-moving-company.html) · [Deployment status](https://github.com/dills122/shwimps-moving-company/actions/workflows/pages.yml)

Shwimp has a truck. Catherine has a calculator. Somehow they’re in business.

[![Shwimp about to move the banana sofa in Beans’ Arcade, with a fragile piggy bank on the load list](docs/gameplay.png)](https://baby-grand-amusements.github.io/shwimps-moving-company/)

## Your first move

Start with **Space** to grab the sofa, then walk right to the orange truck. The truck loads numbered pieces automatically and you can move them in any order. Select the blue job name at the top left to visit all five houses or choose Demolition Day.

| Action | Keyboard | Mouse or touch |
| --- | --- | --- |
| Move | WASD or arrow keys | Click, tap or drag to steer |
| Pick up or drop | Space | Tap a piece to approach it or use Grab and Release |
| Pivot the load | Hold Q or E | Hold Left or Right on the toolbox |
| Run | Hold Shift | Hold Run while steering |
| Rescue a stuck item | R | Open help while holding it and choose Rescue |
| Pause or get help | P or Escape | Pause, Catherine or the yellow question mark |
| Music and effects | M toggles music | Speaker opens two volume sliders |

Tap a numbered picture on the packing list to locate an item or check its value. Walking into heavy furniture barely moves it. Grab an edge to push or pull. Shwimp holds on to that spot. Back up and swing the far end around if a couch catches on a corner. Boxes go overhead. On a phone, rotate to landscape.

## Handle with care

**Red glass tags** mark fragile pieces, including piggy banks, stacks of fine china, gilt mirrors and Saturn snow globes. Walk past them. A direct sprint or a hard knock from a sofa can break them. You pay once per broken item. If a piece has a number, the customer still wants it on the truck, cracks and all.

## Jobs

- **Biscuit’s Bungalow** has a straight run for the sofa and a very fragile vase near the TV.
- **Mochi’s Seaside Loft** has two bedroom exits and a cracked partition. A running impact can create an unauthorized doorway.
- **Reginald’s Estate** has a piano and a collection of heirlooms. Watch the fish tank through the small arch.
- **Beans’ Arcade** has a banana sofa, a giant rubber duck and a gumball machine with a loose lid. Sprint with it to scatter candy. There’s no cleanup fee.
- **Void’s Observatory** has a flying saucer, Roller Rex on wheels, a rocket and a fish tank in a side room. Let go of the rocket at a sprint to launch it. Watch where you aim!

**Cozy Contracts** have no time limit. All numbered pieces remain deliverable even after damage. A clean move earns an extra $125 and three stars. Quick work earns $3 per second saved against the house target. Inspect either photo on the invoice for an enlarged view.

In **Demolition Day** each piece smashed earns 100 points. Ram into furniture or fling it into a wall. The job ends when everything is smashed or after 90 seconds. The clock starts with your first action. Best results per house and mode, plus audio preferences, are saved locally when the browser allows it.

## High scores

Every Cozy Contract lands on that house’s public scoreboard for today, this week and all time. It appears beside your invoice. Demolition Day has no scoreboard.

- **A name is optional.** The game asks after your first job, never before you play. Choose **Skip** and the score stays on your device.
- **Everyone can see your name and scores**, so don’t use your full name. **Change name** beside your invoice also lets you remove all your scores.
- **One name works in every game** on this site that shares these scoreboards.
- **The game plays the same without a connection.** Your own bests are always kept on your device. A job that started online and couldn’t be posted is sent the next time you open the game, if that is within a day.

The game contacts `scores.shwimp.dev` when it shows a scoreboard, starts a job or posts a score. If you choose a name, the service stores that name, your best scores, and your jobs from the last 7 days. It also keeps a scrambled fingerprint of your network and browser type for 30 days, to limit spam and to recognize you if you clear your browser. It never stores your network address.

## Play offline

[Download the single HTML file](https://github.com/dills122/shwimps-moving-company/releases/latest/download/shwimps-moving-company.html) and open it in a desktop browser. The physics engine, images, music and fonts are included. Only the public scoreboards need a connection. Saves are local to the browser and separate from the hosted game.

## Build from source

Use Node.js 22 or newer and npm. From this directory run

```sh
npm ci --ignore-scripts
npm run check
```

Open `dist/index.html` in your browser. The single file can be renamed and shared for offline play.

- `src/world.js` contains the floor plans, inventory, audio and state.
- `src/physics.js` handles movement, grips, breakage, loading and scoring.
- `src/paint.js` draws the scene and toolbox on the HTML canvas.
- `src/control.js` manages input, the simulation loop, menus and invoices.
- `src/index.html` contains the page and styles. `build.cjs` embeds the resources.
- `vendor/` holds a built copy of the scoreboard library, which has its own repository. To update it, run `npm run build` there and copy `dist/shwimp-scores.js`. That repository’s browser tests also play this game.

## Deployment

[GitHub Actions](.github/workflows/pages.yml) checks pull requests targeting `main`. Pushes to `main` build the standalone game and publish `dist/` to GitHub Pages. You can also run the workflow manually on `main`. For a fork, select **GitHub Actions** under **Settings → Pages**.

## Credits and license

The [MIT license](LICENSE) covers the original game code in [src/](src/) and [build.cjs](build.cjs).

**Artwork and music are excluded.** The [asset notice](NOTICE.md) covers Shwimp and Catherine, the illustrations, the soundtrack and the screenshot, including embedded copies. To adapt the game, supply your own artwork and music or get permission from their owners.

The illustrated characters use the approved Shwimp designs. **Pivot** is an original instrumental made with Sound. [Matter.js](https://brm.io/matter-js/) and the scoreboard library, shwimp-scores, use the MIT license. Fredoka and Nunito use the SIL Open Font License. Their licenses are included in the standalone build.
