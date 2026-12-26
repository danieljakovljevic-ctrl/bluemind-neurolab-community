# Contributing to NeuroLab Community

Welcome! This is an open, independent experiment sandbox for learning how neural networks work. Researchers, students, educators, and developers are welcome to participate.

## How to get involved

1. Open a GitHub issue with a reproducible bug report, experiment proposal, or a feature idea.
2. Fork this repository and create a branch in your fork.
3. Make a focused change. Keep the existing local-first behavior and include a test or a reproducible experiment when relevant.
4. Open a pull request against the official repository's `main` branch. Describe what changed, why it is useful, how it was verified, and any known limitations.
5. The maintainer reviews the proposal. Accepted changes are merged into the official version; other approaches can continue independently in forks.

No expensive hardware, cloud account, or paid AI API is required to contribute to the current CPU implementation.

## What to work on

- More synthetic datasets and reproducible educational examples.
- Better visualizations of weights, activations, learning curves, and convergence.
- Tests of checkpoint/replay, data validation, and numerical stability.
- Accessibility, responsive layout, and clear documentation.
- Proposals for modular network architectures or independent compute backends. Discuss major architecture changes before implementing them.

## Validation

Run these dependency-free tests with Node.js:

```sh
node tests/engine.test.cjs
node tests/ui-smoke.test.cjs
node --check app.js
node --check engine.js
```

Open `index.html` in a browser and exercise the affected workflow. For numerical experiments, describe the dataset, seed, split, architecture, training settings, hardware/runtime, and observed results. Distinguish measured results from hypotheses. Do not remove or weaken tests to hide failures.

## Project stewardship

Daniel Jakovljević is the initial project maintainer. Contributors are welcome to propose changes; the maintainer decides what enters the official main branch and releases. An accepted contribution does not grant repository write access. Major changes should be discussed publicly before adoption.

Keep all public code, documentation, comments, issues, and pull requests in English. Be respectful, constructive, and especially welcoming to beginners.

Contribute only material you have the right to submit under this repository's MIT license. Preserve attribution and identify third-party dependencies and their licenses. Never upload private datasets, API credentials, personal information, or proprietary code. Do not introduce tracking, external services, or data transfers without prior discussion and review.

The private BlueMind, NeuroCore, BLUE, IRIS and ORA systems are outside the scope of this repository.
