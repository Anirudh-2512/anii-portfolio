import AxeBuilder from "@axe-core/playwright";
import { chromium, expect, test } from "@playwright/test";
import { assets } from "../content/portfolio";

test("renders factual content and usable local assets before JavaScript", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Anirudh Singh." })).toBeVisible();
  await expect(page.getByRole("link", { name: "View projects" })).toBeVisible();
  await expect(page.getByRole("list", { name: "Credentials" }).getByRole("listitem")).toHaveCount(11);
  await expect(page.getByRole("list", { name: "Hackathons" }).getByRole("listitem")).toHaveCount(2);
  await expect(page.getByRole("link", { name: "Verify SQL (Advanced) from HackerRank" })).toHaveAttribute("href", /1edaf19041af$/);
  await expect(page.getByRole("link", { name: "Verify Software Engineer from HackerRank" })).toHaveAttribute("href", /127f8fa8c313$/);
  await expect(page.getByRole("link", { name: /download/i })).toHaveCount(0);
  await expect(page).toHaveTitle("Anirudh Singh | ANII Engineering Portfolio");
  await expect(page.getByRole("link", { name: "ANII home" })).toHaveCount(2);
  const image = page.getByRole("img", { name: /original anii/i });
  await expect(image).toBeVisible();
  await expect.poll(() => image.evaluate((node: HTMLImageElement) => node.naturalWidth)).toBe(1200);
  await expect((await page.request.get("/models/apex-car.glb")).ok()).toBeTruthy();
  await expect((await page.request.get("/images/apex-share.webp")).ok()).toBeTruthy();
  await page.close();
});

test("navigates to all three static case studies and their verified destinations", async ({ page }) => {
  const cases = [
    { title: "Resume Skill Gap Analyzer", live: "https://resume-skill-gap-visualizer.vercel.app/", repo: "resume-skill-gap-visualizer" },
    { title: "LexiChat", live: "https://lexichat-ai.vercel.app/", repo: "lexichat-ai" },
    { title: "Student Performance Analysis", live: "https://student-performance-analysis-wine.vercel.app/", repo: "student-performance-analysis" },
  ];
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const { title, live, repo } of cases) {
    await page.goto("/#projects");
    const projectLink = page.getByRole("link", { name: `View ${title}`, exact: true });
    await expect(projectLink).toHaveText("View");
    await projectLink.click();
    await expect(page.getByRole("heading", { name: title, exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Scope & limitations" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Live project" })).toHaveAttribute("href", live);
    await expect(page.getByRole("link", { name: "Source code" })).toHaveAttribute("href", `https://github.com/Anirudh-2512/${repo}`);
  }
});

test("supports the keyboard, Escape, and anchor navigation in the mobile menu", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to main content" })).toBeFocused();
  const menu = page.getByRole("button", { name: "Open navigation" });
  await menu.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("navigation", { name: "Main navigation" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await menu.click();
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Certifications" }).click();
  await expect(page).toHaveURL(/#certifications$/);
  await expect(page.getByRole("heading", { name: "Credentials & events" })).toBeInViewport();
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator("#certifications")).toBeFocused();
});

test("persists recruiter mode and keeps all recruiter content", async ({ page }) => {
  await page.goto("/");
  const recruiter = page.getByRole("button", { name: "Recruiter mode" });
  const fullHeight = await page.locator("#home").evaluate((node) => node.clientHeight);
  await recruiter.click();
  await expect(recruiter).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByTestId("car-poster")).toBeHidden();
  const compactHeight = await page.locator("#home").evaluate((node) => node.clientHeight);
  expect(compactHeight).toBeLessThan(fullHeight);
  await expect(page.getByRole("heading", { name: "Selected work" })).toBeVisible();
  await page.reload();
  await expect(recruiter).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("link", { name: "View résumé" }).first()).toBeVisible();
});

