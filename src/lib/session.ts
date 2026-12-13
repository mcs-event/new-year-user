/** Имэйл + нууц үгээр нэвтэрсэн session — browser-ийн cookie-д токен дуусах хүртэл (7 хоног) хадгална */
export type PortalSession = {
  token: string;
  /** Токен дуусах хугацаа (Unix ms) */
  expiresAt: number;
  /** dev: админ эсвэл test хэрэглэгч — DEV товч зөвхөн тэдэнд (сервер шийднэ) */
  user: { id: string; name: string; email: string; dev?: boolean };
};

// ---- Хадгалах газар: cookie (энгийн, JS уншдаг; httpOnly биш) ----
// Frontend-ийн домэйнд л хадгалагдана; backend руу Authorization header-ээр явсаар байна.
export const SESSION_COOKIE = "newYearSession";

/** Cookie-оос session уншина. Өмнө нь localStorage-д хадгалсныг нэг удаа cookie руу зөөнө. */
export function readStoredSession(): PortalSession | null {
  try {
    const raw = document.cookie.split("; ").find((c) => c.startsWith(`${SESSION_COOKIE}=`));
    if (raw) return JSON.parse(decodeURIComponent(raw.slice(SESSION_COOKIE.length + 1))) as PortalSession;
    const legacy = localStorage.getItem(SESSION_COOKIE);
    if (!legacy) return null;
    localStorage.removeItem(SESSION_COOKIE);
    const session = JSON.parse(legacy) as PortalSession;
    storeSession(session);
    return session;
  } catch {
    return null;
  }
}

/** Токен дуусах хугацаа хүртэл хадгална; https дээр Secure */
export function storeSession(session: PortalSession) {
  const maxAge = Math.max(0, Math.floor((session.expiresAt - Date.now()) / 1000));
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${SESSION_COOKIE}=${encodeURIComponent(JSON.stringify(session))}; Path=/; Max-Age=${maxAge}; SameSite=Strict${secure}`;
}

export function clearStoredSession() {
  document.cookie = `${SESSION_COOKIE}=; Path=/; Max-Age=0; SameSite=Strict`;
  try { localStorage.removeItem(SESSION_COOKIE); } catch { /* storage хаалттай */ }
}

/** POST /auth/check хариу: шинэ хэрэглэгч мэйлээр код авч нууц үг үүсгэнэ, бусад нь нууц үгээрээ нэвтэрнэ */
export type EmailCheck = { next: "register" | "login" };

/** POST /auth/otp/request хариу: дахин хүсэх хүртэл ба код хүчинтэй секунд */
export type OtpSent = { sent: true; resendAfter: number; expiresIn: number };
