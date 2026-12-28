import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import OrnamentIcon from "./components/OrnamentIcon";
import type { Ornament } from "./types";

const FILE_NAME = "shine-jiliin-zahianuud.html";
/** Мөнгөн дэвсгэртийн зургийг файлд багтаахдаа багасгах өргөн (px) */
const EMBEDDED_IMAGE_WIDTH = 320;

// Файл сайтгүйгээр нээгдэх тул CSS module, порталын токен ашиглах боломжгүй — өнгийг шууд бичнэ
const FILE_STYLES = `
* { box-sizing: border-box; margin: 0; }
body { padding: 32px 16px; background: #0d1a3d; color: #fff1d6; font-family: system-ui, sans-serif; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
main { max-width: 480px; margin: 0 auto; }
h1 { font-size: 24px; text-align: center; }
article { position: relative; margin-top: 72px; padding: 54px 26px 24px; border: 2px dashed #e8b54a; border-radius: 20px; background: #15244d; break-inside: avoid; }
.badge { position: absolute; top: -42px; left: calc(50% - 42px); display: grid; place-items: center; width: 84px; height: 84px; border: 3px solid #e8b54a; border-radius: 50%; background: #0d1a3d; }
.name { color: #e8b54a; font-size: 18px; font-weight: 800; }
.message { margin: 10px 0; font-size: 16px; line-height: 28px; white-space: pre-wrap; overflow-wrap: anywhere; }
`;

function LetterBook({ letters, toName }: { letters: Ornament[]; toName: string }) {
  return (
    <main>
      <h1>{toName}-д ирсэн захианууд</h1>
      {letters.map((letter) => (
        <article key={letter.id}>
          <div className="badge"><OrnamentIcon kind={letter.kind} size={58} /></div>
          <p className="name">To. {toName}</p>
          <p className="message">{letter.message}</p>
          <p className="name">
            From. {letter.authorName ?? "Нууц"}
            {letter.authorCompany && ` (${letter.authorCompany})`}
          </p>
        </article>
      ))}
    </main>
  );
}

async function toDataUrl(src: string) {
  const image = new Image();
  image.src = src;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = EMBEDDED_IMAGE_WIDTH;
  canvas.height = Math.round((EMBEDDED_IMAGE_WIDTH * image.naturalHeight) / image.naturalWidth);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is not supported");
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.85);
}

/** Гаднын зургуудыг файл дотор нь багтаана — сайт хаагдсан ч харагдана */
async function embedImages(container: HTMLElement) {
  const dataUrls = new Map<string, string>();
  for (const image of container.querySelectorAll("image")) {
    const src = image.getAttribute("href");
    if (!src) continue;
    const dataUrl = dataUrls.get(src) ?? (await toDataUrl(src));
    dataUrls.set(src, dataUrl);
    image.setAttribute("href", dataUrl);
  }
}

/** Захиануудыг интернэтгүй нээгдэх ганц HTML файл болгож татна */
export async function downloadLetters(letters: Ornament[], toName: string) {
  // React-аар зурснаар захианы текст автоматаар escape хийгдэнэ (захиан доторх HTML ажиллахгүй)
  const container = document.createElement("div");
  const root = createRoot(container);
  flushSync(() => root.render(<LetterBook letters={letters} toName={toName} />));

  let body: string;
  try {
    await embedImages(container);
    body = container.innerHTML;
  } finally {
    root.unmount();
  }

  const html = `<!doctype html>
<html lang="mn">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Шинэ жилийн захианууд</title>
<style>${FILE_STYLES}</style>
</head>
<body>${body}</body>
</html>`;

  const url = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = FILE_NAME;
  document.body.append(link);
  link.click();
  link.remove();
  // Зарим browser татаж эхлэхээс өмнө URL устахад файлыг алддаг
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
