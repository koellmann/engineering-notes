# Running a ten-agent company on free models and two plans

*Agent company · Build note · 12 December 2026*

I pay for a Claude plan and a ChatGPT plan. I also have a pay-per-token OpenRouter key, a DeepSeek key, and one RTX 4070 Ti SUPER with 16 GB. For most of this year I used them one chat window at a time. I planned in Claude, pasted the plan into Codex for a second opinion, pasted the result into a cheap model for the grunt work, and pasted that back into Claude for review. The models were fine. The plumbing between them was me with a clipboard.

Money was the other push. In July I spent $35 in a month on a judge model that kept re-sending the same uncached prompt, and on a cron job I had forgotten was still running. Nothing failed. It just cost money, and I only found out from the bill.

What replaced both is one rule in code: the cheapest model that can do a job does it. Free and local models do the volume. The expensive models plan, judge, and unblock.

![Three surfaces on top of four price tiers of models](img/01-overview.svg)

*Minimark is the assistant from my [last note](../always-on-local-assistant/). T3 Code is where I open coding threads. Paperclip is the agent company.*

## The company

[Paperclip](https://github.com/paperclipai/paperclip) gives you an org chart of AI agents, a ticket board, and heartbeats. Each seat is a CLI agent — Claude Code, Codex, or opencode — pointed at one model.

![Rook leads, Foreman manages, six workers below](img/02-company.svg)

A goal goes to Rook, the lead, which runs on Claude Opus through my plan. Rook either does a small job itself or splits it into one to four packages. Each package names a worker, a fallback worker, a check command, and a reviewer. Foreman runs the packages on a free model. Rook accepts a package only on the check's real output, not on a worker saying it is done.

In one run this week I gave the company two small Node modules and a check script to write. Game Mode was on, so Rook left the GPU workers out and gave the job to Sprocket on a free model. `node check.js` exited 0 and Rook closed the ticket. It cost nothing.

In its first five days the company took 91 tickets and made 311 agent runs. 116 of those runs were on my own GPU. All agents together spent $3.27 in metered tokens.

### Removing a manager

The company had three tiers at first. Marshal sat between Rook and Foreman and chose which model did which job. That made sense while Rook also ran on a cheap model.

Once Rook moved to Opus, Marshal was a cheaper model second-guessing a stronger one. It made 36 runs and cost $1.23 to add a hop. I paused Marshal, and Rook now plans directly. If my Claude quota starts running out every day, Marshal comes back.

### No swarm framework

I looked at MetaGPT, CrewAI, AutoGen, and LangGraph and did not adopt any of them. Paperclip already gives me roles, tickets, hand-offs, checks, and retry limits. What I kept from that world is a short set of rules in Rook's instructions:

- A strong model plans and accepts. Free models do the work.
- Agents hand off through tickets, never through an open chat.
- The deterministic check runs before any model reviews anything.
- Two failures on a free worker move the job one step up.
- Each worker gets a fresh brief, never the whole conversation.

## Routing

![Four steps from local to plan seats, with Game Mode and the keys rule on top](img/03-routing.svg)

Every job starts at the cheapest step. It moves right only when the step before it is not allowed or has failed twice.

The assistant uses the local model first whenever I am away from the PC. While I am at the desk and waiting for an answer, it uses MiMo-V2.6-Flash on OpenRouter, which costs a few cents.

Game Mode decides whether the GPU is available. When OBS starts streaming or recording, the tray app stops Ollama and Homebase, so every job skips the local step. It reads the OBS log to tell "live" from "just open", because OBS sitting idle while I am away should not block anything.

In my last note, private text stayed on the local model. I have dropped that rule. Routing by privacy pushed work to slower or paid seats, and I am fine with free models seeing my code and notes. The one data rule left is that API keys, passwords, and `.env` files never go into a prompt or a ticket.

## Claude first, MiMo when the plan runs out

![claude-pc reruns the same prompt on MiMo through a local proxy when Claude reports a quota error](img/04-fallback.svg)

Plans have limits. An agent that stops on a quota error in the middle of the night does nothing until morning. So Rook does not call `claude` directly. It calls a small wrapper, `claude-pc`.

The wrapper runs the real Claude Code CLI and holds the output back until the first real token arrives. Claude Code reports an API error as an assistant message with the model name `<synthetic>`, so a quota error looks like output unless you check for that name. If a run ends with no real tokens and the error is a usage or rate limit, the wrapper runs the same prompt again. This time `ANTHROPIC_BASE_URL` points at a local proxy. The proxy adds my OpenRouter key and a provider order, removes old thinking blocks, and forwards the request to OpenRouter's Anthropic-compatible endpoint with MiMo-V2.6-Flash as the model. The CLI, tools, and instructions stay the same; only the model changes for that run.

One problem took time to find. Paperclip's default Claude engine bundles its own older copy of Claude Code, and that copy refuses `claude-opus-5-5`. Switching the seat to the plain CLI engine fixed it.

## Handing work between engines

The clipboard problem needed one command:

```
handover.cmd <claude|codex|cheap|team> <file.md>
```

The agent I am working with writes a handover file: goal, folder, files, what done looks like, and the check. Then it runs the command. The command opens a new T3 Code thread on the engine I picked, and the thread's first message tells it to read the file. `team` makes a Paperclip ticket for Rook instead. Claude Code, Codex, and opencode all have the same instruction: never ask me to paste a handover.

## Cost

![The Monday model check feeds a review by Rook, and I decide](img/05-weekly-loop.svg)

The agents have no budget caps. Instead, a plain script runs every Monday. It tests the current free models, records price and version changes, and adds up the week's spend: Paperclip by agent, the assistant by lane, and DeepSeek by balance. Rook reads that report on its next normal run and writes a review with the biggest costs, models to move, free models to adopt or drop, and one to three concrete savings. I decide what changes.

The biggest line in the first week was $7.89 of DeepSeek, and most of it came from one night. I left OBS open after a stream. Game Mode stayed on, so the assistant's background scripts skipped the local model and paid DeepSeek until morning. Nothing failed. That night is why Game Mode now checks whether OBS is live and not only whether it is open.

## What broke

- **Free models over plain HTTP.** opencode's free models work only through the opencode CLI. A direct call gets a 429 every time, so direct calls use OpenRouter's `:free` models instead.
- **Two local agents at once.** With two seats on the GPU, Ollama swapped models every minute and neither run finished. A GPU lock now allows one local job at a time.
- **A setup wizard that came back.** The remote team board kept opening its "add your first agent" screen. The cause was a stray empty company. I archived it, and the gateway now refuses to create companies from the remote site.
- **Success that was not.** The most common bug in this system is a fallback that reports success: a source returns nothing, the job says `ok`, and nothing happens for days. When a run says ok and produced nothing, I now assume something upstream died.

The first weekly cost review runs on 14 December.

[All build notes](../)
