# Fine-Tuned Llama Career Roadmap Platform

## TL;DR

This project builds a custom AI career coach for computer science students. It takes curated roadmap and learning-path data, turns it into supervised fine-tuning examples, trains a Llama 3.1 adapter in Google Colab, and serves the resulting model behind a production-style API.

The goal is practical: help students understand what to learn next, how to build a credible portfolio, how to prepare for interviews, and how to map their current skill level to a realistic path toward roles like backend, frontend, full-stack, DevOps, data science, ML, or AI engineering.

What this demonstrates:

- End-to-end LLM fine-tuning workflow from raw seed data to train/validation artifacts.
- Google Colab QLoRA training setup for `meta-llama/Llama-3.1-8B-Instruct`.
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

- The repo includes a complete first-pass training dataset and Colab workflow, but actual model quality still depends on running training and evaluating outputs.
- The infrastructure is intentionally production-shaped without locking into a specific cloud provider.
- Terraform currently targets an existing Kubernetes cluster; cloud-specific cluster provisioning should be added once the deployment target is chosen.
