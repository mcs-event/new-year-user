import type { Page } from "@playwright/test";
import { API, expect, openCity, test, type Player } from "./support";

// The 24 Dec 17:00 pop-up. Test accounts are never on the public board, so the board is mocked.
type Me = { rank: number | null; points: number };
const prizes = [{ from: 1, to: 1, amount: 100_000 }, { from: 11, to: 20, amount: 20_000 }, { from: 21, to: 50, amount: 10_000 }];

async function open(page: Page, player: Player, now: string, me: Me, settled = true) {
  const board = { me, settled, final: true };
  await page.route(`${API}/games/leaderboard`, (route) => route.fulfill({
    json: { final: board.final, settled: board.settled, prizes, rows: [], me: { organizer: false, hidden: false, toPrize: null, ...board.me } },
  }));
  player.setNow(now);
  await openCity(page, player, { showAnswer: false, finalMessage: true });
  return board;
}
const popup = (page: Page) => page.getByRole("dialog", { name: /Баяр хүргэе|Гайхалтай|Оролцсонд/ });

test("at 18:00 the city has fireworks, then the Showtime card welcomes to the show", async ({ page, player }) => {
  player.setNow("2026-12-24T17:59:45+08:00");
  await openCity(page, player, { showAnswer: false });
  await expect(page.locator("canvas[data-fireworks='city']")).toHaveCount(1, { timeout: 30_000 });
  await expect(page.locator("canvas[data-fireworks='city']")).toHaveCount(0);
  const card = page.locator("#building-sheet");
  await expect(card).toContainText("Шоу эхэллээ!");
  await expect(card).toContainText("MCSTECH NIGHT шоунд тавтай морил!");
  await expect(card).not.toContainText("мөч ойртлоо");
});

test("after the challenge the home card opens the leaderboard", async ({ page, player }) => {
  player.setNow("2026-12-24T17:15:00+08:00");
  // On a computer, closing the Showtime card shows the greeting with the challenge card
  await page.setViewportSize({ width: 1280, height: 900 });
  await openCity(page, player, { showAnswer: false });
  const card = page.locator("#building-sheet");
  await card.getByRole("button", { name: "Хаах" }).click();
  await expect(card).toContainText("17:00 цагт өндөрлөлөө");
  await card.getByRole("button", { name: "Үр дүнгээ харах" }).click();
  await expect(page).toHaveURL(/\/games\/leaderboard$/);
  await expect(page.locator("#board-title")).toHaveText("Эцсийн дүн");
});

test("Christmas Pairs: when the minute is up, the pairs found count", async ({ page, player }) => {
  player.setNow("2026-12-24T11:00:00+08:00");
  await player.reset("2026-12-24");
  await openCity(page, player, { showAnswer: false });
  await page.goto("/games/memory");
  await page.getByRole("button", { name: "Ойлголоо, эхлэх" }).click();
  const timer = page.getByRole("timer", { name: "Үлдсэн хугацаа" });
  await expect(timer).toHaveText(/^0:5\d$/);
  const { devSolution } = await player.get<{ devSolution: { layout: string[] } }>("/games/mini/state", true);
  const { layout } = devSolution;
  const cards = page.locator("[style*='grid-template-columns'] > button");
  for (const icon of [...new Set(layout)].slice(0, 2)) {
    for (const i of layout.flatMap((c, k) => (c === icon ? [k] : []))) {
      await cards.nth(i).click();
      await expect(cards.nth(i)).toBeDisabled();
    }
  }
  await expect(page.getByText("Хос 2/10")).toBeVisible();
  // Jump the clock on 45 s; a reload doesn't stop it
  await page.evaluate(() => {
    const dev = JSON.parse(sessionStorage.getItem("mcstnDevNow")!) as { iso: string; setAt: number };
    sessionStorage.setItem("mcstnDevNow", JSON.stringify({ ...dev, setAt: dev.setAt - 45_000 }));
  });
  await page.reload();
  await expect(timer).toHaveText(/^0:(0|1)\d$/);
  const results = page.locator("[data-results]");
  await expect(results).toBeVisible({ timeout: 25_000 });
  await expect(results).toContainText("Хугацаа дууслаа!");
  await expect(results).toContainText("Олсон хос: 2/10");
  await expect(results.locator("strong").nth(0)).toHaveText("1:00");
  await expect(results.locator("strong").nth(1)).toHaveText("120");
  await player.reset("2026-12-24");
});

