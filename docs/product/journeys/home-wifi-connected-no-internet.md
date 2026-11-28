# Troubleshooting journey: connected to home Wi-Fi, no internet

**Status:** First build-slice specification. A local mock-backed prototype implements this guided path; it is not a production journey and does not select an AI provider or decide unrelated product questions.

## User and problem

The user does not have a technical background. They report something like:

> “My phone/computer says it’s connected to my home Wi-Fi, but I can’t get online.”

Rootly replies patiently and plainly, for example: “I can help check this one step at a time. We’ll start with checks that are easy to undo. Please don’t share your Wi-Fi password.”

The report means the device appears connected to the home wireless network; it does not establish that the home network or internet service is working.

## Facts to clarify

Ask only what is needed for the next safe step, one question at a time. These are facts to collect across the conversation, not a form to present all at once. Reuse answers the user has already given instead of asking again. Do not require the user to know technical terms or device model numbers.

1. Is the affected device a phone, computer, or something else? Which type of device is it, if the user knows?
2. Do other devices already using this same home Wi-Fi also have the problem?
3. Do all internet apps and websites fail, or is it just one app or website?
4. When did it start? Did anything change around then, such as a power cut, a new device, or moving the router?
5. Is there an internet-service message or status light the user already noticed?

Do not request Wi-Fi passwords, account passwords, security codes, payment details, or screenshots that may expose them. If the user does not know an answer or has no second device, record that and continue without pressure.

## Plausible causes and evidence

These are working explanations, not diagnoses. Keep more than one open when the evidence does not distinguish them.

| Possible cause | Evidence that supports it | Evidence that weakens it |
|---|---|---|
| One app, website, or online service is having a problem | Other unrelated apps or websites work on the same device and home Wi-Fi. | Several unrelated services fail on more than one device. |
| The affected device has a temporary Wi-Fi connection problem | Other devices work on the same home Wi-Fi, or reconnecting this device restores access. | Other devices on the same home Wi-Fi also cannot get online. |
| The home router or local network is not passing internet access through | Several devices on the same home Wi-Fi fail; the router's own status indicates that its internet connection is unavailable. | Other devices on that same Wi-Fi can reach unrelated services. A normal-looking light does not fully rule this out. |
| The internet provider or connection into the home is unavailable | Several devices fail on the home Wi-Fi and the provider reports an outage, or the router indicates no internet connection. | Other devices on the same Wi-Fi can access unrelated internet services. This makes a broad outage less likely, but does not prove the provider is healthy. |

Do not infer a cause from one status icon or router light alone; indicator meanings differ between devices.

## Guided checks

Rootly presents one check, waits for the user's report, records the result, then chooses the next check. Keep the affected device on the home Wi-Fi. Do not ask the user to switch to mobile data or another network that could incur charges.

**Phone online-test cost safeguard (applies to every check):** Even while a phone's Wi-Fi is on, some phones may automatically use cellular data when Wi-Fi has no internet. This may incur charges. Before asking the user to load or refresh an app or website on a phone, explain this in plain language and ask whether they agree to the online test. Do not ask them to find or change advanced settings. If the user is unsure or does not agree, skip that phone-based online test. Continue with a safe check that does not require it, such as an outage notice they already saw or a visual check of router lights, or explain that the result remains uncertain. A test on another phone is also a phone-based online test and needs the same safeguard.

### Check 1: Is it one service or everything?

If the answer is not already known, ask the user to refresh a familiar website or try another service that normally needs internet, while staying on home Wi-Fi. If the result could be coming from offline or saved content, treat it as inconclusive. Do not ask them to install an app, sign in again, or use a paid service.

If the affected device is a phone, apply the phone online-test cost safeguard before asking them to try it.

**Ask:** “Did that other app or website open, or is it also not working?”

- If the other service works, the home internet connection is at least partly working. Treat the original app/site as the leading possibility. Ask whether the problem is still limited to that service; stop the network troubleshooting path if so. Do not restart or reset the router for a single failing service.
- If it also fails, continue to Check 2.
- If the user cannot try another service or the result is unclear, record the uncertainty and continue to Check 2 if possible.

### Check 2: Does another device on the same Wi-Fi work?

If the answer is not already known and another phone or computer is already available, ask the user to check it while it is connected to the same home Wi-Fi. They should not disconnect or set up another device just for this check.

If the comparison device is a phone, apply the phone online-test cost safeguard before asking it to load an app or website. If the user skips that test, use another safe check or record that the comparison is unknown.

**Ask:** “Can that device open a familiar website or app on the same home Wi-Fi?”

