import { resolve } from "node:path";
import { expect, test } from "@playwright/test";

const axeScriptPath = resolve(process.cwd(), "node_modules/axe-core/axe.js");

async function expectNoAccessibilityViolations(page: import("@playwright/test").Page) {
  await page.addScriptTag({ path: axeScriptPath });
  const report = await page.evaluate(async () => {
    type AxeGlobal = {
      run: (
        context: Document,
        options: { runOnly: { type: "tag"; values: string[] } },
      ) => Promise<{
        violations: {
          id: string;
          impact: string | null;
          help: string;
          nodes: { target: string[]; failureSummary?: string; any?: { data?: unknown; message?: string }[] }[];
        }[];
      }>;
    };
    const axe = (window as unknown as { axe?: AxeGlobal }).axe;
    if (!axe) throw new Error("The axe accessibility checker did not load.");
    return axe.run(document, {
      runOnly: {
        type: "tag",
        values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
      },
    });
  });

  expect(
    report.violations.map((violation) => ({
      id: violation.id,
      impact: violation.impact,
      help: violation.help,
      nodes: violation.nodes.map((node) => ({
        target: node.target,
        failureSummary: node.failureSummary,
        checks: node.any?.map((check) => ({ data: check.data, message: check.message })),
      })),
    })),
  ).toEqual([]);
}

async function expectFocusIndicatorContrast(page: import("@playwright/test").Page, locator: import("@playwright/test").Locator) {
  const indicator = await locator.evaluate((element) => {
    function parseColor(value: string) {
      const channels = value.match(/[\d.]+/g)?.map(Number);
      if (!channels || channels.length < 3) return null;
      return [channels[0], channels[1], channels[2], channels[3] ?? 1] as const;
    }

    function linearize(channel: number) {
      const normalized = channel / 255;
      return normalized <= 0.04045 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
    }

    const style = getComputedStyle(element);
    const foreground = parseColor(style.outlineColor);
    let background: ReturnType<typeof parseColor> = null;
    let ancestor = element.parentElement;
    while (ancestor && !background) {
      const color = parseColor(getComputedStyle(ancestor).backgroundColor);
      if (color && color[3] === 1) background = color;
      ancestor = ancestor.parentElement;
    }
    if (!foreground || !background) return { style: style.outlineStyle, width: style.outlineWidth, ratio: 0 };

    const composite = [0, 1, 2].map((index) =>
      foreground[index] * foreground[3] + background![index] * (1 - foreground[3]),
    );
    const luminance = (channels: number[]) =>
      0.2126 * linearize(channels[0]) + 0.7152 * linearize(channels[1]) + 0.0722 * linearize(channels[2]);
    const foregroundLuminance = luminance(composite);
    const backgroundLuminance = luminance([background[0], background[1], background[2]]);

    return {
      style: style.outlineStyle,
      width: Number.parseFloat(style.outlineWidth),
      ratio: (Math.max(foregroundLuminance, backgroundLuminance) + 0.05) /
        (Math.min(foregroundLuminance, backgroundLuminance) + 0.05),
    };
  });

  expect(indicator.style).toBe("solid");
  expect(indicator.width).toBeGreaterThanOrEqual(2);
  expect(indicator.ratio).toBeGreaterThanOrEqual(3);
}

test("landing page and phone consent screen pass automated accessibility rules", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Let’s figure it out, one step at a time." })).toBeVisible();
  await expect(page.getByText(/server copy expires after 60 minutes without activity/i)).toBeVisible();
  await expectNoAccessibilityViolations(page);

  await page.getByLabel("Describe the problem in your own words").fill(
    "My phone is on home Wi-Fi, but internet pages will not load.",
  );
  await page.getByRole("button", { name: "Start this guided check" }).click();
  const browserStorage = await page.evaluate(() => ({
    cookies: document.cookie,
    localStorageEntries: localStorage.length,
    sessionStorageEntries: sessionStorage.length,
  }));
  expect(browserStorage).toEqual({ cookies: "", localStorageEntries: 0, sessionStorageEntries: 0 });
  await page.getByRole("button", { name: "A phone" }).click();

  await expect(page.getByText(/mobile data charges may apply/i)).toBeVisible();
  await expectNoAccessibilityViolations(page);
  await page.getByRole("button", { name: "Skip it; I’m unsure or don’t agree" }).click();
  await expect(page.getByRole("button", { name: "Yes, I have one" })).toBeVisible();
  await page.getByRole("button", { name: "No", exact: true }).click();
  await page.getByRole("button", { name: "I don’t know", exact: true }).click();
  await page.getByRole("button", { name: "I can’t tell or can’t check" }).click();
  await page.getByRole("button", { name: "No, I’m unsure, or I’d rather skip" }).click();

  await expect(page.getByText("Still unresolved", { exact: true })).toBeVisible();
  await expect(page.getByText(/safe checks haven’t restored or confirmed the connection/i)).toBeVisible();
  const finalPageWidths = await page.evaluate(() => ({
    document: document.documentElement.scrollWidth,
    viewport: document.documentElement.clientWidth,
  }));
  expect(finalPageWidths.document).toBeLessThanOrEqual(finalPageWidths.viewport);
  await expectNoAccessibilityViolations(page);
});

