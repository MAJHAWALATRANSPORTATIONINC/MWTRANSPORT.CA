import { jsPDF } from "jspdf";

const letterJpeg = async (dataUrl) => dataUrl;

const token = (value, fallback) => String(value || "").replace(/[^\w-]+/g, "").slice(0, 28) || fallback;

export const scanFilename = (pages, tripNo, date, fields = {}) => {
  const types = new Set(pages.map((page) => page.docType));
  const prefix = fields.docType || (types.size > 1 ? "POD-BOL" : types.has("bol") ? "BOL" : "POD");
  const bol = token(fields.bolNo || tripNo, "NA");
  const po = token(Array.isArray(fields.poNumbers) ? fields.poNumbers[0] : fields.poNumbers, "NA");
  return `${prefix}_${bol}_${po}_${date || "date"}.pdf`;
};

export const buildScanPdf = async ({ pages, meta }) => {
  const doc = new jsPDF({ unit: "pt", format: "letter", compress: true });
  const pageW = 612;
  const pageH = 792;
  for (let i = 0; i < pages.length; i += 1) {
    if (i > 0) doc.addPage();
    const page = pages[i];
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(20, 20, 20);
    const header = `${page.docType.toUpperCase()}  Trip ${meta.tripNo || "—"}  Load ${meta.loadNo || "—"}  ${meta.date || ""}  Truck ${meta.truckNo || "—"}  Trailer ${meta.trailerNo || "—"}  ${meta.driverName || ""}`;
    doc.text(header, 28, 24);
    const image = await letterJpeg(page.dataUrl);
    doc.addImage(image, "JPEG", 28, 36, pageW - 56, pageH - 64, undefined, "FAST");
  }
  return doc.output("blob");
};
