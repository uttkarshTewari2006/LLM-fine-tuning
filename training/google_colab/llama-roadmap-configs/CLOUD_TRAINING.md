# Cloud Training Instructions

This project should train the model in cloud GPU compute. Local machines are for preparing data, validating schemas, and running small smoke tests.

## Target model

Base model:

`meta-llama/Llama-3.1-8B-Instruct`

Training method:

- LoRA by default.
- QLoRA if the selected GPU has limited memory.
- Full fine-tuning is out of scope unless there is a clear quality reason and a much larger budget.

Output artifact:

- LoRA adapter checkpoint for iteration.
- Optional merged model artifact for vLLM deployment.
- Final serving path exposed through `VLLM_MODEL`.

## Cloud requirements

Use a cloud GPU environment with:

- NVIDIA A100 40GB, A100 80GB, H100, or equivalent for the real run.
- CUDA-compatible PyTorch.
- Enough disk for the base model, datasets, checkpoints, and merged model.
- Object storage for durable artifacts.
- Hugging Face token access for the Llama base model.

Provider-specific setup can be added later for AWS SageMaker, GCP Vertex AI, Azure ML, RunPod, Lambda Labs, or a Kubernetes GPU node pool. Until a provider is chosen, keep the training code provider-neutral.

## Free or free-tier cloud options

These are the practical zero-cost or near-zero-cost starting points for this project. Treat them as development and small-run environments first; free GPU access is usually quota-limited, interruptible, and not guaranteed.

| Tool | Use it for | Fit for this project | Caveats |
| --- | --- | --- | --- |
| Google Colab Free | Notebook-based dataset validation, package checks, short QLoRA smoke tests | Good first choice because it is quick to start, supports free GPUs/TPUs, and works well with Google Drive checkpoints | GPU type and availability are not guaranteed. Sessions can disconnect. A full Llama 3.1 8B LoRA run may not finish reliably on the free tier. |
| Kaggle Notebooks | Free notebook GPU runs with attached datasets | Good fallback for QLoRA experiments and reproducible notebook runs | Requires uploading or attaching generated dataset files. GPU quota and session limits apply. Internet access may need to be enabled in notebook settings. |
| Lightning AI Studio Free Tier | Cloud dev environment, small training jobs, reproducible workspace setup | Useful when a persistent workspace is more important than a disposable notebook | Free CPU Studio is available; GPU usage depends on free monthly credits and current pricing. Stop GPU machines when idle. |
| Hugging Face Spaces Community GPU Grant | Demo hosting or public community-backed GPU access | Useful for showcasing the trained model or getting temporary GPU support for an open demo | Not a dependable training plan. GPU grants require approval and are better treated as optional. |

Recommendation:

- Start with Google Colab Free for notebook smoke tests.
- Use Kaggle Notebooks if Colab GPU availability is poor or session behavior is unstable.
- Use Lightning AI only if the free credits are enough for the current run and the workspace benefits matter.
- Move to a paid GPU job only after the dataset builder, validation, and small-model smoke test all work.

## Google Colab Free workflow

Use Colab Free for the first cloud pass:

1. Generate `train.jsonl` and `validation.jsonl` locally.
2. Upload the generated files to Google Drive.
3. Open a Colab notebook and select `Runtime > Change runtime type > GPU`.
4. Mount Google Drive.
5. Install the training dependencies.
6. Run a small QLoRA smoke test before attempting the real base model.
7. Save checkpoints to Google Drive frequently.

Colab setup cell:

```python
from google.colab import drive

drive.mount("/content/drive")
```

Dependency cell:

```bash
pip install -U torch transformers datasets accelerate peft trl bitsandbytes pyyaml
```

Environment cell:

```bash
export HF_TOKEN="<hugging-face-token>"
export BASE_MODEL="meta-llama/Llama-3.1-8B-Instruct"
export TRAIN_FILE="/content/drive/MyDrive/llama-roadmap-data/train.jsonl"
export VALIDATION_FILE="/content/drive/MyDrive/llama-roadmap-data/validation.jsonl"
export OUTPUT_DIR="/content/drive/MyDrive/llama-roadmap-artifacts/llama-3.1-8b-roadmap-lora"
```

For Colab Free, prefer QLoRA settings in the training script once implemented:

- 4-bit quantization.
- small batch size,
- gradient accumulation,
- checkpoint saves every 100 steps to Google Drive,
- automatic latest-checkpoint resume support.

The current Colab bundle is configured for a full 5-epoch QLoRA run in `training.yaml`. If free Colab disconnects, start a new GPU runtime, mount Drive, reinstall dependencies if needed, run the fresh-runtime setup cell, and run the training command again. The script reads all paths from Drive and resumes from the newest `checkpoint-*` under:

```text
/content/drive/MyDrive/llama-roadmap-artifacts/llama-3.1-8b-roadmap-lora
```

For manual epoch-by-epoch progress, rerun the same command with `--num-train-epochs 1`, then `2`, then `3`, up to `5`. Because the trainer resumes from the saved checkpoint state, each new session continues instead of restarting.

