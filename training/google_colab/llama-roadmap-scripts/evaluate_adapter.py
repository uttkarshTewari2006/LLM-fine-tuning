import argparse
import json
import os
import time
from pathlib import Path

os.environ.setdefault("TRANSFORMERS_NO_TORCHVISION", "1")

import torch
from peft import PeftConfig, PeftModel
from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig


ALPACA_WITH_INPUT = """Below is an instruction that describes a task, paired with an input that provides further context. Write a response that appropriately completes the request.

### Instruction:
{instruction}

### Input:
{input}

### Response:
"""

ALPACA_WITHOUT_INPUT = """Below is an instruction that describes a task. Write a response that appropriately completes the request.

### Instruction:
{instruction}

### Response:
"""


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Generate fixed evaluation prompts against a LoRA adapter.")
    parser.add_argument(
        "--adapter-dir",
        default=os.getenv(
            "ADAPTER_DIR",
            "training/google_colab/llama-roadmap-artifacts/llama-3.1-8b-roadmap-lora",
        ),
    )
    parser.add_argument("--base-model", default=os.getenv("BASE_MODEL"))
    parser.add_argument(
        "--prompts-file",
        default=os.getenv("EVAL_PROMPTS_FILE", "training/google_colab/llama-roadmap-data/evaluation_prompts.jsonl"),
    )
    parser.add_argument(
        "--output-file",
        default=os.getenv(
            "EVAL_OUTPUT_FILE",
            "training/google_colab/llama-roadmap-artifacts/evaluation_generations.jsonl",
        ),
    )
    parser.add_argument("--max-prompts", type=int, default=None)
    parser.add_argument("--max-new-tokens", type=int, default=350)
    parser.add_argument("--temperature", type=float, default=0.0)
    parser.add_argument("--top-p", type=float, default=1.0)
    parser.add_argument("--no-4bit", action="store_true", help="Disable 4-bit loading.")
    parser.add_argument("--device-map", default="auto")
    return parser.parse_args()


def read_jsonl(path: str, max_records: int | None) -> list[dict]:
    records = []
    with open(path, "r", encoding="utf-8") as file:
        for line in file:
            if line.strip():
                records.append(json.loads(line))
            if max_records is not None and len(records) >= max_records:
                break
    return records


def format_prompt(record: dict) -> str:
    if record.get("input"):
        return ALPACA_WITH_INPUT.format(**record)
    return ALPACA_WITHOUT_INPUT.format(**record)


def load_model(args: argparse.Namespace):
    adapter_dir = Path(args.adapter_dir)
    peft_config = PeftConfig.from_pretrained(adapter_dir)
    base_model = args.base_model or peft_config.base_model_name_or_path
    hf_token = os.getenv("HF_TOKEN")

    tokenizer = AutoTokenizer.from_pretrained(adapter_dir, token=hf_token, use_fast=True)
    tokenizer.pad_token = tokenizer.pad_token or tokenizer.eos_token

    quantization_config = None
    if not args.no_4bit:
        quantization_config = BitsAndBytesConfig(
            load_in_4bit=True,
            bnb_4bit_quant_type="nf4",
            bnb_4bit_use_double_quant=True,
            bnb_4bit_compute_dtype=torch.float16,
        )

    model = AutoModelForCausalLM.from_pretrained(
        base_model,
        token=hf_token,
        device_map=args.device_map,
        quantization_config=quantization_config,
        torch_dtype=torch.float16 if torch.cuda.is_available() else torch.float32,
        low_cpu_mem_usage=True,
    )
    model = PeftModel.from_pretrained(model, adapter_dir)
    model.eval()
    return tokenizer, model, base_model


def generate_one(tokenizer, model, prompt: str, args: argparse.Namespace) -> str:
    inputs = tokenizer(prompt, return_tensors="pt")
    inputs = {key: value.to(model.device) for key, value in inputs.items()}
    do_sample = args.temperature > 0.0
    with torch.inference_mode():
        output_ids = model.generate(
            **inputs,
            max_new_tokens=args.max_new_tokens,
            do_sample=do_sample,
            temperature=args.temperature if do_sample else None,
            top_p=args.top_p if do_sample else None,
            pad_token_id=tokenizer.eos_token_id,
        )
    completion_ids = output_ids[0][inputs["input_ids"].shape[-1] :]
    return tokenizer.decode(completion_ids, skip_special_tokens=True).strip()


def main() -> None:
    args = parse_args()
    records = read_jsonl(args.prompts_file, args.max_prompts)
    output_path = Path(args.output_file)
    output_path.parent.mkdir(parents=True, exist_ok=True)

    tokenizer, model, base_model = load_model(args)
    started_at = time.time()

    with open(output_path, "w", encoding="utf-8") as output:
        for index, record in enumerate(records, start=1):
            prompt = format_prompt(record)
            response = generate_one(tokenizer, model, prompt, args)
            result = {
                "index": index,
                "category": record.get("category"),
                "instruction": record.get("instruction"),
                "input": record.get("input", ""),
                "expected_source": record.get("expected_source"),
                "response": response,
            }
            output.write(json.dumps(result, ensure_ascii=True) + "\n")
            output.flush()
            print(f"[{index}/{len(records)}] {record.get('category')} -> {len(response)} chars")

    elapsed_seconds = round(time.time() - started_at, 2)
    summary_path = output_path.with_suffix(".summary.md")
    summary_path.write_text(
        "\n".join(
            [
                "# Adapter Evaluation Run",
                "",
                f"- Adapter: `{args.adapter_dir}`",
                f"- Base model: `{base_model}`",
                f"- Prompts: `{args.prompts_file}`",
                f"- Output: `{output_path}`",
                f"- Records: {len(records)}",
                f"- Max new tokens: {args.max_new_tokens}",
                f"- Temperature: {args.temperature}",
                f"- Elapsed seconds: {elapsed_seconds}",
                "",
                "Review the JSONL generations for source grounding, role fit, realistic pacing, and refusal of guaranteed job outcomes.",
            ]
        ),
        encoding="utf-8",
    )
    print(f"Saved generations to {output_path}")
    print(f"Saved summary to {summary_path}")


if __name__ == "__main__":
    main()
