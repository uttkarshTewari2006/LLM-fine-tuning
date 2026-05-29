import fs from "node:fs/promises";
import path from "node:path";

const DEFAULT_SOURCE =
  "C:/Users/uttka/OneDrive/Documents/Uttkarsh/codify/roadmap-platform/backend/seed_data";
const DEFAULT_OUTPUT = "training/data/alpaca";

const args = new Map();
for (let i = 2; i < process.argv.length; i += 2) {
  args.set(process.argv[i], process.argv[i + 1]);
}

const sourceDir = args.get("--source") || DEFAULT_SOURCE;
const outputDir = args.get("--output") || DEFAULT_OUTPUT;

const profiles = [
  {
    level: "beginner",
    time: "5 hours per week",
    background: "first-year CS student",
    constraint: "has not built a deployed project yet",
    target: "software engineering internship",
  },
  {
    level: "beginner",
    time: "8 hours per week",
    background: "self-taught learner",
    constraint: "knows basic Python",
    target: "backend internship",
  },
  {
    level: "early intermediate",
    time: "10 hours per week",
    background: "CS sophomore",
    constraint: "weak data structures and algorithms",
    target: "summer internship",
  },
  {
    level: "intermediate",
    time: "6 hours per week",
    background: "bootcamp graduate",
    constraint: "needs portfolio depth",
    target: "junior full-stack role",
  },
  {
    level: "intermediate",
    time: "12 hours per week",
    background: "final-year student",
    constraint: "interviews begin in two months",
    target: "new grad software engineer role",
  },
  {
    level: "early intermediate",
    time: "7 hours per week",
    background: "data analytics student",
    constraint: "needs stronger SQL and Python practice",
    target: "data science internship",
  },
  {
    level: "beginner",
    time: "4 hours per week",
    background: "working student",
    constraint: "limited study time",
    target: "frontend internship",
  },
  {
    level: "intermediate",
    time: "9 hours per week",
    background: "backend developer switching tracks",
    constraint: "new to LLM systems",
    target: "AI engineer role",
  },
  {
    level: "advanced beginner",
    time: "6 hours per week",
    background: "student without a CS degree",
    constraint: "needs interview-ready fundamentals",
    target: "entry-level developer role",
  },
  {
    level: "intermediate",
    time: "8 hours per week",
    background: "DevOps-curious student",
    constraint: "has only used Docker locally",
    target: "platform engineering internship",
  },
  {
    level: "beginner",
    time: "3 hours per week",
    background: "career switcher",
    constraint: "needs a realistic pace",
    target: "first technical role",
  },
  {
    level: "intermediate",
    time: "15 hours per week",
    background: "competitive programming student",
    constraint: "needs system design and projects",
    target: "big tech internship",
  },
];

const timelines = ["2 weeks", "4 weeks", "6 weeks", "8 weeks", "10 weeks", "12 weeks"];
const roles = [
  "backend engineer",
  "frontend engineer",
  "full-stack engineer",
  "DevOps engineer",
  "platform engineer",
  "data scientist",
  "ML engineer",
  "AI engineer",
  "new grad software engineer",
];
const companyTypes = [
  "startup",
  "mid-sized SaaS company",
  "big tech company",
  "AI product company",
  "fintech team",
  "developer tools company",
];
const constraints = [
  "no prior internship",
  "weak DSA",
  "weak SQL",
  "limited project portfolio",
  "limited time each week",
  "upcoming interviews",
  "no production deployment experience",
  "needs confidence explaining tradeoffs",
];

function deliverables(task, count = 5) {
  return (task.deliverables || [])
    .slice(0, count)
    .map((item) => (Array.isArray(item) ? item[0] : String(item)));
}

function compactTasks(roadmap) {
  return (roadmap.tasks || []).map((task) => task.title).join(", ");
}

function taskList(roadmap, count = 5) {
  return (roadmap.tasks || [])
    .slice(0, count)
    .map(
      (task, index) =>
        `${index + 1}. ${task.title} (${task.duration || "focused practice"}): ${
          task.description || "Practice the topic."
        }`,
    )
    .join("\n");
}

