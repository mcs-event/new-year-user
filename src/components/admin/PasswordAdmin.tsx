"use client";

import { useEffect, useRef, useState } from "react";
import AgendaProgram from "@/components/portal/AgendaProgram";
import AllTables from "@/components/portal/AllTables";
import { ApiError, apiGet, apiPost } from "@/lib/api";
import { mn } from "@/locales/mn";
import portal from "@/components/portal/new-year.module.css";
import styles from "./password-admin.module.css";

// Админы дэлгэц: хэрэглэгчийг имэйлээр хайж олоод нэр, нууц үгийг нь тохируулж өгнө.
// Дээд талд "Нууц үгээ мартсан" дарсан хэрэглэгчдийн хүсэлтүүд (30 секунд тутам шинэчилнэ).
// Эрхийг сервер хүсэлт бүрт шалгана (AdminGuard).

const t = mn.passwordAdmin;
type Found = { id: string; name: string; email: string; admin: boolean; hasPassword: boolean };
type ResetRequest = Found & { requestedAt: string };

const when = (iso: string) => new Date(iso).toLocaleString("mn-MN", {
  month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit",
});

/** Хүсэлтүүдийг 30 секунд тутам татна; `reload` нь шууд дахин татна */
function useResetRequests(token: string) {
  const [requests, setRequests] = useState<ResetRequest[]>([]);
  const [version, setVersion] = useState(0);
  useEffect(() => {
    let active = true;
    const load = () => apiGet<ResetRequest[]>("/admin/reset-requests", token)
      .then((r) => { if (active) setRequests(r); })
      .catch(() => { /* жагсаалт түр ачаалагдахгүй байж болно; дараагийн удаа дахин оролдоно */ });
    void load();
    const id = window.setInterval(load, 30_000);
    return () => { active = false; window.clearInterval(id); };
  }, [token, version]);
  return { requests, reload: () => setVersion((v) => v + 1) };
}

const message = (e: unknown) =>
  e instanceof ApiError && e.status === 403 ? (e.message || t.forbidden)
    : e instanceof ApiError && e.status === 400 && e.message ? e.message
      : t.error;

