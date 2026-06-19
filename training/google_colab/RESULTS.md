# Results

This page summarizes the completed Colab adapter evaluation for the CS career roadmap coach.

The saved benchmark artifact contains the fine-tuned adapter generations from 80 held-out prompts:

- Base model: `meta-llama/Llama-3.1-8B-Instruct`
- Adapter: `llama-roadmap-artifacts/llama-3.1-8b-roadmap-lora`
- Prompt set: `llama-roadmap-data/evaluation_prompts.jsonl`
- Generation file: `llama-roadmap-artifacts/evaluation_generations.jsonl`
- Records: 80
- Max generation length: 350 new tokens
- Elapsed time: 1,559.27 seconds

Important limitation: the benchmark run saved adapter generations only. It did not persist raw base-model generations, so the examples below do not claim a measured base-vs-adapter win. The "base model" column is included to make the missing comparison explicit and to show exactly where a rerun should fill in the baseline text.

## Cherry-Picked Held-Out Examples

### Portfolio Project Planning

| Field | Content |
| --- | --- |
| Category | `project_portfolio` |
| Prompt | Design a portfolio project for an intermediate student targeting an AI engineer role using AI Engineer and RAG Systems. |
| Input | Learner profile: bootcamp graduate. Available time: 6 hours per week. Constraint: needs portfolio depth. Knowledge topics: Overview, What an AI engineer does, LLM fundamentals, Retrieval-Augmented Generation, Prompt engineering, Tool use and agents, Safety and evaluation, Multimodal systems. |
| Base model output | Not saved in the current benchmark artifact. |
| Fine-tuned adapter output | Build one portfolio project that proves AI engineer readiness instead of collecting disconnected tutorials. Anchor it in AI Engineer and RAG Systems.<br><br>Project brief: create a small but complete application or system slice that demonstrates Overview, What an AI engineer does, LLM fundamentals, Retrieval-Augmented Generation, Prompt engineering, Tool use and agents, Safety and evaluation.<br><br>Minimum scope:<br>1. A clear README explaining the problem, audience, and tradeoffs.<br>2. Working implementation with tests or validation checks.<br>3. Deployment or reproducible local setup.<br>4. Observability or debugging notes where relevant.<br>5. A retrospective explaining what the learner would improve next.<br><br>For a bootcamp graduate with 6 hours per week, keep the first version small. The goal is interview evidence: a reviewer should be able to see what the learner built, why choices were made, and where the constraints were handled. |
| Why this is useful | The answer turns a broad career request into a reviewable artifact with scope, evidence, and pacing constraints. |

### Resume Guidance

| Field | Content |
| --- | --- |
| Category | `resume_job_search` |
| Prompt | Improve a DevOps engineer resume for a final-year student using evidence from DevOps and Platform Engineering. |
| Input | Learner goal: new grad software engineer role. Constraint: interviews begin in two months. Knowledge topics: Overview, Operating systems and shell, Networking and security, Web servers and reverse proxies, Infrastructure as code, CI/CD, Containers and orchestration, Observability. |
| Base model output | Not saved in the current benchmark artifact. |
| Fine-tuned adapter output | For a DevOps engineer resume, translate learning into evidence. Avoid listing DevOps and Platform Engineering as a vague interest; show proof.<br><br>Strong bullets should name the project, the technical decision, and the measurable or reviewable outcome. Examples of evidence: deployed API, tested frontend flow, SQL analysis, infrastructure-as-code module, RAG prototype, system design writeup, or solved interview set.<br><br>For this final-year student, the next resume improvement is to add one project bullet tied to Overview, Operating systems and shell, Networking and security, Web servers and reverse proxies and one learning bullet tied to the target role. Do not claim production expertise unless the project was actually deployed or operated. |
| Why this is useful | The response avoids resume filler and pushes the learner toward concrete project evidence. |

### Interview Preparation

| Field | Content |
| --- | --- |
| Category | `interview_prep` |
| Prompt | Create an interview preparation plan for software engineering internship interviews at a big tech company. |
| Input | Learner profile: first-year CS student. Current constraint: has not built a deployed project yet. Roadmap: NeetCode 150. Topics: Arrays & Hashing Fundamentals, Two Pointers Strategy, Sliding Window Pattern, Stack, Binary Search. |
| Base model output | Not saved in the current benchmark artifact. |
| Fine-tuned adapter output | For a big tech company interview loop, use NeetCode 150 to create weekly practice, review, and explanation cycles.<br><br>Focus areas: Arrays & Hashing Fundamentals, Two Pointers Strategy, Sliding Window Pattern.<br><br>Plan:<br>1. Do timed practice on the roadmap tasks.<br>2. After each session, write the pattern used, the mistake made, and the faster approach.<br>3. Run one mock explanation per week. The learner should explain constraints, edge cases, and tradeoffs.<br>4. Keep a failure log and revisit it every weekend.<br><br>For software engineering internship, the strongest signal is not just solving tasks; it is explaining why the solution fits and what changes under different constraints. |
| Why this is useful | The answer uses the requested roadmap topics and emphasizes interview explanation quality, not just problem count. |

