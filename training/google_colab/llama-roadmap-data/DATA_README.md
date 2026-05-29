# Fine-Tuning Data

This directory holds Alpaca-style instruction data generated from the roadmap platform seed data.

Source data:

`C:\Users\uttka\OneDrive\Documents\Uttkarsh\codify\roadmap-platform\backend\seed_data`

Generated training artifacts:

- `alpaca/roadmap_alpaca.json`
- `alpaca/train.jsonl`
- `alpaca/validation.jsonl`
- `alpaca/random_sample.json`
- `alpaca/evaluation_prompts.jsonl`
- `alpaca/DATASET_MANIFEST.json`

Sample artifacts:

- `alpaca/roadmap_alpaca.sample.json`
- `alpaca/train.sample.jsonl`
- `alpaca/validation.sample.jsonl`

The sample files are intentionally small. They prove the record shape and response style before running the full generated dataset.

Current full dataset shape:

- `train.jsonl`: 1,637 records
- `validation.jsonl`: 220 records
- `random_sample.json`: 120 records
- `evaluation_prompts.jsonl`: 80 held-out prompts

Each record follows:

```json
{
  "instruction": "Task the model should perform.",
  "input": "Optional learner or source context.",
  "output": "Expected assistant response."
}
```

## Build and Validate

Build:

```powershell
node training\scripts\build_alpaca_dataset.mjs `
  --source C:\Users\uttka\OneDrive\Documents\Uttkarsh\codify\roadmap-platform\backend\seed_data `
  --output training\data\alpaca
```

Validate:

```powershell
node training\scripts\validate_alpaca_dataset.mjs `
  --train training\data\alpaca\train.jsonl `
  --validation training\data\alpaca\validation.jsonl
```

The full dataset is prepared for Hugging Face SFT Trainer with Alpaca prompt formatting and LoRA or QLoRA training.
