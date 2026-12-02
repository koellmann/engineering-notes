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

*The models never pick their own route. Each one is the other's fallback.*

Routing is a set of rules in code. If there has been no keyboard or mouse input for 10 minutes, I am away and the local model goes first. At the desk, a cheap hosted model, DeepSeek, goes first. A game, a stream, or an edit blocks the local model.

Privacy is handled in the same place. Some folders are never sent to a hosted model. A reply that came from a screenshot is swapped for a fixed placeholder before a hosted model sees the conversation. Both rules run in code before the prompt is built, so they hold whichever model is on duty.

## Models write, code publishes

A script gathers the facts. A model picks or writes. Code builds the result from the gathered data, and Claude checks it before anything is published. Claude never writes the drafts.

The first two drafts of a nightly project summary were rejected for wrong date arithmetic, so the script now does the date math and the model does none. When I ran ten of my own tasks against four models, three made the same mistake: they read an example inside an HTML comment as real data. Comments are now stripped before any model reads a file.

## Corrections become tests

```mermaid
flowchart LR
  W["I say an answer was wrong"] --> G["Log: question, answer, what was right"]
  G --> T["A test, written by code"]
  G --> D["A model drafts a lesson"]
  D --> V["Tests run before and after"]
  T --> V
  V -->|"score held"| K["One git commit"]
  V -->|"score dropped"| U["Change undone"]
```

*A lesson is kept only if the tests do not get worse.*

When I tell the assistant an answer was wrong, it logs the question, the answer, and what was right. Code turns each correction into a test. Every night a model drafts a change to a short lessons file that the assistant reads before every answer. The tests run before and after. If the score drops, the change is undone. A kept change is one git commit, so every change in behavior has a history I can read and revert.

The lessons file has no fixed size limit. When it passes a small share of the local context, that night's job is to merge lessons instead of adding new ones.

The tests run in a check mode. Lookups work, nothing that changes a file runs, and the conversation is not kept.

Everything lives in Markdown and JSON files under git. There is no database and no vector store.

## Where this fits

More companies are moving to models they host and tune themselves. [Cursor trained its own coding model](https://cursor.com/blog/composer), and [NVIDIA researchers argue](https://arxiv.org/abs/2506.02153) that small specialized models are enough for most agent work.

Making a self-hosted model dependable takes the layer I built here: routing in code, a privacy boundary before the prompt, output that is checked before it ships, corrections that become tests, and a gate on every change in behavior. The correction log is already in the shape tuning data needs: input, wrong output, right output. Today the gate decides what goes into a text file, and the same gate could decide whether a new adapter replaces the old one.

It has one user so far, and the test set grows only when I correct it.

[All build notes](../)