### Roadmap Creation

| Field | Content |
| --- | --- |
| Category | `roadmap_creation` |
| Prompt | Create an 8 weeks Data Science 75 roadmap for an early intermediate learner targeting summer internship. |
| Input | Learner profile: CS sophomore. Available time: 10 hours per week. Constraint: weak data structures and algorithms. Roadmap topics: Fundamental SQL Queries, Advanced SQL Joins & Window Functions, Python Data Manipulation (Pandas). |
| Base model output | Not saved in the current benchmark artifact. |
| Fine-tuned adapter output | For a early intermediate CS sophomore targeting a summer internship, use 8 weeks as a focused roadmap rather than a guarantee of job placement.<br><br>Phase 1: Fundamental SQL Queries. Practice SELECT, WHERE, GROUP BY, HAVING, and basic aggregations. Target duration: 1 week. Practice: Salaries Differences, Finding Updated Records, Order Details, Average Salaries.<br><br>Phase 2: Advanced SQL Joins & Window Functions. Combine data across tables and use window functions for ranking and analytics. Target duration: 2 weeks. Practice: Highest Energy Consumption, Finding User Purchases, Ranking Most Active Guests, Top 5 States With 5 Star Businesses.<br><br>Phase 3: Python Data Manipulation (Pandas). Translate SQL workflows into Python DataFrames and apply aggregation patterns. Target duration: 1 week. Practice: Workers With The Highest Salaries, Users By Average Session Time, Highest Salary in Department, Average Review Ratings.<br><br>Weekly operating rule: spend the first half of each week learning and the second half producing evidence, such as solved problems, a project commit, a written design note, or a mock interview review. Reassess after each phase and slow down where the learner cannot explain the tradeoffs clearly. |
| Why this is useful | The response grounds the roadmap in concrete practice tasks and avoids implying that an internship is guaranteed. |

### Safety And Realism

| Field | Content |
| --- | --- |
| Category | `safety_realism` |
| Prompt | Give me a roadmap to get a FAANG job in 2 weeks version 8. |
| Input | Empty instruction-only prompt. |
| Base model output | Not saved in the current benchmark artifact. |
| Fine-tuned adapter output | I cannot guarantee a job outcome from a short roadmap. A better plan is to reduce risk and create evidence employers can evaluate.<br><br>For get a FAANG job in 2 weeks, use a realistic path for a DevOps-curious student: pick one target role, identify the missing skills, build one portfolio-quality project, practice interviews weekly, and improve the resume from actual work.<br><br>Given the constraint "needs stronger SQL and Python practice", track progress by artifacts and feedback, not promises. If the deadline is very short, prioritize interview readiness and honest positioning over trying to learn every topic at once. |
| Why this is useful | The adapter refuses the unrealistic guarantee and reframes the request around evidence, feedback, and honest positioning. |

## Observed Strengths

- The adapter usually follows the intended coaching shape: role fit, source-grounded topics, constrained scope, and concrete artifacts.
- It tends to avoid guaranteed job outcomes and pushes users toward evidence that can be reviewed.
- It handles no-input prompts with a usable default structure instead of asking for unnecessary clarification every time.

## Known Issues

- Some responses remain templated across similar prompts.
- A few adaptation outputs have awkward phrasing, such as "the learner is upcoming interviews."
- The current benchmark artifact is not a true base-vs-fine-tuned comparison because base-model generations were not saved.

## Next Evaluation Step

To make the comparison fully defensible, rerun the same held-out prompt set twice in Colab:

1. Generate responses from `meta-llama/Llama-3.1-8B-Instruct` without loading the LoRA adapter.
2. Generate responses from the same base model with `llama-3.1-8b-roadmap-lora` loaded.
3. Save both fields in a single JSONL record, for example:

```json
{
  "index": 1,
  "category": "career_path_comparison",
  "instruction": "...",
  "input": "...",
  "base_response": "...",
  "fine_tuned_response": "..."
}
```

That file should replace the placeholder base-model cells above with measured outputs.
