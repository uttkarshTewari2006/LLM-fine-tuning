# Google Colab Smoke Test

## Summary

First successful smoke test: fine-tuned `meta-llama/Llama-3.1-8B-Instruct` on the CS career roadmap dataset using QLoRA on a free Google Colab T4 GPU.

The run used:

- 1,637 training examples
- 220 validation examples
- 1 epoch
- 4-bit NF4 QLoRA
- LoRA adapter training
- Google Drive-backed data, configs, scripts, and output artifacts

## Goal

The smoke test checked whether the full workflow could run end to end on constrained free GPU hardware:

1. Load the roadmap coaching dataset.
2. Load the gated Llama 3.1 8B model from Hugging Face.
3. Apply 4-bit quantization and LoRA adapters.
4. Train with Hugging Face SFT Trainer.
5. Save the adapter under `llama-roadmap-artifacts/llama-3.1-8b-roadmap-lora/`.

## Results

| Metric | Value |
| --- | ---: |
| Training loss | 0.096 |
| Validation loss | 0.109 |
| Mean token accuracy | 96.9% |

The small gap between training and validation loss was a good sign for a one-epoch smoke test. It suggests the adapter learned the task format and coaching style without obvious immediate overfitting.

## Final Training Config

| Setting | Value | Reason |
| --- | --- | --- |
| Quantization | 4-bit NF4 QLoRA | Fits an 8B model into 15GB VRAM |
| Precision | float32 gradients | Avoids fp16/bfloat16 grad scaler conflicts |
| Optimizer | `adamw_torch` | Compatible with float32 training on this setup |
| Batch size | 1 |
| Gradient accumulation | 16 steps | Effective batch size of 16 without OOM |
| Sequence length | 1024 | Reduces activation memory compared with 2048 |
| Gradient checkpointing | On | Trades speed for lower VRAM usage |

## Challenges and Fixes

### Runtime and Dependency Conflicts

Colab preloads packages into memory at startup. Uninstalling `torchvision` in the dependency cell left stale references in the already-loaded Python process, and Transformers later failed when Cell 5 imported training dependencies.

Fix:

- Removed optional vision/audio packages for this text-only training job.
- Forced a hard runtime restart after the install cell with `os.kill(os.getpid(), 9)`.
- Reran the notebook from Cell 1 so the fresh packages loaded into a clean Python process.

### Hugging Face Token and Gated Model Access

The Hugging Face token was initially set through `os.environ`, while Colab also checks its secrets manager. More importantly, the token was created before Meta model access was approved, so it did not have permission to download the gated Llama repo.

Fix:

- Updated the Hugging Face token permissions after model access was approved.
- Moved the token into Colab Secrets instead of hardcoding it in the notebook.

### VRAM Pressure on the Free T4 GPU

The T4 has about 15GB of VRAM. Loading the 4-bit model, adding LoRA adapters, and preparing the forward pass pushed memory close to the limit before training began. Some layers spilled onto CPU, which is not supported by bitsandbytes 4-bit loading.

Fix:

- Reduced `max_seq_length` from 2048 to 1024.
- Enabled gradient checkpointing.
- Used `low_cpu_mem_usage=True` during model loading.
- Kept per-device batch size at 1 and used gradient accumulation.

### bfloat16 / fp16 Precision Conflict

The T4 does not have native bfloat16 support, but runtime checks reported bfloat16 support in this Colab session. That caused LoRA adapter layers to initialize with bfloat16 tensors, then fp16 gradient scaling failed during backward pass.

Fix:

- Hardcoded `torch.float16` for model loading and quantization compute dtype.
- Cast remaining bfloat16 trainable parameters to float16 before training.

### fp16 Grad Scaler vs `paged_adamw_8bit`

After fixing bfloat16, training hit `ValueError: Attempting to unscale FP16 gradients`. The 8-bit paged optimizer and PyTorch mixed precision grad scaler did not cooperate cleanly in this constrained setup.

Fix:

- Disabled mixed precision training flags.
- Switched optimizer to `adamw_torch`.
- Kept 4-bit quantized weights for memory savings.

### Corrupted Accelerator State

Changing `trainer.args` in place during the same notebook session corrupted Accelerate's internal device state.

Fix:

- Deleted the old trainer.
- Cleared the CUDA cache.
- Reinitialized Accelerate state.
- Rebuilt `SFTTrainer` from scratch around the already-loaded model.

## Takeaway

The smoke test proved that the project can fine-tune the Llama 3.1 8B career roadmap adapter on a free Colab T4, but only with low-VRAM settings. The successful path used QLoRA, sequence length 1024, gradient checkpointing, batch size 1, gradient accumulation, and conservative precision/optimizer choices.

