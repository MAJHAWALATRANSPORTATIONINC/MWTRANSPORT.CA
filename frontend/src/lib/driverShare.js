import { SITE } from "@/data/site";

export const DISPATCH_EMAIL = SITE.email;

const downloadBlob = (blob, filename) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
};

export const sharePdf = async ({ blob, filename, subject, text }) => {
  const file = new File([blob], filename, { type: "application/pdf" });
  const payload = { files: [file], title: subject, text: text || subject };
  if (navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
    await navigator.share(payload);
    return { method: "share" };
  }
  downloadBlob(blob, filename);
  const mailto = `mailto:${DISPATCH_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
    `${text || subject}\n\nAttach the downloaded PDF: ${filename}`,
  )}`;
  window.location.href = mailto;
  return { method: "fallback" };
};
