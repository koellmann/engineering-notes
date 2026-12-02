# Running an always-on assistant on one 16 GB GPU

*Personal assistant · Build note · 2 December 2026*

I wanted an assistant that knows my projects, deadlines, and notes, and is there all day. I have one computer. It also runs games, OBS, and Premiere, and some of what the assistant reads should never leave the machine.

So the local model has to step aside when I need the GPU, something still has to answer while it is gone, and private text has to stay local whichever model is answering.

## The model is tuned, and I did not train it

The local model is a community fine-tune of an open-weight Qwen 27B model, trained for shorter reasoning, in a low-bit build of about 12 GB. I did not train those weights. My part was choosing them and making them fit.

I compared builds on a fixed panel of prompts, for speed and for recall in a long context, and kept the one the card could carry whole. Then I tuned how it is served. A 48k-token context is the ceiling on this card; past that, part of the model moves to system memory. In one sweep, a larger batch size looked like a free win and cut speed to under a third. The best number of draft tokens per step changed when I changed the build, so I measure it again each time.

That is ordinary work for a team that hosts its own model. It is also most of the difference between a model that runs and one I can leave on.

## Code decides who answers

```mermaid
flowchart LR
  I["Message or scheduled job"] --> R["Rules in code"]
  R -->|"away, GPU free"| L["Local model"]
  R -->|"at the desk, or GPU busy"| C["Hosted worker"]
  L --> K["Second model checks the draft"]
  C --> K
  K --> F["Markdown and JSON files under git"]
```

*The models never pick their own route. Each is the other's fallback.*

Three things decide the route. Ten minutes without keyboard or mouse input means I am away, and the local model goes first. A game, a stream, or an edit blocks it. Some folders are never sent to a hosted model at all, and a reply that came from a screenshot is replaced with a fixed placeholder before a hosted model sees the conversation.

The privacy rule runs before the prompt is built. It is not a sentence asking the model to be careful.

## Models write, code publishes

A script gathers the facts. A model picks or writes. Code builds the result from the gathered data, and a second model checks it before anything is published.

The check has paid for itself. The first two drafts of a nightly project summary were rejected for wrong date arithmetic, so the script now counts every age and the model does no math. When I ran ten of my own tasks against four models, three of them made the same mistake: they read an example inside an HTML comment as real data. A better prompt was not the answer. Comments are now removed before any model reads the file.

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

The lessons are a short text file the assistant reads before every answer. There is no fixed size limit and nothing is dropped for length. When the file passes a small share of the local model's context, that night's job is to merge lessons, not add them.

The tests run against the live assistant in a check mode: it can look things up, but nothing that changes a file runs, and the conversation is not kept.

## Where this meets in-house models

More teams now run a model they have tuned themselves. [Cursor trained its own coding model](https://cursor.com/blog/composer), and [NVIDIA researchers argue](https://arxiv.org/abs/2506.02153) that small specialized models are enough for most agent work.

The correction log here is labeled data: input, wrong output, right output. The tests are a regression suite, and the gate decides what ships. Today the loop writes a text file. With enough corrections, the same loop could decide whether a new adapter replaces the old weights.

## What this does not establish

- One user. Ten tasks is a smoke test, and the test set grows only when I correct the assistant.
- At the desk, the hosted worker still answers most chat. This is local-first, not local-only.
- The undo path is built and has not fired on a real change yet.
- I have not trained weights. The claim is about choosing, serving, and correcting a model, not about producing one.