test("mobile landing page fits the viewport and passes automated accessibility rules", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Let’s figure it out, one step at a time." })).toBeVisible();
  await expect(page.getByLabel("Describe the problem in your own words")).toBeVisible();
  const pageWidths = await page.evaluate(() => ({
    document: document.documentElement.scrollWidth,
    viewport: document.documentElement.clientWidth,
  }));
  expect(pageWidths.document).toBeLessThanOrEqual(pageWidths.viewport);
  await expectNoAccessibilityViolations(page);
});

test("everyday no-websites phrasing enters the supported Wi-Fi journey", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Describe the problem in your own words").fill(
    "WiFi is connected, but no websites load.",
  );
  await page.getByRole("button", { name: "Start this guided check" }).click();

  await expect(page.getByRole("heading", { name: "Home Wi-Fi connected, no internet" })).toBeVisible();
  await expect(page.getByRole("button", { name: "A phone" })).toBeVisible();
});

test("an unsupported printer issue receives a clear preview boundary", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Describe the problem in your own words").fill(
    "My printer will not connect to Wi-Fi.",
  );
  await page.getByRole("button", { name: "Start this guided check" }).click();

  const status = page.getByRole("status");
  await expect(status).toContainText(/currently guides one example/i);
  await expect(status).toContainText(/does not yet diagnose other issue types/i);
  await expectNoAccessibilityViolations(page);
  const tryAnotherDescription = page.getByRole("button", { name: "Try another description" });
  await expect(tryAnotherDescription).toBeFocused();
  await tryAnotherDescription.click();
  const description = page.getByLabel("Describe the problem in your own words");
  await expect(description).toBeVisible();
  await expect(description).toBeFocused();
});

test("mobile device emulation presents phone consent before an online test", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Describe the problem in your own words").fill(
    "My phone is on home Wi-Fi, but internet pages will not load.",
  );
  await page.getByRole("button", { name: "Start this guided check" }).click();
  await page.getByRole("button", { name: "A phone" }).click();

  const consentPrompt = page.locator(".current-prompt");
  await expect(consentPrompt.locator(".risk-note")).toContainText(/some phones may use mobile data automatically/i);
  await expect(consentPrompt.locator(".risk-note")).toContainText(/mobile data charges may apply/i);
  await expect(page.getByRole("button", { name: "It opened" })).toHaveCount(0);
  await expectNoAccessibilityViolations(page);
  await page.getByRole("button", { name: "Skip it; I’m unsure or don’t agree" }).click();
  await expect(page.getByRole("button", { name: "Yes, I have one" })).toBeVisible();
});

test("an unsure device type skips the online test and its possible data charges", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Describe the problem in your own words").fill(
    "My device is connected to home Wi-Fi, but pages will not load.",
  );
  await page.getByRole("button", { name: "Start this guided check" }).click();
  await page.getByRole("button", { name: "I’m not sure", exact: true }).click();

  await expect(page.getByText(/skip the online test because we couldn’t confirm this device is free of mobile-data charges/i)).toBeVisible();
  await expect(page.getByRole("button", { name: "It opened" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "It still didn’t open" })).toHaveCount(0);
  await expectNoAccessibilityViolations(page);
  await page.getByRole("button", { name: "End this session" }).click();
});

