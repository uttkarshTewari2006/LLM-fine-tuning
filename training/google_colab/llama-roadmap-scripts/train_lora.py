import argparse
import os
from pathlib import Path

# Text-only training: avoid optional Colab torchvision imports in Transformers.
os.environ.setdefault("TRANSFORMERS_NO_TORCHVISION", "1")

import torch
import yaml
from datasets import load_dataset
from peft import LoraConfig, prepare_model_for_kbit_training
from transformers import (
    AutoModelForCausalLM,
    AutoTokenizer,
    BitsAndBytesConfig,
)
from transformers.trainer_utils import get_last_checkpoint
from trl import SFTConfig, SFTTrainer


ALPACA_WITH_INPUT = """Below is an instruction that describes a task, paired with an input that provides further context. Write a response that appropriately completes the request.

### Instruction:
{instruction}

### Input:
{input}

### Response:
{output}"""

ALPACA_WITHOUT_INPUT = """Below is an instruction that describes a task. Write a response that appropriately completes the request.

### Instruction:
{instruction}

### Response:
{output}"""


def load_yaml(path: str) -> dict:
    with open(path, "r", encoding="utf-8") as file:
        return yaml.safe_load(file) or {}


def format_example(example: dict) -> str:
    if example.get("input"):
        return ALPACA_WITH_INPUT.format(**example)
    return ALPACA_WITHOUT_INPUT.format(**example)


def add_text_field(example: dict) -> dict:
    example["text"] = format_example(example)
    return example


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Train the CS career coach LoRA adapter with QLoRA/SFT.")
    parser.add_argument("--base-model", default=os.getenv("BASE_MODEL", "meta-llama/Llama-3.1-8B-Instruct"))
    parser.add_argument("--train-file", default=os.getenv("TRAIN_FILE", "/content/drive/MyDrive/llama-roadmap-data/train.jsonl"))
    parser.add_argument(
        "--validation-file",
        default=os.getenv("VALIDATION_FILE", "/content/drive/MyDrive/llama-roadmap-data/validation.jsonl"),
    )
    parser.add_argument(
        "--lora-config",
        default=os.getenv("LORA_CONFIG", "/content/drive/MyDrive/llama-roadmap-configs/lora.yaml"),
    )
    parser.add_argument(
        "--training-config",
        default=os.getenv("TRAINING_CONFIG", "/content/drive/MyDrive/llama-roadmap-configs/training.yaml"),
    )
    parser.add_argument(
        "--domain-config",
        default=os.getenv("DOMAIN_CONFIG", "/content/drive/MyDrive/llama-roadmap-configs/domain_config.yaml"),
    )
    parser.add_argument(
        "--output-dir",
        default=os.getenv("OUTPUT_DIR", "/content/drive/MyDrive/llama-roadmap-artifacts/llama-3.1-8b-roadmap-lora"),
    )
    parser.add_argument(
        "--resume-from-checkpoint",
        default=os.getenv("RESUME_FROM_CHECKPOINT"),
        help=(
            "Checkpoint resume mode. Use 'auto' or 'true' to resume from the latest checkpoint-* "
            "under output-dir, 'none' or 'false' to restart, or pass a checkpoint path."
        ),
    )
    parser.add_argument(
        "--num-train-epochs",
        type=float,
        default=None,
        help="Optional override for training.num_train_epochs. Useful for manual epoch-by-epoch Colab runs.",
    )
    parser.add_argument("--no-qlora", action="store_true", help="Disable 4-bit QLoRA loading.")
    return parser.parse_args()


def resolve_resume_checkpoint(output_dir: str, resume_value: str | bool | None) -> str | bool | None:
    if resume_value is None:
        return None
    if isinstance(resume_value, bool):
        resume_value = "auto" if resume_value else "none"

    normalized = str(resume_value).strip()
    lowered = normalized.lower()
    if lowered in {"", "none", "false", "0", "no"}:
        return None
    if lowered in {"auto", "true", "1", "yes", "latest"}:
        checkpoint = get_last_checkpoint(output_dir) if Path(output_dir).exists() else None
        if checkpoint:
            print(f"Resuming from latest checkpoint: {checkpoint}")
            return checkpoint
        print(f"No checkpoint-* found under {output_dir}; starting a new training run.")
        return None

    checkpoint_path = Path(normalized)
    if not checkpoint_path.exists():
        raise FileNotFoundError(f"Requested checkpoint does not exist: {checkpoint_path}")
    print(f"Resuming from requested checkpoint: {checkpoint_path}")
    return str(checkpoint_path)


