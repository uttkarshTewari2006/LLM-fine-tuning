# Google Colab Training Folder

This folder mirrors the Google Drive layout used to train the CS career coach model in a Google Colab notebook.

Upload these directories directly under `MyDrive`:

```text
llama-roadmap-data/
llama-roadmap-configs/
llama-roadmap-scripts/
llama-roadmap-artifacts/
```

## Folder Layout

```text
llama-roadmap-data/
  train.jsonl
  validation.jsonl
  random_sample.json
  evaluation_prompts.jsonl
  DATASET_MANIFEST.json

llama-roadmap-configs/
  lora.yaml
  training.yaml
  domain_config.yaml
  CLOUD_TRAINING.md

llama-roadmap-scripts/
  train_lora.py
  training.ipynb
  requirements.txt

llama-roadmap-artifacts/
  llama-3.1-8b-roadmap-lora/
    adapter_model.safetensors
    adapter_config.json
    checkpoint-*/
```

## Colab Flow

1. Open `llama-roadmap-scripts/training.ipynb` in Google Colab.
2. Select a GPU runtime.
3. Mount Google Drive.
4. Install dependencies.
5. Set `HF_TOKEN`.
6. Run the QLoRA training cell.
7. Confirm the adapter files are saved under `llama-roadmap-artifacts/llama-3.1-8b-roadmap-lora/`.

The notebook trains a LoRA adapter for `meta-llama/Llama-3.1-8B-Instruct` using Hugging Face SFT Trainer and the Alpaca-style roadmap coaching dataset.

## Evaluation Results

The trained adapter was evaluated in the Colab runtime against the held-out prompt file:

```text
llama-roadmap-data/evaluation_prompts.jsonl
```

Result artifacts:

```text
llama-roadmap-artifacts/
  evaluation_summary.json
  evaluation_generations.jsonl
  evaluation_run_notes.md
```

Run summary:

- Evaluation prompts: 80
- Categories: 10 categories with 8 prompts each
- Max generation length: 350 new tokens
- Runtime: 1,617.35 seconds, about 27 minutes
- Base model: `meta-llama/Llama-3.1-8B-Instruct`
- Adapter: `llama-3.1-8b-roadmap-lora`

The evaluation covered career path comparison, portfolio projects, resume guidance, instruction-only roadmaps, clarification behavior, interview prep, skill-gap diagnosis, roadmap creation, safety realism, and roadmap adaptation.

Observed result: the adapter produced coherent roadmap-coaching responses, stayed mostly grounded in the expected source categories, and avoided guaranteed job-outcome claims. The outputs still need human review for repeated template patterns, awkward constraint phrasing, and role-specific depth before production use.