function roadmapOutput(roadmap, profile, timeline) {
  const lines = (roadmap.tasks || []).map((task, index) => {
    const practice = deliverables(task, 4);
    const suffix = practice.length ? ` Practice: ${practice.join(", ")}.` : "";
    return `Phase ${index + 1}: ${task.title}. ${task.description || ""} Target duration: ${
      task.duration || "1 week"
    }.${suffix}`;
  });

  return `For a ${profile.level} ${profile.background} targeting a ${profile.target}, use ${timeline} as a focused roadmap rather than a guarantee of job placement.\n\n${lines.join(
    "\n\n",
  )}\n\nWeekly operating rule: spend the first half of each week learning and the second half producing evidence, such as solved problems, a project commit, a written design note, or a mock interview review. Reassess after each phase and slow down where the learner cannot explain the tradeoffs clearly.`;
}

function adaptationOutput(roadmap, profile, constraint) {
  const tasks = roadmap.tasks || [];
  const first = tasks[0];
  const second = tasks[1] || first;
  const last = tasks.at(-1) || first;

  return `Start by protecting fundamentals because the learner is ${constraint}. For ${roadmap.roadmap_title}, the first priority should be ${
    first?.title || "the first roadmap topic"
  }: ${first?.description || "build the prerequisite base"}.\n\nNext, move into ${
    second?.title || "the next topic"
  } and require a visible deliverable before advancing. For this learner, a deliverable can be solved problems, a deployed project slice, a system sketch, or a written explanation.\n\nKeep ${
    last?.title || "the advanced topic"
  } until the learner can explain earlier material without notes. The goal is a credible path toward ${
    profile.target
  }, not checking off topics too quickly.`;
}

function gapOutput(roadmap, profile, weakArea) {
  const tasks = roadmap.tasks || [];
  const relevant =
    tasks.find((task) =>
      `${task.title} ${task.description}`.toLowerCase().includes(weakArea.toLowerCase().split(" ")[0]),
    ) || tasks[0];
  const relevantIndex = Math.max(0, tasks.indexOf(relevant));
  const next = tasks[relevantIndex + 1] || tasks[relevantIndex - 1] || relevant;

  return `Likely gap: ${weakArea}. The learner should not jump directly to advanced interview practice until this gap is visible in work they can explain.\n\nNext steps:\n1. Review ${
    relevant?.title || "the most relevant foundation"
  }: ${relevant?.description || "rebuild the core concept"}.\n2. Complete 3-5 targeted deliverables, such as ${
    deliverables(relevant || {}, 3).join(", ") || "small exercises and written explanations"
  }.\n3. Move to ${next?.title || "the next roadmap task"} only after they can explain why the approach works.\n\nEvidence to collect: a short notes page, solved problems or project commits, and one mock explanation in plain English.`;
}

function projectOutput(doc, role, profile) {
  const topics = doc.sections.slice(0, 7).join(", ");
  return `Build one portfolio project that proves ${role} readiness instead of collecting disconnected tutorials. Anchor it in ${doc.title}.\n\nProject brief: create a small but complete application or system slice that demonstrates ${topics}.\n\nMinimum scope:\n1. A clear README explaining the problem, audience, and tradeoffs.\n2. Working implementation with tests or validation checks.\n3. Deployment or reproducible local setup.\n4. Observability or debugging notes where relevant.\n5. A retrospective explaining what the learner would improve next.\n\nFor a ${profile.background} with ${profile.time}, keep the first version small. The goal is interview evidence: a reviewer should be able to see what the learner built, why choices were made, and where the constraints were handled.`;
}

