# Running an always-on assistant on one 16 GB GPU

*Personal assistant · Build note · 2 December 2026*

I wanted an assistant that is there all day. It answers me on Discord, reads my notes, tracks projects and deadlines, watches my repos, and summarizes the video links I save.

I have one computer. Its RTX 4070 Ti SUPER with 16 GB also runs my games, OBS, and Premiere, and some of what the assistant reads should never leave the machine. So the local model has to step aside when I need the card, something else has to answer while it is gone, and private text has to stay local whichever model is answering.

## Fitting a 27B model on a 16 GB card

The local model is a fine-tuned Qwen 27B in a low-bit build of about 12 GB. Most of the work was making it live on a card that has other jobs.

A 48k-token context is the ceiling here. Past it, part of the model spills into system memory. In one sweep, a larger batch size cut speed to under a third. The best draft-token setting changed when I changed the build.

Heavy work runs at night. When I am away from the desk, it catches up every two hours.

## Code decides who answers

```mermaid
flowchart LR
  I["Message or scheduled job"] --> R["Rules in code"]
  R -->|"away, GPU free"| L["Local model"]
  R -->|"at the desk, or GPU busy"| D["DeepSeek"]
  L --> K["Claude checks anything that gets published"]
  D --> K
  K --> F["Markdown and JSON files under git"]
```

*If one model cannot answer, the other one does.*

Routing is a set of rules in code. If there has been no keyboard or mouse input for 10 minutes, I am away and the local model goes first. At the desk, a cheap hosted model, DeepSeek, goes first. A game, a stream, or an edit blocks the local model.

Privacy is handled in the same place. Some folders are never sent to a hosted model. A reply that came from a screenshot is swapped for a fixed placeholder before a hosted model sees the conversation. Both rules run in code before the prompt is built, so they hold whichever model is on duty.

## Models write, code publishes

A script gathers the facts. A model picks or writes. Code builds the result from the gathered data, and Claude checks it before anything is published.

The first two drafts of a nightly project summary were rejected for wrong date arithmetic, so the script now does the date math and the model does none. When I ran ten of my own tasks against four models, three made the same mistake: they read an example inside an HTML comment as real data. Comments are now stripped before any model reads a file.

## It trains on its own mistakes

```mermaid
flowchart LR
  W["I say an answer was wrong"] --> T["Test: my question, plus rewordings it never saw"]
  T --> E["Run every test, keep the failing answers and why they failed"]
  E --> D["A model drafts three rival lessons"]
  D --> C["Claude checks each one against the evidence"]
  C --> M["Try each draft on the failing tests"]
  M --> S["Best draft takes the whole test set"]
  S -->|"score held, nothing slipped"| K["Saved, one git commit"]
  S -->|"still failing"| D
  S -->|"something slipped"| U["Draft dropped"]
```

*The loop is an optimizer. The thing it updates is a text file the assistant reads before every answer.*

A correction is a training example: my question, the wrong answer, and what was right. Code turns it into a test and adds rewordings of the question. The lesson is written from my wording and scored on the rewordings too, so a lesson that only memorizes one sentence does not pass.

Every night the assistant takes the whole test set. Each failing answer goes back to the model that writes lessons, with what the assistant said and the grader's reason. That model works from the failure, the same way [GEPA](https://arxiv.org/abs/2507.19457) reflects on traces to improve a prompt. It writes three rival lessons. Claude approves each one against the evidence, the drafts compete on the failing tests, and the best one takes the whole set.

A draft is saved only if the total score holds and no test that passed before slips. Drafts are tested in place of the saved lessons, so a bad one is never live. If a test still fails, the loop goes around once more and the stronger model writes. A kept change is one git commit, so every change in behavior has a history I can read and revert.

Each lesson carries a record of the tests it fixed. Once a week the loop takes every lesson out in turn and reruns the tests, which shows the lessons nothing depends on.

The lessons file has no fixed size limit. When it passes a small share of the local context, those are the first to be merged.

The tests run in a check mode. Lookups work, nothing that changes a file runs, and the conversation is not kept.

Everything lives in Markdown and JSON files under git. There is no database and no vector store.

## Where this fits

More companies are moving to models they host and tune themselves.

Making a self-hosted model dependable takes the layer I built here: routing in code, a privacy boundary before the prompt, output that is checked before it ships, corrections that become tests, and a gate on every change in behavior. The correction log is already in the shape tuning data needs: input, wrong output, right output. Today the loop updates a text file. Point the same examples, tests, and gate at adapter weights and it is a training run.

[All build notes](../)