## Kaggle Notebooks workflow

Use Kaggle if Colab cannot allocate a GPU or disconnects too often:

1. Create a Kaggle Dataset containing `train.jsonl`, `validation.jsonl`, and configs.
2. Create a new Kaggle Notebook.
3. Attach the dataset.
4. Set notebook accelerator to GPU.
5. Enable internet if dependency downloads or Hugging Face access are needed.
6. Run the same training command against Kaggle input paths.
7. Save adapter output to `/kaggle/working`, then download or publish it as a Kaggle Dataset.

Example paths:

```bash
export TRAIN_FILE="/kaggle/input/llama-roadmap-data/train.jsonl"
export VALIDATION_FILE="/kaggle/input/llama-roadmap-data/validation.jsonl"
export OUTPUT_DIR="/kaggle/working/llama-3.1-8b-roadmap-lora"
```

## Lightning AI Studio workflow

Use Lightning AI when you want a more persistent workspace than Colab or Kaggle:

1. Create a free Studio.
2. Upload or sync the generated dataset files.
3. Start with CPU for setup and validation.
4. Switch to GPU only for the training run.
5. Stop the GPU Studio immediately after training.
6. Export checkpoints to external storage or Hugging Face.

This is useful for repeatability, but it must be watched closely because GPU time can consume free credits quickly.

## Expected inputs

Dataset files after approval and generation:

- `training/data/alpaca/roadmap_alpaca.json`
- `training/data/alpaca/train.jsonl`
- `training/data/alpaca/validation.jsonl`

Configs:

- `training/configs/lora.yaml`
- `training/configs/training.yaml`
- `training/configs/domain_config.yaml`

Google Drive folder structure:

```text
MyDrive/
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
  llama-roadmap-artifacts/
    llama-3.1-8b-roadmap-lora/
```

Environment variables:

```text
HF_TOKEN=<hugging-face-token>
BASE_MODEL=meta-llama/Llama-3.1-8B-Instruct
TRAIN_FILE=/content/drive/MyDrive/llama-roadmap-data/train.jsonl
VALIDATION_FILE=/content/drive/MyDrive/llama-roadmap-data/validation.jsonl
OUTPUT_DIR=/content/drive/MyDrive/llama-roadmap-artifacts/llama-3.1-8b-roadmap-lora
```

## Training flow

1. Generate Alpaca-style data from the roadmap seed directory.
2. Validate every record has `instruction`, `input`, and `output` fields.
3. Upload dataset files and configs to the cloud training workspace.
4. Start a LoRA training job using the base model and generated JSONL files.
5. Save checkpoints and metrics to cloud storage.
6. Run validation prompts against the adapter.
7. Merge the adapter into the base model only when deployment needs a merged artifact.
8. Point vLLM at the final model or adapter-compatible artifact path.

## Commands after scripts exist

Dataset generation:

```powershell
python training/scripts/build_alpaca_dataset.py `
  --source "C:\Users\uttka\OneDrive\Documents\Uttkarsh\codify\roadmap-platform\backend\seed_data" `
  --output training/data/alpaca
```

Dataset validation:

```powershell
python training/scripts/validate_alpaca_dataset.py `
  --train training/data/alpaca/train.jsonl `
  --validation training/data/alpaca/validation.jsonl
```

Cloud training job command:

```bash
python /content/drive/MyDrive/llama-roadmap-scripts/train_lora.py \
  --base-model "$BASE_MODEL" \
  --train-file "$TRAIN_FILE" \
  --validation-file "$VALIDATION_FILE" \
  --lora-config /content/drive/MyDrive/llama-roadmap-configs/lora.yaml \
  --training-config /content/drive/MyDrive/llama-roadmap-configs/training.yaml \
  --domain-config /content/drive/MyDrive/llama-roadmap-configs/domain_config.yaml \
  --output-dir "$OUTPUT_DIR" \
  --resume-from-checkpoint auto
```

Optional adapter merge:

```bash
python training/scripts/merge_adapter.py \
  --base-model "$BASE_MODEL" \
  --adapter-dir "$OUTPUT_DIR" \
  --output-dir artifacts/llama-3.1-8b-roadmap-merged
```

## Deployment handoff

After training, update serving config:

```text
VLLM_MODEL=<cloud-or-mounted-path-to-final-model>
APP_MODEL_NAME=llama-3.1-8b-roadmap
```

For Kubernetes, the model artifact should be available to the `vllm` deployment through one of these paths:

- mounted persistent volume,
- cloud object storage sync into the model volume,
- prebuilt image containing the model artifact,
- or Hugging Face model repo path if the artifact is pushed there.

## Acceptance checks

Before promoting the model:

- Training and validation loss are recorded.
- A fixed evaluation prompt set is run and stored.
- The model can answer roadmap-generation prompts without inventing unavailable sources.
- The model can personalize plans using learner goal, skill level, and time budget.
- vLLM can load the artifact and serve one successful `/v1/completions` request.
