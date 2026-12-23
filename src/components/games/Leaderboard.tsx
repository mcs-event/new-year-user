"use client";

import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { boardStreamUrl, devChangeEvent, fetchBoard, formatNumber, type Board, type BoardRow } from "@/lib/games";
import { mn } from "@/locales/mn";
import portal from "@/components/portal/new-year.module.css";
import BoardFireworks from "./BoardFireworks";
import styles from "./games.module.css";

const t = mn.board;
const PRIZE_PLACES = 50;
/** Хүн цөөн байхад ч самбар энэ хэмжээгээр харагдана; хүнгүй байр хоосон мөр болно */
const MIN_PLACES = 10;

/** The prize for a place, from the board's prize tiers */
const prizeAt = (board: Board, rank: number) =>
  board.prizes.find((p) => rank >= p.from && rank <= p.to)?.amount ?? null;

/** Empty places after the last ranked player, up to MIN_PLACES */
function openPlaces(board: Board) {
  const taken = board.rows.filter((r) => r.rank !== null).length;
  return Array.from({ length: Math.max(0, MIN_PLACES - taken) }, (_, i) => taken + i + 1);
}

/** Refetches the board whenever the server says it changed (plus a slow safety poll). */
function useBoard(token: string) {
  const [board, setBoard] = useState<Board | null>(null);
  const [failed, setFailed] = useState(false);
  const pending = useRef(0);

  const load = useCallback(() => {
    fetchBoard(token).then((b) => { setBoard(b); setFailed(false); }).catch(() => setFailed(true));
  }, [token]);

  useEffect(() => {
    const first = window.setTimeout(load, 0);
    const poll = window.setInterval(load, 5 * 60_000);
    const stream = new EventSource(boardStreamUrl);
    // Bursts of points (many players at once) become one refetch
    stream.onmessage = () => {
      window.clearTimeout(pending.current);
      pending.current = window.setTimeout(load, 400);
    };
    window.addEventListener(devChangeEvent, load);
    return () => {
      window.clearTimeout(first); window.clearInterval(poll); window.clearTimeout(pending.current);
      stream.close(); window.removeEventListener(devChangeEvent, load);
    };
  }, [load]);

  return { board, failed, load };
}

const medal = (rank: number | null) => (rank === 1 ? "gold" : rank === 2 ? "silver" : rank === 3 ? "bronze" : undefined);

/** Компьютер дээр бүтэн нэр, утсан дээр (≤520px) овгийн эхний үсэг + нэр (С.Цацрал); firstName байхгүй бол бүтэн нэр */
function PlayerName({ row }: { row: BoardRow }) {
  if (!row.firstName) return <>{row.name}</>;
  const shortName = row.lastName ? `${row.lastName.charAt(0).toUpperCase()}.${row.firstName}` : row.firstName;
  return <><span className={styles.fullName}>{row.name}</span><span className={styles.firstName}>{shortName}</span></>;
}

function Row({ row }: { row: BoardRow }) {
  return <li className={styles.row} data-prize={row.prize ? "" : undefined} data-me={row.me ? "" : undefined}
    data-medal={medal(row.rank)} data-organizer={row.organizer ? "" : undefined}>
    <span className={styles.rank}>{row.rank ?? "–"}</span>
    <span className={styles.who}>
      <strong><PlayerName row={row} />{row.me && <em className={styles.youTag}>{t.you}</em>}</strong>
      {row.organizer ? <small className={styles.orgBadge}>{t.organizer}</small> : row.company && <small>{row.company}</small>}
    </span>
    <span className={styles.pts}>{formatNumber(row.points)}</span>
    <span className={styles.prize}>{row.prize ? t.prize(formatNumber(row.prize)) : ""}</span>
  </li>;
}

function OpenRow({ rank, prize }: { rank: number; prize: number | null }) {
  return <li className={styles.row} data-open="" data-prize={prize ? "" : undefined} data-medal={medal(rank)}>
    <span className={styles.rank}>{rank}</span>
    <span className={styles.who}><strong>{t.openPlace}</strong></span>
    <span className={styles.pts}>–</span>
    <span className={styles.prize}>{prize ? t.prize(formatNumber(prize)) : ""}</span>
  </li>;
}

/**
 * Loading: the board's own outline (podium, prize pool line, table rows), drawn with the real
 * table classes so the columns line up and the page doesn't jump when the data arrives.
 */