test.describe("final message", () => {
  test("opens by itself at 17:00, with the place and the prize", async ({ page, player }) => {
    await open(page, player, "2026-12-24T16:59:48+08:00", { rank: 12, points: 6240 });
    await expect(popup(page)).toHaveCount(0);
    await expect(popup(page)).toBeVisible({ timeout: 30_000 });
    await expect(popup(page)).toContainText("Баяр хүргэе!");
    await expect(popup(page)).toContainText("20,000₮");
    await expect(popup(page)).toContainText("6,240");
  });

  test("a player without a prize gets the thank-you, once", async ({ page, player }) => {
    await open(page, player, "2026-12-24T17:20:00+08:00", { rank: 87, points: 2180 });
    await expect(popup(page)).toContainText("Оролцсонд баярлалаа!");
    await expect(popup(page)).toContainText("87");
    await expect(popup(page)).not.toContainText("₮");
    await popup(page).getByRole("button", { name: "Хаах" }).click();
    await expect(popup(page)).toHaveCount(0);
    const again = page.waitForResponse(`${API}/games/leaderboard`);
    await page.reload();
    await again;
    await page.waitForTimeout(1500);
    await expect(popup(page)).toHaveCount(0);
  });

  test("before 17:10 no prize is promised; a moved place shows the message again", async ({ page, player }) => {
    const board = await open(page, player, "2026-12-24T17:03:00+08:00", { rank: 50, points: 3000 }, false);
    await expect(popup(page)).toContainText("17:10");
    await expect(popup(page)).not.toContainText("₮");
    await page.keyboard.press("Escape");
    await expect(popup(page)).toHaveCount(0);
    board.me = { rank: 51, points: 3000 };
    board.settled = true;
    await page.reload();
    await expect(popup(page)).toContainText("Оролцсонд баярлалаа!");
  });

  test("the thank-you fits a 360 px phone without scrolling", async ({ page, player }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await open(page, player, "2026-12-24T17:20:00+08:00", { rank: 87, points: 2180 });
    await expect(popup(page)).toBeVisible();
    expect(await popup(page).evaluate((d) => d.scrollHeight - d.clientHeight)).toBeLessThanOrEqual(0);
  });

  test("the final board has fireworks once from 17:10, gold for a prize, none before", async ({ page, player }) => {
    const fireworks = page.locator("canvas[data-fireworks]");
    const board = await open(page, player, "2026-12-24T17:03:00+08:00", { rank: 12, points: 6240 }, false);
    await popup(page).getByRole("button", { name: "Эцсийн дүнг харах" }).click();
    await expect(page.locator("#board-title")).toHaveText("Эцсийн дүн");
    await expect(page.getByRole("list").first()).toBeVisible();
    await expect(fireworks).toHaveCount(0);

    board.settled = true;
    await page.reload();
    await expect(fireworks).toHaveAttribute("data-fireworks", "gold");
    await expect(fireworks).toHaveCount(0, { timeout: 15_000 }); // over by itself
    // New points or a refresh of the board don't start it again
    const again = page.waitForResponse(`${API}/games/leaderboard`);
    await page.evaluate(() => window.dispatchEvent(new Event("mcstn-dev-change")));
    await again;
    await page.waitForTimeout(500);
    await expect(fireworks).toHaveCount(0);

    board.me = { rank: 87, points: 2180 };
    await page.reload();
    await popup(page).getByRole("button", { name: "Хаах" }).click();
    await expect(fireworks).toHaveAttribute("data-fireworks", "all");

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();
    await expect(page.locator("#board-title")).toHaveText("Эцсийн дүн");
    await page.waitForTimeout(500);
    await expect(fireworks).toHaveCount(0);
  });

  test("nobody without points sees it, and never during a game", async ({ page, player }) => {
    const board = await open(page, player, "2026-12-24T17:20:00+08:00", { rank: null, points: 0 });
    await page.waitForTimeout(3000);
    await expect(popup(page)).toHaveCount(0);
    board.me = { rank: 12, points: 6240 };
    const loaded = page.waitForResponse(`${API}/games/leaderboard`);
    await page.goto("/games/memory");
    await loaded;
    await page.waitForTimeout(3000);
    await expect(popup(page)).toHaveCount(0);
    await page.goto("/");
    await expect(popup(page)).toBeVisible();
  });

  test("the button opens the leaderboard; it fits a 360 px phone", async ({ page, player }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await open(page, player, "2026-12-24T17:03:00+08:00", { rank: 12, points: 6240 }, false);
    const box = (await popup(page).boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(360);
    expect(await popup(page).evaluate((d) => d.scrollHeight - d.clientHeight)).toBeLessThanOrEqual(0);
    await popup(page).getByRole("button", { name: "Эцсийн дүнг харах" }).click();
    await expect(page).toHaveURL(/leaderboard/);
    await expect(page.locator("#board-title")).toHaveText("Эцсийн дүн");
  });
});