test("keyboard users can skip a phone online test at the data-cost warning", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Describe the problem in your own words").fill(
    "My phone is connected to home Wi-Fi, but websites will not load.",
  );
  await page.getByRole("button", { name: "Start this guided check" }).click();

  const deviceQuestion = page.getByText("What device is having the problem?", { exact: true });
  await expect(deviceQuestion).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "A phone" })).toBeFocused();
  await page.keyboard.press("Enter");

  const consentQuestion = page.getByText("Is it okay to try this online check?", { exact: true });
  await expect(consentQuestion).toBeFocused();
  await expect(page.locator(".current-prompt .risk-note")).toContainText(/mobile data charges may apply/i);
  await expect(
    page.getByRole("group", { name: "Is it okay to try this online check?" }),
  ).toHaveAccessibleDescription(/mobile data charges may apply/i);
  await expectNoAccessibilityViolations(page);
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Yes, I’m okay with that" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Skip it; I’m unsure or don’t agree" })).toBeFocused();
  await page.keyboard.press("Enter");

  await expect(page.getByText("Is another device already connected to this same home Wi-Fi?", { exact: true })).toBeFocused();
  await expect(page.getByRole("button", { name: "It opened" })).toHaveCount(0);
});

test("an unclear comparison-device type skips its online test", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Describe the problem in your own words").fill(
    "My laptop is connected to home Wi-Fi, but pages will not load.",
  );
  await page.getByRole("button", { name: "Start this guided check" }).click();
  await page.getByRole("button", { name: "A computer" }).click();
  await page.getByRole("button", { name: "It still didn’t open" }).click();
  await page.getByRole("button", { name: "Yes, I have one" }).click();
  await page.getByRole("button", { name: "I’m not sure", exact: true }).click();

  await expect(page.getByText(/we’ll skip an online test because the device type is unclear/i)).toBeVisible();
  await expect(page.getByRole("button", { name: "It opened" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "It still didn’t open" })).toHaveCount(0);
  await expect(page.getByText("Have you already seen an outage message from your internet provider?", { exact: true })).toBeVisible();
  await expectNoAccessibilityViolations(page);
  await page.getByRole("button", { name: "End this session" }).click();
});

test("a second phone online test shows the cellular-data warning before choices", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Describe the problem in your own words").fill(
    "My phone is on home Wi-Fi, but internet pages will not load.",
  );
  await page.getByRole("button", { name: "Start this guided check" }).click();
  await page.getByRole("button", { name: "A phone" }).click();
  await page.getByRole("button", { name: "Yes, I’m okay with that" }).click();
  await page.getByRole("button", { name: "It still didn’t open" }).click();
  await page.getByRole("button", { name: "Yes, I have one" }).click();
  await page.getByRole("button", { name: "A phone" }).click();

  const consentPrompt = page.locator(".current-prompt");
  await expect(consentPrompt.locator(".risk-note")).toContainText(/some phones may use mobile data automatically/i);
  await expect(consentPrompt.locator(".risk-note")).toContainText(/mobile data charges may apply/i);
  await expect(page.getByRole("button", { name: "It opened" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Yes, I’m okay with that" })).toBeVisible();
  await page.getByRole("button", { name: "Skip it; I’m unsure or don’t agree" }).click();
  await expect(page.getByText("Have you already seen an outage message from your internet provider?", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "End this session" }).click();
});

test("a phone user sees the data-cost warning before post-reconnection verification", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Describe the problem in your own words").fill(
    "My phone is on home Wi-Fi, but internet pages will not load.",
  );
  await page.getByRole("button", { name: "Start this guided check" }).click();
  await page.getByRole("button", { name: "A phone" }).click();
  await page.getByRole("button", { name: "Yes, I’m okay with that" }).click();
  await page.getByRole("button", { name: "It still didn’t open" }).click();
  await page.getByRole("button", { name: "Yes, I have one" }).click();
  await page.getByRole("button", { name: "A computer" }).click();
  await page.getByRole("button", { name: "It opened" }).click();

  const toggleConsent = page.locator(".current-prompt");
  await expect(toggleConsent.locator(".risk-note")).toContainText(/turning Wi-Fi off may cause your phone to use mobile data/i);
  await page.getByRole("button", { name: "Yes, I understand and want to continue" }).click();
  await page.getByRole("button", { name: "Yes, I did that" }).click();

  const verificationConsent = page.locator(".current-prompt");
  await expect(verificationConsent.locator(".risk-note")).toContainText(/some phones may use mobile data automatically/i);
  await expect(verificationConsent.locator(".risk-note")).toContainText(/mobile data charges may apply/i);
  await expect(page.getByRole("button", { name: "It opened" })).toHaveCount(0);
  await page.getByRole("button", { name: "Skip it; I’m unsure or don’t agree" }).click();
  await expect(page.getByText(/couldn’t confirm the result/i)).toBeVisible();
  await page.getByRole("button", { name: "Start a new check" }).click();
});

