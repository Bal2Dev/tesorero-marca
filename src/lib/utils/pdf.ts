interface ExportColumn {
  header: string;
  dataKey: string;
}

export async function exportToPDF(
  title: string,
  columns: ExportColumn[],
  data: any[],
  filename: string
) {
  try {
    // Importar dinámicamente para evitar problemas con SSR y bundling de Next.js
    const jsPDFModule = await import('jspdf');
    const jsPDF = jsPDFModule.default || jsPDFModule.jsPDF;
    const autoTableModule = await import('jspdf-autotable');
    const autoTable = autoTableModule.default || autoTableModule;

    const doc = new jsPDF();

    // Fecha de generación local
    const dateStr = new Date().toLocaleDateString('es-AR');

    // Encabezado
    doc.setFontSize(18);
    doc.setTextColor(30, 86, 160);
    doc.text('Logia Jorge Canning', 14, 22);
    
    doc.setFontSize(14);
    doc.setTextColor(50, 50, 50);
    doc.text(title, 14, 30);

    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(`Fecha de generación: ${dateStr}`, 14, 36);

    // Tabla con autoTable
    autoTable(doc, {
      startY: 42,
      head: [columns.map(col => col.header)],
      body: data.map(item => columns.map(col => String(item[col.dataKey] ?? '-'))),
      theme: 'grid',
      headStyles: {
        fillColor: [167, 199, 231],
        textColor: [28, 43, 66],
        fontStyle: 'bold'
      },
      alternateRowStyles: {
        fillColor: [245, 251, 255]
      },
      styles: {
        cellPadding: 4,
        fontSize: 10,
        textColor: [40, 40, 40],
        lineColor: [231, 240, 250],
        lineWidth: 0.1,
      }
    });

    doc.save(`${filename}.pdf`);
  } catch (error) {
    console.error('Error al generar PDF:', error);
    alert('Error al generar el PDF. Revisa la consola del navegador para más detalles.');
  }
}
