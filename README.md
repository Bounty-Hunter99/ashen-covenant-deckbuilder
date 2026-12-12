# ashen-covenant-deckbuilder

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Bounty-Hunter99/ashen-covenant-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Bounty-Hunter99/ashen-covenant-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Ashen Covenant.** A roguelike deckbuilder: climb three acts of a burning
cathedral as the Lantern Knight — draft cards into a plan, read every
enemy's intent before it hits, spend your energy, collect relics, and kill
the boss at the top of each branching map.

- 45 unique cards (Attack / Skill / Power, three rarities, all upgradable)
- 18 enemies with telegraphed intent patterns, 3 elites, 3 act bosses
- Branching room map per act: combat, elite, shop, rest, event, boss
- 15 relics, 6 potions, gold economy, card removal and upgrades
- Statuses that combine: Vulnerable, Weak, Poison, Strength, Dexterity,
  Thorns, Regen — poison builds, strength builds, block builds all work
- Draw / discard / exhaust piles, energy orb, deck view, run summary
- Synthesised WebAudio sound, damage numbers, original SVG art

## Run it

```sh
node serve.ts --port 8080
# open http://127.0.0.1:8080/
node tools/test.mjs      # headless logic tests (maps, combat, piles)
node tools/playtest.mjs  # headless Chrome playtest + screenshot capture
```

Mouse: click a card, then click its target. Keys 1–9 play cards,
Enter ends the turn, D views the deck.
