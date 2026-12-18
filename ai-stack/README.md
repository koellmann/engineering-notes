# Running an assistant and an AI company from one PC

*AI stack · Build note · 12 December 2026, updated 17 December*

I build games, make tools for streamers and run my own streams. I often start a change on my PC, check the work from my phone and come back to the code a few days later.

I tried just about every AI coding client and agent manager I could find. One agent knew why I wanted a change. Another had written the code. A third had reviewed it. I was the guy in between, carrying the story from one chat to the next.

So I made the ticket the one place where the whole story lives. The request, the handoffs, the work and the evidence that it works all travel together.

<img src="img/agents/minimark.png" width="128" alt="Minimark as a blue pixel-art computer">

I have three ways into that work:

- **Minimark**, the assistant I talk to on Discord. It reads my notes, mail and calendar, follows my code and gives work to the team.
- **The office**, a live view of the team on my team site. It opens on my goals, shows who is working on what and lists only what waits on me.
- **The desk phone**, an old iPhone 5s I jailbroke. It sits on my desk, always on, with my brief and a voice line to Minimark.

Behind all three is **the company**: thirteen AI agents with fixed jobs on a shared board in [Paperclip](https://github.com/paperclipai/paperclip), an open-source project that supplies the tickets, assignments and machinery for waking agents up. I built the parts that route the work, check it and bring it back to me. The same PC still streams and runs my games.

![Three ways in, the company, and the models by role and cost](img/01-overview.svg)

## How a job moves

For a large goal, Rook breaks the work into packages. A small fix can go straight to Foreman.

Foreman decides who should do the work and what would count as proof. The Distributor is a script. Every two minutes it checks those decisions against the available models, file ownership and review rules.

1. **Scope.** Foreman picks the files and decides whether independent reads would help. A small, low-risk change can skip them.
2. **Proof.** A verifier writes a check that fails before the work begins. If the task cannot have an executable check, the reviewer needs written criteria.
3. **Implementation.** One coder owns the change. The coder cannot rewrite the check to make the result pass.
4. **Review.** The gate checks the changed files and the evidence. A reviewer from a different model family examines the result.
5. **Acceptance.** The team records which completion it accepted. If the ticket reopens, that acceptance no longer covers the next fix.

![Foreman routes the job and the Distributor tracks it through acceptance](img/02-company.svg)

### Meet the company

Minimark is the assistant I talk to. These are the 13 agents behind it. The last column shows the configured first choice. Two agents can use the same model through different providers at different prices.

| Agent | What I count on them for | First choice |
|:---:|---|---|
| <img src="img/agents/rook.png" width="64" alt=""><br>**Rook** | Takes a goal I can describe in one sentence and breaks it into jobs. Owns the backlog and settles questions the team cannot resolve. | Claude Opus · subscription |
| <img src="img/agents/foreman.png" width="64" alt=""><br>**Foreman** | Decides which files a job can touch, who should read it, who should do it and what would prove it worked. Resolves conflicting reads. | Muse Ember 1.1 · free |
| <img src="img/agents/corvin.png" width="64" alt=""><br>**Corvin** | Reads the code independently, writes checks and verifies changes from another model family. Takes sensitive engineering work on the Codex plan. | GPT-6.3 Astra · ChatGPT subscription |
| <img src="img/agents/ember.png" width="64" alt=""><br>**Ember** | Implements a scoped change against a check someone else wrote. If the check looks wrong, Ember has to show why. | MiniMax M4 · metered |
| <img src="img/agents/sprocket.png" width="64" alt=""><br>**Sprocket** | Handles a small, low-risk change in one or two named files. A locked check gives this job a precise finish line. | DeepSeek V4.1 Flash · free |
| <img src="img/agents/brimstone.png" width="64" alt=""><br>**Brimstone** | Uses my GPU for engineering work with a clear scope. A reviewer from another model family checks the result. | Qwen 4 · local |
| <img src="img/agents/kestrel.png" width="64" alt=""><br>**Kestrel** | Covers a missing reader or verifier when the subscription plans run short. Can write the check before a coder starts. | DeepSeek V4.1 Flash · metered |
| <img src="img/agents/inspector.png" width="64" alt=""><br>**Inspector** | Looks for a case that breaks the proposed fix. I want a specific input, the result and the evidence behind a review. | Muse Ember 1.1 · free |
| <img src="img/agents/lookout.png" width="64" alt=""><br>**Lookout** | Investigates alerts from the monitoring script. Checks the live process and its dependencies, records any recovery and brings unresolved blockers to Rook. | DeepSeek V4.1 Flash · free |
| <img src="img/agents/scout.png" width="64" alt=""><br>**Scout** | Compares public sources and gives me a recommendation I can trace back to the evidence. | Muse Ember 1.1 · free |
| <img src="img/agents/goblin.png" width="64" alt=""><br>**Goblin** | Takes a research question on the local GPU, chooses where to look and returns a short answer with sources. | Qwen 4 · local |
| <img src="img/agents/badger.png" width="64" alt=""><br>**Badger** | Turns the daily job search into one decision for me. Checks promising leads, tracks applications and flags the next follow-up. | Muse Ember 1.1 · free |
| <img src="img/agents/wildcard.png" width="64" alt=""><br>**Wildcard** | Gets the original problem without seeing our proposed solution. I call on Wildcard when I want an independent alternative. | GLM-5.3 · free |

![The full Flow portrait sheet with 15 pixel-art characters](img/agents/flow-portraits.webp)

The fantasy portraits are adapted from the Diablo 2 iconset by [Topicons](https://www.iconarchive.com/show/diablo-2-icons-by-topicons.html) (Juan Manzano), free for non-commercial use and not covered by this repository's MIT licence. [Credits](img/agents/CREDITS.md).

## Measured by accepted work

A closed ticket is a claim. An acceptance is the proof. The company counts only accepted work, with five numbers: accepted deliverables per 100 runs, API cost per accepted deliverable, work accepted on the first attempt, work reopened after acceptance, and the time from my request to acceptance. In the first measured week, API spending came to about 31 cents per accepted deliverable.

Every morning my brief opens with the same three things: what was delivered, what is blocked on me and what the team does next.

## The backlog runs itself

Each night, once I have left the PC, Lookout opens a backlog ticket for Rook. He settles the work waiting for acceptance, confirms that the open items in my notes still exist, and files at most five real jobs. Each job names its deliverable, its working folder and what acceptance requires, and goes to the cheapest worker that can reliably finish it. Nothing is published, sent, bought or changed in a way that cannot be undone.

## Where I am decides what runs

The PC knows whether I am at the desk, away or gone, and every part of the stack reads the same answer.

![At the desk, away and gone, and what runs in each](img/03-routing.svg)

After testing a fixed night window, I found presence works better. I often stream until 2 a.m., so the rules follow me, not the clock. Streaming and gaming count as being at the desk.

My PC has one RTX 4070 Ti SUPER with 16 GB of video memory, a Ryzen 7 5700X3D and 32 GB of RAM. One local model, Qwen 4, does all local text work. A lease that only one process can hold decides who uses the card, and Windows releases it if the holder crashes. When OBS goes live or a game takes the card, the card is mine and local work moves to free cloud models.

## Picking a model for the job

The rule is role first, then cost. Each job gets the best model for it, and a free or cheap model keeps the job wherever it does as well. Claude and OpenAI models run only through my two subscriptions, never over an API.

Variety matters where work is checked, and strength matters where it is made. When two models are both wrong, they often give the same wrong answer, most often when they come from the same company ([Kim et al., ICML 2025](https://arxiv.org/abs/2506.07962)), and a judge favors text that reads like its own ([Panickssery et al., 2024](https://arxiv.org/abs/2404.13076)). Mixing several models into one answer often scores lower than the single best model ([Li et al., 2025](https://arxiv.org/abs/2502.00674)). So reviews always cross model families, and the code comes from one strong coder.

I start from public benchmark results, then confirm on real tickets. For coding work I use a task with a clear finish line, run each model through the same client the team uses and check the result with the same command. On a three-file task with 15 checks, DeepSeek V4.1 Flash was the fastest of ten free models at 29 seconds, which is why Sprocket runs on it. After a model change, the models stay fixed for a week so the numbers measure the work, not the switch.

### When the first choice is unavailable

A shared list ranks model routes for each role. The workers share a record of rate limits, so a second worker can skip a route that just failed. A free-only worker stays on free routes. A worker pinned to one model stops if that model fails.

![Each seat, its first choice and what takes over](img/04-fallback.svg)

When a plan runs short, the dispatcher checks the reset time and the scope of the job. A substitute can cover an eligible stage. Sensitive work waits for the subscription plans.

## The desk phone

An old iPhone 5s, jailbroken, sits on my desk and stays on. It shows the morning brief: what was delivered, what is blocked on me, what comes next, my calendar and the headers of the mail, texts and Discord messages waiting for me. One tap captures a thought into my notes, marks a stream highlight or starts a focus timer.

When I want to talk, I start a voice call. A small speech-to-speech model, LFM3 Audio, runs on the CPU and answers through the PC's speakers, so the graphics card stays free for games. It can look up two things: who on the team is working and what my brief says. For a longer question there is a text chat on the local Qwen 4, which waits its turn for the graphics card like everyone else.

The phone pairs with the PC through a one-time eight-digit code and a certificate that never leaves the PC, and the PC accepts connections only from that phone. Voice pauses while I stream or play.

## Scripts do the facts, models do the words

The nightly briefing has to answer three questions. What moved? What's stuck? What's due next?

I split the work according to what I can verify. A script reads the repositories and project notes, strips HTML comments, calculates deadlines and checks that each source supplied the expected data.

Minimark decides which changes deserve my attention and writes the briefing. A model from another family checks the draft against the sources. The dates and figures stay the same whichever model writes the summary.

## How Minimark learns from one correction

When I correct Minimark on my phone, the correction becomes a test case. I include rewordings so the test measures whether Minimark can handle the same request phrased another way.

I borrowed an idea from [GEPA](https://arxiv.org/abs/2507.19457). The model writing a better instruction gets to read the grader's explanation of *why* the answer fell short. That gives it something specific to change.

![My correction becomes a test. Three lessons compete. The winner must fix the answer and preserve earlier results.](img/06-learning-loop.svg)

Three versions of the instruction compete. To qualify, a revision has to fix the original answer without lowering any earlier test score. I keep the winning instruction in Git, where I can compare versions or undo a change. Each week I remove lessons one at a time and rerun the tests to see which ones still help.

## The company remembers

Every run starts with the closest past tickets from a local full-text index, so an agent sees how a similar job went before. Lessons that keep working become shared skills that Rook publishes. One task id joins my chat, the tickets, the reviews and the acceptance, and a script rebuilds that ledger every night without a model.

## What it costs to run

I pay for Claude and ChatGPT subscriptions and buy API calls separately through OpenRouter and DeepSeek. From July through December 12, that averaged about $50 a month.

I wanted to know what the subscriptions were worth, so I priced the 200,277 Claude calls in my logs at API list rates.

![Estimated Claude API cost of $23,917 compared with under $300 spent across providers, a difference of about $23,600.](img/07-cost-projection.svg)

### Checking one month of Opus 5.5 usage

I counted each message and request ID pair once in my October Claude Code logs (UTC) and priced 105,496 calls using [Anthropic's standard rates](https://platform.claude.com/docs/en/about-claude/pricing).

| October usage | Tokens | Rate per million | List-price value |
|---|---:|---:|---:|
| Uncached input | 214,576 | $4.00 | $0.86 |
| Output | 26,292,818 | $20.00 | $525.86 |
| Five-minute cache writes | 612,540,371 | $5.00 | $3,062.70 |
| One-hour cache writes | 75,615,597 | $8.00 | $604.92 |
| Cache reads | 34,636,339,468 | $0.20 | $6,927.27 |
| **Opus 5.5 alone** | | | **$11,121.61** |

The biggest line is the cheapest one per token. A coding session reuses the same instructions, files and conversation history on every turn, so the same material is counted many times.

In December, **60% of the team's runs used either my GPU or a free cloud model.**

| Where the work ran | Share of runs |
|---|---:|
| My graphics card | 32% |
| Free cloud models | 28% |
| Claude and ChatGPT plans | 27% |
| Metered APIs | 13% |

The weekly report groups spending by provider, tracks model versions and prices, and runs the coding exercise on every free model.

![Rook reviews the weekly results and recommends model changes. I make the final decision.](img/05-weekly-loop.svg)

Rook recommends changes. I use the results from real tickets to decide whether to switch.

## Picking up a project again

When I return to a game after a week of working on streaming tools, I open the office and start with the last ticket.

I can see what I asked for, who picked it up, what changed and which checks passed. If I want something done differently, I leave the correction right there.

The next agent starts with that same history. That's the part I used to carry around in my head.

[All build notes](../)