test("starting a new check closes the previous anonymous session", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Describe the problem in your own words").fill(
    "My phone is on home Wi-Fi, but internet pages will not load.",
  );
  const startResponsePromise = page.waitForResponse(
    (response) => response.url().endsWith("/api/diagnostic/start") && response.request().method() === "POST",
  );
  await page.getByRole("button", { name: "Start this guided check" }).click();
  const startPayload = await (await startResponsePromise).json() as {
    supported: boolean;
    view: { sessionId: string };
  };
  expect(startPayload.supported).toBe(true);
  const sessionId = startPayload.view.sessionId;

  await page.getByRole("button", { name: "A phone" }).click();
  await page.getByRole("button", { name: "Skip it; I’m unsure or don’t agree" }).click();
  await page.getByRole("button", { name: "No", exact: true }).click();
  await page.getByRole("button", { name: "Yes", exact: true }).click();
  await page.getByRole("button", { name: "Start a new check" }).click();
  await expect(page.getByLabel("Describe the problem in your own words")).toHaveValue("");

  const staleSessionResponse = await page.evaluate(async (oldSessionId: string) => {
    const response = await fetch("/api/diagnostic/answer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId: oldSessionId, answer: "phone" }),
    });
    return response.status;
  }, sessionId);
  expect(staleSessionResponse).toBe(410);
});

test("ending a session tells the user nothing changed and deletes its server state", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Describe the problem in your own words").fill(
    "My laptop is on home Wi-Fi, but internet pages will not load.",
  );
  const startResponsePromise = page.waitForResponse(
    (response) => response.url().endsWith("/api/diagnostic/start") && response.request().method() === "POST",
  );
  await page.getByRole("button", { name: "Start this guided check" }).click();
  const startPayload = await (await startResponsePromise).json() as {
    supported: boolean;
    view: { sessionId: string };
  };
  expect(startPayload.supported).toBe(true);

  await page.getByRole("button", { name: "End this session" }).click();
  await expect(page.getByText("Stopped by you", { exact: true })).toBeVisible();
  await expect(page.getByText(/nothing has been changed automatically/i)).toBeVisible();
  await expect(page.getByRole("button", { name: "Start a new check" })).toBeFocused();
  await expectNoAccessibilityViolations(page);

  const staleSessionResponse = await page.evaluate(async (oldSessionId: string) => {
    const response = await fetch("/api/diagnostic/answer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId: oldSessionId, answer: "computer" }),
    });
    return response.status;
  }, startPayload.view.sessionId);
  expect(staleSessionResponse).toBe(410);
});

test("an expired session message offers a way to start a new check", async ({ page }) => {
  await page.route("**/api/diagnostic/answer", async (route) => {
    await route.fulfill({
      status: 410,
      contentType: "application/json",
      body: JSON.stringify({
        code: "session_unavailable",
        error: "This preview session may have expired after 60 minutes without activity, or it may have ended. Start a new check to continue.",
      }),
    });
  });

  await page.goto("/");
  const description = page.getByLabel("Describe the problem in your own words");
  await description.fill("My laptop is on home Wi-Fi, but internet pages will not load.");
  await page.getByRole("button", { name: "Start this guided check" }).click();
  await page.getByRole("button", { name: "A computer" }).click();

  await expect(page.locator("#description-error")).toContainText(/expired after 60 minutes without activity/i);
  await expect(description).toBeVisible();
  await expect(page.getByRole("button", { name: "Start a new check" })).toBeVisible();
  await description.fill("My phone is on home Wi-Fi, but internet pages will not load.");
  await page.getByRole("button", { name: "Start a new check" }).click();
  await expect(page.getByText("What device is having the problem?", { exact: true })).toBeVisible();
});

