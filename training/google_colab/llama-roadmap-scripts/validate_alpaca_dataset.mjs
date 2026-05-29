import fs from "node:fs/promises";

const args = new Map();
for (let i = 2; i < process.argv.length; i += 2) {
  args.set(process.argv[i], process.argv[i + 1]);
}

const trainFile = args.get("--train") || "training/data/alpaca/train.jsonl";
const validationFile = args.get("--validation") || "training/data/alpaca/validation.jsonl";

async function readJsonl(file) {
  const text = await fs.readFile(file, "utf8");
  return text
    .trim()
    .split(/\r?\n/)
    .filter(Boolean)
    .map((line, index) => {
      try {
        return JSON.parse(line);
      } catch (error) {
        throw new Error(`${file}:${index + 1}: ${error.message}`);
      }
    });
}

function validateRows(name, rows) {
  const errors = [];
  const seen = new Set();
  let emptyInput = 0;
  let maxOutputWords = 0;
  let minOutputWords = Number.POSITIVE_INFINITY;

  rows.forEach((row, index) => {
    for (const field of ["instruction", "input", "output"]) {
      if (!(field in row)) {
        errors.push(`${name}:${index + 1}: missing ${field}`);
      }
    }
    if (!row.instruction || typeof row.instruction !== "string") {
      errors.push(`${name}:${index + 1}: invalid instruction`);
    }
    if (typeof row.input !== "string") {
      errors.push(`${name}:${index + 1}: input must be a string`);
    }
    if (!row.output || typeof row.output !== "string") {
      errors.push(`${name}:${index + 1}: invalid output`);
    }
    if (row.input === "") {
      emptyInput += 1;
    }
    const key = String(row.instruction || "").trim().toLowerCase();
    if (seen.has(key)) {
      errors.push(`${name}:${index + 1}: duplicate instruction`);
    }
    seen.add(key);
    const outputWords = String(row.output || "").split(/\s+/).filter(Boolean).length;
    maxOutputWords = Math.max(maxOutputWords, outputWords);
    minOutputWords = Math.min(minOutputWords, outputWords);
  });

  return {
    errors,
    stats: {
      records: rows.length,
      empty_input: emptyInput,
      empty_input_pct: Number(((emptyInput / rows.length) * 100).toFixed(1)),
      min_output_words: minOutputWords,
      max_output_words: maxOutputWords,
    },
  };
}

const train = await readJsonl(trainFile);
const validation = await readJsonl(validationFile);
const trainResult = validateRows("train", train);
const validationResult = validateRows("validation", validation);
const trainInstructions = new Set(train.map((row) => row.instruction.trim().toLowerCase()));
const overlap = validation
  .map((row) => row.instruction.trim().toLowerCase())
  .filter((instruction) => trainInstructions.has(instruction));

const errors = [...trainResult.errors, ...validationResult.errors];
if (overlap.length > 0) {
  errors.push(`train/validation overlap: ${overlap.length} instructions`);
}

const result = {
  status: errors.length === 0 ? "pass" : "fail",
  train: trainResult.stats,
  validation: validationResult.stats,
  errors,
};

console.log(JSON.stringify(result, null, 2));
if (errors.length > 0) {
  process.exitCode = 1;
}