def build_sft_config(config: dict, output_dir: str, num_train_epochs: float | None = None) -> SFTConfig:
    training = config.get("training", {})
    report_to = training.get("report_to", [])
    if os.getenv("WANDB_DISABLED", "true").lower() == "true":
        report_to = []

    return SFTConfig(
        output_dir=output_dir,
        num_train_epochs=num_train_epochs or training.get("num_train_epochs", 1),
        per_device_train_batch_size=training.get("per_device_train_batch_size", 1),
        per_device_eval_batch_size=training.get("per_device_eval_batch_size", 1),
        gradient_accumulation_steps=training.get("gradient_accumulation_steps", 8),
        learning_rate=float(training.get("learning_rate", 2.0e-4)),
        lr_scheduler_type=training.get("lr_scheduler_type", "linear"),
        warmup_steps=training.get("warmup_steps", 20),
        weight_decay=float(training.get("weight_decay", 0.01)),
        optim=training.get("optim", "adamw_torch"),
        max_grad_norm=float(training.get("max_grad_norm", 1.0)),
        eval_strategy=training.get("eval_strategy", "steps"),
        eval_steps=training.get("eval_steps", 25),
        save_strategy=training.get("save_strategy", "steps"),
        save_steps=training.get("save_steps", 25),
        save_total_limit=training.get("save_total_limit", 3),
        load_best_model_at_end=training.get("load_best_model_at_end", True),
        metric_for_best_model=training.get("metric_for_best_model", "eval_loss"),
        logging_steps=training.get("logging_steps", 10),
        logging_strategy=training.get("logging_strategy", "steps"),
        report_to=report_to,
        bf16=bool(training.get("bf16", False)),
        fp16=bool(training.get("fp16", False)),
        seed=training.get("seed", 42),
        dataloader_num_workers=training.get("dataloader_num_workers", 0),
        dataloader_pin_memory=training.get("dataloader_pin_memory", False),
        remove_unused_columns=False,
        gradient_checkpointing=bool(training.get("gradient_checkpointing", True)),
        dataset_text_field="text",
        max_length=training.get("max_seq_length", 2048),
        packing=training.get("packing", False),
    )


def main() -> None:
    args = parse_args()
    hf_token = os.getenv("HF_TOKEN")
    lora_config = load_yaml(args.lora_config).get("lora", {})
    training_config = load_yaml(args.training_config)
    _domain_config = load_yaml(args.domain_config)

    Path(args.output_dir).mkdir(parents=True, exist_ok=True)

    tokenizer = AutoTokenizer.from_pretrained(args.base_model, token=hf_token, use_fast=True)
    tokenizer.pad_token = tokenizer.pad_token or tokenizer.eos_token
    tokenizer.padding_side = "right"

    quantization_config = None
    if not args.no_qlora:
        quantization_config = BitsAndBytesConfig(
            load_in_4bit=True,
            bnb_4bit_quant_type="nf4",
            bnb_4bit_use_double_quant=True,
            bnb_4bit_compute_dtype=torch.float16,
        )

    model = AutoModelForCausalLM.from_pretrained(
        args.base_model,
        token=hf_token,
        device_map="auto",
        quantization_config=quantization_config,
        torch_dtype=torch.float16,
        low_cpu_mem_usage=True,
    )
    model.config.use_cache = False
    if quantization_config is not None:
        model = prepare_model_for_kbit_training(model)

    for parameter in model.parameters():
        if parameter.dtype == torch.bfloat16:
            parameter.data = parameter.data.to(torch.float16)

    peft_config = LoraConfig(
        r=lora_config.get("r", 16),
        lora_alpha=lora_config.get("lora_alpha", 32),
        lora_dropout=lora_config.get("lora_dropout", 0.05),
        bias=lora_config.get("bias", "none"),
        task_type=lora_config.get("task_type", "CAUSAL_LM"),
        target_modules=lora_config.get("target_modules", ["q_proj", "v_proj", "up_proj", "down_proj"]),
    )

    dataset = load_dataset(
        "json",
        data_files={"train": args.train_file, "validation": args.validation_file},
    )
    dataset = dataset.map(add_text_field)

    configured_resume = training_config.get("training", {}).get("resume_from_checkpoint", "auto")
    resume_from_checkpoint = resolve_resume_checkpoint(
        args.output_dir,
        args.resume_from_checkpoint if args.resume_from_checkpoint is not None else configured_resume,
    )
    training_args = build_sft_config(training_config, args.output_dir, args.num_train_epochs)

    trainer = SFTTrainer(
        model=model,
        args=training_args,
        train_dataset=dataset["train"],
        eval_dataset=dataset["validation"],
        peft_config=peft_config,
        processing_class=tokenizer,
    )

    trainer.train(resume_from_checkpoint=resume_from_checkpoint)
    trainer.save_model(args.output_dir)
    tokenizer.save_pretrained(args.output_dir)
    print(f"Saved LoRA adapter to {args.output_dir}")


if __name__ == "__main__":
    main()