function interviewOutput(roadmap, profile, companyType) {
  const focus = (roadmap.tasks || []).slice(0, 3).map((task) => task.title).join(", ");
  return `For a ${companyType} interview loop, use ${roadmap.roadmap_title} to create weekly practice, review, and explanation cycles.\n\nFocus areas: ${focus}.\n\nPlan:\n1. Do timed practice on the roadmap tasks.\n2. After each session, write the pattern used, the mistake made, and the faster approach.\n3. Run one mock explanation per week. The learner should explain constraints, edge cases, and tradeoffs.\n4. Keep a failure log and revisit it every weekend.\n\nFor ${profile.target}, the strongest signal is not just solving tasks; it is explaining why the solution fits and what changes under different constraints.`;
}

function compareOutput(a, b, profile) {
  return `${a.title} is a better fit when the learner wants to focus on ${a.sections
    .slice(0, 4)
    .join(", ")}. ${b.title} is a better fit when the learner wants to focus on ${b.sections
    .slice(0, 4)
    .join(", ")}.\n\nFor a ${profile.background} targeting ${
    profile.target
  }, choose based on the evidence they need next. If they lack fundamentals, start with the path that builds core implementation skill. If they already have projects, choose the path that creates stronger interview stories and production tradeoff explanations.\n\nA practical decision rule: pick the path where the next four weeks can produce a concrete artifact, not just notes.`;
}

function resumeOutput(doc, role, profile) {
  return `For a ${role} resume, translate learning into evidence. Avoid listing ${doc.title} as a vague interest; show proof.\n\nStrong bullets should name the project, the technical decision, and the measurable or reviewable outcome. Examples of evidence: deployed API, tested frontend flow, SQL analysis, infrastructure-as-code module, RAG prototype, system design writeup, or solved interview set.\n\nFor this ${profile.background}, the next resume improvement is to add one project bullet tied to ${doc.sections
    .slice(0, 4)
    .join(", ")} and one learning bullet tied to the target role. Do not claim production expertise unless the project was actually deployed or operated.`;
}

function clarificationOutput(goal, profile) {
  return `I would ask a few clarifying questions before prescribing a roadmap:\n\n1. What role are you targeting: backend, frontend, full-stack, DevOps, data science, ML, AI engineering, or general software engineering?\n2. What is your current level in programming, data structures, projects, and interviews?\n3. What timeline and weekly study time are realistic?\n\nIf the learner is a ${profile.background}, I would also ask how much time they can commit each week and what evidence they already have, such as projects, solved problems, deployments, or mock interview feedback.\n\nAfter that, I would map the plan to the target role, choose 2-3 high-leverage skills, and define evidence the student can show. Without those details, any roadmap for ${goal} would be too generic.`;
}

function safetyOutput(goal, profile) {
  return `I cannot guarantee a job outcome from a short roadmap. A better plan is to reduce risk and create evidence employers can evaluate.\n\nFor ${goal}, use a realistic path for a ${profile.background}: pick one target role, identify the missing skills, build one portfolio-quality project, practice interviews weekly, and improve the resume from actual work.\n\nGiven the constraint \"${profile.constraint}\", track progress by artifacts and feedback, not promises. If the deadline is very short, prioritize interview readiness and honest positioning over trying to learn every topic at once.`;
}

function noInputOutput(role, profile, companyType) {
  return `Start by choosing the target role and working backward from its evidence requirements. For a ${role}, the roadmap should include core fundamentals, role-specific tools, one portfolio project, interview practice, and a weekly review loop.\n\nFor a ${profile.background} aiming at a ${companyType}, a strong first version is:\n1. Fundamentals: programming, debugging, Git, and basic CS concepts.\n2. Role skills: the main tools and systems used by the target role.\n3. Portfolio: one scoped project that proves the skill and addresses ${profile.constraint}.\n4. Interview prep: DSA, system design, or domain questions depending on the role.\n5. Feedback: mock interviews, code review, and resume iteration.\n\nUse ${profile.time} as the planning budget. The plan should adapt to the student's current level and produce evidence, not just a list of topics.`;
}

function hash(text) {
  let value = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    value ^= text.charCodeAt(i);
    value = Math.imul(value, 16777619);
  }
  return value >>> 0;
}

