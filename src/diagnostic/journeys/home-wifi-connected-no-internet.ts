import type {
  Choice,
  DiagnosticPrompt,
  DiagnosticSessionView,
  HypothesisView,
  PromptId,
  SessionMessage,
  SessionStatus,
} from "../contracts";
import type { AssistantTurn } from "../provider";

type DeviceType = "phone" | "computer" | "other" | "unsure";
type CheckResult = "works" | "fails" | "unknown" | "skipped";

type Evidence = {
  firstService?: CheckResult;
  comparison?: CheckResult;
  outageNotice?: "yes" | "no" | "unsure";
  routerLight?: "off_or_red" | "normal" | "unknown";
  wifiToggleCompleted?: boolean;
  wifiVerifyResult?: CheckResult;
  routerRestartCompleted?: boolean;
  routerVerifyResult?: CheckResult;
};

type SessionSnapshot = {
  status: SessionStatus;
  messages: SessionMessage[];
  prompt?: DiagnosticPrompt;
  deviceType?: DeviceType;
  comparisonDeviceType?: DeviceType;
  evidence: Evidence;
};

export type WifiJourneySession = {
  id: string;
  description: string;
  status: SessionStatus;
  messages: SessionMessage[];
  prompt?: DiagnosticPrompt;
  deviceType?: DeviceType;
  comparisonDeviceType?: DeviceType;
  evidence: Evidence;
  history: SessionSnapshot[];
};

const option = (value: string, label: string): Choice => ({ value, label });

function makePrompt(
  id: PromptId,
  question: string,
  choices: Choice[],
  extra: Pick<DiagnosticPrompt, "lead" | "riskExplanation" | "instruction"> = {},
): DiagnosticPrompt {
  return { id, question, choices, ...extra };
}

function pushMessage(
  session: WifiJourneySession,
  role: SessionMessage["role"],
  content: string,
) {
  session.messages.push({ id: session.messages.length + 1, role, content });
}

function promptText(prompt: DiagnosticPrompt) {
  return [prompt.lead, prompt.riskExplanation, prompt.instruction, prompt.question]
    .filter(Boolean)
    .join("\n\n");
}

function ask(session: WifiJourneySession, prompt: DiagnosticPrompt) {
  session.prompt = prompt;
  session.status = "active";
}

function finish(
  session: WifiJourneySession,
  status: Exclude<SessionStatus, "active" | "unsupported">,
  message: string,
) {
  session.status = status;
  session.prompt = undefined;
  pushMessage(session, "assistant", message);
}

function askComparisonDevice(session: WifiJourneySession, lead?: string) {
  ask(
    session,
    makePrompt(
      "comparison_available",
      "Is another device already connected to this same home Wi-Fi?",
      [
        option("available", "Yes, I have one"),
        option("none", "No"),
        option("unsure", "I’m not sure"),
      ],
      {
        lead:
          lead ??
          "No problem if that check wasn’t possible. We can use another safe check.",
      },
    ),
  );
}

function askOutageNotice(session: WifiJourneySession, lead?: string) {
  ask(
    session,
    makePrompt(
      "provider_outage",
      "Have you already seen an outage message from your internet provider?",
      [
        option("yes", "Yes"),
        option("no", "No"),
        option("unsure", "I don’t know"),
      ],
      { lead: lead ?? "Let’s check what is already known about the home connection." },
    ),
  );
}

function askRouterStatus(session: WifiJourneySession, lead?: string) {
  ask(
    session,
    makePrompt(
      "router_status",
      "Without touching the router, do you see a light marked Internet or Online that is off or red?",
      [
        option("off_or_red", "Yes, it’s off or red"),
        option("normal", "No, it looks normal"),
        option("unknown", "I can’t tell or can’t check"),
      ],
      {
        lead:
          lead ??
          "Only look if you’re comfortable. You don’t need to interpret any unfamiliar lights.",
      },
    ),
  );
}

