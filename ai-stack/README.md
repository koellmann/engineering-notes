# Running an assistant and a ten-agent company from one PC

*AI stack · Build note · 12 December 2026*

I have one computer. Its RTX 4070 Ti SUPER with 16 GB also runs my games, OBS, and Premiere. I pay for a Claude plan and a ChatGPT plan, and I have a pay-per-token OpenRouter key and a DeepSeek key.

Each model is good at something different. Claude plans and reviews well, Codex gives a strong second opinion, and cheap models handle volume. Using them together by hand meant moving context between chat windows, so the first goal was to make the hand-offs part of the system.

The second goal was cost. Per-call pricing hides where money goes: an uncached prompt or a background job looks the same as useful work until you add it up. So cost had to be measured per lane and reviewed on a schedule, not read off a monthly bill.

![Three surfaces on top of four price tiers of models](img/01-overview.svg)

## The assistant

Minimark is there all day. It answers me on Discord, reads my notes, tracks projects and deadlines, watches my repos, and summarizes the video links I save.

### A local model on a card with other jobs

The local model is a fine-tuned Qwen with 56B parameters in a 2-bit build, run with a 64k-token context. Most of the work was making it live on a card that has other jobs. I tuned it with sweeps over batch size, context length, and draft tokens. The sweeps settled on a small batch, because a larger one cut speed to under a third, and on re-tuning draft tokens for every new build, because the best value moves with the build.

Heavy work runs at night. When I am away from the desk, it catches up every two hours.

### Code decides who answers

![Four steps from local to plan seats, and what runs in each of the three machine modes](img/03-routing.svg)

If there has been no keyboard or mouse input for 10 minutes, I am away and the local model answers first. At the desk, where I am waiting for the answer, MiMo-V2.6-Flash on OpenRouter answers first for a fraction of a cent, and DeepSeek Flash takes over if it fails.

I compared routing by privacy with routing by cost. Keeping some folders on the local model sent work to slower or paid seats, and I am fine with hosted models seeing my code and notes, so the stack routes by difficulty and cost. The one data rule is that API keys, passwords, and `.env` files never go into a prompt or a ticket.

### Three machine modes

The card that runs the local model also runs my games and my streams. A tray app gives the machine three modes and switches between them on its own:

- **Normal.** Everything runs, and the local model answers when I am away.
- **Stream Mode** is for streaming while I code. OBS opening or going live turns it on. Only the local model stops. The assistant and the team keep working on cloud models, so the stream keeps the GPU and nothing I show on stream goes quiet.
- **Performance Mode** is for games. When the GPU averages more than 60% for two minutes in Stream Mode, the tray moves to Performance Mode and pauses the assistant too. The team keeps working in the cloud. When the game ends and the GPU drops under 25%, the tray goes back to Stream Mode.

The tray reads the OBS log to tell "live" from "just open". With OBS open but idle and me away from the desk, the machine goes back to Normal and the local model gets the card.

### Models write, code publishes

A script gathers the facts. A model picks or writes. Code builds the result from the gathered data, and Claude checks it before anything is published.

The split follows what models are reliable at. Language models are good at choosing and phrasing and weak at exact arithmetic, so in the nightly project summary the script does all the date math and the model does none. I tested the pipeline on ten of my own tasks across four models. Three of the four read an example inside an HTML comment as real data, so the pipeline strips comments before any model reads a file.

### It learns from corrections

![A correction becomes a test, three drafts compete, and only a draft that keeps every old test is saved](img/06-learning-loop.svg)

A correction is a training example: my question, the wrong answer, and what was right. Code turns it into a test and adds rewordings of the question, so a lesson that only memorizes one sentence does not pass.

When a new correction comes in, the assistant takes the whole test set. Each failing answer goes back to the model that writes lessons, with what the assistant said and the grader's reason, the same way [GEPA](https://arxiv.org/abs/2507.19457) reflects on traces to improve a prompt. It writes three rival lessons, Claude approves each one against the evidence, and the best one has to pass the whole set. A draft is saved only if the total score holds and no test that passed before slips.

Once a week the loop works again on any test that still fails, and takes every lesson out in turn and reruns the tests, which shows the lessons nothing depends on. Everything lives in Markdown and JSON files under git. There is no database and no vector store.

