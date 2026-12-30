import { jsPDF } from "jspdf";

const letterJpeg = async (dataUrl) => dataUrl;

export const scanFilename = (pages, tripNo, date) => {
  const types = new Set(pages.map((page) => page.docType));
  const prefix = types.size > 1 ? "POD-BOL" : types.has("bol") ? "BOL" : "POD";
  const trip = String(tripNo || "trip").replace(/[^\w-]+/g, "") || "trip";
  return `${prefix}_Trip${trip}_${date || "date"}.pdf`;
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
