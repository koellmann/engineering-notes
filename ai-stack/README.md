# Running an assistant and a ten-agent company from one PC

*AI stack · Build note · 12 December 2026*

I have one computer. Its RTX 4070 Ti SUPER with 16 GB also runs my games, OBS, and Premiere. I pay for a Claude plan and a ChatGPT plan, and I have a pay-per-token OpenRouter key and a DeepSeek key.

Each model is good at something different. Claude plans and reviews well, Codex gives a strong second opinion, and cheap models handle volume. Using them together by hand meant moving context between chat windows, so the first goal was to make the hand-offs part of the system.

The second goal was cost. Per-call pricing hides where money goes: an uncached prompt or a background job looks the same as useful work until you add it up. So cost had to be measured per lane and reviewed on a schedule, not read off a monthly bill.

Both goals led to one rule in code: the cheapest model that can do a job does it. Free and local models do the volume. The expensive models plan, judge, and unblock.

![Three surfaces on top of four price tiers of models](img/01-overview.svg)

*Minimark is my assistant. T3 Code is where I open coding threads. Paperclip is the agent company.*

## The assistant

Minimark is there all day. It answers me on Discord, reads my notes, tracks projects and deadlines, watches my repos, and summarizes the video links I save.

### A local model on a card with other jobs

The local model is a fine-tuned Qwen with 56B parameters in a 2-bit build, run with a 64k-token context. Most of the work was making it live on a card that has other jobs. In one sweep, a larger batch size cut speed to under a third. The best draft-token setting changed every time I changed the build.

Heavy work runs at night. When I am away from the desk, it catches up every two hours.

### Code decides who answers

![Four steps from local to plan seats, with Game Mode and the keys rule on top](img/03-routing.svg)

Every job starts at the cheapest step. It moves right only when the step before it is not allowed or has failed twice.

If there has been no keyboard or mouse input for 10 minutes, I am away and the local model answers first. At the desk, where I am waiting for the answer, MiMo-V2.6-Flash on OpenRouter answers first for a fraction of a cent, and DeepSeek Flash takes over if it fails.

Game Mode decides whether the GPU is available. When OBS starts streaming or recording, the tray app stops Ollama and the assistant's services, so every job skips the local step. It reads the OBS log to tell "live" from "just open", because OBS sitting idle while I am away should not block anything.

The first version also routed by privacy: some folders never went to a hosted model. I dropped that. It pushed work to slower or paid seats, and I am fine with hosted models seeing my code and notes. The one data rule left is that API keys, passwords, and `.env` files never go into a prompt or a ticket.

### Models write, code publishes

A script gathers the facts. A model picks or writes. Code builds the result from the gathered data, and Claude checks it before anything is published.

The split follows what models are reliable at. Language models are good at choosing and phrasing and weak at exact arithmetic, so in the nightly project summary the script does all the date math and the model does none. Before I fixed the pipeline, I ran ten of my own tasks against four models. Three of them treated an example inside an HTML comment as real data, so comments are stripped before any model reads a file.

### It learns from its mistakes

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

A correction is a training example: my question, the wrong answer, and what was right. Code turns it into a test and adds rewordings of the question, so a lesson that only memorizes one sentence does not pass.

Every night the assistant takes the whole test set. Each failing answer goes back to the model that writes lessons, with what the assistant said and the grader's reason, the same way [GEPA](https://arxiv.org/abs/2507.19457) reflects on traces to improve a prompt. It writes three rival lessons, Claude approves each one against the evidence, and the best one has to pass the whole set. A draft is saved only if the total score holds and no test that passed before slips. A kept change is one git commit, so every change in behavior has a history I can read and revert.

Once a week the loop takes every lesson out in turn and reruns the tests, which shows the lessons nothing depends on. Everything lives in Markdown and JSON files under git. There is no database and no vector store.

## The company

