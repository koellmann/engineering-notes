# Running an assistant and a ten-agent company from one PC

*AI stack · Build note · 12 December 2026*

I have one computer. Its RTX 4070 Ti SUPER with 16 GB also runs my games, OBS, and Premiere. I pay for a Claude plan and a ChatGPT plan, and I have a pay-per-token OpenRouter key and a DeepSeek key.

Each model is good at something different. Claude plans and reviews well, Codex gives a strong second opinion, and cheap models handle volume. Using them together by hand meant moving context between chat windows, so the first goal was to make the hand-offs part of the system. The result is two pieces: Minimark, an assistant I wrote, and a ten-agent company that runs on [Paperclip](https://github.com/paperclipai/paperclip), an open-source tool for running AI agents as a company.

The second goal was cost. Per-call pricing hides where money goes: an uncached prompt or a background job looks the same as useful work until you add it up. So cost had to be measured per lane and reviewed on a schedule, not read off a monthly bill.

![Three surfaces on top of four price tiers of models](img/01-overview.svg)

## The assistant

Minimark is there all day. It answers me on Discord, reads my notes, tracks projects and deadlines, watches my repos, and summarizes the video links I save.

### A local model on a card with other jobs

The local model is a fine-tuned Qwen with 56B parameters in a 2-bit build, run with a 64k-token context. Most of the work was making it live on a card that has other jobs. I tuned it with sweeps over batch size, context length, and draft tokens. The sweeps settled on a small batch, because a larger one cut speed to under a third, and on re-tuning draft tokens for every new build, because the best value moves with the build.

Heavy work runs at night. When I am away from the desk, it catches up every two hours.

### Code decides who answers

![Four steps from local to plan seats](img/03-routing.svg)

If there has been no keyboard or mouse input for 10 minutes, I am away and the local model answers first. At the desk, where I am waiting for the answer, free models on OpenRouter answer first: Nemotron 3 Ultra called the right tool in about two seconds when I tested it. If they hit a rate limit, MiMo-V2.6-Flash answers for a fraction of a cent, then DeepSeek Flash. A free model that hits its rate limit sits out until the reset time OpenRouter gives, or for its one-minute window when it gives none. A free model is cut off only when it takes three times longer than 90% of its own recent answers, so the limit follows each model's real speed.

### Scripts do the facts, models do the words

Every night Minimark writes me a summary of my projects: what is due, what moved, and what is stuck. A language model is good at deciding what matters and saying it clearly, and bad at exact arithmetic such as counting the days to a deadline. So a script reads the repos and notes first and works out every date and number. The model gets those finished facts and only chooses what to mention and how to say it. No number in the summary comes from the model, and Claude reads the result before it goes out.

I tested this pipeline on ten of my own tasks across four models. Three of the four read an example inside an HTML comment as real data, so the script now strips comments before any model reads a file.

### It learns from corrections

![A correction becomes a test, three drafts compete, and only a draft that keeps every old test is saved](img/06-learning-loop.svg)

When the assistant gets something wrong, I tell it. That correction is saved as a training example: my question, the wrong answer, and what was right. The assistant does not learn by changing its model. It learns by adding a short lesson to its instructions, a plain-text file it reads before every answer.

A lesson can go wrong too. A rule written to fix today's mistake can break an answer that was right last week. So every saved correction becomes a test, with rewordings of the question so a lesson that only memorizes one sentence does not pass, and a new lesson is kept only if the assistant still passes the tests from every earlier correction.

The lessons are written with the method from [GEPA](https://arxiv.org/abs/2507.19457), a 2025 paper on improving prompts without retraining a model. Instead of a numeric score alone, a model reads each failed attempt in plain language: the question, the answer, and why the grader marked it wrong. It then writes a better version of the prompt, and only versions that score better on the tests survive. Here, each failing answer goes to the model that writes lessons, with the grader's reason. It writes three rival lessons, Claude checks each one against the evidence, and the best one has to pass the whole test set. A draft is saved only if the total score holds and no test that passed before slips.

Once a week the loop works again on any test that still fails, and takes every lesson out in turn and reruns the tests, which shows the lessons nothing depends on. Everything lives in Markdown and JSON files under git. There is no database and no vector store.

## The company

[Paperclip](https://github.com/paperclipai/paperclip) gives you an org chart of AI agents, a ticket board, and heartbeats. Each seat is a CLI agent (Claude Code, Codex, or opencode) pointed at one model.

![Rook leads, Foreman manages, the workers below](img/02-company.svg)

<table>
<tr><td align="center" valign="top" width="20%"><img src="img/agents/rook.png" width="96" height="96" alt="Rook"><br><b>Rook</b><br><sub>Lead: plans, routes, accepts</sub><br><code>Claude Opus</code><br><sub>Claude plan</sub></td><td align="center" valign="top" width="20%"><img src="img/agents/luna.png" width="96" height="96" alt="Luna"><br><b>Luna</b><br><sub>Senior engineer, hard problems</sub><br><code>Claude Opus</code><br><sub>Claude plan</sub></td><td align="center" valign="top" width="20%"><img src="img/agents/atlas.png" width="96" height="96" alt="Atlas"><br><b>Atlas</b><br><sub>Senior engineer, second opinion</sub><br><code>Codex gpt-6.2-sol</code><br><sub>ChatGPT plan</sub></td><td align="center" valign="top" width="20%"><img src="img/agents/foreman.png" width="96" height="96" alt="Foreman"><br><b>Foreman</b><br><sub>Manager: runs packages, reads the checks</sub><br><code>Big Pickle</code><br><sub>free</sub></td><td align="center" valign="top" width="20%"><img src="img/agents/ember.png" width="96" height="96" alt="Ember"><br><b>Ember</b><br><sub>Backup engineer</sub><br><code>DeepSeek V4.1 Flash</code><br><sub>per token</sub></td></tr>
<tr><td align="center" valign="top" width="20%"><img src="img/agents/sprocket.png" width="96" height="96" alt="Sprocket"><br><b>Sprocket</b><br><sub>Engineer</sub><br><code>DeepSeek V4.1 Flash</code><br><sub>free</sub></td><td align="center" valign="top" width="20%"><img src="img/agents/scout.png" width="96" height="96" alt="Scout"><br><b>Scout</b><br><sub>Research</sub><br><code>Hy4 Flash</code><br><sub>free</sub></td><td align="center" valign="top" width="20%"><img src="img/agents/bolt.png" width="96" height="96" alt="Bolt"><br><b>Bolt</b><br><sub>Engineer</sub><br><code>Qwen 4</code><br><sub>local</sub></td><td align="center" valign="top" width="20%"><img src="img/agents/warden.png" width="96" height="96" alt="Warden"><br><b>Warden</b><br><sub>Reviewer</sub><br><code>Gemma 4</code><br><sub>local</sub></td><td align="center" valign="top" width="20%"><img src="img/agents/goblin.png" width="96" height="96" alt="Goblin"><br><b>Goblin</b><br><sub>Engineer, uncensored</sub><br><code>Qwen 4 uncensored</code><br><sub>local</sub></td></tr>
</table>

A goal goes to Rook, the lead, which runs on Claude Opus through my plan. Rook either does a small job itself or splits it into one to four packages. Each package names a worker, a fallback worker, a check command, and a reviewer. Foreman runs the packages on a free model. Rook accepts a package only on the check's real output, not on a worker saying it is done.

Not every job needs a plan. When I ask Minimark for something small, one clear step with a check, it sends the ticket straight to Foreman, so it never uses plan quota. Code makes that call, not the chat model: a long brief, more than one step or file, a design choice, or no check to accept on sends the ticket to Rook, and the reply says why. Follow-up notes on a ticket are held and sent as one comment, because every comment wakes the agent.

In one run this week I gave the company two small Node modules and a check script to write. The GPU was busy, so Rook left the GPU workers out and gave the job to Sprocket on a free model. `node check.js` exited 0 and Rook closed the ticket. It cost nothing.

From 7 to 13 December the company took 95 tickets. Leaving out one ticket that looped before the runaway guard existed, it made 300 agent runs: 32% on my own GPU, 28% on free models, 27% on the plan seats, and 13% on pay-per-token models. So 60% of the runs cost nothing per run.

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

## Cost

Claude Code logs every model call with its token counts, so I priced my own use at Anthropic's API list prices. The logs hold 200,277 calls from July to December 2026.

| | October, before the stack | 1 to 12 December, with the stack |
|---|---|---|
| Claude use at API list prices | $12,660 | $1,589 |
| Days with Claude use | 24 | 13 |
| List-price value per day | $528 | $122 |

Everything in October went through Claude, most of it on Opus. Paid at list prices, that month would have cost about $12,700; November, about $5,500. I paid a flat Claude Max 5x plan instead, which cost less than 2% of that list price. With the company and the free models taking routine work, the list-price value of my Claude use per day fell 77% from October to December, which leaves the plan's limits free for the hard work.

The metered side stays small: $2.29 on OpenRouter since that key was made on 10 December, and $7.89 of DeepSeek in the first week the report covered. Most of the cost is the cache: in October, 62% of the list-price total was cache reads, 33% was cache writes and under 5% was output, so a long session on a large codebase costs far more than its few output tokens suggest.

![The Monday model check feeds a review by Rook, and I decide](img/05-weekly-loop.svg)

Nothing has a budget cap. Instead, a plain script runs every Monday. It gives every free model the coding task, records price and version changes, and adds up the week's spend: Paperclip by agent, the assistant by lane, and DeepSeek by balance. Rook reads that report on its next normal run and writes a review with the biggest costs, models to move, free models to adopt or drop, and one to three concrete savings. I decide what changes.

The first report already drove a decision. Its per-lane breakdown showed that most of the week's $7.89 of DeepSeek came from hours when the GPU was idle but counted as busy because OBS was open. Now the GPU counts as busy only while OBS is streaming or recording, and that work runs locally for free.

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