function askRouterRestart(session: WifiJourneySession) {
  ask(
    session,
    makePrompt(
      "router_restart_confirmation",
      "Do you manage the router, and is now a good time to restart it?",
      [
        option("confirm", "Yes, I manage it and now is a good time"),
        option("skip", "No, I’m unsure, or I’d rather skip"),
      ],
      {
        lead: "A restart is optional. We can also stop and contact your internet provider.",
        riskExplanation:
          "Restarting temporarily disconnects every device. It may interrupt calls, work, or connected safety or security equipment. Please continue only if you manage this router and nobody needs the connection right now.",
      },
    ),
  );
}

function onlineTestPrompt(
  id: "first_online_test" | "comparison_online_test" | "wifi_verify_test" | "router_verify_test",
  lead: string,
): DiagnosticPrompt {
  return makePrompt(
    id,
    "What happened?",
    [
      option("works", "It opened"),
      option("fails", "It still didn’t open"),
      option("unknown", "I’m not sure or couldn’t try"),
    ],
    {
      lead,
      instruction:
        "Stay connected to the home Wi-Fi and try one familiar app or website that normally needs internet. Don’t install anything or sign in again for this check.",
    },
  );
}

function phoneOnlineConsent(
  id: "first_phone_consent" | "comparison_phone_consent" | "wifi_verify_phone_consent" | "router_verify_phone_consent",
  lead: string,
): DiagnosticPrompt {
  return makePrompt(
    id,
    "Is it okay to try this online check?",
    [
      option("agree", "Yes, I’m okay with that"),
      option("skip", "Skip it; I’m unsure or don’t agree"),
    ],
    {
      lead,
      riskExplanation:
        "Even with Wi-Fi on, some phones may use mobile data automatically when Wi-Fi has no internet. Mobile data charges may apply. You can skip this check; there’s no need to find or change any settings.",
    },
  );
}

function wifiToggleConsent(): DiagnosticPrompt {
  return makePrompt(
    "wifi_toggle_phone_consent",
    "Would you like to turn Wi-Fi off and back on once?",
    [
      option("agree", "Yes, I understand and want to continue"),
      option("skip", "Skip it; I’m unsure or don’t agree"),
    ],
    {
      lead: "This phone check is optional.",
      riskExplanation:
        "Turning Wi-Fi off may cause your phone to use mobile data and charges may apply. We won’t ask you to change advanced settings. You can skip this check.",
    },
  );
}

function wifiToggleStep(): DiagnosticPrompt {
  return makePrompt(
    "wifi_toggle_step",
    "Were you able to turn Wi-Fi off and back on once?",
    [option("done", "Yes, I did that"), option("skip", "No, or I’d rather skip")],
    {
      lead: "Check: reconnect this device to home Wi-Fi.",
      instruction:
        "Use the usual Wi-Fi control on the device. Turn Wi-Fi off, then back on once. Do not choose “Forget this network.”",
    },
  );
}

function wifiVerifyConsent(): DiagnosticPrompt {
  return phoneOnlineConsent(
    "wifi_verify_phone_consent",
    "Wi-Fi has reconnected. Before checking whether it worked, please read this:",
  );
}

function routerVerifyConsent(): DiagnosticPrompt {
  return phoneOnlineConsent(
    "router_verify_phone_consent",
    "The router has restarted. Before checking whether it worked, please read this:",
  );
}

function checkComparisonType(session: WifiJourneySession, value: string) {
  session.comparisonDeviceType = value as DeviceType;
  if (value === "phone") {
    ask(
      session,
      phoneOnlineConsent(
        "comparison_phone_consent",
        "Before trying an online check on that phone, please read this:",
      ),
    );
  } else if (value === "computer") {
    ask(
      session,
      onlineTestPrompt(
        "comparison_online_test",
        "Check: see whether another device can get online on the same Wi-Fi.",
      ),
    );
  } else {
    session.evidence.comparison = "unknown";
    askOutageNotice(
      session,
      "We’ll skip an online test because the device type is unclear. Let’s use information that doesn’t need a phone test.",
    );
  }
}