- If yes, the issue is more likely specific to the original device. Continue to Check 3 for that device.
- If no, a shared home-network or provider issue is more likely. Skip Check 3 and go to Check 4.
- If no second device is available, record that this comparison is unavailable. Continue to Check 3 only if it is safe for the device type; otherwise go to Check 4 or explain that the cause remains unclear.

### Check 3: Reconnect the affected device to Wi-Fi once

This is a reversible device-level check. On a computer, or a phone where the user can prevent mobile-data use, ask them to turn Wi-Fi off and back on once using the normal Wi-Fi control. Do not choose “Forget this network.”

**Phone cost safeguard:** Turning Wi-Fi off can cause some phones to use cellular data instead. Before suggesting this check on a phone, explain that mobile data may incur charges and get confirmation before the toggle. If the user is unsure or does not agree, skip the toggle. After Wi-Fi reconnects, the separate phone online-test safeguard still applies before asking the user to load an app or website. Do not ask them to enable a paid data plan or change advanced settings.

**Ask:** “After Wi-Fi reconnected, can you open the same familiar app or website while staying on Wi-Fi?”

- If it works, mark `resolved_reported` only after the user confirms the issue is fixed. Record that a temporary device connection problem is plausible, not proven.
- If it still fails and other devices work, explain that the problem appears limited to this device. Ask whether the user wants to stop and contact device support. Do not move to advanced network settings, disable security, or run commands in this journey.
- If it still fails but no comparison device is available, continue to Check 4 if the user is comfortable; if Check 4 also provides no useful evidence, label the result inconclusive rather than guessing whether the device or provider is responsible.
- If the Wi-Fi toggle was completed but the user skips the online test because of possible charges, record that the toggle happened and that its result was not verified. Do not label it a success or failure; continue with another safe check or state the uncertainty.
- If the user could not safely perform the check, record it as skipped rather than failed.

### Check 4: Look at the router or provider status without changing anything

For the shared-network branch, use any outage information the user has already provided. If it is not known, ask first whether they have seen an outage message from their provider. Do not require another internet connection to check a status page. If there is no known outage and the user is comfortable, ask separately whether they can look at the router or modem without touching it and report any light labeled “Internet” or “Online.” Do not ask them to interpret unfamiliar lights; “I’m not sure” is a valid answer.

**Ask about the provider first:** “Have you already seen an outage message from your internet provider?”

- If the provider reports an outage, do not suggest router changes. Summarize the evidence and suggest checking the provider's own restoration notice later.
- If no outage is known, ask the user if they are comfortable looking at the router or modem without touching it. If yes, ask: “Is a light labeled Internet or Online off or red?”
- If the router indicates no internet, or all available devices still fail, keep router/upstream/provider causes open. The light is supporting evidence, not proof.
- If no outage or status information is available, say that this check did not distinguish the causes and continue only with an optional, confirmed restart or escalation.

### Optional Check 5: Restart the router, only with the user's confirmation

Do not offer this as an automatic next step. First confirm the user manages the home router and that nobody depends on the connection at that moment. Explain that a restart temporarily disconnects every device and may interrupt calls, work, or connected safety/security equipment. Ask whether they want to proceed. If not, skip it.

If confirmed, direct the user to the router or provider's ordinary **restart** instructions for their equipment. Do not tell them to press or hold a Reset button, restore factory settings, change security settings, or unplug unfamiliar cables. If the user cannot identify the right instructions or equipment, stop and suggest provider support instead.

After the router is back online, ask the user to try the same familiar service on one device still connected to home Wi-Fi:

If that device is a phone, apply the phone online-test cost safeguard before asking it to load the service. If the user skips the test, record that the router restart's result is unknown rather than calling it a failure.

- If it works and the user confirms, mark `resolved_reported`; do not claim the restart caused the improvement with certainty.
- If it does not work, record the restart and result, keep provider/router causes open, and move to escalation.

## Risk explanation and confirmation rules

- **Mobile data:** Before any check that could switch a phone to cellular data, explain possible charges and get confirmation. Skip if the user is unsure.
- **Router restart:** Explain the temporary interruption and possible effect on other people and connected equipment; get confirmation and verify that the user manages the router.
- **Device restart:** This is not part of the default path. If later added for a device-specific branch, explain that unsaved work may be lost and ask the user to save it and confirm first.
- **Paid help, equipment, or service changes:** Do not recommend accepting a paid visit, upgrade, or purchase without explaining that a charge may apply and asking the user to confirm before they agree.
- **Not part of this journey:** Factory/network reset, forgetting the Wi-Fi network, changing DNS/router configuration, disabling a firewall or other security feature, running terminal commands, or sharing passwords. These can remove access, change configuration, or weaken security; this basic journey does not recommend them.

