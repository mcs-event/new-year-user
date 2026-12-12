"use client";

import { useState, type FormEvent } from "react";
import type { PortalSession } from "@/lib/session";
import { errorMessage, hangOrnament } from "../api";
import { MESSAGE_MAX, ornamentKinds, ornamentStyle } from "../ornaments";
import OrnamentIcon from "./OrnamentIcon";
import type { Ornament, OrnamentKind } from "../types";
import Modal from "./Modal";
import styles from "../deco-tree.module.css";

export default function HangOrnamentDialog({
  session,
  ownerId,
  ownerName,
  onClose,
  onHung,
}: {
  session: PortalSession;
  ownerId: string;
  ownerName: string;
  onClose: () => void;
  onHung: (ornament: Ornament) => void;
}) {
  // Хоёр алхамтай: эхлээд чимэглэлээ сонгоно, дараа нь захиагаа бичнэ
  const [step, setStep] = useState<"pick" | "write">("pick");
  const [kind, setKind] = useState<OrnamentKind>("bauble");
  const [message, setMessage] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending || !message.trim()) return;
    setSending(true);
    setError("");
    try {
      const ornament = await hangOrnament(session, ownerId, {
        kind,
        message: message.trim(),
        anonymous,
      });
      onHung(ornament);
    } catch (reason) {
      setError(errorMessage(reason));
      setSending(false);
    }
  }

  const chosen = ornamentStyle(kind);

  return (
    <Modal title={`${ownerName}-н модыг чимэглэх`} onClose={onClose}>
      <form className={styles.form} onSubmit={submit}>
        {step === "pick" ? (
          <>
            <p className={styles.step}>Чимэглэлээ сонгоорой</p>
            <div
              className={styles.kindGrid}
              role="radiogroup"
              aria-label="Чимэглэл сонгох"
            >
              {ornamentKinds.map((item) => (
                <button
                  key={item.kind}
                  type="button"
                  role="radio"
                  aria-checked={kind === item.kind}
                  aria-label={item.label}
                  style={{
                    borderColor: kind === item.kind ? item.color : undefined,
                  }}
                  onClick={() => setKind(item.kind)}
                >
                  <OrnamentIcon kind={item.kind} size={56} />
                </button>
              ))}
            </div>
            <p className={styles.chosenLabel}>{chosen.label}</p>
            <button
              type="button"
              className={styles.primary}
              onClick={() => setStep("write")}
            >
              Дараах
            </button>
          </>
        ) : (
          <>
            {/* Захианы цаас: сонгосон чимэглэл дээд талд нь, дарвал дахин сонгоно */}
            <div className={styles.paper}>
              <button
                type="button"
                className={styles.paperBadge}
                aria-label={`${chosen.label} — солих`}
                onClick={() => setStep("pick")}
              >
                <OrnamentIcon kind={kind} size={58} />
                <span>Солих</span>
              </button>
              <p className={styles.paperTo}>To. {ownerName}</p>
              <textarea
                required
                autoFocus
                rows={6}
                maxLength={MESSAGE_MAX}
                className={styles.paperText}
                placeholder="Шинэ оны мэндчилгээгээ бичээрэй…"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
              />
              <div className={styles.paperFoot}>
                <p className={styles.paperFrom}>
                  From. {anonymous ? "Нууц" : session.user.name}
                </p>
                <small>
                  {message.length}/{MESSAGE_MAX}
                </small>
              </div>
            </div>

            <label className={styles.check}>
              <input
                type="checkbox"
                checked={anonymous}
                onChange={(event) => setAnonymous(event.target.checked)}
              />
              Нэрээ нуух
            </label>
            {/* 
            <p className={styles.hint}>
              Нэг модонд нэг л чимэглэл өлгөх боломжтой.
            </p> */}
            {error && (
              <p role="alert" className={styles.error}>
                {error}
              </p>
            )}
            <div className={styles.stepButtons}>
              <button
                type="button"
                className={styles.secondary}
                disabled={sending}
                onClick={() => setStep("pick")}
              >
                Буцах
              </button>
              <button
                className={styles.primary}
                disabled={sending || !message.trim()}
              >
                {sending ? "Өлгөж байна…" : "Өлгөх"}
              </button>
            </div>
          </>
        )}
      </form>
    </Modal>
  );
}
