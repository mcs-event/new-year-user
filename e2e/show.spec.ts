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
  await expect(page.getByLabel("Имэйл", { exact: true })).toBeVisible();
}

const tabBar = (page: Page) => page.getByRole("navigation");

test.describe("backstage", () => {
  test("email then password on a centered login card", async ({ page, player }) => {
    await openBackstage(page, "2026-12-10T12:00:00+08:00");
    // The title is on the page once (not again behind the splash)
    expect(await page.locator("body").innerText().then((t) => t.split("MCSTechNight").length - 1)).toBe(1);
    await expect.poll(async () => {
      const card = (await page.locator("[aria-labelledby='login-title']").boundingBox())!;
      return Math.abs(card.y + card.height / 2 - page.viewportSize()!.height / 2);
    }).toBeLessThan(1);

    // Email first, the password only after "Үргэлжлүүлэх" (the check is stubbed: which domains
    // may sign in is backend config, and this account must stay passwordless)
    const password = page.getByLabel("Нууц үг", { exact: true });
    await expect(password).toBeHidden();
    const emailBox = (await page.getByLabel("Имэйл", { exact: true }).boundingBox())!;
    const rememberBox = (await page.getByLabel("Имэйл сануулах").boundingBox())!;
    expect(rememberBox.y - emailBox.y - emailBox.height).toBeLessThan(24);
    await page.route(`${API}/auth/check`, (route) => route.fulfill({ json: { next: "login" } }));
    await page.getByLabel("Имэйл", { exact: true }).fill(player.session.user.email);
    await page.getByRole("button", { name: "Үргэлжлүүлэх" }).click();
    await expect(password).toBeVisible();
    await expect(page.getByLabel("Имэйл", { exact: true })).toBeHidden();
    await page.getByRole("button", { name: "Имэйл солих" }).click();
    await expect(password).toBeHidden();
    await expect(page.getByLabel("Имэйл", { exact: true })).toBeVisible();

    await expect(page.getByRole("button", { name: "Тест хэрэглэгчээр нэвтрэх" })).toHaveCount(0);
    await page.route(`${API}/auth/login`, (route) => route.fulfill({ json: player.session }));
    // The local test accounts are admins (for the DEV tools); here we want an ordinary player
    await page.route(`${API}/winter/me`, async (route) => {
      const res = await route.fetch();
      route.fulfill({ response: res, json: { ...(await res.json()), admin: false } });
    });
    await page.getByLabel("Имэйл", { exact: true }).fill(player.session.user.email);
    await page.getByRole("button", { name: "Үргэлжлүүлэх" }).click();
    await password.fill("test-password");
    await page.getByRole("button", { name: "Нэвтрэх", exact: true }).click();
    await expect(page).toHaveURL(/\/countdown$/);
    await expect(tabBar(page).getByRole("button", { name: "Шинэ он" })).toHaveAttribute("aria-current", "true");
    await expect(page.getByRole("button", { name: "DEV", exact: true })).toHaveCount(0);
  });

  test("first sign-in creates a password right away", async ({ page }) => {
    await openBackstage(page, "2026-12-10T12:00:00+08:00");
    await page.route(`${API}/auth/check`, (route) => route.fulfill({ json: { next: "register" } }));
    const sent: unknown[] = [];
    await page.route(`${API}/auth/register`, (route) => {
      sent.push(route.request().postDataJSON());
      return route.fulfill({ status: 409, json: { message: "Энэ имэйл нууц үгтэй байна. Нууц үгээрээ нэвтэрнэ үү" } });
    });
    await page.getByLabel("Имэйл", { exact: true }).fill("new-user@example.mn");
    await page.getByRole("button", { name: "Үргэлжлүүлэх" }).click();
    await expect(page.getByLabel("Имэйл", { exact: true })).toBeHidden();
    await expect(page.getByText("new-user@example.mn", { exact: true })).toBeVisible();
    await expect(page.getByLabel("Мэйлд ирсэн код")).toHaveCount(0);
    await page.getByLabel("Шинэ нууц үг", { exact: true }).fill("abcdef");
    const confirm = page.getByLabel("Нууц үгээ давтана уу");
    const create = page.getByRole("button", { name: "Нууц үг үүсгээд нэвтрэх" });
    await expect(create).toBeDisabled();
    await confirm.fill("abcdef");
    await expect(create).toBeEnabled();
    await create.click();
    await expect(page.getByRole("alert").filter({ hasText: "Энэ имэйл нууц үгтэй байна" })).toBeVisible();
    expect(sent).toEqual([{ email: "new-user@example.mn", password: "abcdef" }]);
    await page.getByRole("button", { name: "Имэйл солих" }).click();
    await expect(confirm).toBeHidden();
    await expect(page.getByLabel("Имэйл", { exact: true })).toBeVisible();
  });

  test("forgot password sends a request to the admin", async ({ page }) => {
    await openBackstage(page, "2026-12-10T12:00:00+08:00");
    await page.route(`${API}/auth/check`, (route) => route.fulfill({ json: { next: "login" } }));
    const sent: unknown[] = [];
    await page.route(`${API}/auth/reset-request`, (route) => {
      sent.push(route.request().postDataJSON());
      return route.fulfill({ json: { ok: true } });
    });
    await page.getByLabel("Имэйл", { exact: true }).fill("someone@example.mn");
    await page.getByRole("button", { name: "Үргэлжлүүлэх" }).click();
    await page.getByRole("button", { name: "Нууц үгээ мартсан уу?" }).click();
    await expect(page.getByRole("status").filter({ hasText: "Хүсэлтийг админд илгээлээ" })).toBeVisible();
    await expect(page.getByLabel("Нууц үг", { exact: true })).toBeVisible();
    expect(sent).toEqual([{ email: "someone@example.mn" }]);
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
    player.setNow("2026-12-17T12:00:00+08:00");
    await openCity(page, player, { showAnswer: false });
    await expect(page.getByRole("button", { name: "Онооны самбар" })).toHaveCount(0);

    await openGames(page);
    await expect(page.getByRole("tab")).toHaveText(["Өнөөдрийн challenge", "Онооны самбар"]);
    await expect(page.locator("section[aria-label='Өнөөдрийн challenge'] ol")).toBeVisible(); // the 10-day strip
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

test("tables are visible before the agenda opens automatically", async ({ page }) => {
  const seen = record(page);
  await page.addInitScript(() => {
    const session = { token: "local-test", expiresAt: Date.now() + 600000, user: { id: "test", name: "Test", email: "test@example.invalid" } };
    document.cookie = "newYearSession=" + encodeURIComponent(JSON.stringify(session)) + "; Path=/";
    sessionStorage.setItem("mcstnDevReveal", "1");
  });
  await page.route(`${API}/winter/me`, route => route.fulfill({ json: { name: "Test", company: "TPG", admin: false, seatingVisible: true, table: 16 } }));
  await page.route("**/api/**", async route => {
    if (route.request().url().includes("/winter/")) return route.fallback();
    await route.fulfill({ json: [] });
  });
  let opens = 0;
  await page.route("**/winter/reveal/agenda", route => {
    opens ||= Date.now() + 3000;
    const revealAt = new Date(opens).toISOString();
    const program = [{ time: "22:15", title: "Colors хамтлаг" }];
    return route.fulfill({ json: Date.now() < opens
      ? { id: "agenda", open: false, revealAt }
      : { id: "agenda", open: true, revealAt, content: { sample: false, program } } });
  });
  const table = { number: 16, guests: [{ name: "Test", company: "TPG", me: true }] };
  await page.route("**/winter/reveal/table", route => route.fulfill({ json: { id: "table", open: true, content: table } }));
  await page.route("**/winter/seating", route => route.fulfill({ json: { tables: [table] } }));
  await page.goto("/agenda");
  const seat = page.getByRole("button", { name: "Ширээ #16" });
  await expect(seat).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByRole("timer", { name: "Нээлт хүртэл" })).toBeVisible();
  await expect(page.getByText("Colors хамтлаг")).toHaveCount(0);
  await expect(page.getByText("Colors хамтлаг")).toBeVisible();
  await expect(page.locator("ol time")).toHaveText("22:15");
  await expect(seat).toBeVisible();
  await page.getByRole("button", { name: "Бүх ширээ" }).click();
  await expect(page.getByRole("searchbox")).toBeVisible();
  const scripts = (await seen.scripts()).join("\n");
  for (const word of ["Mystery artist", "MCS Tech Night Show"]) expect(scripts).not.toContain(word);
});

test("administrators see both event pages", async ({ page, player }) => {
  await openCity(page, player, { showAnswer: false });
  await page.goto("/agenda");
  await expect(page.locator("ol time")).toHaveCount(13);
  await page.goto("/table");
  await expect(page.getByRole("searchbox")).toBeVisible();
});