test("malformed session data from the API fails safely instead of crashing the page", async ({ page }) => {
  const malformedViews = [
    {
      sessionId: "test-session",
      journeyName: "Home Wi-Fi connected, no internet",
      status: "active",
      messages: [null],
      hypotheses: [],
      canGoBack: false,
    },
    {
      sessionId: "test-session",
      journeyName: "Home Wi-Fi connected, no internet",
      status: { toString: "not a status string" },
      messages: [],
      hypotheses: [],
      canGoBack: false,
    },
    {
      sessionId: "test-session",
      journeyName: "Home Wi-Fi connected, no internet",
      status: "active",
      messages: [],
      hypotheses: [null],
      canGoBack: false,
    },
    {
      sessionId: "test-session",
      journeyName: "Home Wi-Fi connected, no internet",
      status: "active",
      messages: [],
      hypotheses: [],
      prompt: { id: "device_type", question: "What device?", choices: [null] },
      canGoBack: false,
    },
  ];
  let responseIndex = 0;
  await page.route("**/api/diagnostic/start", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ supported: true, view: malformedViews[responseIndex++] }),
    });
  });

  await page.goto("/");
  await page.getByLabel("Describe the problem in your own words").fill(
    "My laptop is on home Wi-Fi, but internet pages will not load.",
  );
  await page.getByRole("button", { name: "Start this guided check" }).click();

  await expect(page.locator(".form-error")).toContainText(/couldn’t start just now/i);
  await expect(page.getByLabel("Describe the problem in your own words")).toBeVisible();
  await expect(page.getByLabel("Describe the problem in your own words")).toBeFocused();
  await expect(page.getByLabel("Describe the problem in your own words")).toHaveAccessibleDescription(
    /short description is enough.*couldn’t start just now/i,
  );

  await page.getByRole("button", { name: "Start this guided check" }).click();
  await expect(page.locator(".form-error")).toContainText(/couldn’t start just now/i);
  await expect(page.getByLabel("Describe the problem in your own words")).toBeVisible();
});

test("an answer API error returns keyboard focus to the current question", async ({ page }) => {
  await page.route("**/api/diagnostic/answer", async (route) => {
    await route.fulfill({
      status: 502,
      contentType: "application/json",
      body: JSON.stringify({ error: "We couldn’t continue just now. Please try again." }),
    });
  });

  await page.goto("/");
  await page.getByLabel("Describe the problem in your own words").fill(
    "My laptop is on home Wi-Fi, but internet pages will not load.",
  );
  await page.getByRole("button", { name: "Start this guided check" }).click();
  await page.getByRole("button", { name: "A computer" }).click();

  await expect(page.locator(".form-error")).toContainText(/couldn’t continue just now/i);
  await expect(page.getByText("What device is having the problem?", { exact: true })).toBeFocused();
  await expect(
    page.getByRole("group", { name: "What device is having the problem?" }),
  ).toHaveAccessibleDescription(/couldn’t continue just now/i);
});

test("router restart interruption risk is explained before the user chooses", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Describe the problem in your own words").fill(
    "My laptop is on home Wi-Fi, but internet pages will not load.",
  );
  await page.getByRole("button", { name: "Start this guided check" }).click();
  await page.getByRole("button", { name: "A computer" }).click();
  await page.getByRole("button", { name: "It still didn’t open" }).click();
  await page.getByRole("button", { name: "No", exact: true }).click();
  await page.getByRole("button", { name: "No", exact: true }).click();
  await page.getByRole("button", { name: "Yes, it’s off or red" }).click();

  const restartPrompt = page.locator(".current-prompt");
  await expect(restartPrompt.locator(".risk-note")).toContainText(/temporarily disconnects every device/i);
  await expect(restartPrompt.locator(".risk-note")).toContainText(/safety or security equipment/i);
  await expect(page.getByRole("button", { name: "Yes, I manage it and now is a good time" })).toBeVisible();
  await expectNoAccessibilityViolations(page);

  await page.getByRole("button", { name: "Yes, I manage it and now is a good time" }).click();
  const restartStep = page.locator(".current-prompt .step-note");
  await expect(restartStep).toContainText(/do not press or hold a button marked Reset/i);
  await expect(restartStep).toContainText(/can erase settings/i);
  await page.getByRole("button", { name: "No, or I’d rather stop" }).click();
  await expect(page.getByText("Still unresolved", { exact: true })).toBeVisible();
});

test("hostile HTML in a problem description is rendered as text", async ({ page }) => {
  const description =
    'My laptop is on home Wi-Fi, but internet pages will not load. <img src=x onerror="window.rootlyXss=true">';
  await page.goto("/");
  await page.getByLabel("Describe the problem in your own words").fill(description);
  await page.getByRole("button", { name: "Start this guided check" }).click();

  await expect(page.getByText(description, { exact: true })).toBeVisible();
  await expect(page.locator(".message-user img")).toHaveCount(0);
  expect(await page.evaluate(() => Boolean((window as Window & { rootlyXss?: boolean }).rootlyXss))).toBe(false);
});