export function isHomeWifiNoInternet(description: string) {
  const mentionsWifi = /\bwi[\s-]?fi\b|\bwireless\b/i.test(description);
  const describesNoAccess =
    /\bno internet\b|\bwithout internet\b|\bno connection\b|\boffline\b|\bnothing (?:loads|opens)\b|\b(?:no\s+|none of (?:the )?)(?:websites?|pages?)\b.{0,24}\b(?:load|open|work)\b|\bcan't get online\b|\bcannot get online\b|\bunable to get online\b/i.test(
      description,
    ) ||
    /\b(?:can['’]t|cannot|won['’]t|will not|doesn['’]t|does not|don['’]t|do not|isn['’]t|is not|aren['’]t|are not|unable to)\b.{0,45}\b(?:load(?:ing)?|open(?:ing)?|access|go online|get online|work(?:ing)?|browse)\b/i.test(
      description,
    ) ||
    /\b(?:can['’]t|cannot|won['’]t|will not|unable to)\b.{0,35}\bconnect(?:ing)?\b.{0,20}\b(?:to\s+)?(?:the\s+)?(?:internet|online)\b/i.test(
      description,
    ) ||
    /\b(?:internet|websites?|pages?)\b.{0,25}\b(?:doesn['’]t|does not|isn['’]t|is not|aren['’]t|are not|won['’]t|will not)\b.{0,15}\b(?:load|open|work|connect)\b/i.test(
      description,
    );

  return mentionsWifi && describesNoAccess;
}

export function createWifiJourneySession(
  id: string,
  description: string,
  opening: AssistantTurn,
): WifiJourneySession {
  const session: WifiJourneySession = {
    id,
    description,
    status: "active",
    messages: [],
    evidence: {},
    history: [],
  };
  pushMessage(session, "user", description);
  pushMessage(session, "assistant", opening.message);
  ask(
    session,
    makePrompt(
      "device_type",
      opening.question,
      [
        option("phone", "A phone"),
        option("computer", "A computer"),
        option("other", "Something else"),
        option("unsure", "I’m not sure"),
      ],
      { lead: "First, let’s make sure I understand the device." },
    ),
  );
  return session;
}

export function viewWifiJourney(session: WifiJourneySession): DiagnosticSessionView {
  return {
    sessionId: session.id,
    journeyName: "Home Wi-Fi connected, no internet",
    status: session.status,
    messages: [...session.messages],
    prompt: session.prompt,
    hypotheses: getHypotheses(session),
    canGoBack: session.status !== "stopped" && session.history.length > 0,
  };
}