function BoardSkeleton() {
  const bar = (width: string, height: number) => <span className={styles.skeleton} style={{ width, height }} />;
  return <div className={styles.boardSkeleton} aria-busy="true" aria-label={t.title}>
    <section className={portal.signFrame} aria-hidden="true">
      <div className={styles.podiumSkeleton}>
        {[86, 100, 80].map((h, i) => <span key={i} className={styles.skeleton} style={{ height: `${h}%` }} />)}
      </div>
    </section>
    <span className={styles.skeleton} style={{ height: 46, borderRadius: 14 }} />
    <div className={styles.table} aria-hidden="true">
      <div className={styles.head}>
        <span>{t.cols.rank}</span><span>{t.cols.name}</span><span>{t.cols.points}</span><span>{t.cols.prize}</span>
      </div>
      <ol className={styles.rows}>
        {Array.from({ length: 8 }, (_, i) => <li key={i} className={styles.row}>
          <span className={styles.skeleton} style={{ width: 28, height: 28, borderRadius: 999 }} />
          <span className={styles.who}>{bar(`${70 - (i % 3) * 12}%`, 14)}</span>
          {bar("80%", 14)}
          {bar("90%", 14)}
        </li>)}
      </ol>
    </div>
  </div>;
}

/** The board's content; it lives in the games section's "Онооны самбар" tab. */
export default function Leaderboard({ token }: { token: string }) {
  const { board, failed, load } = useBoard(token);
  const podium = [2, 1, 3].map((rank) => ({ rank, row: board?.rows.find((r) => r.rank === rank) }));
  const open = board ? openPlaces(board) : [];
  const total = board?.prizes.reduce((s, p) => s + (p.to - p.from + 1) * p.amount, 0) ?? 0;
  const me = board?.me;

  return <>
        <div className={styles.boardHead}>
          <h2 id="board-title">{board?.final ? t.finalTitle : t.title}</h2>
          {board?.final && <span className={styles.liveTag}>{t.frozen}</span>}
        </div>

        {failed && !board && <div className={styles.card}>
          <p role="alert">{t.error}</p>
          <button className={portal.secondary} onClick={load}>{mn.games.retry}</button>
        </div>}
        {!board && !failed && <BoardSkeleton />}

        {/* From 17:10, when the places are final */}
        {board?.settled && me && <BoardFireworks won={!me.hidden && !me.organizer && me.rank !== null && me.rank <= PRIZE_PLACES} />}

        {board && <>
          <section className={portal.signFrame} aria-label="1–3">
            <ol className={styles.podium}>
              {podium.map(({ rank, row: r }) => {
                const prize = r ? r.prize : prizeAt(board, rank);
                return <li key={rank} data-medal={medal(rank)} data-me={r?.me ? "" : undefined} data-open={r ? undefined : ""}>
                  <span className={styles.podiumRank}>{rank}</span>
                  <strong>{r ? <PlayerName row={r} /> : t.openPlace}</strong>
                  <span className={styles.podiumPts}>{r ? t.points(formatNumber(r.points)) : "–"}</span>
                  {prize && <span className={styles.podiumPrize}>{t.prize(formatNumber(prize))}</span>}
                </li>;
              })}
            </ol>
          </section>

          <details className={styles.pool}>
            <summary>{t.pool(formatNumber(total), PRIZE_PLACES)}</summary>
            <table>
              <thead><tr><th>{t.cols.rank}</th><th>{t.tierEach}</th></tr></thead>
              <tbody>{board.prizes.map((p) => <tr key={p.from}><td>{t.tierPlace(p.from, p.to)}</td><td>{t.prize(formatNumber(p.amount))}</td></tr>)}</tbody>
            </table>
          </details>

          <div className={styles.table}>
            <div className={styles.head} aria-hidden="true">
              <span>{t.cols.rank}</span><span>{t.cols.name}</span><span>{t.cols.points}</span><span>{t.cols.prize}</span>
            </div>
            <ol className={styles.rows}>
              {board.rows.map((row, i) => <Fragment key={`${row.rank ?? "o"}-${row.name}-${i}`}>
                <Row row={row} />
                {row.rank === PRIZE_PLACES && <li className={styles.prizeLine} role="separator"><span>{t.prizeLine}</span></li>}
              </Fragment>)}
              {open.map((rank) => <OpenRow key={`open-${rank}`} rank={rank} prize={prizeAt(board, rank)} />)}
            </ol>
          </div>

          {me && <aside className={styles.mine} aria-label={t.you}>
            <span className={styles.rank}>{me.organizer ? "–" : me.rank ?? "–"}</span>
            <div>
              <strong>{t.you} · {me.organizer ? t.organizer : me.rank ? t.myPlace(me.rank) : t.noPlace}</strong>
              <small>{me.hidden || me.organizer ? "" : me.toPrize ? t.toPrize(formatNumber(me.toPrize)) : me.rank ? t.inPrize : ""}</small>
            </div>
            <span className={styles.pts}>{t.points(formatNumber(me.points))}</span>
          </aside>}
        </>}
  </>;
}
