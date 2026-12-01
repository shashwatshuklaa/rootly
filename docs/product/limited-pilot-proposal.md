# Proposed limited pilot

**Status:** Proposal for review; no pilot, provider, hosting service, participant recruitment, data permission, budget, or release approval is authorized by this document.

## Recommendation

Begin with a facilitator-led usability evaluation of the existing local, mock-backed prototype using fictional home Wi-Fi scenarios. This would test whether people without a technical background can understand and follow Rootly's questions, safety explanations, and outcome summaries. It would **not** test whether Rootly can diagnose or fix a participant's real internet problem.

Keep the mock provider as the default. Do not connect a live AI provider or expose the prototype as a public troubleshooting service for this proposed evaluation. A hosted or provider-backed pilot would need a separate review after the open privacy, operational, provider, and release decisions below are addressed.

## Proposed scope

| Topic | Proposal |
|---|---|
| Intended participants | People who describe themselves as not technically confident and use a phone or computer for everyday tasks. Do not set an age or geographic eligibility rule until those policies are decided. |
| Supported issue | One case only: a device appears connected to home Wi-Fi but cannot get internet access. Use the existing fictional examples for one-service failure, one-device versus shared trouble, possible provider outage, missing evidence, phone data-cost uncertainty, risky requests, and unresolved outcomes. |
| Format | A facilitator guides a participant through the local prototype with a fixed fictional scenario and predetermined answers. The participant may pause, skip, or stop. |
| Participant actions | Ask participants to read, explain, and respond to the on-screen guidance as if following it. Tell them not to perform troubleshooting steps on a real phone, computer, router, or internet account during the session. This avoids mobile-data charges and interruptions to a household connection. |
| Prototype capabilities | It accepts text for the supported Wi-Fi case, follows deterministic mock logic, asks guided questions, presents evidence and competing causes, gates selected risky steps, and records reported or unresolved outcomes. Sessions are anonymous, in memory, and expire after 60 minutes of inactivity; refresh or tab close loses the active view. |
| Outside the pilot | Real diagnosis or repair; other issue types; live AI; provider or account integration; device control or command execution; production persistence or recovery; public self-service access; and any claim that a simulated or reported improvement proves Rootly caused a fix. |

The prototype's exact behavior and safeguards are specified in the [home Wi-Fi journey](journeys/home-wifi-connected-no-internet.md). Its current boundaries are described in the [initial scope](initial-scope.md) and [system architecture](../architecture/system-architecture.md).

## Proposed recruitment and participant support

- After eligibility and recruitment decisions are approved, invite people through an opt-in channel appropriate to the selected pilot geography. Do not contact or recruit anyone as part of this proposal.
- Explain before participation that this is an early prototype, uses fixed mock responses, supports only one fictional Wi-Fi scenario, and is not a real troubleshooting service.
- Have a facilitator present to explain the activity, answer process questions, and stop the session if a participant starts acting on the instructions in their real environment.
- Let participants decline any question or stop without penalty. Provide a clear contact for follow-up or concerns once a support owner and response process are selected.
- Collect only the observations approved for the study. Whether to take notes, record sessions, retain feedback, or associate it with participant details requires an explicit data and consent decision before recruitment.

Recruitment channel, geography, age policy, participant compensation, pilot size, duration, facilitator/support owner, and participant-data permissions remain open.

## Proposed outcomes to measure

Because the provider is mocked and participants use fictional scenarios, this pilot should evaluate usability and comprehension, **not diagnostic accuracy or real-world resolution**.

- Whether participants can identify the current question and choose an answer or skip it.
- Whether they can explain in their own words what a suggested check asks them to do and what result Rootly is checking.
- Whether they notice and understand the phone mobile-data warning and the router-restart interruption and confirmation request.
- Whether they distinguish an observation from a possible cause and recognize when Rootly is uncertain or unresolved.
- Where participants hesitate, misunderstand plain-language terms, feel pressured, or expect Rootly to do something the prototype cannot do.
- Session completion or stop outcome, task time if approved, and participant-rated clarity and usefulness.

Report counts with denominators and pair observations with scenario IDs. Do not treat a simulated answer as evidence that a real connection was fixed. Success thresholds, study size and duration, and the go/no-go owner remain undecided; propose them for review after the study design and supported pilot scope are agreed.

## Decisions and gates before proceeding

The following remain open and require review; this proposal does not supply their answers:

- Pilot geography, age policy, participant eligibility, recruitment channel, size, and duration.
- What participant information or feedback may be collected, whether sessions may be recorded, retention/deletion, and participant consent language.
- Hosting, access controls, operational monitoring, user support ownership, incident handling, and rollback/stop procedure if the prototype is later hosted.
- Whether any later phase may use a live provider; if so, provider/model, exact fields sent, applicable data terms, user permissions, and spending limit.
- Quality thresholds and safety review criteria for any pilot beyond facilitator-led usability evaluation, plus who makes the go/no-go decision.

Before participant contact, agree the study scope, eligibility and consent process, approved data collection and deletion approach, facilitator/support owner, and stop procedure. Before any hosted or provider-backed pilot, also complete the roadmap's hosting, privacy, safety, spending, monitoring, rollback, and release gates in the [development roadmap](../roadmap/development-roadmap.md) and [testing and evaluation strategy](../engineering/testing-and-evaluation.md).