export function answerWifiJourney(session: WifiJourneySession, value: string) {
  const currentPrompt = session.prompt;
  if (session.status !== "active" || !currentPrompt) {
    return { ok: false as const, error: "This troubleshooting session has ended." };
  }

  const selected = currentPrompt.choices.find((choice) => choice.value === value);
  if (!selected) {
    return { ok: false as const, error: "Please choose one of the options shown." };
  }

  session.history.push(snapshot(session));
  pushMessage(session, "assistant", promptText(currentPrompt));
  pushMessage(session, "user", selected.label);
  session.prompt = undefined;

  switch (currentPrompt.id) {
    case "device_type":
      session.deviceType = value as DeviceType;
      if (value === "phone") {
        ask(
          session,
          phoneOnlineConsent(
            "first_phone_consent",
            "First check: see whether another familiar app or website works on this phone.",
          ),
        );
      } else if (value === "computer") {
        ask(
          session,
          onlineTestPrompt(
            "first_online_test",
            "First check: see whether this is one app or website, or a wider connection problem.",
          ),
        );
      } else {
        session.evidence.firstService = "skipped";
        askComparisonDevice(
          session,
          "We’ll skip the online test because we couldn’t confirm this device is free of mobile-data charges.",
        );
      }
      break;

    case "first_phone_consent":
      if (value === "agree") {
        ask(
          session,
          onlineTestPrompt(
            "first_online_test",
            "First check: see whether this is one app or website, or a wider connection problem.",
          ),
        );
      } else {
        session.evidence.firstService = "skipped";
        askComparisonDevice(
          session,
          "That’s okay. We’ll skip this phone test and continue with a safe comparison.",
        );
      }
      break;

    case "first_online_test":
      session.evidence.firstService = resultValue(value);
      if (value === "works") {
        finish(
          session,
          "unresolved",
          "A different familiar app or website works, so the home internet is at least partly working. A problem with the original app or website is more likely, but this check doesn’t prove the cause. There’s no reason to restart the router based on this result. If only that app or website still fails, you could contact its support.",
        );
      } else {
        askComparisonDevice(
          session,
          value === "fails"
            ? "Another service didn’t work either. Let’s check whether another device on this Wi-Fi is affected."
            : "We don’t know yet whether other services work. Let’s check another device if one is already connected.",
        );
      }
      break;

    case "comparison_available":
      if (value === "available") {
        ask(
          session,
          makePrompt(
            "comparison_device_type",
            "Is that device a phone or a computer?",
            [
              option("phone", "A phone"),
              option("computer", "A computer"),
              option("other", "Something else"),
              option("unsure", "I’m not sure"),
            ],
            {
              lead:
                "Only use a device that is already connected to this same home Wi-Fi.",
            },
          ),
        );
      } else {
        session.evidence.comparison = value === "none" ? "skipped" : "unknown";
        askOutageNotice(
          session,
          value === "none"
            ? "No problem. We won’t set up another device just for this check."
            : "That comparison isn’t available, so we’ll keep the cause uncertain and check what you already know about the provider.",
        );
      }
      break;

    case "comparison_device_type":
      checkComparisonType(session, value);
      break;

    case "comparison_phone_consent":
      if (value === "agree") {
        ask(
          session,
          onlineTestPrompt(
            "comparison_online_test",
            "Check: see whether another device can get online on the same Wi-Fi.",
          ),
        );
      } else {
        session.evidence.comparison = "skipped";
        askOutageNotice(
          session,
          "That’s okay. We’ll skip the phone test and use information that doesn’t require it.",
        );
      }
      break;

    case "comparison_online_test":
      session.evidence.comparison = resultValue(value);
      if (value === "works") {
        if (session.deviceType === "phone" || session.deviceType === "computer") {
          ask(
            session,
            session.deviceType === "phone"
              ? wifiToggleConsent()
              : wifiToggleStep(),
          );
        } else {
          finishDeviceSupport(session);
        }
      } else {
        askOutageNotice(
          session,
          value === "fails"
            ? "More than one device is affected. A shared home-network or provider issue is more likely, though we can’t tell which yet."
            : "We couldn’t compare the devices, so the cause is still uncertain. Let’s use a check that doesn’t need another online test.",
        );
      }
      break;

    case "wifi_toggle_phone_consent":
      if (value === "agree") ask(session, wifiToggleStep());
      else finishDeviceSupport(session);
      break;

    case "wifi_toggle_step":
      session.evidence.wifiToggleCompleted = value === "done";
      if (value === "skip") {
        finishDeviceSupport(session);
      } else if (session.deviceType === "phone") {
        ask(session, wifiVerifyConsent());
      } else {
        ask(
          session,
          onlineTestPrompt(
            "wifi_verify_test",
            "Now check whether reconnecting helped.",
          ),
        );
      }
      break;

    case "wifi_verify_phone_consent":
      if (value === "agree") {
        ask(
          session,
          onlineTestPrompt(
            "wifi_verify_test",
            "Now check whether reconnecting helped.",
          ),
        );
      } else {
        finishDeviceSupport(session);
      }
      break;

    case "wifi_verify_test":
      session.evidence.wifiVerifyResult = resultValue(value);
      if (value === "works") finishResolved(session, "After reconnecting, you report that the internet works again.");
      else finishDeviceSupport(session);
      break;

    case "provider_outage":
      session.evidence.outageNotice = value as Evidence["outageNotice"];
      if (value === "yes") {
        finish(
          session,
          "unresolved",
          "Your provider has reported an outage, so a provider-side interruption is more likely. We can’t confirm the exact cause from here. Avoid router changes for now and follow the provider’s restoration updates. If they offer paid help or equipment, check the cost before agreeing.",
        );
      } else {
        askRouterStatus(session);
      }
      break;

    case "router_status":
      session.evidence.routerLight = value as Evidence["routerLight"];
      askRouterRestart(session);
      break;

    case "router_restart_confirmation":
      if (value === "confirm") {
        ask(
          session,
          makePrompt(
            "router_restart_step",
            "Were you able to restart the router using its normal restart instructions?",
            [option("done", "Yes, it restarted"), option("skip", "No, or I’d rather stop")],
            {
              lead: "Optional check: restart the router.",
              instruction:
                "Use the router or internet provider’s ordinary Restart instructions. Do not press or hold a button marked Reset; that can erase settings. If you can’t identify the normal restart instructions, stop and contact your provider.",
            },
          ),
        );
      } else {
        finishSharedSupport(session);
      }
      break;

    case "router_restart_step":
      session.evidence.routerRestartCompleted = value === "done";
      if (value !== "done") {
        finishSharedSupport(session);
      } else if (session.deviceType === "phone") {
        ask(session, routerVerifyConsent());
      } else if (session.deviceType === "computer") {
        ask(
          session,
          onlineTestPrompt(
            "router_verify_test",
            "Now check whether the internet works on the device you started with.",
          ),
        );
      } else {
        finishSharedSupport(session);
      }
      break;

    case "router_verify_phone_consent":
      if (value === "agree") {
        ask(
          session,
          onlineTestPrompt(
            "router_verify_test",
            "Now check whether the internet works on the device you started with.",
          ),
        );
      } else {
        finishSharedSupport(session);
      }
      break;

    case "router_verify_test":
      session.evidence.routerVerifyResult = resultValue(value);
      if (value === "works") finishResolved(session, "After the restart, you report that the internet works again.");
      else finishSharedSupport(session);
      break;
  }

  return { ok: true as const, view: viewWifiJourney(session) };
}