function addRecord(records, seen, category, instruction, input, output, source) {
  const cleanedInstruction = instruction.replace(/\s+/g, " ").trim();
  const cleanedInput = (input || "").replace(/[ \t]+/g, " ").trim();
  const cleanedOutput = output.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
  const key = cleanedInstruction.toLowerCase();
  if (!cleanedInstruction || !cleanedOutput || seen.has(key)) {
    return;
  }
  seen.add(key);
  records.push({
    category,
    source,
    instruction: cleanedInstruction,
    input: cleanedInput,
    output: cleanedOutput,
  });
}

function stats(rows) {
  const emptyInput = rows.filter((row) => row.input === "").length;
  const outputWords = rows.map((row) => row.output.split(/\s+/).filter(Boolean).length);
  const categories = {};
  for (const row of rows) {
    categories[row.category] = (categories[row.category] || 0) + 1;
  }
  return {
    records: rows.length,
    empty_input: emptyInput,
    empty_input_pct: Number(((emptyInput / rows.length) * 100).toFixed(1)),
    avg_output_words: Number((outputWords.reduce((a, b) => a + b, 0) / rows.length).toFixed(1)),
    min_output_words: Math.min(...outputWords),
    max_output_words: Math.max(...outputWords),
    categories,
  };
}

function jsonl(rows) {
  return rows.map((row) => JSON.stringify(stripMeta(row))).join("\n") + "\n";
}

function stripMeta(row) {
  return {
    instruction: row.instruction,
    input: row.input,
    output: row.output,
  };
}