## The company

[Paperclip](https://github.com/paperclipai/paperclip) gives you an org chart of AI agents, a ticket board, and heartbeats. Each seat is a CLI agent (Claude Code, Codex, or opencode) pointed at one model.

![Rook leads, Foreman manages, the workers below](img/02-company.svg)

<table>
<tr><td align="center" valign="top" width="20%"><img src="img/agents/rook.png" width="96" height="96" alt="Rook"><br><b>Rook</b><br><sub>Lead: plans, routes, accepts</sub><br><code>Claude Opus</code><br><sub>Claude plan</sub></td><td align="center" valign="top" width="20%"><img src="img/agents/luna.png" width="96" height="96" alt="Luna"><br><b>Luna</b><br><sub>Senior engineer, hard problems</sub><br><code>Claude Opus</code><br><sub>Claude plan</sub></td><td align="center" valign="top" width="20%"><img src="img/agents/atlas.png" width="96" height="96" alt="Atlas"><br><b>Atlas</b><br><sub>Senior engineer, second opinion</sub><br><code>Codex gpt-6.2-sol</code><br><sub>ChatGPT plan</sub></td><td align="center" valign="top" width="20%"><img src="img/agents/foreman.png" width="96" height="96" alt="Foreman"><br><b>Foreman</b><br><sub>Manager: runs packages, reads the checks</sub><br><code>Big Pickle</code><br><sub>free</sub></td><td align="center" valign="top" width="20%"><img src="img/agents/ember.png" width="96" height="96" alt="Ember"><br><b>Ember</b><br><sub>Backup engineer</sub><br><code>DeepSeek V4.1 Flash</code><br><sub>per token</sub></td></tr>
<tr><td align="center" valign="top" width="20%"><img src="img/agents/sprocket.png" width="96" height="96" alt="Sprocket"><br><b>Sprocket</b><br><sub>Engineer</sub><br><code>DeepSeek V4.1 Flash</code><br><sub>free</sub></td><td align="center" valign="top" width="20%"><img src="img/agents/scout.png" width="96" height="96" alt="Scout"><br><b>Scout</b><br><sub>Research</sub><br><code>Hy4 Flash</code><br><sub>free</sub></td><td align="center" valign="top" width="20%"><img src="img/agents/bolt.png" width="96" height="96" alt="Bolt"><br><b>Bolt</b><br><sub>Engineer</sub><br><code>Qwen 4</code><br><sub>local</sub></td><td align="center" valign="top" width="20%"><img src="img/agents/miso.png" width="96" height="96" alt="Miso"><br><b>Miso</b><br><sub>Reviewer</sub><br><code>Gemma 4</code><br><sub>local</sub></td><td align="center" valign="top" width="20%"><img src="img/agents/goblin.png" width="96" height="96" alt="Goblin"><br><b>Goblin</b><br><sub>Engineer, uncensored</sub><br><code>Qwen 4 uncensored</code><br><sub>local</sub></td></tr>
</table>

<sub>Portraits: Diablo II icons, non-commercial use.</sub>

A goal goes to Rook, the lead, which runs on Claude Opus through my plan. Rook either does a small job itself or splits it into one to four packages. Each package names a worker, a fallback worker, a check command, and a reviewer. Foreman runs the packages on a free model. Rook accepts a package only on the check's real output, not on a worker saying it is done.

Not every job needs a plan. When I ask Minimark for something small, one clear step with a check, it sends the ticket straight to Foreman, so it never uses plan quota. Follow-up notes on a ticket are held and sent as one comment, because every comment wakes the agent.

In one run this week I gave the company two small Node modules and a check script to write. The GPU was busy, so Rook left the GPU workers out and gave the job to Sprocket on a free model. `node check.js` exited 0 and Rook closed the ticket. It cost nothing.

In its first five days the company took 91 tickets and made 311 agent runs. 116 of those runs were on my own GPU. All agents together spent $3.27 in metered tokens.

### Choosing the structure

I tested two structures. In the first, a routing layer between the lead and the manager picked the model for each job. In the second, the lead plans and routes in one step. Over 36 runs the routing layer added a hand-off and $1.23, and with Opus as the lead it repeated a decision the lead had already made. The company runs on the second structure: Rook plans and routes, Foreman runs the work.

### Free models

Free models change every week: new ones appear, and old ones pick up rate limits or disappear. So the free tier is a pool, not a fixed list. Homebase pulls every free model from opencode Zen and OpenRouter and keeps a record for each one: runs, passes, rate-limit errors, and server errors. Three rate-limit errors in a row put a model on a cooldown, and repeated server errors switch it off for a while. A ticket that asks for "a free model" gets the model with the best pass rate that is available at that moment.

To choose the workers' models, I gave the ten free coding models on opencode Zen the same two tasks, through the same CLI the workers use. The first, a small function with seven checks, could not tell them apart: all ten passed. The second had three files: a CSV parser with a bug to find, a report built on it, and a cache with expiry, with 15 checks.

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

Sprocket stays on DeepSeek Flash, the fastest. Scout moved to Hy4 Flash: it reads a million tokens of sources at once, and it draws on a different rate limit than Sprocket. Foreman moved from MiMo to Big Pickle: MiMo passed twice but took about five minutes each time, and a manager that slow holds up every package.

The same task now runs on every free model each Monday, and the results feed the pool's pass rates. The workers' models follow the latest results, not this one test.

### Fallback chains

![Each seat with its first choice and the seats that take over](img/04-fallback.svg)

Every seat has a next step, so a quota error at night or a busy GPU never stops work. The order always runs from local to cloud and from cheap to expensive, and never from one local model to another: a model swap on the card takes 25 to 30 seconds, longer than most cloud answers.

The plan seats use the most interesting link. Rook and Luna call a small wrapper around the Claude Code CLI. When Claude reports a usage or rate limit, the wrapper reruns the same prompt with the CLI's base URL pointed at a local proxy, which forwards it to MiMo-V2.6-Flash on OpenRouter's Anthropic-compatible endpoint. The CLI, tools, and instructions stay the same; only the model changes for that run.

## Handing work between engines

I never copy context between chat windows. When I tell an agent to give a job to Codex, Claude, a free model, or the team, the agent writes a handover file with the goal, folder, files, what done looks like, and the check. A small script then opens a new T3 Code thread on that engine, and the thread starts by reading the file. For the team, the script files a Paperclip ticket for Rook instead. Claude Code, Codex, and opencode all follow the same instruction, so a handover looks the same whichever agent writes it.

## Cost

![The Monday model check feeds a review by Rook, and I decide](img/05-weekly-loop.svg)

Nothing has a budget cap. Instead, a plain script runs every Monday. It gives every free model the coding task, records price and version changes, and adds up the week's spend: Paperclip by agent, the assistant by lane, and DeepSeek by balance. Rook reads that report on its next normal run and writes a review with the biggest costs, models to move, free models to adopt or drop, and one to three concrete savings. I decide what changes.

The first report already drove a decision. Its per-lane breakdown showed that most of the week's $7.89 of DeepSeek came from hours when the GPU was idle but counted as busy because OBS was open. So the machine modes read the OBS log and close the local step only while OBS is streaming or recording, and that work now runs locally for free.

## Decisions from testing

- **Free models through their own CLI.** opencode's free models are served for the opencode CLI, not for direct HTTP calls. Agents use them through the CLI, and scripts that call a model directly use OpenRouter's `:free` models.
- **One model on the card at a time.** A 16 GB card holds one large model. Two local jobs at once make Ollama swap models instead of running them. Team agents queue on one GPU lock, a team agent on the card sends Minimark to its cloud brain, and a Minimark answer on the card makes the next team agent wait.
- **The remote board cannot create companies.** The team board is reachable from my phone through a gateway. Creating a company is a setup step, so the gateway allows it only from the PC.
- **An empty success counts as a failure.** A job that reports `ok` but produced nothing is treated as a failed source upstream, so a quiet outage shows up the same day.

## Where this fits

More companies are moving to models they host and tune themselves, next to hosted ones they pay for by the token.

Making that mix dependable takes the layer I built here: routing in code, output that is checked before it ships, corrections that become tests, and a gate on every change in behavior. The correction log is already in the shape tuning data needs: input, wrong output, right output. Today the loop updates a text file. Point the same examples, tests, and gate at adapter weights and it is a training run.

The first weekly cost review runs on 14 December.

[All build notes](../)
