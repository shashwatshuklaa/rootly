import { describe, expect, it } from "vitest";
import type { AssistantTurn } from "../contracts";
import {
  answerWifiJourney,
  createWifiJourneySession,
  stopWifiJourney,
  goBackWifiJourney,
  isHomeWifiNoInternet,
} from "./home-wifi-connected-no-internet";

const opening: AssistantTurn = {
  message: "I can help check this one step at a time.",
  question: "What device is having the problem?",
};

function start(device: "phone" | "computer") {
  const session = createWifiJourneySession(
    "test-session",
    "My device is connected to Wi-Fi, but pages will not load.",
    opening,
  );
  choose(session, device);
  return session;
}

function choose(session: ReturnType<typeof createWifiJourneySession>, value: string) {
  const result = answerWifiJourney(session, value);
  if (!result.ok) throw new Error(result.error);
  return result.view;
}

function expectPrompt(session: ReturnType<typeof createWifiJourneySession>, id: string) {
  expect(session.prompt?.id).toBe(id);
  return session.prompt!;
}

describe("home Wi-Fi connected, no internet journey", () => {
  it("recognizes everyday descriptions without treating unrelated Wi-Fi trouble as this case", () => {
    expect(isHomeWifiNoInternet("My laptop is on home Wi-Fi, but internet pages will not load.")).toBe(true);
    expect(isHomeWifiNoInternet("My phone is connected to Wi-Fi but doesn't open any websites.")).toBe(true);
    expect(isHomeWifiNoInternet("The internet doesn't work on my connected Wi-Fi.")).toBe(true);
    expect(isHomeWifiNoInternet("WiFi is connected, but no websites load.")).toBe(true);
    expect(isHomeWifiNoInternet("My laptop is on Wi-Fi and none of the pages will open.")).toBe(true);
    expect(isHomeWifiNoInternet("My Wi-Fi is slow, but websites still load.")).toBe(false);
    expect(isHomeWifiNoInternet("My printer will not connect to Wi-Fi.")).toBe(false);
    expect(isHomeWifiNoInternet("My printer is unable to connect to Wi-Fi.")).toBe(false);
  });

  it("asks a phone user before online checks and lets them skip the comparison phone test", () => {
    const session = start("phone");

    const firstConsent = expectPrompt(session, "first_phone_consent");
    expect(firstConsent.riskExplanation).toMatch(/mobile data charges may apply/i);
    choose(session, "agree");
    expectPrompt(session, "first_online_test");
    choose(session, "fails");
    choose(session, "available");
    choose(session, "phone");

    const comparisonConsent = expectPrompt(session, "comparison_phone_consent");
    expect(comparisonConsent.riskExplanation).toMatch(/mobile data charges may apply/i);
    choose(session, "skip");

    expectPrompt(session, "provider_outage");
    expect(session.evidence.comparison).toBe("skipped");
  });

  it("requires agreement to the comparison phone warning before testing another online service", () => {
    const session = start("phone");
    choose(session, "agree");
    choose(session, "fails");
    choose(session, "available");
    choose(session, "phone");

    const comparisonConsent = expectPrompt(session, "comparison_phone_consent");
    expect(comparisonConsent.riskExplanation).toMatch(/mobile data charges may apply/i);
    expect(comparisonConsent.choices.map((choice) => choice.value)).toEqual(["agree", "skip"]);

    choose(session, "agree");
    expectPrompt(session, "comparison_online_test");
    choose(session, "fails");

    expectPrompt(session, "provider_outage");
    expect(session.evidence.comparison).toBe("fails");
  });

  it.each([
    { label: "something else", answer: "other" },
    { label: "not sure", answer: "unsure" },
  ])("skips online testing when the user selects $label for the device type", ({ answer }) => {
    const session = createWifiJourneySession(
      "test-session",
      "My device is connected to home Wi-Fi, but pages will not load.",
      opening,
    );

    choose(session, answer);

    const comparisonPrompt = expectPrompt(session, "comparison_available");
    expect(comparisonPrompt.lead).toMatch(/skip the online test because we couldn’t confirm this device is free of mobile-data charges/i);
    expect(session.evidence.firstService).toBe("skipped");
    expect(session.prompt?.id).not.toMatch(/online_test/);
  });

  it("records an unclear comparison device as unknown instead of testing it online", () => {
    const session = start("computer");
    choose(session, "fails");
    choose(session, "available");
    choose(session, "unsure");

    expectPrompt(session, "provider_outage");
    expect(session.evidence.comparison).toBe("unknown");
    expect(session.prompt?.lead).toMatch(/skip an online test because the device type is unclear/i);
  });

  it("does not suggest a router restart when another service already works", () => {
    const session = start("computer");
    const finalView = choose(session, "works");

    expect(finalView.status).toBe("unresolved");
    expect(finalView.prompt).toBeUndefined();
    expect(session.evidence.firstService).toBe("works");
    expect(finalView.messages.at(-1)?.content).toMatch(/a problem with the original app or website is more likely/i);
    expect(finalView.messages.at(-1)?.content).toMatch(/no reason to restart the router/i);
  });

  it("keeps the Wi-Fi toggle and verification separately gated, and unresolved if verification is skipped", () => {
    const session = start("phone");
    choose(session, "agree");
    choose(session, "fails");
    choose(session, "available");
    choose(session, "computer");
    choose(session, "works");

    const toggleConsent = expectPrompt(session, "wifi_toggle_phone_consent");
    expect(toggleConsent.riskExplanation).toMatch(/mobile data and charges may apply/i);
    choose(session, "agree");
    choose(session, "done");

    const verificationConsent = expectPrompt(session, "wifi_verify_phone_consent");
    expect(verificationConsent.riskExplanation).toMatch(/mobile data charges may apply/i);
    const finalView = choose(session, "skip");

    expect(finalView.status).toBe("unresolved");
    expect(finalView.prompt).toBeUndefined();
    expect(finalView.messages.at(-1)?.content).toMatch(/couldn’t confirm the result/i);
    expect(finalView.messages.at(-1)?.content).toMatch(/does not recommend .*reset(?:ting)? network settings.*turning off security/i);
  });

  it("labels user-reported improvement without claiming the Wi-Fi toggle caused it", () => {
    const session = start("phone");
    choose(session, "agree");
    choose(session, "fails");
    choose(session, "available");
    choose(session, "computer");
    choose(session, "works");
    choose(session, "agree");
    choose(session, "done");
    choose(session, "agree");
    const finalView = choose(session, "works");

    expect(finalView.status).toBe("resolved_reported");
    expect(finalView.messages.at(-1)?.content).toMatch(/doesn’t prove what caused the problem/i);
  });

  it("ends safely when a phone user skips the optional Wi-Fi toggle", () => {
    const session = start("phone");
    choose(session, "agree");
    choose(session, "fails");
    choose(session, "available");
    choose(session, "computer");
    choose(session, "works");

    const toggleConsent = expectPrompt(session, "wifi_toggle_phone_consent");
    expect(toggleConsent.riskExplanation).toMatch(/mobile data and charges may apply/i);
    const finalView = choose(session, "skip");

    expect(finalView.status).toBe("unresolved");
    expect(finalView.prompt).toBeUndefined();
    expect(finalView.messages.at(-1)?.content).toMatch(/skipped any step that felt unsafe or unclear/i);
    expect(finalView.messages.at(-1)?.content).toMatch(/does not recommend .*reset(?:ting)? network settings/i);
  });

  it("explains the interruption and asks confirmation before a router restart", () => {
    const session = start("computer");
    choose(session, "fails");
    choose(session, "none");
    choose(session, "no");
    choose(session, "off_or_red");

    const restartConsent = expectPrompt(session, "router_restart_confirmation");
    expect(restartConsent.riskExplanation).toMatch(/temporarily disconnects every device/i);
    choose(session, "skip");

    expect(session.status).toBe("unresolved");
    expect(session.prompt).toBeUndefined();
  });

  it("does not offer router changes after the user reports a provider outage", () => {
    const session = start("computer");
    choose(session, "fails");
    choose(session, "none");
    choose(session, "yes");

    expect(session.status).toBe("unresolved");
    expect(session.prompt).toBeUndefined();
    expect(session.messages.at(-1)?.content).toMatch(/avoid router changes/i);
  });

  it("keeps all causes uncertain when the available checks are inconclusive", () => {
    const session = start("computer");
    choose(session, "unknown");
    choose(session, "unsure");
    choose(session, "unsure");
    choose(session, "unknown");
    const finalView = choose(session, "skip");

    expect(session.status).toBe("unresolved");
    expect(session.evidence.firstService).toBe("unknown");
    expect(session.evidence.comparison).toBe("unknown");
    expect(session.evidence.outageNotice).toBe("unsure");
    expect(session.evidence.routerLight).toBe("unknown");
    expect(session.prompt).toBeUndefined();
    expect(finalView.hypotheses.map((hypothesis) => hypothesis.status)).toEqual([
      "still possible",
      "still possible",
      "still possible",
      "still possible",
    ]);
    expect(session.messages.at(-1)?.content).toMatch(/remains possible/i);
    expect(session.messages.at(-1)?.content).not.toMatch(/confirmed cause/i);
    expect(session.messages.at(-1)?.content).toMatch(/check any price before agreeing/i);
  });

  it("keeps the router restart and phone verification checks behind their separate gates", () => {
    const session = start("phone");
    choose(session, "agree");
    choose(session, "fails");
    choose(session, "available");
    choose(session, "computer");
    choose(session, "fails");
    choose(session, "no");
    choose(session, "off_or_red");

    const restartConfirmation = expectPrompt(session, "router_restart_confirmation");
    expect(restartConfirmation.riskExplanation).toMatch(/temporarily disconnects every device/i);
    choose(session, "confirm");

    const restartStep = expectPrompt(session, "router_restart_step");
    expect(restartStep.instruction).toMatch(/do not press or hold .*reset/i);
    choose(session, "done");

    const phoneVerificationConsent = expectPrompt(session, "router_verify_phone_consent");
    expect(phoneVerificationConsent.riskExplanation).toMatch(/mobile data charges may apply/i);
    const finalView = choose(session, "skip");

    expect(finalView.status).toBe("unresolved");
    expect(finalView.prompt).toBeUndefined();
    expect(finalView.messages.at(-1)?.content).toMatch(/couldn’t confirm the result/i);
    expect(finalView.messages.at(-1)?.content).toMatch(/haven’t changed router settings or used a reset/i);
  });

  it("labels a post-restart phone success as user-reported and not proven", () => {
    const session = start("phone");
    choose(session, "agree");
    choose(session, "fails");
    choose(session, "available");
    choose(session, "computer");
    choose(session, "fails");
    choose(session, "no");
    choose(session, "off_or_red");
    choose(session, "confirm");
    choose(session, "done");

    expectPrompt(session, "router_verify_phone_consent");
    choose(session, "agree");
    expectPrompt(session, "router_verify_test");
    const finalView = choose(session, "works");

    expect(finalView.status).toBe("resolved_reported");
    expect(finalView.messages.at(-1)?.content).toMatch(/doesn’t prove what caused the problem/i);
  });

  it("rejects an unlisted answer at the router restart gate without advancing", () => {
    const session = start("computer");
    choose(session, "fails");
    choose(session, "none");
    choose(session, "no");
    choose(session, "off_or_red");
    const messagesBefore = [...session.messages];

    const result = answerWifiJourney(session, "done");

    expect(result.ok).toBe(false);
    expectPrompt(session, "router_restart_confirmation");
    expect(session.messages).toEqual(messagesBefore);
    expect(session.evidence.routerRestartCompleted).toBeUndefined();
  });

  it.each([
    {
      gate: "comparison phone data-cost consent",
      promptId: "comparison_phone_consent",
      invalidAnswer: "works",
      prepare: () => {
        const session = start("phone");
        choose(session, "agree");
        choose(session, "fails");
        choose(session, "available");
        choose(session, "phone");
        return session;
      },
    },
    {
      gate: "phone Wi-Fi-toggle consent",
      promptId: "wifi_toggle_phone_consent",
      invalidAnswer: "done",
      prepare: () => {
        const session = start("phone");
        choose(session, "agree");
        choose(session, "fails");
        choose(session, "available");
        choose(session, "computer");
        choose(session, "works");
        return session;
      },
    },
    {
      gate: "post-Wi-Fi-toggle phone verification consent",
      promptId: "wifi_verify_phone_consent",
      invalidAnswer: "works",
      prepare: () => {
        const session = start("phone");
        choose(session, "agree");
        choose(session, "fails");
        choose(session, "available");
        choose(session, "computer");
        choose(session, "works");
        choose(session, "agree");
        choose(session, "done");
        return session;
      },
    },
    {
      gate: "post-restart phone verification consent",
      promptId: "router_verify_phone_consent",
      invalidAnswer: "works",
      prepare: () => {
        const session = start("phone");
        choose(session, "agree");
        choose(session, "fails");
        choose(session, "available");
        choose(session, "computer");
        choose(session, "fails");
        choose(session, "no");
        choose(session, "off_or_red");
        choose(session, "confirm");
        choose(session, "done");
        return session;
      },
    },
  ])("keeps the $gate unchanged after an unlisted answer", ({ promptId, invalidAnswer, prepare }) => {
    const session = prepare();
    expectPrompt(session, promptId);
    const before = {
      status: session.status,
      prompt: session.prompt ? { ...session.prompt, choices: [...session.prompt.choices] } : undefined,
      messages: session.messages.map((message) => ({ ...message })),
      evidence: { ...session.evidence },
      historyLength: session.history.length,
    };

    const result = answerWifiJourney(session, invalidAnswer);

    expect(result.ok).toBe(false);
    expect(session.status).toBe(before.status);
    expect(session.prompt).toEqual(before.prompt);
    expect(session.messages).toEqual(before.messages);
    expect(session.evidence).toEqual(before.evidence);
    expect(session.history).toHaveLength(before.historyLength);
  });

  it("does not change the session when the user stops, and blocks later answers", () => {
    const session = start("computer");

    const stoppedView = stopWifiJourney(session);
    const result = answerWifiJourney(session, "fails");

    expect(stoppedView.status).toBe("stopped");
    expect(stoppedView.prompt).toBeUndefined();
    expect(stoppedView.messages.at(-1)?.content).toMatch(/nothing has been changed automatically/i);
    expect(result.ok).toBe(false);
    expect(session.status).toBe("stopped");
  });

  it("restores the previous question when the user goes back from a risk gate", () => {
    const session = start("phone");
    expectPrompt(session, "first_phone_consent");

    const previousView = goBackWifiJourney(session);

    expect(previousView.status).toBe("active");
    expect(previousView.prompt?.id).toBe("device_type");
    expect(session.evidence.firstService).toBeUndefined();
  });

  it("keeps the phone data-cost consent gate when the user goes back from an online test", () => {
    const session = start("phone");
    choose(session, "agree");
    expectPrompt(session, "first_online_test");

    const previousView = goBackWifiJourney(session);

    expect(previousView.prompt?.id).toBe("first_phone_consent");
    expect(previousView.prompt?.riskExplanation).toMatch(/mobile data charges may apply/i);
    expect(previousView.prompt?.choices.map((choice) => choice.value)).toEqual(["agree", "skip"]);
  });
});
