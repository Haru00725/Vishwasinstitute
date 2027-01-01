import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";

/**
 * Captures a rendered DOM node (A4 Landscape 1123x794) and downloads it as an A4 Landscape PDF.
 */
export async function downloadLandscapeCertificatePdf(element: HTMLElement, filename: string): Promise<void> {
  if (typeof document !== "undefined" && "fonts" in document) {
    await document.fonts.ready;
  }

  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    allowTaint: false,
    backgroundColor: "#ffffff",
    width: 1123,
    height: 794,
    windowWidth: 1123,
    windowHeight: 794,
    scrollX: 0,
    scrollY: 0,
  });

  const imgData = canvas.toDataURL("image/png");
  const pdf = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  pdf.addImage(imgData, "PNG", 0, 0, pageWidth, pageHeight);
  pdf.save(filename.endsWith(".pdf") ? filename : `${filename}.pdf`);
}
