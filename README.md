# BlueMind NeuroLab Community

**An independent, local-first neural-network learning and experiment sandbox.**

NeuroLab Community is a small standalone educational prototype inspired by the BlueMind research initiative. Its purpose is to make neural-network training observable and reproducible on ordinary computers. It is not the private NeuroCore implementation or a release of BLUE, IRIS or ORA.

## Try it locally

1. Download or clone this repository.
2. Open `index.html` in a modern desktop browser. No server, API key, account, installation or internet connection is required.
3. The included synthetic XOR dataset is loaded automatically. Select hidden layers, seed, learning rate, and the holdout fraction.
4. Initialize the network and choose **Train / continue**. Pause at an epoch boundary. Inspect loss curves, accuracy, weights, biases and activations.
5. Export a JSON checkpoint or CSV metrics. To resume, load the same dataset and restore the checkpoint.

The app can also open a small user-provided numeric CSV, with a header and the final column named `label` (0 or 1):

```csv
feature_1,feature_2,label
0.1,0.2,0
0.9,-0.5,1
```

Actual files must contain at least 20 examples, at least five per class, and 1–32 numeric feature columns. Comma-delimited, unquoted numeric fields only; use a dot for decimals. The loader limits files to 2 MB and 20,000 examples for this early prototype.

## What this version does

- A configurable multilayer perceptron: one to three hidden layers, 1–32 neurons per layer, tanh hidden activations and one sigmoid output for binary classification.
- Seeded initialization and stratified train/holdout split; feature normalization fitted on the training set only.
- Full-batch gradient descent with binary cross-entropy, implemented directly in JavaScript.
- Training and holdout metric curves, layer-wise weight/bias inspection and activations for a holdout example.
- Checkpoints carrying the parameters, preprocessing values, experiment settings, metrics and a dataset fingerprint. The source CSV is not included in the exported checkpoint.
- Local CPU training only. No external language model or cloud services. GPU acceleration, regression, multi-class classification, audio features, and larger networks are future research directions, not features of 0.1.

## Reproducible example

Included test: `node tests/engine.test.cjs` (Node.js, no dependencies).

Synthetic XOR: 240 points, seed 19 for data; 192 training examples and 48 holdout examples; architecture 2–8–8–1; initialization/split seed 42; rate 0.2; 500 epochs.

| Metric | Initialization | Epoch 500 |
|---|---:|---:|
| Holdout loss | 0.7266 | 0.1612 |
| Holdout accuracy | 47.92% | 91.67% |

A checkpoint at epoch 300 was serialized, restored, and continued to epoch 500. The resumed network parameters matched the uninterrupted run exactly in the same Node.js runtime. Invalid architecture, mismatched data and malformed weights were rejected. See `tests/benchmark.json` for the recorded output. These results belong to this educational synthetic experiment, not a benchmark of private NeuroCore or GPU hardware.

The UI event handlers were also exercised using a minimal simulated DOM: `node tests/ui-smoke.test.cjs`. A separate real-browser smoke test in headless Chrome 157 on Linux passed at desktop (1360 × 1040) and emulated mobile (390 × 850) viewport sizes: training, inspection, checkpoint download and restoration, continued training, loading a separate synthetic CSV, and rejection of a mismatched checkpoint. No page exceptions, horizontal page overflow, or external HTTP(S) requests were observed in that test. Physical mobile-device testing is still pending.

## Limits and privacy

This is an experimental learning tool and not for clinical, safety-critical or production use. Interactive tuning based on the holdout makes it a validation set, not an independent final test. Duplicate samples, user-supplied data leakage and class distribution can affect metrics; do not infer generalization from a single split. The dataset fingerprint detects ordinary accidental mismatch, not malicious tampering. Checkpoints may reveal properties of training data; don't share sensitive checkpoints. Large input/layer choices may be slow and pause only after an epoch completes.

The browser code contains no network requests, analytics, cloud APIs, or account features. No CSV data is transmitted by the app. No genuine user data is provided in this repository.

## Join the community

NeuroLab Community welcomes contributions. Anyone can fork the project, experiment independently, and submit a pull request for review. The official main branch and releases remain maintainer-reviewed. Start with the [contribution guide](CONTRIBUTING.md) or open an issue to propose an experiment or report a reproducible bug. All public contributions are in English.

## License

MIT. See [LICENSE](LICENSE). This license applies only to the contents of this standalone repository, not to the private BlueMind, NeuroCore, BLUE, IRIS or ORA implementations.

## Roadmap

Further controlled experiments, independent evaluation and GPU backends may be explored separately from BlueMind's private V1 stabilization.

Created for the BlueMind research initiative by Daniel Jakovljević.

*Art as inspiration, technology as a tool, life as a work of art.*