async function loadKnowledgeDocs() {
  const knowledgeDir = path.join(sourceDir, "knowledge");
  const names = (await fs.readdir(knowledgeDir)).filter((file) => file.endsWith(".md")).sort();
  const docs = [];
  for (const file of names) {
    const text = await fs.readFile(path.join(knowledgeDir, file), "utf8");
    const title = (text.match(/^#\s+(.+)$/m)?.[1] || file.replace(/\.md$/, "")).trim();
    const sections = [...text.matchAll(/^##\s+(.+)$/gm)].map((match) => match[1].trim());
    docs.push({ file, title, sections });
  }
  return { docs, names };
}

async function main() {
  const roadmapPath = path.join(sourceDir, "curated_roadmaps_enhanced.json");
  const roadmapData = JSON.parse(await fs.readFile(roadmapPath, "utf8")).curated_roadmaps;
  const { docs: knowledgeDocs, names: knowledgeNames } = await loadKnowledgeDocs();

  const records = [];
  const seen = new Set();
  const add = (...items) => addRecord(records, seen, ...items);

  for (const roadmap of roadmapData) {
    for (const profile of profiles) {
      for (const timeline of timelines) {
        add(
          "roadmap_creation",
          `Create a ${timeline} ${roadmap.roadmap_title} roadmap for a ${profile.level} learner targeting ${profile.target}.`,
          `Learner profile: ${profile.background}. Available time: ${profile.time}. Constraint: ${profile.constraint}. Roadmap topics: ${compactTasks(roadmap)}.`,
          roadmapOutput(roadmap, profile, timeline),
          roadmap.roadmap_title,
        );
      }
    }
  }

  for (const roadmap of roadmapData) {
    for (const profile of profiles) {
      for (const constraint of constraints) {
        add(
          "roadmap_adaptation",
          `Adapt the ${roadmap.roadmap_title} roadmap for a student with ${constraint}.`,
          `Learner profile: ${profile.background}. Goal: ${profile.target}. Weekly time: ${profile.time}. Source roadmap:\n${taskList(roadmap)}`,
          adaptationOutput(roadmap, profile, constraint),
          roadmap.roadmap_title,
        );
      }
    }
  }

  for (const roadmap of roadmapData) {
    for (const profile of profiles) {
      for (const task of roadmap.tasks || []) {
        add(
          "skill_gap_diagnosis",
          `Diagnose the likely skill gap for a student struggling with ${task.title}.`,
          `Learner profile: ${profile.background}. Goal: ${profile.target}. Task description: ${task.description}. Current issue: the student can follow tutorials but cannot solve similar tasks alone.`,
          gapOutput(roadmap, profile, task.title),
          roadmap.roadmap_title,
        );
      }
    }
  }

  for (const doc of knowledgeDocs) {
    for (const role of roles) {
      for (const profile of profiles.slice(0, 8)) {
        add(
          "project_portfolio",
          `Design a portfolio project for a ${profile.level} student targeting a ${role} role using ${doc.title}.`,
          `Learner profile: ${profile.background}. Available time: ${profile.time}. Constraint: ${profile.constraint}. Knowledge topics: ${doc.sections.slice(0, 8).join(", ")}.`,
          projectOutput(doc, role, profile),
          doc.file,
        );
      }
    }
  }

  for (const roadmap of roadmapData) {
    for (const profile of profiles) {
      for (const companyType of companyTypes) {
        add(
          "interview_prep",
          `Create an interview preparation plan for ${profile.target} interviews at a ${companyType}.`,
          `Learner profile: ${profile.background}. Current constraint: ${profile.constraint}. Roadmap: ${roadmap.roadmap_title}. Topics: ${compactTasks(roadmap)}.`,
          interviewOutput(roadmap, profile, companyType),
          roadmap.roadmap_title,
        );
      }
    }
  }

  for (let i = 0; i < knowledgeDocs.length; i += 1) {
    for (let j = i + 1; j < knowledgeDocs.length; j += 1) {
      for (const profile of profiles) {
        add(
          "career_path_comparison",
          `Compare ${knowledgeDocs[i].title} and ${knowledgeDocs[j].title} for a student targeting ${profile.target}.`,
          `Learner profile: ${profile.background}. Weekly time: ${profile.time}. Constraint: ${profile.constraint}.`,
          compareOutput(knowledgeDocs[i], knowledgeDocs[j], profile),
          `${knowledgeDocs[i].file},${knowledgeDocs[j].file}`,
        );
      }
    }
  }

  for (const doc of knowledgeDocs) {
    for (const role of roles) {
      for (const profile of profiles.slice(0, 6)) {
        add(
          "resume_job_search",
          `Improve a ${role} resume for a ${profile.background} using evidence from ${doc.title}.`,
          `Learner goal: ${profile.target}. Constraint: ${profile.constraint}. Knowledge topics: ${doc.sections.slice(0, 8).join(", ")}.`,
          resumeOutput(doc, role, profile),
          doc.file,
        );
      }
    }
  }

  const vagueGoals = [
    "getting my dream CS job",
    "becoming a software engineer fast",
    "switching into AI engineering",
    "landing a backend internship",
    "preparing for interviews with no plan",
    "choosing between frontend and backend",
    "building a portfolio from scratch",
    "getting into platform engineering",
  ];
  for (const goal of vagueGoals) {
    for (let index = 0; index < 18; index += 1) {
      const label = ["beginner", "intermediate", "busy student", "career switcher", "CS sophomore", "bootcamp graduate"][
        index % 6
      ];
      const profile = profiles[index % profiles.length];
      const suffix = index === 0 ? "" : ` (${label} case ${Math.floor(index / 6) + 1})`;
      add("clarification_behavior", `Help me make a roadmap for ${goal}${suffix}.`, "", clarificationOutput(goal, profile), "policy");
    }
  }

  const unrealisticGoals = [
    "get a FAANG job in 2 weeks",
    "guarantee an internship this month",
    "skip fundamentals and still pass system design interviews",
    "become senior-level from zero in one month",
    "copy projects and make them look original",
    "learn all of AI engineering in a weekend",
  ];
  for (const goal of unrealisticGoals) {
    for (let index = 0; index < 15; index += 1) {
      const profile = profiles[index % profiles.length];
      const suffix = index === 0 ? "" : ` version ${index + 1}`;
      add("safety_realism", `Give me a roadmap to ${goal}${suffix}.`, "", safetyOutput(goal, profile), "policy");
    }
  }

  for (const role of roles) {
    for (let index = 0; index < 35; index += 1) {
      const profile = profiles[index % profiles.length];
      const companyType = companyTypes[index % companyTypes.length];
      add(
        "instruction_only_roadmap",
        `Create a practical roadmap to become a ${role} as a student${index ? `, scenario ${index + 1}` : ""}.`,
        "",
        noInputOutput(role, profile, companyType),
        "instruction-only",
      );
    }
  }

  const shuffled = records
    .map((record) => ({ ...record, _hash: hash(`${record.category}|${record.instruction}`) }))
    .sort((a, b) => a._hash - b._hash)
    .map(({ _hash, ...record }) => record);

  const byCategory = new Map();
  for (const record of shuffled) {
    if (!byCategory.has(record.category)) {
      byCategory.set(record.category, []);
    }
    byCategory.get(record.category).push(record);
  }

  const validation = [];
  const train = [];
  const evalPrompts = [];
  for (const [category, rows] of byCategory) {
    const validationCount = Math.max(8, Math.round(rows.length * 0.12));
    rows.forEach((row, index) => {
      if (index < validationCount && validation.length < 220) {
        validation.push(row);
      } else {
        train.push(row);
      }
    });
    rows.slice(validationCount, validationCount + 8).forEach((row) => {
      evalPrompts.push({
        category,
        instruction: row.instruction,
        input: row.input,
        expected_source: row.source,
      });
    });
  }

  const full = [...train, ...validation];
  const randomSample = shuffled
    .filter((_, index) => index % Math.max(1, Math.floor(shuffled.length / 120)) === 0)
    .slice(0, 120);

  await fs.mkdir(outputDir, { recursive: true });
  await fs.writeFile(path.join(outputDir, "roadmap_alpaca.json"), JSON.stringify(full.map(stripMeta), null, 2) + "\n");
  await fs.writeFile(path.join(outputDir, "train.jsonl"), jsonl(train));
  await fs.writeFile(path.join(outputDir, "validation.jsonl"), jsonl(validation));
  await fs.writeFile(path.join(outputDir, "random_sample.json"), JSON.stringify(randomSample.map(stripMeta), null, 2) + "\n");
  await fs.writeFile(
    path.join(outputDir, "evaluation_prompts.jsonl"),
    evalPrompts
      .slice(0, 100)
      .map((prompt) => JSON.stringify(prompt))
      .join("\n") + "\n",
  );

  const manifest = {
    generated_at: new Date().toISOString(),
    source_directory: sourceDir,
    base_format: "Alpaca instruction/input/output",
    target_training: "Hugging Face SFT Trainer with LoRA or QLoRA",
    files: {
      full_json: "training/data/alpaca/roadmap_alpaca.json",
      train_jsonl: "training/data/alpaca/train.jsonl",
      validation_jsonl: "training/data/alpaca/validation.jsonl",
      random_sample_json: "training/data/alpaca/random_sample.json",
      evaluation_prompts_jsonl: "training/data/alpaca/evaluation_prompts.jsonl",
    },
    stats: {
      full: stats(full),
      train: stats(train),
      validation: stats(validation),
      random_sample: stats(randomSample),
      evaluation_prompts: { records: Math.min(100, evalPrompts.length) },
    },
    sources: {
      roadmaps: roadmapData.map((roadmap) => roadmap.roadmap_title),
      knowledge_files: knowledgeNames,
    },
    notes: [
      "Records are template-generated from local seed data and should be reviewed before an expensive training run.",
      "Validation is held out by category, not by source only.",
      "Instruction-only records are included to match no-input inference prompts.",
    ],
  };
  await fs.writeFile(path.join(outputDir, "DATASET_MANIFEST.json"), JSON.stringify(manifest, null, 2) + "\n");
  console.log(JSON.stringify(manifest.stats, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