export function goBackWifiJourney(session: WifiJourneySession) {
  const previous = session.history.pop();
  if (previous) {
    session.status = previous.status;
    session.messages = previous.messages;
    session.prompt = previous.prompt;
    session.deviceType = previous.deviceType;
    session.comparisonDeviceType = previous.comparisonDeviceType;
    session.evidence = previous.evidence;
  }
  return viewWifiJourney(session);
}

export function stopWifiJourney(session: WifiJourneySession) {
  if (session.status === "active") {
    if (session.prompt) pushMessage(session, "assistant", promptText(session.prompt));
    finish(
      session,
      "stopped",
      "We’ll stop here. Nothing has been changed automatically. You can start a new check whenever you’re ready.",
    );
  }
  return viewWifiJourney(session);
}

function resultValue(value: string): CheckResult {
  if (value === "works") return "works";
  if (value === "fails") return "fails";
  if (value === "skipped") return "skipped";
  return "unknown";
}

function snapshot(session: WifiJourneySession): SessionSnapshot {
  return {
    status: session.status,
    messages: [...session.messages],
    prompt: session.prompt ? { ...session.prompt, choices: [...session.prompt.choices] } : undefined,
    deviceType: session.deviceType,
    comparisonDeviceType: session.comparisonDeviceType,
    evidence: { ...session.evidence },
  };
}