test("starts the soundtrack after interaction when autoplay is blocked", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const trackRequests: string[] = [];
  page.on("request", (request) => {
    if (request.url().endsWith(".mp3")) trackRequests.push(request.url());
  });
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play;
    let interacted = false;
    document.addEventListener("click", (event) => {
      if (event.isTrusted) interacted = true;
    }, { capture: true });
    HTMLMediaElement.prototype.play = function () {
      if (interacted) return play.call(this);
      document.documentElement.dataset.autoplayAttempted = "true";
      return Promise.reject(new DOMException("Interaction required", "NotAllowedError"));
    };
  });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-autoplay-attempted", "true");
  const audio = page.locator("audio");
  const play = page.getByRole("button", { name: "Play music" });
  const pause = page.getByRole("button", { name: "Pause music" });
  const recruiter = page.getByRole("button", { name: "Recruiter mode" });
  await expect(audio).toHaveJSProperty("paused", true);
  await expect(audio).toHaveJSProperty("loop", true);

  await page.getByRole("link", { name: "View projects" }).click();
  await expect(pause).toBeVisible();
  await expect.poll(() => audio.evaluate((track: HTMLAudioElement) => track.currentTime)).toBeGreaterThan(.1);
  expect(trackRequests.some((url) => url.endsWith(assets.soundtrack))).toBe(true);
  await page.getByRole("link", { name: "View LexiChat", exact: true }).click();
  await expect(page).toHaveURL(/\/projects\/lexichat$/);
  await expect(audio).toHaveJSProperty("paused", false);

  await pause.click();
  await expect(audio).toHaveJSProperty("paused", true);
  await play.focus();
  await page.keyboard.press("Enter");
  await expect(pause).toBeVisible();
  await recruiter.click();
  await expect(audio).toHaveJSProperty("paused", true);
  await expect(play).toBeDisabled();
  await recruiter.click();
  await expect(play).toBeEnabled();
  await expect(audio).toHaveJSProperty("paused", true);
});

test("starts the soundtrack before hydration and on reload when allowed", async ({ baseURL }) => {
  const browser = await chromium.launch({
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
    args: ["--autoplay-policy=no-user-gesture-required"],
  });

  try {
    const page = await browser.newPage({ baseURL, reducedMotion: "reduce" });
    const appScripts = "**/_next/static/**/*.js";
    await page.addInitScript(() => localStorage.setItem("apex-music-paused", "true"));
    await page.route(appScripts, (route) => route.abort());
    await page.goto("/");
    const audio = page.locator("audio");
    const pause = page.getByRole("button", { name: "Pause music" });
    const play = page.getByRole("button", { name: "Play music" });
    await expect.poll(() => audio.evaluate((track: HTMLAudioElement) => track.currentTime)).toBeGreaterThan(.1);

    await page.unroute(appScripts);
    await page.reload();
    await expect(pause).toBeVisible();

    await pause.click();
    await expect(audio).toHaveJSProperty("paused", true);
    await expect(play).toBeEnabled();
    await play.click();
    await expect(pause).toBeVisible();
    await pause.click();
    await page.reload();
    await expect(pause).toBeVisible();

    await page.getByRole("button", { name: "Recruiter mode" }).click();
    await page.reload({ waitUntil: "networkidle" });
    await expect(audio).toHaveJSProperty("paused", true);
    await expect(play).toBeDisabled();
  } finally {
    await browser.close();
  }
});

test("honors reduced motion and preserves the studio image", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const requested: string[] = [];
  page.on("request", (request) => requested.push(request.url()));
  await page.goto("/");
  await expect(page.getByTestId("car-poster")).toBeVisible();
  await expect(page.locator(".car-stage canvas")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Pause motion" })).toHaveCount(0);
  expect(requested.some((url) => url.endsWith(".glb"))).toBe(false);
});

test("uses the studio image when WebGL is unavailable", async ({ page }) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      value(this: HTMLCanvasElement, kind: string, ...args: unknown[]) {
        return kind.startsWith("webgl") ? null : Reflect.apply(getContext, this, [kind, ...args]);
      },
    });
  });
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Pause motion" })).toBeHidden();
  await expect(page.getByTestId("car-poster")).toBeVisible();
  await expect(page.locator(".car-stage canvas")).toHaveCount(0);
});

