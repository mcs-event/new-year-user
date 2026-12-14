import type { Page, Response } from "@playwright/test";
import { API, expect, openCity, openGames, test } from "./support";

// Backstage (login + party countdown), the games section's two tabs, and the agenda and table
// screens that stay behind the curtain until their reveal date (server config/reveals.ts).

/** Signed out, splash already seen, DEV clock at `now`. */
async function openBackstage(page: Page, now: string) {
  await page.addInitScript((iso) => {
    document.cookie = "newYearSession=; Path=/; Max-Age=0";
    if (!sessionStorage.getItem("mcstnDevNow")) sessionStorage.setItem("mcstnDevNow", JSON.stringify({ iso, setAt: Date.now() }));
  }, now);
  await page.goto("/");
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole("button", { name: "Microsoft-оор нэвтрэх" })).toBeVisible();
}

/** Backend-ийн Microsoft тохиргоог дуурайлгана */
async function microsoftOn(page: Page, on = true) {
  await page.route(`${API}/auth/providers`, (route) =>
    route.fulfill({ json: { microsoft: on, microsoftPasswordReset: "https://passwordreset.microsoftonline.com/" } }));
}

const tabBar = (page: Page) => page.getByRole("navigation");

// Words only the agenda and table content contain: none may reach the browser before the reveal.
// The table names are the sample tablemates only (not a seeded test user or a dev-fill player).
const AGENDA_WORDS = ["Зочдыг угтах", "Шагнал гардуулах", "Нууц Санта"];
const TABLE_NAMES = ["Мөнхөө", "Энхээ", "Саруул"];
// Field names the app's own code uses too, so checked in the API responses only
const TABLE_KEYS = ["tablemates", "members"];

