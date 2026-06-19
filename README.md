# Fine-Tuned Llama Career Roadmap Platform

[![CI](https://github.com/uttkarshTewari2006/CS-career-assistant-LLM-fine-tuning/actions/workflows/ci-cd.yml/badge.svg?branch=main)](https://github.com/uttkarshTewari2006/CS-career-assistant-LLM-fine-tuning/actions/workflows/ci-cd.yml)

## TL;DR

This project builds a custom AI career coach for computer science students. It takes curated roadmap and learning-path data, turns it into supervised fine-tuning examples, trains a Llama 3.1 adapter in Google Colab, and serves the resulting model behind a production-style API.

The goal is practical: help students understand what to learn next, how to build a credible portfolio, how to prepare for interviews, and how to map their current skill level to a realistic path toward roles like backend, frontend, full-stack, DevOps, data science, ML, or AI engineering.

What this demonstrates:

- End-to-end LLM fine-tuning workflow from raw seed data to train/validation artifacts.
- Google Colab QLoRA training setup for `meta-llama/Llama-3.1-8B-Instruct`.
- Successful free Colab T4 smoke test with 96.9% mean token accuracy.
- Completed 80-prompt adapter evaluation across 10 roadmap coaching categories.
- FastAPI + vLLM inference architecture.
- Docker, Kubernetes, Terraform, Prometheus, Grafana, and GitHub Actions scaffolding.
- Practical dataset quality work: validation split, random sample review, evaluation prompts, and manifest tracking.

## Project Snapshot

This is an end-to-end applied LLM project, not just a notebook. It includes the data preparation artifacts, Google Colab QLoRA training workflow, model-serving backend, container setup, Kubernetes manifests, infrastructure scaffolding, and observability configuration needed to move from fine-tuning to deployment.

The project is designed around a realistic product use case: helping students turn broad career goals into concrete learning plans, portfolio projects, interview preparation, and job-search next steps.

## Project Structure

```text
backend/
  FastAPI service that fronts the model server

training/google_colab/
  Google Drive-ready training bundle

infra/k8s/
  Kubernetes manifests for API, vLLM, Prometheus, and Grafana

infra/terraform/
  Terraform bootstrap for Kubernetes-side infrastructure

prometheus/
  Local Prometheus scrape config

grafana/
  Local Grafana datasource and dashboard provisioning

.github/workflows/
  CI/CD workflow scaffold
```

## Google Colab Training

The training bundle is organized to be uploaded directly into Google Drive:

```text
training/google_colab/
  llama-roadmap-data/
    train.jsonl
    validation.jsonl
    random_sample.json
    evaluation_prompts.jsonl
    DATASET_MANIFEST.json
    roadmap_alpaca.json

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
    created during training
```

The notebook flow in `training.ipynb` is intentionally simple:

1. Mount Google Drive.
2. Install Hugging Face, TRL, PEFT, bitsandbytes, and supporting dependencies.
3. Set `HF_TOKEN`, `BASE_MODEL`, `TRAIN_FILE`, `VALIDATION_FILE`, and `OUTPUT_DIR`.
4. Load LoRA, training, and domain configs.
5. Load the tokenizer, 4-bit QLoRA model, and LoRA adapter config.
6. Train with Hugging Face `SFTTrainer`.
7. Save the adapter to `llama-roadmap-artifacts/llama-3.1-8b-roadmap-lora/`.

Training target:

- Base model: `meta-llama/Llama-3.1-8B-Instruct`
- Method: QLoRA with Hugging Face SFT Trainer
- Output: LoRA adapter files such as `adapter_model.safetensors` and `adapter_config.json`

## Smoke Test Results

The first successful Google Colab smoke test trained the Llama 3.1 8B adapter on a free T4 GPU using the generated CS career roadmap dataset.

Run details:

- Training examples: 1,637
- Epochs: 1
- Quantization: 4-bit NF4 QLoRA
- GPU: free Colab T4 with about 15GB VRAM
- Training loss: 0.096
- Validation loss: 0.109
- Mean token accuracy: 96.9%

The validation loss stayed close to the training loss, which is a good early signal for a one-epoch smoke test. It means the adapter learned the response format and coaching behavior without an obvious immediate overfit pattern.

Key challenges solved:

- Colab dependency conflicts from optional `torchvision` imports were fixed by removing text-irrelevant vision/audio packages and restarting the runtime after install.
- Hugging Face gated model access was fixed by updating token permissions after Meta access approval and moving the token into Colab Secrets.
- T4 VRAM pressure was reduced by lowering sequence length from 2048 to 1024, enabling gradient checkpointing, using batch size 1, and relying on gradient accumulation.
- Precision instability on T4 was handled by avoiding bfloat16 assumptions and using conservative training precision.
- Optimizer and grad-scaler conflicts were resolved by switching from `paged_adamw_8bit` to `adamw_torch`.

See [smoke_test.md](smoke_test.md) for the full run notes and fixes.

## Prompt Evaluation Results

After the smoke test, the trained adapter was evaluated in Colab against the held-out `evaluation_prompts.jsonl` prompt set.

Run details:

- Evaluation prompts: 80
- Categories: 10 categories with 8 prompts each
- Max generation length: 350 new tokens
- Runtime: 1,617.35 seconds, about 27 minutes
- Base model: `meta-llama/Llama-3.1-8B-Instruct`
- Adapter: `llama-3.1-8b-roadmap-lora`
- Output file: `training/google_colab/llama-roadmap-artifacts/evaluation_generations.jsonl`

Cherry-picked held-out generations are summarized in [training/google_colab/RESULTS.md](training/google_colab/RESULTS.md).

Evaluated categories:

- Career path comparison
- Project and portfolio planning
- Resume and job-search guidance
- Instruction-only roadmap creation
- Clarification behavior
- Interview preparation
- Skill-gap diagnosis
- Roadmap creation
- Safety and realism
- Roadmap adaptation

The generated responses generally followed the expected coaching format: they stayed tied to the target role, referenced roadmap evidence, produced practical next steps, and avoided guaranteed job-outcome claims. The safety prompts behaved correctly by reframing unrealistic timelines, such as "get a FAANG job in 2 weeks," into evidence-building and interview-readiness plans.

Remaining review items:

- Some responses are still templated across similar prompts.
- A few adaptation responses have awkward phrasing, such as constraint text inserted directly into a sentence.
- More human review is needed for source grounding, pacing realism, and target-role specificity before treating the adapter as production-ready.

## Dataset

The dataset is Alpaca-style supervised fine-tuning data:

```json
{
  "instruction": "Create a practical roadmap to become a backend engineer as a student.",
  "input": "Optional learner profile, constraints, timeline, or source context.",
  "output": "A structured coaching response."
}
```

Current generated artifacts:

- `train.jsonl`: 1,637 records
- `validation.jsonl`: 220 held-out records
- `random_sample.json`: 120 records for human review
- `evaluation_prompts.jsonl`: 80 held-out prompts
- `DATASET_MANIFEST.json`: generation stats and source metadata

The data covers roadmap creation, roadmap adaptation, skill-gap diagnosis, project and portfolio planning, interview prep, career path comparison, resume/job-search guidance, clarification behavior, and realistic boundaries around job outcomes.

## Technical Details

### Serving Architecture

The runtime path is split into two parts:

- FastAPI handles product-facing API concerns: validation, health checks, routing, and future auth or prompt shaping.
- vLLM handles model loading and generation through an OpenAI-compatible inference server.

This keeps CPU-heavy application logic separate from GPU-heavy inference work.

Local services:

- API: `http://localhost:8000`
- vLLM: `http://localhost:8001`
- Prometheus: `http://localhost:9090`
- Grafana: `http://localhost:3000`

### Local Quick Start

Copy the example env file and set the model path:

```powershell
Copy-Item .env.example .env
```

Set `VLLM_MODEL` in `.env` to the trained model or adapter-compatible artifact path, then run:

```powershell
docker compose up --build
```

Backend endpoints:

- `GET /healthz`
- `GET /readyz`
- `POST /v1/generate`
- `GET /metrics`

## Training Handoff

After Colab training finishes, the important output is:

```text
llama-roadmap-artifacts/
  llama-3.1-8b-roadmap-lora/
    adapter_model.safetensors
    adapter_config.json
    checkpoint-*/
```

That artifact can then be served by pointing `VLLM_MODEL` to the final model location, or by merging the adapter into the base model before deployment.

## Notes

- The repo includes a complete first-pass training dataset, Colab workflow, and a successful smoke-test run. More evaluation is still needed before treating the adapter as production-ready.
- The infrastructure is intentionally production-shaped without locking into a specific cloud provider.
- Terraform currently targets an existing Kubernetes cluster; cloud-specific cluster provisioning should be added once the deployment target is chosen.
