# Running an assistant and a ten-agent company from one PC

*AI stack · Build note · 12 December 2026*

I tried just about every AI coding client and agent manager I could get my hands on. Somehow I always ended up with the same job. I was the guy in between.

One agent knew why I wanted a change. Another had written the code. A third had spotted a problem with it. I was the only one who knew the whole story. Every time I switched windows, I had to tell it again.

I build games, make tools for streamers and run my own streams. By the time I get back to a project, I need to know where I left it, what changed while I was away and which decisions still need me. Multiply that by every project I have going at once and you get a pretty good idea of why I kept trying new tools.

I liked parts of a lot of those tools. None of them took over the job I needed help with most. So I built that part myself.

Today I have two ways into that same work. **Minimark** is the assistant I talk to on Discord. It reads my project notes, checks my calendar, follows changes in my code and can give work to the team. **The company** is ten AI agents with different jobs. They share a board in [Paperclip](https://github.com/paperclipai/paperclip), an open-source project that supplies the tickets, assignments and machinery for waking agents up.

I built the parts that decide who gets the work, what happens when they're unavailable, and what evidence comes back to me. I also had to leave enough of the computer free to play a game.

![How my phone, coding desk and team board share local and cloud models](img/01-overview.svg)

## What ten agents actually do

Each agent has a name, a job and a set of instructions. I can change the model behind a role. A small job might involve just two.

I can give Minimark a job from my phone. If I can describe it in one step and say how to check the result, it goes straight to Foreman, the manager. If it spans several files, needs a design decision or lacks a clear check, it goes to Rook, the lead. The reply tells me why.

Rook can break the job into up to four pieces. Each piece travels with the name of the worker, a backup, a reviewer and a command to check the work. Foreman coordinates the workers. Rook gets the output of the check when it comes time to accept the work.

That last bit matters to me. If I have to open three chat windows to reconstruct what happened, I'm back where I started.

![How a job moves from Minimark to Rook or Foreman and then to a worker](img/02-company.svg)

<details>
<summary>Meet the team and see which model does each job</summary>

<table>
<tr><td align="center" valign="top" width="20%"><img src="img/agents/rook.png" width="96" height="96" alt="Rook"><br><b>Rook</b><br><sub>Lead: plans, routes, accepts</sub><br><code>Claude Opus</code><br><sub>Claude plan</sub></td><td align="center" valign="top" width="20%"><img src="img/agents/luna.png" width="96" height="96" alt="Luna"><br><b>Luna</b><br><sub>Senior engineer, hard problems</sub><br><code>Claude Opus</code><br><sub>Claude plan</sub></td><td align="center" valign="top" width="20%"><img src="img/agents/atlas.png" width="96" height="96" alt="Atlas"><br><b>Atlas</b><br><sub>Senior engineer, second opinion</sub><br><code>Codex gpt-6.2-sol</code><br><sub>ChatGPT plan</sub></td><td align="center" valign="top" width="20%"><img src="img/agents/foreman.png" width="96" height="96" alt="Foreman"><br><b>Foreman</b><br><sub>Manager: runs packages, reads the checks</sub><br><code>Big Pickle</code><br><sub>free</sub></td><td align="center" valign="top" width="20%"><img src="img/agents/ember.png" width="96" height="96" alt="Ember"><br><b>Ember</b><br><sub>Backup engineer</sub><br><code>DeepSeek V4.1 Flash</code><br><sub>per token</sub></td></tr>
<tr><td align="center" valign="top" width="20%"><img src="img/agents/sprocket.png" width="96" height="96" alt="Sprocket"><br><b>Sprocket</b><br><sub>Engineer</sub><br><code>DeepSeek V4.1 Flash</code><br><sub>free</sub></td><td align="center" valign="top" width="20%"><img src="img/agents/scout.png" width="96" height="96" alt="Scout"><br><b>Scout</b><br><sub>Research: long, cited reports</sub><br><code>Hy4 Flash</code><br><sub>free</sub></td><td align="center" valign="top" width="20%"><img src="img/agents/bolt.png" width="96" height="96" alt="Bolt"><br><b>Bolt</b><br><sub>Engineer</sub><br><code>Qwen 4</code><br><sub>local</sub></td><td align="center" valign="top" width="20%"><img src="img/agents/warden.png" width="96" height="96" alt="Warden"><br><b>Warden</b><br><sub>Reviewer</sub><br><code>Gemma 4</code><br><sub>local</sub></td><td align="center" valign="top" width="20%"><img src="img/agents/goblin.png" width="96" height="96" alt="Goblin"><br><b>Goblin</b><br><sub>Research: picks its own route, returns only the answer</sub><br><code>Qwen 4</code><br><sub>local</sub></td></tr>
</table>

<sub>Portraits: Diablo 2 iconset by <a href="https://www.iconarchive.com/show/diablo-2-icons-by-topicons.html">Topicons</a> (Juan Manzano), free for non-commercial use and not covered by this repository's MIT licence. <a href="img/agents/CREDITS.md">Credits</a>.</sub>

</details>

### The job that passed

I gave the team a small assignment to see the whole handoff work. Write two JavaScript functions, one to count words and one to turn a title into something I could put in a web address. Write a script to check both.

My graphics card was busy. Rook sent the job to Sprocket on a free cloud model. Sprocket wrote the functions and the checks. Rook ran `node check.js`, got a successful exit and closed the ticket.

A closer look at the finished code turned up a surprise. These two titles look identical on screen. The function gives them different web addresses.

| Title | How the last letter of Café is stored | Result |
|---|---|---|
| Café au lait 42 | An `e` followed by an accent | `cafe-au-lait-42` |
| Café au lait 42 | A single `é` | `caf-au-lait-42` |

The code keeps the letters a through z and discards the rest. The first spelling leaves an `e` behind. The second loses the whole letter. The worker had even thought to test accented text. It picked the first spelling.

The check still passes. If I want those titles to lead to the same page, I need to make that part of the assignment. Giving a reviewer the job of finding a case the author missed is worth more here than asking a second agent to run the same command.

### The ticket with 440 comments

A comment on my board can wake the agent assigned to the ticket. One agent posted a comment without identifying itself as the author. The board treated it as a message from me. The agent woke up, replied, and woke itself up again.

That one ticket collected 440 comments.

Agents now have to identify themselves and the run they belong to. A separate script checks active tickets every ten minutes. If it finds 25 comments in an hour on one ticket, it blocks the ticket and pauses the agent. I also had to change how my own messages work. I can now ask Minimark to hold my follow-up notes. After 30 quiet minutes it sends them together and the agent wakes once.

### The loop the board couldn't see

The comment guard watches the board. A different loop can happen entirely inside one agent's work session.

On 8 December, Bolt kept reading the same sections of three files that handle calendar and email. I counted 1,062 tool results in that run. Only three reached 20,000 bytes. Looking for big results alone would have missed most of the problem.

So I counted how often a tool returned exactly the same text twice in one run. I ignored results smaller than 1,000 bytes so routine acknowledgements wouldn't dominate the count. Each copy after the first counts as a repeat.

**735 results were repeats.** They accounted for 3,993,765 of the 5,067,125 bytes of tool output in that run, about 79%. One 5,713-byte result from `calendar.ts` came back 112 times.

Those are bytes in the tool logs. The client can trim earlier messages, so I can't turn that percentage into a claim about tokens saved. Sometimes a second read is exactly what I want, especially after a change. A hundred identical answers give me a very different place to start debugging.

[Run the counter yourself](tool-output.mjs) with Node.js. I adapted the counting logic from the weekly report and gave it a small example that needs no account or private logs. From this folder, run `node tool-output.mjs --example`. You'll see one large result and four repeats. All four repeats are below the large-output threshold.

## The lore

None of this is true. All of it is canon.

Everyone lives in one tower under my desk: a Ryzen 7 5700X3D, 32 GB of DDR4-3200 RAM in two 16 GB sticks, and one RTX 4070 Ti SUPER with 16 GB of VRAM. Bolt, Warden and Goblin live inside the card and take turns, because 16 GB is a studio apartment. Everyone else commutes in from the cloud.

- **Rook** was chiselled out of the castle wall the day somebody asked "should we even build this?" and nobody had an answer. Iron visor, no visible mouth. It speaks twice per job, once to plan and once to accept, and spends the rest of the time looking like a statue. People assume it's asleep. It isn't.
- **Foreman** is a cow. Nobody remembers hiring her. She walked in from a field, picked up the clipboard nobody wanted and has been glaring at vague tickets ever since. She runs on a model called Big Pickle and will not be taking questions about that.
- **Sprocket** has blue war paint, a spiked shoulder pad and a strong opinion that the clever version is also the quick version. Sometimes it is. Warden keeps a list of the other times.
- **Bolt** is a small, cheerful fire who lives inside the graphics card. He likes things that already exist and gets visibly warmer when someone suggests a new dependency. When he's working, you can hear the fans.
- **Warden** died years ago and found it did wonders for his patience. Big green head, all brain. He reviews every claim twice and has never once taken "it works on my machine" as evidence. He shares the card with Bolt, and the two of them still don't talk about the hour they spent taking turns loading.
- **Scout** is an old man with a walking stick who has read the entire internet once and remembers which page he read it on. Ask him anything and he'll answer with a link. He finds the outside world fascinating and doesn't trust anything it said last year.
- **Ember** is a red, horned demon who looks like the end of the world and is actually the most careful one in the building. He gets paid per token, so he counts them like coins and only spends them where the real bug is. He hates a fix that only hides the symptom.
- **Atlas** is a pale, silver-haired engineer from the company across the street. He only comes over when I call, and he disagrees with the room on principle. He's right just often enough that I keep inviting him.
- **Luna** wears a gold circlet nobody gave her and keeps the code tidy enough that next year's me can still read it. When Bolt says "just put it in one file", Luna asks where the second one goes.
- **Goblin** is a mud-coloured blob with his tongue out who moved up from the basement to the library, mostly to annoy Scout. Tell him what you want, never how to find it. He vanishes, comes back with five lines and a link each, and refuses to say where he went. Scout is still writing footnotes.
- **Maverick** isn't on the payroll. She turns up with a blonde ponytail and red lipstick when someone asks for a really different idea, says the thing that makes Warden put his pen down, and leaves before anyone can ask her to build it.

## Who gets the graphics card?

My PC has one RTX 4070 Ti SUPER with 16 GB of video memory, next to a Ryzen 7 5700X3D and 32 GB of RAM. I use it for games, streaming with OBS, editing video in Premiere and running AI models. Two of the team members use it too. Bolt writes code and Warden reviews it.

At one point Bolt and Warden spent an hour taking turns loading their models. By the time one was ready to work, the other needed the memory. I had two busy workers and very little work to show for it.

Now one agent gets the card at a time. The next one waits. If I message Minimark while they're using it, a cloud model answers me. Switching local models takes 25 to 30 seconds on my PC. Most cloud replies arrive before the second model would even be ready.

Streaming and gaming turned out to need different rules. When I stream myself coding, I still want the team working. Stream Mode frees the card and keeps the team available through the cloud. Performance Mode stops the heavier background services for a game. I originally stopped the small service that checks access to the team board too. For three hours the connection to my house was up and I still couldn't reach the board. That service now stays running.

### When I'm waiting for an answer

If I haven't touched the keyboard or mouse for ten minutes and the card is available, Minimark tries the local model first. At my desk, it tries free cloud models first. In one of my checks, Nemotron 3 Ultra picked the right tool in about two seconds.

<details>
<summary>How I set time limits and tuned the local model</summary>

A slow model needs a different deadline from a fast one. Minimark records recent response times for each free chat model. After five answers, it takes the time that nine out of ten answers beat and allows three times that long. If the provider says I've sent too many requests, Minimark waits until the stated reset time before trying that model again. MiMo and DeepSeek are the paid backups.

The local assistant runs a fine-tuned Qwen with 56 billion parameters, stored at two bits per weight, with room for 64,000 tokens of context. In my tuning runs a larger batch cut speed to less than a third. The best number of tokens to predict ahead changed between builds, so I measure it again when I change builds.

</details>

## How I taught Minimark to take a correction

Three out of four models made the same mistake on a set of ten tasks I gave them. They read an example hidden in an HTML comment and treated it as real project data.

I could fix all three by removing the comments before handing over the text. That changed how I divided up the nightly briefing. A script reads my notes and repositories, counts the days to each deadline and prepares the figures. The model picks what deserves my attention. A second local model checks the draft against the source material before it goes into my notes.

Other mistakes depend on what I meant. For those, I wanted to be able to explain something once and have the explanation survive a change of model.

![A correction becomes a test. Three proposed lessons compete against earlier corrections.](img/06-learning-loop.svg)

I save the question, the answer I got and the correction. The system turns that example into a test and asks the question several ways. A proposed lesson goes into a plain-text instruction file that the assistant reads before answering. I can inspect the change in Git and reverse it.

The interesting question is what happens to yesterday's answers. A lesson can fix the latest mistake by making the assistant too cautious on a dozen other questions.

I borrowed an idea from [GEPA](https://arxiv.org/abs/2507.19457). The model writing the lesson gets to read *why* the grader rejected an answer. It proposes three alternatives. Claude checks them against the evidence, then the strongest candidate faces the existing tests. If a previously passing test slips, I keep the old instructions. A weekly pass removes lessons one at a time to see which ones still earn their place.

That loop has its own failure modes. After a Python function moved, the learning script couldn't import it. The nightly log recorded the error 21 times while the larger job kept reaching its finish line. The morning brief could still arrive. From my phone, everything looked normal.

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

Two small tasks make a useful first cut. They tell me very little about how well a model will navigate a codebase I've worked on for a year. I keep the results alongside the outcomes of real runs. Even those need care. On one ticket the manager successfully reported that work was blocked. The worker finished it later. Both runs counted as successes.

### When the first choice is unavailable

![Examples of how the assistant and workers switch models when the GPU is busy or a provider limits usage](img/04-fallback.svg)

For Rook and Luna I wanted to keep the same tools and instructions even if I ran out of Claude usage halfway through the evening. A small wrapper around Claude Code catches a quota error and retries the prompt through a local proxy. The proxy sends it to MiMo on OpenRouter using the message format the client already speaks.

That solves one of the problems that sent me looking for a better coding client in the first place. I can change the model doing a job without having to move the job into another chat myself.

## Where the $10,000 figure comes from

In October alone, I used more than $10,000 worth of Claude at API list prices. I was on a flat monthly plan.

I went back to the Claude Code logs to check whether that number held up. I took October in UTC, counted each message ID and request ID pair once, and priced just the 105,496 Opus 5.5 calls. Here's the arithmetic using [Anthropic's standard API rates](https://platform.claude.com/docs/en/about-claude/pricing) per million tokens.

| October usage | Tokens | Rate per million | List-price value |
|---|---:|---:|---:|
| Uncached input | 214,576 | $4.00 | $0.86 |
| Output | 26,292,818 | $20.00 | $525.86 |
| Five-minute cache writes | 612,540,371 | $5.00 | $3,062.70 |
| One-hour cache writes | 75,615,597 | $8.00 | $604.92 |
| Cache reads | 34,636,339,468 | $0.20 | $6,927.27 |
| **Opus 5.5 alone** | | | **$11,121.61** |

The biggest line is the cheapest one per token. A coding session can reuse the same instructions, files and conversation history on every turn. That's how the same material gets counted many times. Even at twenty cents per million tokens, those reads added up to more than the rest combined.

My original estimate across all Claude models was $23,917 for 200,277 calls from July through 12 December. The table above is the part I could check independently against one model's rates.

My actual spending across providers was under $300 over that period, roughly $50 a month.

I pay for Claude and ChatGPT plans, plus metered calls through OpenRouter and DeepSeek. I already owned the PC. A local run uses electricity and ties up the card. A run on a subscription uses some of the allowance I might want for my own coding later.

In my December sample the team took 95 tickets. I set aside the ticket that produced 440 comments so I could see how the other work was distributed. That left 300 agent runs.

| Where the work ran | Share of those runs |
|---|---:|
| My graphics card | 32% |
| Free cloud models | 28% |
| Claude and ChatGPT plans | 27% |
| Metered APIs | 13% |

That gives me two different questions to ask. For routine work, can I move more of it to the 60% that used neither a subscription allowance nor a metered API? For the runaway ticket, why did I let the system do that much work in the first place?

The 12 December review showed $7.89 in direct DeepSeek spending since tracking began on 8 December. I can see that in the balance. Attributing every cent to a particular job is harder. An audit of the weekly report found 189 calls in the database and 177 in the summary. A ten-row cutoff had hidden the rest. Of the 17 calls with no recorded price, eight appeared beside a $0 figure and nine were missing entirely.

The report now shows every group and marks unknown prices. It gives me a week of assistant activity alongside month-to-date figures for the team and DeepSeek. I keep those figures separate because the periods differ and the same usage can appear in more than one place.

![The Monday check feeds a review by Rook. I decide which models to change.](img/05-weekly-loop.svg)

I scheduled the expanded check for Mondays at 9 a.m. It repeats the coding exercise and collects price and version changes. Rook reviews the results and recommends changes. I decide which ones to make.

One last detail almost kept that report from reaching me. Windows was set to stop the job after 12 minutes. The first attempts in the table above add up to 21 minutes and 26 seconds. I extended the limit before the first scheduled run.

## Would I get as much done with one assistant?

I don't have a fair comparison yet. I'd want to give both setups similar jobs, count how often I had to step in, and come back a week later to see which fixes held up. I'd include the time I spend keeping this system running. The ticket with 440 comments belongs in that calculation.

What I can do today is send a job from my phone, leave the computer to choose an available worker, and come back to a ticket with the assignment, the discussion and the result of the check in one place.

That's the part I wanted when I was trying all those different tools. When I finally have time to sit down with a project again, I want to spend it deciding what to build next. I don't want to spend the first hour telling everybody what happened last time.

[All build notes](../)
