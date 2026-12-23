# Running an assistant and an AI company from one PC

*AI stack · Build note · 12 December 2026, updated 23 December*

I build games, make tools for streamers and run my own streams. I often start a change on my PC, check the work from my phone and come back to the code a few days later.

I tried just about every AI coding client and agent manager I could find. One agent knew why I wanted a change. Another had written the code. A third had reviewed it. I was the guy in between, carrying the story from one chat to the next.

So I made the ticket the one place where the whole story lives. The request, the handoffs, the work and the evidence that it works all travel together.

<img src="img/agents/minimark.png" width="128" alt="Minimark as a blue pixel-art computer">

I have three ways into that work:

- **Minimark**, the assistant I talk to on Discord. It reads my notes, mail and calendar, follows my code and gives work to the team.
- **Flow**, my team page. The conversation, the job cards and the team share one screen. A second mode, Live, changes a project on my PC while I watch.
- **The desk phone**, an old iPhone 5s I jailbroke. It sits on my desk, always on, with my brief and a voice line to Minimark.

Behind all three is **the company**: nine AI agents with fixed jobs. Their work runs through a job runner I wrote, on a ledger I own. Until 18 December the tickets lived on [Paperclip](https://github.com/paperclipai/paperclip), an open-source agent board, and some agents ran through OpenCode. I wanted one system instead of several stitched together, so I replaced both with my own code. The same PC still streams and runs my games.

![Three ways in, the company, and the models by role and cost](img/01-overview.svg)

![Flow in Live mode, with a command line ready to change Chat vs. Meteors and Rook's pixel portrait above it](img/flow-live.webp)

*Live mode, with Chat vs. Meteors selected. The two rings at the top right show how much of each subscription plan is left.*

## How a job moves

A job is a goal, the files it may touch, a command that proves it works and a budget. Minimark files most of them. I file the rest.

1. **Plan.** Kestrel is a script, not a model. It reads how much of each subscription plan is left and gives the job to Rook on the Claude plan or Corvin on the ChatGPT plan, whichever has more room. A small change inside one file can go to Brimstone on my GPU instead. Kestrel also picks a reviewer from a different model family and prices the review before it starts.
2. **Work.** The writer works in its own copy of the repository and can change only the named files. The job runner refuses changes to the rules files, to itself and to any environment file.
3. **Check.** The job runner runs the check command itself and records the result and the size of the change. The writer cannot report its own check as passed.
4. **Review.** Inspector reads the change and the check output on a model from another family and returns pass, fail or incomplete, with the file and the evidence.
5. **Apply.** The job runner applies a change that passed both the check and the review, then runs the check again on my copy. If that fails, it takes the change back out. If a file changed in my copy since the job started, it refuses. A preview waits for me.
6. **Go live.** When I ask for a change to be live, the job runner commits that job alone, pushes it and deploys the project. This step is new. Database migrations stay with me.

A large change gets one more reader. A model from another vendor challenges the plan before the work starts, and the writer cannot overrule it.

The writers run on my subscriptions. Reviews and small helper calls are the metered part. Each job has a $2.50 ceiling, and the team has $15 a day and $150 a month.

![Kestrel plans the job, one writer does it, the job runner checks it, Inspector reviews it and the runner applies it](img/02-company.svg)

### When I want to see it now

A checked job is the wrong tool for moving a button. Live mode keeps one Claude session open per project. I type what I want to see, the files change and localhost shows it.

There is no check and no review, so Live mode has different limits. It works only from my PC. It can read and edit files but cannot run commands. Every edit shows its diff, and undo puts the files back as they were.

### Meet the company

Minimark is the assistant I talk to. These are the nine agents behind it.

<table>
  <tr>
    <td align="center"><img src="img/agents/kestrel.png" width="160" alt=""><br><strong>Kestrel</strong></td>
    <td align="center"><img src="img/agents/rook.png" width="160" alt=""><br><strong>Rook</strong></td>
    <td align="center"><img src="img/agents/corvin.png" width="160" alt=""><br><strong>Corvin</strong></td>
  </tr>
  <tr>
    <td align="center"><img src="img/agents/brimstone.png" width="160" alt=""><br><strong>Brimstone</strong></td>
    <td align="center"><img src="img/agents/inspector.png" width="160" alt=""><br><strong>Inspector</strong></td>
    <td align="center"><img src="img/agents/lookout.png" width="160" alt=""><br><strong>Lookout</strong></td>
  </tr>
  <tr>
    <td align="center"><img src="img/agents/badger.png" width="160" alt=""><br><strong>Badger</strong></td>
    <td align="center"><img src="img/agents/scout.png" width="160" alt=""><br><strong>Scout</strong></td>
    <td align="center"><img src="img/agents/wildcard.png" width="160" alt=""><br><strong>Wildcard</strong></td>
  </tr>
</table>

| Agent | What I count on them for | Runs on |
|:---:|---|---|
| **Kestrel** | Plans each code job: the files, the check, the writer, the reviewer and the budget. | The job runner · no model |
| **Rook** | Takes ambiguous or substantial coding work. | Claude Opus · subscription |
| **Corvin** | Takes scoped edits, debugging and code changes. | GPT-6.3 Astra · ChatGPT subscription |
| **Brimstone** | Makes a small change inside one file on my GPU, and steps aside when the card is reserved. | Qwen 4 · local |
| **Inspector** | Reviews the actual change and the check output from another model family. I want a specific file and the evidence. | DeepSeek V4 Pro or Kimi K3.1 Pro · metered |
| **Lookout** | Reads the job ledger for failures, missing evidence and wasted spend, and shows what to act on in Flow. | Job ledger · no model |
| **Badger** | Turns the daily job search into one decision for me. Prepares applications, tracks confirmations and flags the next follow-up. | Minimark's models |
| **Scout** | Brings me open-source finds from a scheduled scan of my notes, with sources. | Scheduled scan |
| **Wildcard** | Pulls existing ideas from my notes when a stream or project needs options. | Scheduled scan |

<details>
<summary>See the full Flow portrait sheet and Sprocket's outline update</summary>

![The full Flow portrait sheet with 15 pixel-art characters](img/agents/flow-portraits.webp)

| Sprocket before the outline pass | Sprocket after the outline pass |
|:---:|:---:|
| <img src="img/agents/sprocket-before.png" width="160" alt="Sprocket with finer outlines"> | <img src="img/agents/sprocket.png" width="160" alt="Sprocket with thicker black outlines"> |

</details>

The fantasy portraits are adapted from the Diablo 2 iconset by [Topicons](https://www.iconarchive.com/show/diablo-2-icons-by-topicons.html) (Juan Manzano), free for non-commercial use and not covered by this repository's MIT licence. [Credits](img/agents/CREDITS.md).

## Measured by accepted work

A finished job is a claim. The company counts a change only after it has passed its check and its review and landed in my files.

Every morning my brief opens with the same three things: what was delivered, what is blocked on me and what the team does next.

## Where I am decides what runs

The PC knows whether I am at the desk, away or gone, and every part of the stack reads the same answer.

![At the desk, away and gone, and what runs in each](img/03-routing.svg)

After testing a fixed night window, I found presence works better. I often stream until 2 a.m., so the rules follow me, not the clock. Streaming and gaming count as being at the desk.

My PC has one RTX 4070 Ti SUPER with 16 GB of video memory, a Ryzen 7 5700X3D and 32 GB of RAM. One local model, Qwen 4, does all local text work. A lease that only one process can hold decides who uses the card, and Windows releases it if the holder crashes. When OBS goes live or a game takes the card, the card is mine and local work moves to free cloud models.

## Picking a model for the job

The rule is role first, then cost. Each job gets the best model for it, and a free or cheap model keeps the job wherever it does as well. Claude and OpenAI models run only through my two subscriptions, never over an API.

Variety matters where work is checked, and strength matters where it is made. When two models are both wrong, they often give the same wrong answer, most often when they come from the same company ([Kim et al., ICML 2025](https://arxiv.org/abs/2506.07962)), and a judge favors text that reads like its own ([Panickssery et al., 2024](https://arxiv.org/abs/2404.13076)). Mixing several models into one answer often scores lower than the single best model ([Li et al., 2025](https://arxiv.org/abs/2502.00674)). So reviews always cross model families, and the code comes from one strong coder.

I start from public benchmark results, then confirm on real jobs. For coding work I use a task with a clear finish line, run each model through the same client the team uses and check the result with the same command. After a model change, the models stay fixed for a week so the numbers measure the work, not the switch.

### When the first choice is unavailable

One file ranks the model routes for each role, for the team and Minimark alike. A shared record of rate limits lets the next call skip a route that just failed.

Kestrel reads both subscription plans from their own usage reports every two minutes. When both plans are short, the job waits for a reset. Nothing falls back to a metered Claude or OpenAI API.

## The desk phone

An old iPhone 5s, jailbroken, sits on my desk and stays on. It shows the morning brief: what was delivered, what is blocked on me, what comes next, my calendar and the headers of the mail, texts and Discord messages waiting for me. One tap captures a thought into my notes, marks a stream highlight or starts a focus timer.

When I want to talk, I start a voice call. A small speech-to-speech model, LFM3 Audio, runs on the CPU and answers through the PC's speakers, so the graphics card stays free for games. It can look up two things: who on the team is working and what my brief says. For a longer question there is a text chat on the local Qwen 4, which waits its turn for the graphics card like everyone else.

The phone pairs with the PC through a one-time eight-digit code and a certificate that never leaves the PC, and the PC accepts connections only from that phone. Voice pauses while I stream or play.

## Scripts do the facts, models do the words

The nightly briefing has to answer three questions. What moved? What's stuck? What's due next?

I split the work according to what I can verify. A script reads the repositories and project notes, strips HTML comments, calculates deadlines and checks that each source supplied the expected data.

Minimark decides which changes deserve my attention and writes the briefing. A model from another family checks the draft against the sources. The dates and figures stay the same whichever model writes the summary.

## What Minimark tells me

Minimark reads everything the team writes. I don't want to. A message to me has to be one of three things: a change to one of my accounts, a decision only I can make, or finished work.

A decision arrives as one question in everyday words, and I can answer yes or no. If I answer "yes, but", Minimark reads the rest before anything moves.

## How Minimark learns from one correction

When I correct Minimark on my phone, the correction becomes a test case. I include rewordings so the test measures whether Minimark can handle the same request phrased another way.

I borrowed an idea from [GEPA](https://arxiv.org/abs/2507.19457). The model writing a better instruction gets to read the grader's explanation of *why* the answer fell short. That gives it something specific to change.

![My correction becomes a test. Three lessons compete. The winner must fix the answer and preserve earlier results.](img/06-learning-loop.svg)

Three versions of the instruction compete. To qualify, a revision has to fix the original answer without lowering any earlier test score. I keep the winning instruction in Git, where I can compare versions or undo a change. Each week I remove lessons one at a time and rerun the tests to see which ones still help.

## The company remembers

The old Paperclip tickets stay in a read-only archive that Minimark can search. One task id joins my chat, the jobs, the reviews and the apply, and a script rebuilds that ledger every night without a model.

## Six months of use

I read every Claude Code and Codex log still on my PC on 23 December. They hold **433,629 model calls**: 212,387 through Claude Code since 30 June and 221,242 through Codex since 10 April.

![Monthly calls from July to December. Claude peaks at about 110,000 in October and ChatGPT at about 70,000.](img/08-calls-by-month.svg)

| 2026 | Claude calls | ChatGPT calls | Claude at API list price |
|---|---:|---:|---:|
| July | 7,242 | 12,822 | $2,194 |
| August | 4,291 | 49,628 | $1,009 |
| September | 7,509 | 34,764 | $882 |
| October | 109,607 | 69,576 | $13,291 |
| November | 52,957 | 40,843 | $5,505 |
| December, to the 23rd | 30,024 | 8,055 | $2,682 |

The table leaves out 6 Claude calls from 30 June, 5,554 ChatGPT calls from before July and 751 calls that Claude Code sent to other companies' models.

Homebase, the app behind Minimark, keeps its own count. Since 13 July it has recorded another 21,558 calls to models on my graphics card.

### What the subscriptions are worth

I pay for Claude and ChatGPT subscriptions and buy API calls separately through OpenRouter and DeepSeek. I priced the 211,636 calls to Claude models at [Anthropic's standard rates](https://platform.claude.com/docs/en/about-claude/pricing).

![Claude calls at API list prices, $25,567, beside what I paid across all providers, under $400.](img/07-cost-projection.svg)

The ChatGPT calls are not in the $25,567, so the real gap is wider.

### Most of the cost is rereading

| Claude tokens, 30 June to 23 December | Tokens | List-price value | Share |
|---|---:|---:|---:|
| Cache reads | 66,540,588,181 | $14,444 | 56% |
| Cache writes | 1,184,950,450 | $7,508 | 29% |
| Output | 169,859,128 | $3,613 | 14% |
| Uncached input | 660,612 | $4 | under 1% |
| **Total** | **67,896,058,371** | **$25,567** | |

A coding session sends the same instructions, files and conversation history on every turn. That is why 98% of everything Claude read came from the cache. Cache reads have the lowest price per token and still make the biggest line. Shorter instructions and fewer turns save more than shorter answers.

The work itself is mostly running things. Of 248,368 tool calls in those sessions, 63% were shell commands. File edits and new files were 12%.

*Method: I count each message and request ID pair once and use its last log line. An earlier version of this note used the first line, where the output count is still a placeholder. It gave $11,121.61 for Opus 5.5 in October. The corrected figure is $12,220.81.*

## Picking up a project again

When I return to a game after a week of working on streaming tools, I open Flow and start with the last job.

I can see what I asked for, who picked it up, what changed and which checks passed. If I want something done differently, I leave the correction right there.

The next agent starts with that same history. That's the part I used to carry around in my head.

[All build notes](../)
