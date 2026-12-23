import { dayCard, expect, openCity, openGames, test } from "./support";

// Games open 12:00–24:00 Ulaanbaatar time (24 Dec: 10:00–17:00), enforced by the server.
// A game started before closing can still be finished for up to 10 minutes.

type TriviaState = { phase: string; day: string; question?: { position: number } | null; answered?: unknown[] };
type MiniState = { phase: string; day: string; game: string | null };
type Checkin = { calendar: { day: string; status: string }[]; hours: { open: boolean } | null };

test.describe("opening hours", () => {
  test("11:59: the card says 12:00-д нээгдэнэ with a countdown, and the server refuses a start", async ({ page, player }) => {
    player.setNow("2026-12-17T11:59:00+08:00");
    await player.reset("2026-12-17");
    await openCity(page, player, { showAnswer: false });
    await openGames(page);
    const card = dayCard(page);
    await expect(card.getByText("12:00-д нээгдэнэ")).toBeVisible();
    await expect(card.getByRole("timer", { name: "Нээгдэх хүртэл" })).toBeVisible();
    await expect(card.getByRole("button", { name: "Эхлэх" })).toHaveCount(0);

    const res = await player.post("/games/trivia/start");
    expect(res.status()).toBe(409);
    expect((await res.json()).message).toBe("Тоглоом 12:00-д нээгдэнэ");
  });

  test("the countdown reaching 12:00 opens today's game", async ({ page, player }) => {
    player.setNow("2026-12-17T11:59:56+08:00");
    await player.reset("2026-12-17");
    await openCity(page, player, { showAnswer: false });
    await openGames(page);
    const card = dayCard(page);
    await expect(card.getByText("12:00-д нээгдэнэ")).toBeVisible();
    await expect(card.getByRole("button", { name: "Эхлэх" })).toBeVisible({ timeout: 15_000 });
    await expect(card.getByText("12:00-д нээгдэнэ")).toHaveCount(0);
  });

  test("12:00 and 23:59 allow a start; login points count from 00:00", async ({ player }) => {
    player.setNow("2026-12-17T00:00:30+08:00");
    const early = await (await player.post("/games/checkin")).json() as Checkin;
    expect(early.hours?.open).toBe(false);

    await player.reset("2026-12-17");
    player.setNow("2026-12-17T12:00:00+08:00");
    expect((await player.post("/games/trivia/start")).ok()).toBe(true);

    await player.reset("2026-12-18");
    player.setNow("2026-12-18T23:59:00+08:00");
    expect((await player.post("/games/mini/start")).ok()).toBe(true);
  });

  test("a trivia started at 23:59 can be finished after midnight, then not after 10 minutes", async ({ player }) => {
    await player.reset("2026-12-17");
    player.setNow("2026-12-17T23:59:50+08:00");
    expect((await player.post("/games/trivia/start")).ok()).toBe(true);

    // Question 1 was shown at 23:59:50 and is answered after midnight (20 s per question)
    player.setNow("2026-12-18T00:00:05+08:00");
    const after = await player.get<TriviaState>("/games/trivia/state");
    expect(after).toMatchObject({ phase: "question", day: "2026-12-17" });
    expect((await player.post("/games/trivia/answer", { position: 1, slot: 0 })).ok()).toBe(true);
    // …and the next question can still be shown and answered
    player.setNow("2026-12-18T00:01:00+08:00");
    expect((await player.post("/games/trivia/next")).ok()).toBe(true);
    expect(await player.get<TriviaState>("/games/trivia/state")).toMatchObject({ phase: "question", question: { position: 2 } });
    expect((await player.post("/games/trivia/answer", { position: 2, slot: 0 })).ok()).toBe(true);

    // Nobody can start a new one after midnight: the 17th is Unblock and opens at 12:00
    expect((await player.post("/games/mini/start")).status()).toBe(409);

    player.setNow("2026-12-18T00:10:00+08:00");
    const late = await player.get<TriviaState>("/games/trivia/state");
    expect(late.phase).not.toBe("question");
    const day = (await (await player.post("/games/checkin")).json() as Checkin).calendar.find((d) => d.day === "2026-12-17");
    expect(day?.status).toBe("played");
  });

  test("a mini game started at 23:58 stays playable past midnight, then expires", async ({ player }) => {
    await player.reset("2026-12-18");
    player.setNow("2026-12-18T23:58:00+08:00");
    expect((await player.post("/games/mini/start")).ok()).toBe(true);

    player.setNow("2026-12-19T00:05:00+08:00");
    expect(await player.get<MiniState>("/games/mini/state")).toMatchObject({ phase: "playing", day: "2026-12-18", game: "unblock" });

    player.setNow("2026-12-19T00:08:01+08:00");
    const after = await player.get<MiniState>("/games/mini/state");
    expect(after.phase).toBe("off"); // the 18th is trivia
    const day = (await (await player.post("/games/checkin")).json() as Checkin).calendar.find((d) => d.day === "2026-12-18");
    expect(day?.status).toBe("played");
  });

  test("24 Dec: open 10:00–17:00, then the games are over", async ({ player }) => {
    await player.reset("2026-12-24");
    player.setNow("2026-12-24T09:59:00+08:00");
    expect((await player.post("/games/mini/start")).status()).toBe(409);
    player.setNow("2026-12-24T10:00:00+08:00");
    expect((await player.post("/games/mini/start")).ok()).toBe(true);
    await player.reset("2026-12-24");
    player.setNow("2026-12-24T16:59:00+08:00");
    expect((await player.post("/games/mini/start")).ok()).toBe(true);
    await player.reset("2026-12-24");
    player.setNow("2026-12-24T17:00:00+08:00");
    const res = await player.post("/games/mini/start");
    expect(res.status()).toBe(409);
    expect((await res.json()).message).toMatch(/Тоглоом дууссан/);
  });
});
