# Orbita AI · Research Radar

**How much faster could research get if AI helped build its successors?** Move the assumptions behind three scenarios and see where the curves diverge.

[**Try the interactive demo**](https://gorgazariana.github.io/orbita-ai/) · [Демо на русском](https://gorgazariana.github.io/orbita-ai/ru.html?lang=ru) · [Run locally](#run-locally) · [Suggest a correction](https://github.com/gorgazariana/orbita-ai/issues)

[![Orbita AI research cycle projections through 2040. The default scenarios end at 1.29, 1.97 and 3.31 times the 2026 rate.](assets/preview.svg)](https://gorgazariana.github.io/orbita-ai/)

## Try a 30-second experiment

1. Open **Singularity** and select 2040. Compare the three estimates for research cycle speed.
2. In **Edit assumptions**, change the fixed share of cycle time from 32% to 50%. This represents more time spent on physical tests and infrastructure.
3. Apply the change and check which scenarios can still reach twice the 2026 rate. Use **Yearly data** to download the four series as CSV. **Reset** restores the defaults.

The demo runs in your browser with a fixed research snapshot. No sign-in is required. The local app also supports live searches.

## What the four charts mean

| Chart | Question | Coverage |
| --- | --- | --- |
| Overall index | How do selected achievements and publication activity accumulate? | 2010–2040 |
| Growth rate | How many index points were added each year? | 2011–2040 |
| Self-improvement | What share of AI research tasks could AI perform? | 2026–2040, modeled |
| Singularity | How quickly could a research cycle finish relative to 2026? | 2026–2040, modeled |

The fourth chart flags two consecutive years with at least 50% of research tasks automated and a cycle speed of at least 2×. The speed threshold is adjustable. **Crossing it cannot establish a date for a technological singularity.** The optional extension to 2100 holds assumptions fixed and is highly uncertain.

## Data and limitations

- The historical index assigns 80 points to 136 manually selected results and 20 to weighted publication activity from [OpenAlex](https://openalex.org/). The reference year is 2026. The index is cumulative by design and has no fixed ceiling.
- The catalog includes 3,830 additional OpenAlex records and collections from [Europe PMC](https://europepmc.org/). They let you inspect coverage. A paper appearing in the catalog earns no automatic increase.
- The English title queries, selection of milestones and field weights introduce bias. The app exposes the queries under **Methodology**. The 2026 snapshot ends on December 24.
- The 14% starting assumption draws on [one lab’s research](https://www.anthropic.com/research/ai-changing-ai-research). The three curves illustrate sensitivity to assumptions. The shaded area has no assigned probability.
- **Backtest** compares growth estimates with earlier changes in the same index. Retrospective selection, normalization and overlapping windows limit what this can tell us about future accuracy.

## Run locally

Use Node.js 22.12 or newer. No dependency installation or API keys are required.

```sh
git clone https://github.com/gorgazariana/orbita-ai.git
cd orbita-ai
npm test
npm start
```

Open [the local app](http://127.0.0.1:3000) and select **Refresh** to search 19 channels covering research and science policy. Public services may enforce quotas. The app identifies unavailable sources and can reuse previous results. Check the original paper or policy before relying on an automated label.

Bookmarks, manual reviews and settings stay in the current browser. Live searches contact external services. The demo includes no added analytics or third-party scripts.

## Project layout

| Path | Contents |
| --- | --- |
| [worker/index.js](worker/index.js) | Data adapters, scoring rules, chart model and bilingual interface |
| [docs/catalog.json](docs/catalog.json) | Supporting bibliographic records |
| [scripts](scripts) | Local server, build script and tests |
| [docs](docs) | GitHub Pages demo generated with `npm run build` |
| [assets/preview.svg](assets/preview.svg) | Chart generated from the same model as the demo |

To propose a research correction, open an issue with the original source, year, field and the assumption or score you would change. If the tool helps you explore AI progress, star the repository to find it again.
