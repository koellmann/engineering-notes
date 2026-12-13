# Running an assistant and a ten-agent company from one PC

*AI stack · Build note · 12 December 2026*

I tried just about every AI coding client and agent manager I could get my hands on. Somehow I always ended up with the same job. I was the guy in between.

One agent knew why I wanted a change. Another had written the code. A third had spotted a problem with it. I was the only one who knew the whole story. Every time I switched windows, I had to tell it again.

I build games, make tools for streamers and run my own streams. By the time I get back to a project, I need to know where I left it, what changed while I was away and which decisions still need me. Multiply that by every project I have going at once and you get a pretty good idea of why I kept trying new tools.

I liked parts of a lot of those tools. None of them took over the job I needed help with most. So I built that part myself.

Today I have two ways into that same work. **Minimark** is the assistant I talk to on Discord. It reads my project notes, checks my calendar, follows changes in my code and can give work to the team. **The company** is ten AI agents with different jobs. They share a board in [Paperclip](https://github.com/paperclipai/paperclip), an open-source project that supplies the tickets, assignments and machinery for waking agents up.

I built the software that picks an available worker, coordinates the handoffs and brings the finished work back to my phone. I still use the same PC to stream and play games.

**I saved an estimated [$23,600 against API list prices](#how-i-estimated-the-savings).** I run the team on two subscriptions, free models and the GPU I already own. Including the API calls I pay for separately, I spent about $50 a month.

![July through December 12. Claude usage alone at API list prices was an estimated $23,917. I paid under $300 across all providers.](img/07-cost-projection.svg)

![How my phone, coding desk and team board share local and cloud models](img/01-overview.svg)

## What ten agents actually do

Each agent has a name, a job and a set of instructions. I can change the model behind a role. A small job might involve just two.

I can give Minimark a job from my phone. If it’s a single step with a clear way to check the result, Minimark proposes sending it to Foreman. Rook can approve that handoff or break a bigger job into up to four pieces.

Each piece travels with the name of the worker, a backup, a reviewer and a command to check the work. Foreman coordinates the workers. Rook gets the results before accepting the work.

I tested two ways to pick the worker. In one, a separate model chose who should take each assignment. In the other, Rook made that choice while planning. **Across 36 runs, the extra step cost $1.23 and repeated a decision Opus had already made.** I took it out.

I can follow the work from my phone. Creating a new company is one of the few things I deliberately kept off the remote board. The gateway only allows that from my PC.

![How a job moves from Minimark to Rook or Foreman and then to a worker](img/02-company.svg)

### Meet the company

The whole company fits in one tower under my desk. Bolt, Warden and Goblin share a 16 GB studio apartment on the graphics card. Everyone else commutes from the cloud.

| Agent | What I count on them for | Model |
|:---:|---|---|
| <img src="img/agents/rook.png" width="64" alt=""><br>**Rook** | Chiselled out of the castle wall the day somebody asked “Should we even build this?” and nobody had an answer. Now he plans the work and signs off on it. | Claude Opus<br><sub>Claude plan</sub> |
| <img src="img/agents/foreman.png" width="64" alt=""><br>**Foreman** | Foreman is a cow. Nobody remembers hiring her. She picked up the clipboard nobody wanted and has been glaring at vague tickets ever since. She runs on a model called Big Pickle and will not be taking questions about that. | Big Pickle<br><sub>Free</sub> |
| <img src="img/agents/sprocket.png" width="64" alt=""><br>**Sprocket** | Writes code and believes the clever solution is also the quick one. Warden keeps a list of the exceptions. | DeepSeek V4.1 Flash<br><sub>Free</sub> |
| <img src="img/agents/bolt.png" width="64" alt=""><br>**Bolt** | Builds with what’s already in the repo. Suggest a new dependency and you can hear the fans spin up. | Qwen 4<br><sub>Local</sub> |
| <img src="img/agents/warden.png" width="64" alt=""><br>**Warden** | Reviews the work. “It works on my machine” carries very little weight with someone who lives on the same machine. | Gemma 4<br><sub>Local</sub> |
| <img src="img/agents/scout.png" width="64" alt=""><br>**Scout** | Has read the entire internet once and remembers which page he read it on. Ask him anything and he’ll answer with a link. | Hy4 Flash<br><sub>Free</sub> |
| <img src="img/agents/goblin.png" width="64" alt=""><br>**Goblin** | I give him a research question and let him pick the route. He’s back with five lines and five links while Scout is still writing footnotes. | Qwen 4<br><sub>Local</sub> |
| <img src="img/agents/ember.png" width="64" alt=""><br>**Ember** | Takes over when a coding job stalls. He gets paid per token, so he counts them like coins and spends them where the real bug is. | DeepSeek V4.1 Flash<br><sub>Metered</sub> |
| <img src="img/agents/luna.png" width="64" alt=""><br>**Luna** | Takes the hard engineering jobs and looks after next year’s version of me. When Bolt says “just put it in one file,” Luna asks where the second one goes. | Claude Opus<br><sub>Claude plan</sub> |
| <img src="img/agents/atlas.png" width="64" alt=""><br>**Atlas** | My second opinion from the company across the street. He disagrees with the room often enough to earn the trip. | Codex gpt-6.2-sol<br><sub>ChatGPT plan</sub> |

**Maverick** drops in when I want a competing idea. She says the thing that makes Warden put his pen down and leaves before anyone can ask her to build it.

<sub>Portraits: Diablo 2 iconset by <a href="https://www.iconarchive.com/show/diablo-2-icons-by-topicons.html">Topicons</a> (Juan Manzano), free for non-commercial use and not covered by this repository's MIT licence. <a href="img/agents/CREDITS.md">Credits</a>.</sub>

### How Bolt found the answer in 133 bytes

I wanted to know whether Bolt needed an extra tool to keep huge logs out of its working memory. I gave two agents the same question and let them design the experiment separately.

Maverick wanted to bury one important detail in a hundred kilobytes of noise. Sprocket wanted to replay ten real assignments, including four small ones where the tool should make no difference.

I took Maverick's idea and gave Bolt a 128,553-byte log. Before installing anything, I wanted to see what it could do with the tools already on my PC.

On the first run, Bolt piped the output through `grep`. **It found the right answer in 133 bytes.** On the second, it saved the full log to disk and searched the copy. Same answer, 214 bytes, and I still had the original if I wanted to check.

That settled it for this job. I kept the simpler setup and built a [counter you can run yourself](tool-output.mjs) to see how much text the agents bring back on real assignments.

## Who gets the graphics card?

My PC has one RTX 4070 Ti SUPER with 16 GB of video memory, next to a Ryzen 7 5700X3D and 32 GB of DDR4-3200 RAM. I use it for games, streaming with OBS, editing video in Premiere and running AI models. Bolt uses it to write code, Warden to review it and Goblin to research.

Switching models can take longer than answering the question. I built a lock so only one agent can use the card at a time. If Bolt is coding and I message Minimark, a cloud model answers me while Bolt keeps working.

I tuned both sides of that handoff. On the PC, a larger batch cut Qwen’s speed to less than a third in my tests. In the cloud, Minimark sets each free model’s timeout to three times its recent 90th-percentile response time.

I also gave the PC two modes. I can stream myself coding with the team still working in the cloud. When I play a game, the heavy background jobs stop and the board stays online.

### What a $7.89 bill told me

My first spending report showed that most of the $7.89 I’d spent on DeepSeek came from hours when the GPU was sitting idle. I’d left OBS open. My code saw the process and assumed I was live.

Now, when I’m away, Homebase checks whether OBS is actually streaming, recording, running the replay buffer or using the virtual camera. If OBS is just sitting there, the team gets the card back.

## Scripts do the facts, models do the words

Every night, Minimark puts together a briefing on my projects. What moved? What’s stuck? What’s due next?

I tested ten of my own tasks across four models. Three of them treated an example inside an HTML comment as live project data. I fixed all three in one place by stripping comments before the models saw the text.

That’s how I divide the work now. A script reads the repositories and notes, calculates deadlines and prepares the figures. The model decides what deserves my attention. A second local model checks the draft against the source material.

I also check that each source actually produced the data I expected. A script can exit successfully and still leave a hole in tomorrow’s briefing.

## How Minimark learns from one correction

If I correct Minimark on my phone today, I want the lesson to stick even if I change models tomorrow.

I borrowed an idea from [GEPA](https://arxiv.org/abs/2507.19457). The model writing a better instruction gets to read the grader’s explanation of *why* the answer fell short. That gives it something specific to change.

![My correction becomes a test. Three lessons compete. The winner must fix the answer and preserve earlier results.](img/06-learning-loop.svg)

What gets saved is a short instruction I can read, compare and undo in Git. Once a week I take lessons out one at a time and rerun the tests to see which ones still earn their place.

## Picking a model for the job

I gave ten free coding models on opencode Zen the same small function to write. All ten passed all seven checks. I'd learned almost nothing about which one to put in charge of a queue of work.

The second job spread 15 checks across three files. The models had to fix a CSV parser, build a report on top of it and implement a cache that expires old entries. I used the same command-line client the workers use on real tickets.

| Model | Second task | Time |
|---|---|---|
| DeepSeek V4.1 Flash | pass | 29 s |
| Big Pickle | pass | 55 s, then 100 s |
| Nemotron 3.5 Super VL | pass | 64 s |
| Hy4 Flash | pass | 67 s |
| Flint v1.1 | pass | 99 s |
| Muse Ember 1.1 | pass | 100 s |
| SubQ Savant 1.4 | pass | 116 s |
| Iceman | pass | 119 s |
| MiMo-V2.6-Flash | pass | 335 s, then 287 s |
| Nemotron 3.5 Lightning | fail | 302 s |

Big Pickle and MiMo both did the job twice. One took about a minute to a minute and a half. The other took about five minutes each time. Every worker waiting for the manager pays for that difference in time. I moved Foreman to Big Pickle and kept Sprocket on DeepSeek Flash, the fastest in this trial.

I use those results to pick a starting model for each job. Then I track how the workers do on real assignments.

![The four options for running a job, from the local GPU to subscription plans](img/03-routing.svg)

### When the first choice is unavailable

**MiMo Flash and DeepSeek Flash are both free through OpenCode Zen.** I also use them through metered APIs. The route determines what I pay.

![Each row shows the agent, the model it starts with and the backup provider.](img/04-fallback.svg)

For Rook and Luna I wanted to keep the same tools and instructions even if I ran out of Claude usage halfway through the evening. A small wrapper around Claude Code catches a quota error and retries the prompt through a local proxy. The proxy sends it to MiMo on OpenRouter using the message format the client already speaks.

That solves one of the problems that sent me looking for a better coding client in the first place. I can change the model doing a job without having to move the job into another chat myself.

## How I estimated the savings

From July through December 12, I logged **200,277 Claude calls**. At API list prices, I estimate those calls alone would have cost **$23,917**. My Claude and ChatGPT plans plus OpenRouter and DeepSeek usage came to **under $300** for the same period. That puts my total spending more than **98% below** the Claude API estimate, before counting the value of any Codex work.

### Checking one month of Opus 5.5 usage

I counted each message and request ID pair once in my October Claude Code logs (UTC) and priced 105,496 calls using [Anthropic’s standard rates](https://platform.claude.com/docs/en/about-claude/pricing).

| October usage | Tokens | Rate per million | List-price value |
|---|---:|---:|---:|
| Uncached input | 214,576 | $4.00 | $0.86 |
| Output | 26,292,818 | $20.00 | $525.86 |
| Five-minute cache writes | 612,540,371 | $5.00 | $3,062.70 |
| One-hour cache writes | 75,615,597 | $8.00 | $604.92 |
| Cache reads | 34,636,339,468 | $0.20 | $6,927.27 |
| **Opus 5.5 alone** | | | **$11,121.61** |

The biggest line is the cheapest one per token. A coding session can reuse the same instructions, files and conversation history on every turn. That's how the same material gets counted many times. Even at twenty cents per million tokens, those reads added up to more than the rest combined.

In December, **60% of the team's runs used either my GPU or a free cloud model.** That sample covers 300 runs across 94 of 95 tickets. I excluded one automated comment loop from the breakdown.

| Where the work ran | Share of those runs |
|---|---:|
| My graphics card | 32% |
| Free cloud models | 28% |
| Claude and ChatGPT plans | 27% |
| Metered APIs | 13% |

I built a weekly report so I can see which jobs actually need a paid model. It groups spending by provider and flags calls that came back without a price.

![The Monday check feeds a review by Rook. I decide which models to change.](img/05-weekly-loop.svg)

I scheduled the expanded check for Mondays at 9 a.m. It repeats the coding exercise and collects price and version changes. Rook reviews the results and recommends changes. I decide which ones to make.

## What I got back

I used to spend the first hour back at my desk piecing together what I’d asked for, what had changed and which window had the answer.

Now I can open one ticket on my phone and see the original request, who picked it up, what they changed and the result of the check. If I disagree, I can leave the correction right there.

I built the whole thing on the same PC I use to play games. When I sit down at it now, I get to pick up where I left off.

[All build notes](../)