function finishResolved(session: WifiJourneySession, evidenceNote: string) {
  finish(
    session,
    "resolved_reported",
    `${evidenceNote} That is your report of improvement; it doesn’t prove what caused the problem.`,
  );
}

function finishDeviceSupport(session: WifiJourneySession) {
  const verificationNote =
    session.evidence.wifiToggleCompleted &&
    session.evidence.wifiVerifyResult !== "works" &&
    session.evidence.wifiVerifyResult !== "fails"
      ? " You reconnected Wi-Fi, but we couldn’t confirm the result because the online check was skipped or inconclusive."
      : "";
  finish(
    session,
    "unresolved",
    `Other devices can get online, so an issue on this device is more likely, but we haven’t confirmed the cause.${verificationNote} We’ve skipped any step that felt unsafe or unclear. Consider the device maker’s support. This check does not recommend forgetting the Wi-Fi network, resetting network settings, changing router settings, or turning off security features.`,
  );
}

function finishSharedSupport(session: WifiJourneySession) {
  const verificationNote =
    session.evidence.routerRestartCompleted &&
    session.evidence.routerVerifyResult !== "works" &&
    session.evidence.routerVerifyResult !== "fails"
      ? " The router was restarted, but we couldn’t confirm the result because the online check was skipped or inconclusive."
      : "";
  finish(
    session,
    "unresolved",
    `The safe checks haven’t restored or confirmed the connection.${verificationNote} A home-network or internet-provider issue remains possible. Consider contacting your internet provider and share the checks and results above. Check any price before agreeing to paid help or equipment. We haven’t changed router settings or used a reset.`,
  );
}

function getHypotheses(session: WifiJourneySession): HypothesisView[] {
  const first = session.evidence.firstService;
  const comparison = session.evidence.comparison;
  const outage = session.evidence.outageNotice;
  const router = session.evidence.routerLight;

  return [
    {
      name: "One app or website has a problem",
      status:
        first === "works"
          ? "more likely"
          : first === "fails"
            ? "less likely"
            : "still possible",
      reason:
        first === "works"
          ? "A different familiar service opened. The home internet is at least partly working, but the original service’s cause is not confirmed."
          : first === "fails"
            ? "Another familiar service also failed, which makes a single-service issue less likely."
            : "We do not yet know whether other familiar services work.",
    },
    {
      name: "The affected device has a connection problem",
      status:
        comparison === "works"
          ? "more likely"
          : comparison === "fails"
            ? "less likely"
            : "still possible",
      reason:
        comparison === "works"
          ? "Another device worked on the same Wi-Fi, which points more toward the affected device."
          : comparison === "fails"
            ? "Another device also failed on the same Wi-Fi, which weakens a cause limited to this device."
            : "We do not have a confirmed comparison from another device.",
    },
    {
      name: "The home router or network has a problem",
      status:
        comparison === "fails" || router === "off_or_red"
          ? "more likely"
          : comparison === "works"
            ? "less likely"
            : "still possible",
      reason:
        comparison === "fails"
          ? "Several devices have the same issue on this Wi-Fi. That supports a shared-network cause but does not prove it."
          : router === "off_or_red"
            ? "An Internet or Online light is off or red; light meanings vary, so this is only a clue."
            : comparison === "works"
              ? "Another device worked on the same Wi-Fi, which weakens a broad home-network cause."
              : "We do not yet have evidence that confirms or rules out a router or network issue.",
    },
    {
      name: "The internet provider or connection into the home has a problem",
      status:
        outage === "yes"
          ? "more likely"
          : comparison === "fails"
            ? "still possible"
            : "still possible",
      reason:
        outage === "yes"
          ? "You reported an outage notice from the provider. That supports this possibility, but does not establish the exact cause."
          : comparison === "fails"
            ? "Several devices failed on the home Wi-Fi. The provider or the router could be involved; the checks do not distinguish them yet."
            : "The available checks do not establish whether the provider or connection into the home is involved.",
    },
  ];
}
