# Keeping AI resume edits tied to real experience

*Pathos · Build note · 22 October 2026 · updated 19 December 2026*

[Pathos](https://yourpathos.app) connects a person's job search: roles, resumes, applications, and the next thing they need to do. The resume work has a basic constraint. Improving the wording must not invent the person.

A fluent sentence can still be false. A neatly structured import can still contain a company or skill that was never in the document. Asking a model to stay factual is only one part of the implementation.

## Importing a resume is already a truth problem

The first boundary comes before rewriting. When a model turns a document into structured fields, a valid response shape does not prove that the field values came from the source.

Pathos checks extracted resume strings against the document text after normalizing punctuation and whitespace. Unsupported imported values are omitted. If the remaining result has no useful resume structure, the import is rejected.

This is a stricter job than deciding whether a rewrite sounds reasonable. At this stage, the model is supposed to extract the record, not improve it.

## A job posting is not candidate evidence

The target role tells the optimizer what the employer asks for. It does not establish that the candidate has done those things.

For example, a posting that asks for team leadership cannot justify adding “managed a team of five” to a resume that never says that. That is an illustrative failure case, not an example of a real user's resume.

The editing path can propose clearer wording and a different emphasis. Checks around that proposal look for unsupported numbers, named tools, acronyms, and result claims. The person's source record remains the reference when a proposed edit cannot be supported.

```mermaid
flowchart LR
  R["Person's source record"] --> P["Proposed edit"]
  J["Target job: requirements only"] --> P
  P --> C["Check claims against the source"]
  C --> S["Supported wording for review"]
  C --> H["Unsupported detail held back"]
```

The checks are useful, but they are not a proof that a model understands someone's career. They can miss meaning or reject wording that a person could explain. The review step still matters.

## The result page makes claims too

It is possible to keep the resume text factual and then mislead the person in the explanation.

A “skill found in your record” label needs evidence in that record. A missing requirement should remain a gap. Related business language must not accidentally become evidence of a programming language or a new qualification.

Pathos has regression cases for these distinctions. They include an absent skill staying absent and “go-to-market” wording not establishing the Go programming language.

The result also has to describe the final document. If cleanup restores source wording after a proposed edit fails a check, the explanation cannot keep celebrating the rejected version.

## Keep assistance separate from the person's decision

The same boundary carries into the [Chrome extension](https://chromewebstore.google.com/detail/ecniiinpnbhcjicagdhipdogcajohdip). It can prepare supported application fields, attach a reviewed resume, and draft answers from the candidate's information. Uncertain or sensitive fields stay for review. The candidate submits.

Pathos used to show a match percentage too. I took it out in August, because it mostly measured how much of a posting's wording the resume already used. A number like that can't tell you how an employer's private screening system will behave or predict a hiring decision.

This constraint adds work: source checks, rejected proposals, corrections, and explanations that must stay in agreement. I keep it because the person has to stand behind the application after the software is finished.

## A job board has to be current, not only correct

The same rule applies to the job board. A listing is a claim that a role is open. Pathos checks about 7,200 employer job systems, such as Greenhouse, Lever, Ashby, SmartRecruiters and Workday, and lists a role only while its source still shows it.

In December I found that the checks had been failing for about six weeks. Around 95% of ingest runs stopped before they finished. The median source had last been refreshed about 15 days earlier. The board showed about 29,000 roles, while the tracked companies listed about 210,000 between them. Over the whole period, the board's own copy still said every role had been checked within the last 3 days.

No alarm fired because the watchdog counted stale roles that were still listed. The cleanup job removes those roles, so the count stayed low while the board emptied. The watchdog now also alarms when fewer than 80% of sources are on schedule.

Each check runs in a Supabase Edge Function, which stops a worker that uses too much CPU time or memory. The logs showed three causes:

- **The change fingerprint did BigInt math per character.** It ran over every job's full description on every check, even for unchanged jobs, and took about 60% of the CPU per company. Plain integer math gives the identical fingerprint at a fraction of the cost, so no stored job had to be processed again.
- **All 24 shards started in the same second.** Several runs then shared one worker, and one limit kill ended every run on it. The shards now start 20 seconds apart.
- **Large boards were too big to read whole.** SpaceX's full Greenhouse feed is 42 MB, and Anduril's is 47 MB. Ingest now reads the job list without descriptions, which is 2 to 3 MB, and fetches descriptions only for new or changed jobs.

Fixing the failures also changed what a check costs, so I changed the schedule too. Most boards send an ETag, so an unchanged board now answers `304 Not Modified` with no body. A check that costs that little does not need a 3-day cycle. The busiest boards are now checked every 6 hours, and most others daily. A board that changed more than one run can fetch comes back after 30 minutes for the rest.

```mermaid
flowchart LR
  C["Check a board"] --> E{"Feed changed since the last full read?"}
  E -- "No: 304" --> K["Keep every stored role live"]
  E -- "Yes" --> L["Read the job list"]
  L --> N["Fetch only new or changed roles"]
  N --> B{"All of them fetched?"}
  B -- "Yes" --> S["Store the new ETag"]
  B -- "No" --> R["Check again in 30 minutes"]
```

I also removed the "checked within the last 3 days" line from the board. The board said it throughout the six weeks above, so it was a claim that nothing enforced.

The first two fixes raised the share of finished runs from about 1 in 20 to 31 of 48 in the first measurement. The list-first reads, the ETag checks and the new schedule went live on 19 December, and I have not measured them yet.

[Pathos](https://yourpathos.app) · [Pathos Chrome extension](https://chromewebstore.google.com/detail/ecniiinpnbhcjicagdhipdogcajohdip) · [All build notes](../)