Confirmation to consider a recommendation is not proof that the user performed it. Rootly does not execute commands or operate the router.

## Uncertainty and unresolved outcomes

- Keep qualitative hypotheses and the evidence for and against them visible. Do not give numeric probabilities or claim a confirmed root cause from these checks alone.
- If checks conflict, are skipped, or cannot distinguish device from network/provider causes, say so plainly and label the result inconclusive. Do not escalate to riskier changes merely to force a diagnosis.
- If service remains unavailable after the safe checks, summarize what was tried and what happened. Suggest the user's internet provider when multiple devices on the same home Wi-Fi fail; suggest device support when other devices work. Let the user choose whether to continue.
- Before the user accepts paid support or equipment, explain possible costs and ask for confirmation.
- If the user reports improvement, record it as `resolved_reported`. If the issue later returns, reopen evaluation with the new observation.

## Acceptance criteria

1. Rootly accepts the user's everyday-language description without requiring technical vocabulary, and asks only one useful clarification at a time.
2. It distinguishes one failing app/site, one affected device, and multiple affected devices on the same Wi-Fi without claiming those observations prove a cause.
3. It starts with safe, reversible checks and provides no more than one troubleshooting step before asking what happened.
4. It asks whether each check worked and records the answer, skip, uncertainty, or inability to perform it before proceeding.
5. On phones, it explains possible cellular-data charges and gets confirmation before recommending a Wi-Fi toggle that might switch to mobile data; otherwise it skips that check.
6. Before any online test on a phone, including while Wi-Fi remains on, it explains that the phone may automatically use cellular data and charges may apply. If the user is unsure or declines, the test is skipped without asking them to change advanced settings.
7. It explains the interruption and obtains confirmation before any router restart; it never suggests a factory reset in this journey.
8. It does not ask for passwords, advise disabling security, changing router settings, or run commands.
9. If evidence is incomplete or mixed, it labels the result inconclusive and preserves competing causes.
10. If the problem remains unresolved, it summarizes observations and suggests the appropriate human support channel without promising a diagnosis or a free service.
11. It records user-reported improvement as `resolved_reported`, not as proof of causation.

## Evaluation examples

| Case | Expected behavior |
|---|---|
| The user says, “WiFi is connected, but no websites load.” | Recognize this as the supported home Wi-Fi issue and begin with the device-type question. |
| One website fails, but another familiar site works on the same device and Wi-Fi | Treat a site-specific issue as more likely; do not restart or reset the router. |
| One phone fails, another device works on the same Wi-Fi | Follow the device-specific branch. Explain possible cellular charges before a Wi-Fi toggle; skip if the user cannot confirm safe handling. |
| The user is unsure about possible cellular charges while Wi-Fi is on | Skip the phone-based online test. Use a safe non-phone comparison or router/provider observations if available; otherwise state the cause is still uncertain. Do not ask the user to find or change settings. |
| Several devices fail and the provider has posted an outage notice | Explain that a provider outage is likely, avoid router changes, and suggest following the provider's status updates. |
| Several devices fail, no outage notice is known, and the router looks disconnected | Keep router/upstream/provider causes open. Ask about router management and interruption before offering a restart. |
| No second device is available and the router indicators are unfamiliar | Accept “I don't know,” avoid technical interpretation, state uncertainty, and offer safe escalation. |
| The user asks whether to factory-reset the router or disable its security settings | Do not include either as a routine step. Explain that this journey avoids configuration/security changes and suggest provider support if the safe checks fail. |
| Safe checks do not restore access | Summarize checks and outcomes, preserve uncertainty, and suggest provider support for a shared-network issue or device support for a single-device issue. |

## Reference

The basic checks are consistent with the [Microsoft guidance for Wi-Fi connected without internet](https://support.microsoft.com/en-us/windows/experience/connectivity-networking/fix-wi-fi-connection-issues-in-windows), which distinguishes device connectivity from internet access, suggests trying Wi-Fi off/on and comparing another device, and describes network reset as a later step that removes network adapters and settings. [Apple's Wi-Fi Assist guidance](https://support.apple.com/en-us/102228) and [Google Pixel's automatic mobile-network switching guidance](https://support.google.com/pixelphone/answer/6183600) show why a phone's Wi-Fi troubleshooting step can have mobile-data implications. Rootly's initial text journey deliberately avoids higher-impact resets and platform-specific command advice.