test.describe("backstage", () => {
  test("Microsoft first, the app password as the secondary sign-in", async ({ page, player }) => {
    await microsoftOn(page);
    await openBackstage(page, "2026-12-10T12:00:00+08:00");
    // The title is on the page once (not again behind the splash)
    expect(await page.locator("body").innerText().then((t) => t.split("MCSTechNight").length - 1)).toBe(1);
    await expect.poll(async () => {
      const card = (await page.locator("[aria-labelledby='login-title']").boundingBox())!;
      return Math.abs(card.y + card.height / 2 - page.viewportSize()!.height / 2);
    }).toBeLessThan(1);
    await expect(page.getByRole("button", { name: "Microsoft-оор нэвтрэх" })).toBeEnabled();
    await expect(page.getByText("Байгууллагын Microsoft хаягаараа нэвтэрнэ үү.")).toBeVisible();
    // No public registration anywhere
    await expect(page.getByLabel("Нууц үгээ давтана уу")).toHaveCount(0);

    await page.getByRole("button", { name: "Апп-ын нууц үгээр нэвтрэх" }).click();
    const password = page.getByLabel("Нууц үг", { exact: true });
    await page.route(`${API}/auth/login`, (route) => route.fulfill({ json: player.session }));
    // The local test accounts are admins (for the DEV tools); here we want an ordinary player
    await page.route(`${API}/winter/me`, async (route) => {
      const res = await route.fetch();
      route.fulfill({ response: res, json: { ...(await res.json()), admin: false } });
    });
    await page.getByLabel("Имэйл", { exact: true }).fill(player.session.user.email);
    await password.fill("test-password");
    await page.getByRole("button", { name: "Нэвтрэх", exact: true }).click();
    await expect(page).toHaveURL(/\/countdown$/);
    await expect(tabBar(page).getByRole("button", { name: "Шинэ он" })).toHaveAttribute("aria-current", "true");
    await expect(page.getByRole("button", { name: "DEV", exact: true })).toHaveCount(0);
  });

  test("coming back from Microsoft exchanges the one-time code for a session", async ({ page, player }) => {
    await microsoftOn(page);
    const sent: unknown[] = [];
    await page.route(`${API}/auth/microsoft/exchange`, (route) => {
      sent.push(route.request().postDataJSON());
      return route.fulfill({ json: player.session });
    });
    await page.addInitScript(() => {
      document.cookie = "newYearSession=; Path=/; Max-Age=0";
      sessionStorage.setItem("mcstnSplashSeen", "1");
    });
    const code = "a".repeat(43);
    await page.goto(`/login#ms_code=${code}`);
    await expect(page).not.toHaveURL(/login/);
    expect(sent).toEqual([{ code }]);
    expect(page.url()).not.toContain(code);
  });

  test("Microsoft errors are explained, and an unconfigured Microsoft is disabled", async ({ page }) => {
    await microsoftOn(page, false);
    await page.addInitScript(() => { document.cookie = "newYearSession=; Path=/; Max-Age=0"; });
    await page.goto("/login#ms_error=not_employee");
    const alert = page.getByRole("alert").filter({ hasText: "Таны бүртгэл ажилтны жагсаалтад олдсонгүй." });
    await expect(alert).toContainText("Хүний нөөцийн ажилтантай холбогдоно уу.");
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole("button", { name: "Microsoft-оор нэвтрэх" })).toBeDisabled();
    await expect(page.getByText("Microsoft нэвтрэлт хараахан тохируулагдаагүй байна. Түр хүлээнэ үү.")).toBeVisible();
  });

  test("login has no password recovery on either sign-in screen", async ({ page }) => {
    await microsoftOn(page);
    await openBackstage(page, "2026-12-10T12:00:00+08:00");
    const recovery = page.getByText(/Нууц үгээ мартсан|Нууц үг сэргээх|Код илгээх/i);
    await expect(recovery).toHaveCount(0);
    await page.getByRole("button", { name: "Апп-ын нууц үгээр нэвтрэх" }).click();
    await expect(page.getByLabel("Нууц үг", { exact: true })).toBeVisible();
    await expect(recovery).toHaveCount(0);
  });

  test("counts to the party, 24 Dec 18:00, then says it has started", async ({ page }) => {
    await openBackstage(page, "2026-12-24T17:59:56+08:00");
    const chip = page.locator("header [role='timer']");
    await expect(chip).toHaveAttribute("aria-label", "Шоу эхлэхэд");
    await expect(page.getByText("Шоу эхлэхэд", { exact: true })).toBeVisible();
    await expect(page.getByRole("status").filter({ hasText: "Шоу эхэллээ!" })).toBeVisible({ timeout: 10_000 });
    await expect(chip).toHaveText("Шоу эхэллээ!");
  });
});

test("mobile building card collapses and reopens above the navbar", async ({ page, player }) => {
  await openCity(page, player, { showAnswer: false });
  const nav = tabBar(page);
  await nav.getByRole("button", { name: "Гацуур" }).click();
  const card = page.locator("#building-sheet");
  const action = card.getByRole("button", { name: "Мод чимэглэх" });
  await expect(action).toBeVisible();
  await card.getByRole("button", { name: "Хаах" }).click();
  await expect(card).toBeHidden();

  const restore = page.getByRole("button", { name: "Гацуур картыг дэлгэх" });
  await expect(restore).toBeVisible();
  await restore.click();
  await expect(action).toBeVisible();
  await expect(restore).toHaveCount(0);

  await card.getByRole("button", { name: "Хаах" }).click();
  await nav.getByRole("button", { name: "Шинэ он" }).click();
  await expect(card.getByRole("button", { name: "Wrap up" })).toBeVisible();

  await nav.getByRole("button", { name: "Гацуур" }).click();
  await expect(card).toBeHidden();
  await expect(restore).toBeVisible();
  await restore.click();
  await expect(action).toBeVisible();
});

