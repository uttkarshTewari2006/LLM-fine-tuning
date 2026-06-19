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

See [RESULTS.md](RESULTS.md) for cherry-picked held-out adapter generations and current evaluation limitations.