test("renders the GLB, supports keyboard rotation, and pauses motion", async ({ page }) => {
  test.setTimeout(60_000);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  const inspect = page.getByRole("button", { name: "Inspect 3D" });
  await expect(inspect).toBeVisible({ timeout: 25_000 });
  await expect(page.locator(".car-stage canvas")).toBeVisible();
  await inspect.focus();
  await page.keyboard.press("Enter");
  await expect(inspect).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Rotate view" }).click();
  await page.getByRole("button", { name: "Pause motion" }).click();
  await expect(page.locator(".car-stage canvas")).toHaveCount(0);
  await expect(page.getByTestId("car-poster")).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: "Enable 3D" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("validates the form and opens an email draft", async ({ page }) => {
  await page.addInitScript(() => {
    window.open = (url) => {
      document.documentElement.dataset.testMailto = String(url);
      return null;
    };
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#contact");
  await page.getByRole("button", { name: "Open email draft" }).click();
  await expect(page.getByLabel("Your name")).toBeFocused();
  await page.getByLabel("Your name").fill("Campus recruiter");
  await page.getByLabel("Your email").fill("invalid");
  await page.getByLabel("Message").fill("Could we arrange an interview?");
  await page.getByRole("button", { name: "Open email draft" }).click();
  await expect(page.getByLabel("Your email")).toBeFocused();
  await page.getByLabel("Your email").fill("recruiter@example.com");
  await page.getByRole("button", { name: "Open email draft" }).click();
  await expect(page.getByRole("status")).toHaveText("Email draft requested. Review and send it from your email app.");
  await expect(page).toHaveURL(/#contact$/);
  const draft = await page.locator("html").getAttribute("data-test-mailto");
  const mailto = new URL(draft!);
  expect(mailto.protocol).toBe("mailto:");
  expect(mailto.pathname).toBe("anirudhsingh25dec@gmail.com");
  expect(mailto.searchParams.get("subject")).toBe("Portfolio inquiry from Campus recruiter");
  expect(mailto.searchParams.get("body")).toContain("Could we arrange an interview?\r\n\r\nCampus recruiter\r\nrecruiter@example.com");
});

test("provides a printable factual résumé", async ({ page }) => {
  await page.goto("/resume");
  await expect(page.getByRole("heading", { name: "Anirudh Singh" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Print résumé" })).toBeVisible();
  await expect(page.getByText(/Expected July 2027/)).toBeVisible();
  await page.emulateMedia({ media: "print" });
  await expect(page.getByRole("button", { name: "Print résumé" })).toBeHidden();
  await expect(page.getByRole("heading", { name: "Anirudh Singh" })).toBeVisible();
});

for (const width of [280, 320, 360, 390, 768, 1024, 1440, 1920]) {
  test(`keeps the page within ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(overflow).toBe(0);
    const brand = await page.locator(".site-header .brand").boundingBox();
    const actions = await page.locator(".header-actions").boundingBox();
    expect(brand!.x + brand!.width).toBeLessThan(actions!.x);
  });
}

test("supports touch controls on narrow phones and short landscape screens", async ({ browser, baseURL }) => {
  const page = await browser.newPage({
    baseURL, viewport: { width: 280, height: 650 }, isMobile: true,
    hasTouch: true, reducedMotion: "reduce",
  });

  try {
    await page.goto("/");
    const audio = page.locator("audio");
    const play = page.getByRole("button", { name: "Play music" });
    const pause = page.getByRole("button", { name: "Pause music" });
    const menu = page.getByRole("button", { name: "Open navigation" });
    await expect(menu).toHaveCSS("min-height", "44px");
    await expect(page.getByRole("button", { name: "Recruiter mode" })).toBeVisible();
    if (await pause.isVisible()) await pause.tap();
    await play.tap();
    await expect.poll(() => audio.evaluate((track: HTMLAudioElement) => track.currentTime)).toBeGreaterThan(.1);
    await pause.tap();
    await expect(audio).toHaveJSProperty("paused", true);

    await page.setViewportSize({ width: 600, height: 300 });
    await menu.tap();
    const nav = page.getByRole("navigation", { name: "Main navigation" });
    const bounds = await nav.boundingBox();
    expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(300);
    expect(await nav.evaluate((node) => node.scrollHeight - node.clientHeight)).toBeGreaterThan(0);
    await nav.getByRole("link", { name: "Contact" }).tap();
    await expect(page).toHaveURL(/#contact$/);
    await expect(nav).toBeHidden();
    await expect(page.getByLabel("Your email")).toHaveCSS("font-size", "16px");
  } finally {
    await page.close();
  }
});

test("has no axe WCAG A/AA violations on the home and case study routes", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const route of ["/", "/projects/lexichat", "/resume"]) {
    await page.goto(route);
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(violations.map(({ id, nodes }) => ({ id, elements: nodes.map(({ target }) => target) })), route).toEqual([]);
  }
});