test.describe("games section", () => {
  test("two tabs; the home screen has no leaderboard button", async ({ page, player }) => {
    player.setNow("2026-12-16T12:00:00+08:00");
    await openCity(page, player, { showAnswer: false });
    await expect(page.getByRole("button", { name: "Онооны самбар" })).toHaveCount(0);

    await openGames(page);
    await expect(page.getByRole("tab")).toHaveText(["Өнөөдрийн challenge", "Онооны самбар"]);
    await expect(page.locator("section[aria-label='Өдрийн challenge'] ol")).toBeVisible(); // the 11-day strip
    await page.getByRole("tab", { name: "Онооны самбар" }).click();
    await expect(page.locator("#board-title")).toHaveText("Онооны самбар");
    // Arrow keys move between the tabs
    await page.getByRole("tab", { name: "Онооны самбар" }).press("ArrowLeft");
    await expect(page.getByRole("tab", { name: "Өнөөдрийн challenge" })).toBeFocused();
    await expect(page.getByRole("tab", { name: "Өнөөдрийн challenge" })).toHaveAttribute("aria-selected", "true");
  });
});

/** Every API response body and every script the page loads, to search for leaked content. */
function record(page: Page) {
  const api: string[] = [];
  const scripts: Promise<string>[] = [];
  page.on("response", (r: Response) => {
    if (r.url().startsWith(API) && r.request().method() === "GET") api.push(r.url());
    if (r.request().resourceType() === "script") scripts.push(r.text().catch(() => ""));
  });
  return { api, scripts: () => Promise.all(scripts) };
}

async function openScreen(page: Page, tab: "Хөтөч", action: string) {
  await tabBar(page).getByRole("button", { name: tab }).click();
  await page.getByRole("button", { name: action }).click();
}

test.describe("agenda and table before the reveal", () => {
  test("closed curtain and countdown; the content is in no response and no script", async ({ page, player }) => {
    player.setNow("2026-12-20T23:59:00+08:00");
    const seen = record(page);
    const bodies: string[] = [];
    page.on("response", async (r) => {
      if (r.url().startsWith(API)) bodies.push(await r.text().catch(() => ""));
    });
    await openCity(page, player, { showAnswer: false });

    await openScreen(page, "Хөтөч", "Хөтөлбөр нээх");
    // Two curtains on one page: the agenda, then the table
    const curtains = page.locator("section[aria-labelledby='soon-title']");
    const soon = curtains.first();
    await expect(soon.getByText("Тун удахгүй...")).toBeVisible();
    await expect(soon.getByRole("heading")).toHaveText("Run of Show");
    await expect(soon.getByText("Хөшиг 12-р сарын 21-нд нээгдэнэ")).toBeVisible();
    await expect(soon.getByRole("timer")).toBeVisible();

    await expect(curtains.nth(1).getByRole("heading")).toHaveText("Your Table");

    expect(seen.api.some((u) => u.endsWith("/winter/reveal/agenda"))).toBe(true);
    const text = bodies.join("\n") + (await seen.scripts()).join("\n");
    for (const word of [...AGENDA_WORDS, ...TABLE_NAMES]) expect(text, word).not.toContain(word);
    for (const word of TABLE_KEYS) expect(bodies.join("\n"), word).not.toContain(word);
  });

  test("the date passing opens the screen", async ({ page, player }) => {
    player.setNow("2026-12-21T00:00:05+08:00");
    await openCity(page, player, { showAnswer: false });
    await openScreen(page, "Хөтөч", "Хөтөлбөр нээх");
    await expect(page.getByText("Зочдыг угтах")).toBeVisible();
    await expect(page.getByText("Ширээний хүмүүс")).toBeVisible();
  });

  test("a test override shows the real screens early", async ({ page, player }) => {
    player.setNow("2026-12-16T12:00:00+08:00");
    await openCity(page, player, { showAnswer: false });
    await openScreen(page, "Хөтөч", "Хөтөлбөр нээх");
    await expect(page.getByText("Тун удахгүй...").first()).toBeVisible();
    await page.evaluate(() => sessionStorage.setItem("mcstnDevReveal", "1"));
    await page.reload();
    await expect(page.getByText("Зочдыг угтах")).toBeVisible();
  });

  test("before the date the API answers only the date", async ({ player }) => {
    const closed = await player.get<{ open: boolean; content?: unknown }>("/winter/reveal/table");
    expect(closed.open).toBe(false);
    expect(closed.content).toBeUndefined();
    expect(Object.keys(closed).sort()).toEqual(["id", "open", "revealAt"]);
  });
});