[Paperclip](https://github.com/paperclipai/paperclip) gives you an org chart of AI agents, a ticket board, and heartbeats. Each seat is a CLI agent — Claude Code, Codex, or opencode — pointed at one model.

![Rook leads, Foreman manages, six workers below](img/02-company.svg)

A goal goes to Rook, the lead, which runs on Claude Opus through my plan. Rook either does a small job itself or splits it into one to four packages. Each package names a worker, a fallback worker, a check command, and a reviewer. Foreman runs the packages on a free model. Rook accepts a package only on the check's real output, not on a worker saying it is done.

Not every job needs a plan. When I ask Minimark for something small, one clear step with a check, it sends the ticket straight to Foreman, so it never uses plan quota. Follow-up notes on a ticket are held and sent as one comment, because every comment wakes the agent.

In one run this week I gave the company two small Node modules and a check script to write. Game Mode was on, so Rook left the GPU workers out and gave the job to Sprocket on a free model. `node check.js` exited 0 and Rook closed the ticket. It cost nothing.

In its first five days the company took 91 tickets and made 311 agent runs. 116 of those runs were on my own GPU. All agents together spent $3.27 in metered tokens.

### Two tiers, not three

The company started with three tiers. Marshal sat between Rook and Foreman and chose which model did which job, which was the right design while Rook also ran on a cheap model.

When Rook moved to Opus, the middle tier became a cheaper model reviewing a stronger one's plan. Across 36 runs it added a hop and $1.23 without changing a decision, so I collapsed it: Rook now plans directly. Marshal stays on the chart, paused. If the Claude quota becomes the bottleneck, it comes back.

### No swarm framework

I looked at MetaGPT, CrewAI, AutoGen, and LangGraph and did not adopt any of them. Paperclip already gives me roles, tickets, hand-offs, checks, and retry limits. What I kept from that world is a short set of rules in Rook's instructions:

- A strong model plans and accepts. Free models do the work.
- Agents hand off through tickets, never through an open chat.
- The deterministic check runs before any model reviews anything.
- Two failures on a free worker move the job one step up.
- Each worker gets a fresh brief, never the whole conversation.

### Claude first, MiMo when the plan runs out

![claude-pc reruns the same prompt on MiMo through a local proxy when Claude reports a quota error](img/04-fallback.svg)

Plans have limits. An agent that stops on a quota error in the middle of the night does nothing until morning. So Rook does not call `claude` directly. It calls a small wrapper, `claude-pc`.

The wrapper runs the real Claude Code CLI and holds the output back until the first real token arrives. Claude Code reports an API error as an assistant message with the model name `<synthetic>`, so a quota error looks like output unless you check for that name. If a run ends with no real tokens and the error is a usage or rate limit, the wrapper runs the same prompt again. This time `ANTHROPIC_BASE_URL` points at a local proxy. The proxy adds my OpenRouter key and a provider order, removes old thinking blocks, and forwards the request to OpenRouter's Anthropic-compatible endpoint with MiMo-V2.6-Flash as the model. The CLI, tools, and instructions stay the same; only the model changes for that run.

The seat uses the plain CLI engine on purpose. Paperclip's default Claude engine bundles its own copy of Claude Code, which lags the installed one and does not accept `claude-opus-5-5`. Running the installed CLI keeps the seat on the current model.

## Handing work between engines

The clipboard problem needed one command:

```
handover.cmd <claude|codex|cheap|team> <file.md>
```

The agent I am working with writes a handover file: goal, folder, files, what done looks like, and the check. Then it runs the command. The command opens a new T3 Code thread on the engine I picked, and the thread's first message tells it to read the file. `team` makes a Paperclip ticket for Rook instead. Claude Code, Codex, and opencode all have the same instruction: never ask me to paste a handover.

## Cost

![The Monday model check feeds a review by Rook, and I decide](img/05-weekly-loop.svg)

Nothing has a budget cap. Instead, a plain script runs every Monday. It tests the current free models, records price and version changes, and adds up the week's spend: Paperclip by agent, the assistant by lane, and DeepSeek by balance. Rook reads that report on its next normal run and writes a review with the biggest costs, models to move, free models to adopt or drop, and one to three concrete savings. I decide what changes.

The first week's report already paid for itself. The largest line was $7.89 of DeepSeek, and the per-lane breakdown traced most of it to one night. OBS had stayed open after a stream, Game Mode counted that as busy, and the background scripts used DeepSeek instead of the idle GPU. Game Mode now reads the OBS log and blocks the GPU only while OBS is actually streaming or recording.

## Design rules that came from running it

- **Free models through their own CLI.** opencode's free models are served for the opencode CLI, not for direct HTTP calls. Agents use them through the CLI, and scripts that call a model directly use OpenRouter's `:free` models.
- **One model on the card at a time.** A 16 GB card holds one large model. Two local jobs at once make Ollama swap models instead of running them. Team agents queue on one GPU lock, a team agent on the card sends Minimark to its cloud brain, and a Minimark answer on the card makes the next team agent wait.
- **The remote board cannot create companies.** The team board is reachable from my phone through a gateway. Creating a company is a setup step, so the gateway allows it only from the PC.
- **An empty success is a failure.** The riskiest failure in a system like this is quiet: a source returns nothing, the job reports `ok`, and nobody notices. A run that reports success but produced nothing is treated as a failure upstream.

## Where this fits

More companies are moving to models they host and tune themselves, next to hosted ones they pay for by the token.

Making that mix dependable takes the layer I built here: routing in code, output that is checked before it ships, corrections that become tests, and a gate on every change in behavior. The correction log is already in the shape tuning data needs: input, wrong output, right output. Today the loop updates a text file. Point the same examples, tests, and gate at adapter weights and it is a training run.

The first weekly cost review runs on 14 December.

[All build notes](../)
