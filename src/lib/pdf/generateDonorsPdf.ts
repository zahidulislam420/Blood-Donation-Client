interface DonorPdfRecord {
  name: string;
  email: string;
  bloodGroup: string;
  district: string;
  upazila: string;
}

interface DonorPdfFilters {
  bloodGroup?: string;
  district?: string;
  upazila?: string;
}

export async function generateDonorsPdf(
  donors: DonorPdfRecord[],
  filters: DonorPdfFilters,
): Promise<void> {
  const [{ jsPDF }, { autoTable }] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
  ]);
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 12;

  doc.setFillColor(220, 38, 38);
  doc.rect(0, 0, pageWidth, 34, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("LifeDrop", margin, 15);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text("Blood Donor Search Results", margin, 25);

  const appliedFilters = [
    filters.bloodGroup && `Blood group: ${filters.bloodGroup}`,
    filters.district && `District: ${filters.district}`,
    filters.upazila && `Upazila: ${filters.upazila}`,
  ].filter((filter): filter is string => Boolean(filter));
  const metadata = [
    `Generated on: ${new Date().toLocaleString()}`,
    `Search filters: ${appliedFilters.length ? appliedFilters.join(", ") : "None"}`,
    `Total donors found: ${donors.length}`,
  ];

  let metadataY = 43;
  doc.setTextColor(51, 65, 85);
  doc.setFontSize(9);
  for (const [index, line] of metadata.entries()) {
    doc.setFont("helvetica", index === metadata.length - 1 ? "bold" : "normal");
    const wrappedLines = doc.splitTextToSize(line, pageWidth - margin * 2);
    doc.text(wrappedLines, margin, metadataY);
    metadataY += wrappedLines.length * 4.5 + 2;
  }

  autoTable(doc, {
    head: [["No.", "Name", "Blood Group", "District", "Upazila", "Email"]],
    body: donors.map((donor, index) => [
      String(index + 1),
      donor.name,
      donor.bloodGroup,
      donor.district,
      donor.upazila,
      donor.email,
    ]),
    startY: metadataY,
    margin: { top: margin, right: margin, bottom: 19, left: margin },
    theme: "striped",
    headStyles: {
      fillColor: [220, 38, 38],
      textColor: [255, 255, 255],
      fontStyle: "bold",
    },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    styles: {
      font: "helvetica",
      fontSize: 8,
      cellPadding: 2.5,
      overflow: "linebreak",
      valign: "top",
    },
    columnStyles: {
      0: { cellWidth: 10, halign: "center" },
      1: { cellWidth: 32 },
      2: { cellWidth: 22 },
      3: { cellWidth: 30 },
      4: { cellWidth: 28 },
      5: { cellWidth: 64, fontSize: 7 },
    },
  });

  const pageCount = doc.getNumberOfPages();
  for (let page = 1; page <= pageCount; page += 1) {
    doc.setPage(page);
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, pageHeight - 14, pageWidth - margin, pageHeight - 14);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text("LifeDrop - Every drop counts", margin, pageHeight - 8);
    doc.text(
      `Page ${page} of ${pageCount}`,
      pageWidth - margin,
      pageHeight - 8,
      { align: "right" },
    );
  }

  doc.save("donor-search-results.pdf");
}