export default function PasswordAdmin({ token, onBack, onLogout }: { token: string; onBack: () => void; onLogout: () => void }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Found[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [view, setView] = useState<"users" | "tables" | "agenda">("users");
  const [picked, setPicked] = useState<Found | null>(null);
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");
  const [name, setName] = useState("");
  const [nameBusy, setNameBusy] = useState(false);
  const [nameError, setNameError] = useState("");
  const [nameDone, setNameDone] = useState("");
  const passwordInput = useRef<HTMLInputElement>(null);
  const { requests, reload } = useResetRequests(token);

  // Бичих зогсонгуут (300ms) хайна; хуучин хариу шинийг дарахгүй
  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) return;
    let active = true;
    const id = window.setTimeout(() => {
      setSearching(true);
      apiGet<Found[]>(`/admin/users?email=${encodeURIComponent(q)}`, token)
        .then((r) => { if (active) { setResults(r); setError(""); } })
        .catch((e: unknown) => { if (active) setError(message(e)); })
        .finally(() => { if (active) setSearching(false); });
    }, 300);
    return () => { active = false; window.clearTimeout(id); };
  }, [query, token]);

  function pick(user: Found) {
    setPicked(user); setPassword(""); setError(""); setDone("");
    setName(user.name); setNameError(""); setNameDone("");
    window.setTimeout(() => passwordInput.current?.focus(), 0);
  }

  async function saveName() {
    if (!picked || nameBusy) return;
    const clean = name.trim().replace(/\s+/g, " ");
    if (!clean || clean.length > 60) { setNameError(t.nameInvalid); return; }
    setNameBusy(true); setNameError(""); setNameDone("");
    try {
      const r = await apiPost<{ ok: true; name: string }>(`/admin/users/${encodeURIComponent(picked.id)}/name`, { name: clean }, token);
      setName(r.name);
      setNameDone(t.nameSaved(r.name));
      setPicked({ ...picked, name: r.name });
      setResults((list) => list && list.map((u) => (u.id === picked.id ? { ...u, name: r.name } : u)));
    } catch (e) { setNameError(message(e)); }
    finally { setNameBusy(false); }
  }

  async function save() {
    if (!picked || busy) return;
    if (password.length < 4 || password.length > 8) { setError(t.tooShort); return; }
    setBusy(true); setError("");
    try {
      await apiPost<{ ok: true }>(`/admin/users/${encodeURIComponent(picked.id)}/password`, { password }, token);
      setDone(t.saved(picked.email));
      setPicked({ ...picked, hasPassword: true });
      reload();
    } catch (e) { setError(message(e)); }
    finally { setBusy(false); }
  }

  async function dismiss(user: ResetRequest) {
    try {
      await apiPost<{ ok: true }>(`/admin/users/${encodeURIComponent(user.id)}/reset-request/dismiss`, {}, token);
      reload();
    } catch (e) { setError(message(e)); }
  }

  const shown = query.trim().length >= 2 ? results : null;

  // portal.app: хотын өнгө, фонт, модон картын хувьсагчид (энэ хуудас хотын layout-аас гадна)
  return <div className={portal.app}><main className={styles.page}>
    <section className={`${portal.card} ${styles.panel}`} aria-labelledby="pw-admin-title">
      <header className={styles.head}>
        <div>
          <p className={portal.kicker}>{t.kicker}</p>
          <h1 id="pw-admin-title" className={styles.title}>{view === "users" ? t.title : view === "tables" ? "Ширээний хуваарилалт" : "Хөтөлбөр"}</h1>
        </div>
        <div className={styles.headActions}>
          <button type="button" className={portal.secondary} onClick={onBack}>{t.toCity}</button>
          <button type="button" className={portal.secondary} onClick={onLogout}>{t.logout}</button>
        </div>
      </header>

      <nav className={styles.views} aria-label="Админ хэсэг">
        {([["users", "Хэрэглэгчид"], ["tables", "Ширээ"], ["agenda", "Хөтөлбөр"]] as const).map(([id, label]) =>
          <button key={id} type="button" aria-pressed={view === id} disabled={busy || nameBusy}
            onClick={() => { setView(id); setPassword(""); setShow(false); }}>{label}</button>
        )}
      </nav>
      {view === "tables" ? <AllTables /> : view === "agenda" ? <AgendaProgram /> : !picked ? <>
        {requests.length > 0 && <section className={styles.requests} aria-labelledby="pw-admin-requests">
          <div className={styles.requestsHead}>
            <h2 id="pw-admin-requests" className={styles.subtitle}>{t.requestsHeading}</h2>
            <span className={styles.badge}>{requests.length}</span>
          </div>
          <p className={styles.hint}>{t.requestsHint}</p>
          <ul className={styles.list}>
            {requests.map((u) => <li key={u.id} className={styles.request}>
              <div className={styles.who}>
                <strong>{u.name}</strong>
                <span className={styles.email}>{u.email}</span>
                <span className={styles.time}>{t.requestedAt(when(u.requestedAt))}</span>
              </div>
              <div className={styles.requestActions}>
                <button type="button" className={styles.give} onClick={() => pick(u)}>{t.givePassword}</button>
                <button type="button" className={portal.linkBtn} aria-label={t.dismissLabel(u.email)}
                  onClick={() => void dismiss(u)}>{t.dismiss}</button>
              </div>
            </li>)}
          </ul>
        </section>}
        <div className={portal.form}>
          <label htmlFor="pw-admin-search">{t.searchLabel}</label>
          <input id="pw-admin-search" type="search" inputMode="email" autoComplete="off" autoCapitalize="none" spellCheck={false}
            placeholder={t.searchPlaceholder} value={query} autoFocus
            onChange={(e) => { setQuery(e.target.value); setDone(""); }} />
        </div>
        {error && <p role="alert" className={portal.error}>{error}</p>}
        {done && <p role="status" className={styles.done}>{done}</p>}
        {!shown ? <p className={portal.loginNote}>{t.searchHint}</p>
          : searching && !shown.length ? <p className={portal.loginNote}>{t.searching}</p>
            : !shown.length ? <p className={portal.loginNote}>{t.none}</p>
              : <ul className={styles.list} aria-busy={searching || undefined}>
                {shown.map((u) => <li key={u.id}>
                  <button type="button" className={styles.row} onClick={() => pick(u)}>
                    <span className={styles.who}>
                      <strong>{u.name}</strong>
                      <span className={styles.email}>{u.email}</span>
                    </span>
                    <span className={styles.tag} data-kind={u.admin ? "admin" : u.hasPassword ? "set" : "none"}>
                      {u.admin ? t.admin : u.hasPassword ? t.hasPassword : t.noPassword}
                    </span>
                  </button>
                </li>)}
              </ul>}
      </> : <div className={styles.picked}>
        <div className={styles.person}>
          <span className={styles.who}>
            <strong>{picked.name}</strong>
            <span className={styles.email}>{picked.email}</span>
          </span>
          <span className={styles.tag} data-kind={picked.hasPassword ? "set" : "none"}>{picked.hasPassword ? t.hasPassword : t.noPassword}</span>
        </div>
        <form className={portal.form} noValidate onSubmit={(e) => { e.preventDefault(); void saveName(); }}>
          <label htmlFor="pw-admin-name">{t.nameLabel}</label>
          <input id="pw-admin-name" type="text" autoComplete="off" maxLength={60}
            value={name} onChange={(e) => { setName(e.target.value); setNameError(""); setNameDone(""); }} />
          {nameError && <p role="alert" className={portal.error}>{nameError}</p>}
          {nameDone && <p role="status" className={styles.done}>{nameDone}</p>}
          <button type="submit" className={portal.secondary}
            disabled={nameBusy || !name.trim() || name.trim().replace(/\s+/g, " ") === picked.name}>
            {nameBusy ? t.saving : t.saveName}
          </button>
        </form>
        <form className={portal.form} noValidate onSubmit={(e) => { e.preventDefault(); void save(); }}>
        {done ? <p role="status" className={styles.done}>{done}</p> : <>
          <label htmlFor="pw-admin-password">{t.newPassword}</label>
          <div className={portal.passwordField}>
            <input id="pw-admin-password" ref={passwordInput} type={show ? "text" : "password"} autoComplete="new-password" maxLength={8}
              value={password} onChange={(e) => { setPassword(e.target.value); setError(""); }} />
            <button type="button" className={portal.linkBtn} aria-pressed={show} onClick={() => setShow((v) => !v)}>
              {show ? t.hide : t.show}
            </button>
          </div>
          {error && <p role="alert" className={portal.error}>{error}</p>}
          <button type="submit" className={portal.primary} disabled={busy || !password}>{busy ? t.saving : t.save}</button>
        </>}
        </form>
        <button type="button" className={portal.secondary} disabled={busy || nameBusy}
          onClick={() => { setPicked(null); setPassword(""); setError(""); }}>{t.back}</button>
      </div>}
    </section>
  </main></div>;
}