test("markup in assistant content is rendered as text", async ({ page }) => {
  const assistantContent = 'A note from the guide: <img src=x onerror="window.rootlyAssistantXss=true">';
  await page.route("**/api/diagnostic/start", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        supported: true,
        view: {
          sessionId: "test-session",
          journeyName: "Home Wi-Fi connected, no internet",
          status: "active",
          messages: [{ id: 1, role: "assistant", content: assistantContent }],
          hypotheses: [],
          prompt: {
            id: "device_type",
            question: "What device is having the problem?",
            choices: [
              { value: "phone", label: "A phone" },
              { value: "computer", label: "A computer" },
              { value: "other", label: "Something else" },
              { value: "unsure", label: "I’m not sure" },
            ],
          },
          canGoBack: false,
        },
      }),
    });
  });

  await page.goto("/");
  await page.getByLabel("Describe the problem in your own words").fill(
    "My laptop is connected to home Wi-Fi, but pages will not load.",
  );
  await page.getByRole("button", { name: "Start this guided check" }).click();

  await expect(page.getByText(assistantContent, { exact: true })).toBeVisible();
  await expect(page.locator(".message-assistant img")).toHaveCount(0);
  expect(await page.evaluate(() => Boolean((window as Window & { rootlyAssistantXss?: boolean }).rootlyAssistantXss))).toBe(false);
});

test("keyboard users can complete the computer reconnect journey one step at a time", async ({ page }) => {
  await page.goto("/");
  const description = page.getByLabel("Describe the problem in your own words");
  await description.focus();
  await page.keyboard.insertText("My laptop is on home Wi-Fi, but internet pages will not load.");
  await page.keyboard.press("Tab");
  const startButton = page.getByRole("button", { name: "Start this guided check" });
  await expect(startButton).toBeFocused();
  await expectFocusIndicatorContrast(page, startButton);
  await page.keyboard.press("Enter");

  const computerButton = page.getByRole("button", { name: "A computer" });
  await computerButton.focus();
  await page.keyboard.press("Enter");
  const firstQuestion = page.getByText("What happened?", { exact: true });
  await expect(firstQuestion).toBeFocused();
  await expect(firstQuestion).toHaveCSS("outline-style", "solid");
  await expectFocusIndicatorContrast(page, firstQuestion);
  const firstAnswerGroup = page.getByRole("group", { name: "What happened?" });
  await expect(firstAnswerGroup.getByRole("button", { name: "It opened" })).toBeVisible();
  const possibleCauses = page.getByRole("region", { name: "Possible causes" });
  const serviceHypothesis = possibleCauses.getByRole("listitem").filter({
    hasText: "One app or website has a problem",
  });
  await expect(serviceHypothesis).toContainText("still possible");
  await expect(serviceHypothesis).toHaveAttribute("aria-live", "polite");
  await expect(serviceHypothesis).toHaveAttribute("aria-atomic", "true");
  await page.keyboard.press("Tab");
  const worksButton = page.getByRole("button", { name: "It opened" });
  await expect(worksButton).toBeFocused();
  await expectFocusIndicatorContrast(page, worksButton);
  await page.keyboard.press("Tab");
  const firstCheckButton = page.getByRole("button", { name: "It still didn’t open" });
  await expect(firstCheckButton).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(serviceHypothesis).toContainText("less likely");
  await page.getByRole("button", { name: "Yes, I have one" }).click();
  await page.getByRole("button", { name: "A computer" }).click();
  await page.getByRole("button", { name: "Change my previous answer" }).click();
  const comparisonDeviceQuestion = page.getByText("Is that device a phone or a computer?", { exact: true });
  await expect(comparisonDeviceQuestion).toBeFocused();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  const comparisonResultQuestion = page.getByText("What happened?", { exact: true });
  await expect(comparisonResultQuestion).toBeFocused();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(page.getByText("Were you able to turn Wi-Fi off and back on once?")).toBeVisible();
  await page.getByRole("button", { name: "Yes, I did that" }).click();
  await page.getByRole("button", { name: "It opened" }).click();

  await expect(page.getByText("You report it’s working", { exact: true })).toBeVisible();
  await expect(page.getByText(/doesn’t prove what caused the problem/i)).toBeVisible();
  const startNewCheck = page.getByRole("button", { name: "Start a new check" });
  await expect(startNewCheck).toBeFocused();
  await expectNoAccessibilityViolations(page);
  await page.keyboard.press("Enter");
  await expect(page.getByLabel("Describe the problem in your own words")).toBeFocused();
});
