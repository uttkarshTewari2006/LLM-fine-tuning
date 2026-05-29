# Dataset Evaluation for CS Career Coach Fine-Tuning

## Scope

Evaluated files:

- `alpaca/roadmap_alpaca.sample.json`
- `alpaca/train.sample.jsonl`
- `alpaca/validation.sample.jsonl`

No file named `random_sample` exists right now. `roadmap_alpaca.sample.json` is the current random/sample-style artifact.

Training target:

- Hugging Face SFT Trainer
- LoRA or QLoRA
- Base model: `meta-llama/Llama-3.1-8B-Instruct`
- Product goal: CS career coach that helps students plan roadmaps toward dream jobs

## Summary Judgment

Previous sample quality: useful as a format smoke test, not sufficient as a fine-tuning dataset.

The sample files are valid Alpaca-style records and are suitable for testing the loader, prompt formatter, tokenization, SFT Trainer setup, and QLoRA cloud notebook flow. They are not large or diverse enough to train a model into a reliable CS career coach.

Current generated dataset quality: ready for a first QLoRA/SFT training experiment, with review recommended before spending on a larger cloud run.

The full generated artifacts now expand the sample into career-coaching categories, no-input inference-style prompts, held-out validation, and a separate random sample for human inspection.

## Structural Quality

Good:

- All records parse as JSON or JSONL.
- Every record has `instruction`, `input`, and `output`.
- No duplicate instructions were found.
- The train/validation split has no instruction overlap.
- The JSON sample and JSONL split contain the same 10 examples.

Measured counts:

| File | Records | Duplicate Instructions | Invalid Records | Empty Input Records |
| --- | ---: | ---: | ---: | ---: |
| `roadmap_alpaca.sample.json` | 10 | 0 | 0 | 0 |
| `train.sample.jsonl` | 8 | 0 | 0 | 0 |
| `validation.sample.jsonl` | 2 | 0 | 0 | 0 |
| `train.jsonl` | 1,637 | 0 | 0 | 487 |
| `validation.jsonl` | 220 | 0 | 0 | 62 |
| `random_sample.json` | 120 | 0 | 0 | 30 |

Risk:

- All records have non-empty `input`, but Alpaca-style instruction tuning should also include no-input examples because real inference often starts from only the user's instruction.
- The validation set has only 2 examples, so validation loss will be noisy and not meaningful.

## Content Quality

Good:

- Outputs are grounded in the available seed data.
- The examples cover roadmap generation, explanation, task breakdown, and topic comparison.
- The style is clear and practical, which matches a coaching product better than dense textbook prose.
- The dataset includes several useful CS tracks: backend, DevOps, system design, AI/RAG, ML system design, data science, and interview prep.

Gaps:

- The data is roadmap-heavy and does not yet cover enough career coaching behavior.
- There are no resume, portfolio, networking, internship, job search, interview scheduling, behavioral interview, or project-scoping examples.
- There are no student-state examples such as beginner anxiety, lack of time, switching majors, returning learner, bootcamp student, international student, or failed interview recovery.
- There are no examples that ask clarifying questions before creating a roadmap.
- There are no examples that refuse unsafe or unrealistic requests, such as "guarantee me a job in 2 weeks."
- There are no examples that adapt roadmaps based on constraints like 5 hours/week, no degree, weak math, weak DSA, or target company type.
- There are no multi-turn examples. SFT can still work single-turn, but a coach product benefits from dialogue patterns.

## Fit for QLoRA + Hugging Face SFT

Fit as a smoke test: strong.

These files can verify:

- `datasets.load_dataset("json", ...)`
- Alpaca prompt formatting
- tokenizer behavior
- max sequence length
- data collator setup
- LoRA target module setup
- QLoRA 4-bit loading
- trainer run loop
- checkpoint writing

Fit as real training data: acceptable for a first experiment.

The original sample was too small to meaningfully alter model behavior. The generated dataset is now large enough for a first QLoRA run aimed at style and task adaptation, especially roadmap creation, student constraints, career path comparison, resume/portfolio framing, clarification behavior, and realistic job-outcome boundaries.

Remaining risk:

- The records are template-generated from limited seed data, so a human review pass over `random_sample.json` is still important.
- Some outputs are intentionally similar because they teach stable coaching patterns. That is acceptable for a first pass, but future iterations should add more human-written examples and real student queries.
- This dataset should not be treated as proof that the model can answer every CS career question. It is a targeted adaptation set for roadmap coaching.

## Evaluation Rubric

Use this rubric for each generated example before adding it to the real train or validation set.

| Criterion | Target | Current Sample |
| --- | --- | --- |
| Format validity | JSON/JSONL parses, required fields present | Pass |
| Grounding | Output supported by seed data | Mostly pass |
| Career-coach usefulness | Helps a student make a decision or plan | Partial |
| Personalization | Uses learner context, goals, and constraints | Partial |
| Coverage | Covers roles, levels, job outcomes, and CS tracks | Weak |
| Validation value | Held-out examples measure real target behavior | Weak |
| SFT suitability | Clear prompt-response mapping | Pass |
| Risk control | Avoids guarantees, hallucinated sources, and fake certainty | Partial |

## Recommended Dataset Targets

Before a stronger production run, target:

- 1,000-3,000 examples for a first useful QLoRA experiment.
- 100-300 validation examples held out by task type and source roadmap.
- 50-100 fixed evaluation prompts for manual and automated review.

Current status:

- 1,637 train examples
- 220 validation examples
- 80 fixed evaluation prompts
- 120 random sample examples

Recommended mix:

| Category | Share |
| --- | ---: |
| Roadmap creation and adaptation | 30% |
| Skill-gap diagnosis | 15% |
| Project and portfolio planning | 15% |
| Interview prep plans | 15% |
| Career path comparison | 10% |
| Resume/job-search guidance | 10% |
| Safety, uncertainty, and clarification behavior | 5% |

Include both:

- instruction-only examples with empty `input`,
- instruction-plus-context examples with learner profile, goal, timeline, and constraints.

## Validation Split Guidance

The validation set should not be a random leftover only. It should deliberately include:

- one or more examples from every major coaching task type,
- no duplicated or near-duplicated train instructions,
- realistic learner constraints,
- some no-input inference-style prompts,
- some examples that require asking a clarifying question,
- and some examples that test whether the model avoids overpromising job outcomes.

## Next Quality Improvements

1. Expand the generated dataset beyond roadmap summarization into actual career coaching decisions.
2. Add empty-input instruction examples because the serving flow may receive only user instructions.
3. Add examples for target roles: backend engineer, frontend engineer, full-stack engineer, DevOps/platform engineer, data scientist, ML engineer, AI engineer, and system design interview prep.
4. Add learner profiles with constraints: time budget, current skill, degree status, project history, interview timeline, and target companies.
5. Add examples where the correct answer is to ask 1-3 clarifying questions before prescribing a plan.
6. Add a separate evaluation prompt set that is never trained on.
7. Validate token lengths before QLoRA training so long roadmap answers do not get truncated silently.
