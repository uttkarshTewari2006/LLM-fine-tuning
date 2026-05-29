# Architecture

This project is one model-serving platform with a few cleanly separated jobs, not a microservice costume party.

## What lives where

- `training/` is for fine-tuning work. That is batch compute, not request-path compute, so it stays out of the live API.
- `backend/` is the control plane for requests. It handles validation, routing, future auth, prompt shaping, and anything product-specific.
- `vLLM` is the data plane for generation. It owns GPU scheduling, model loading, and token streaming.
- `infra/k8s/` describes how the stack runs in-cluster.
- `infra/terraform/` is the place for infrastructure lifecycle, but it stays generic until a cloud choice is real.
- Prometheus and Grafana are included from day one because inference systems fail in expensive ways and guesswork is not observability.

## Why it was chosen

- FastAPI and vLLM are split because they scale for different reasons. CPU-heavy API concerns and GPU-heavy inference concerns should not fight inside one container.
- Fine-tuning is off the request path because training jobs are slow, stateful, and operationally messy. Keeping them separate makes serving simpler and safer.
- Docker is the packaging baseline because every layer here needs a reproducible runtime, including local development and CI builds.
- Kubernetes is the runtime target because GPU workloads, rolling updates, health checks, and service wiring are easier to manage there than with hand-built VM scripts.
- Terraform is kept at the cluster boundary for now. Picking AWS/GCP/Azure-specific resources before the target exists is fake progress.
- Prometheus plus Grafana is the default stack because you need request health, process health, and inference health before you need clever dashboards.

## What we are not doing yet

- No extra queue or event bus. There is no evidence yet that synchronous request flow is the bottleneck.
- No model registry service. One fine-tuned model can be managed with simpler conventions first.
- No cloud-specific Terraform module tree. That should follow an actual deployment decision, not precede it.

## Revisit these decisions when

- one API starts fronting multiple models,
- batch jobs need their own scheduler and artifact promotion flow,
- streaming, auth, or rate limiting become product requirements,
- or a specific cloud platform is chosen and cluster provisioning stops being hypothetical.

