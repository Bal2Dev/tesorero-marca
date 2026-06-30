interface ExportColumn {
  header: string;
  dataKey: string;
}

export function exportToCSV(columns: ExportColumn[], data: any[], filename: string) {
  // Construir encabezados
  const headers = columns.map(col => `"${col.header}"`).join(',');

  // Construir filas
  const rows = data.map(item => 
    columns.map(col => {
      let cellData = item[col.dataKey] || '';
      // Escapar para CSV
      if (typeof cellData === 'string') {
        cellData = cellData.replace(/"/g, '""');
        if (cellData.includes(',') || cellData.includes('\n')) {
          cellData = `"${cellData}"`;
        }
      }
      return cellData;
    }).join(',')
  );

  const csvContent = [headers, ...rows].join('\n');

  // Agregar BOM para UTF-8 (soporte Excel en español)
  const blob = new Blob(["\uFEFF" + csvContent], { type: 'text/csv;charset=utf-8;' });
  
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  
  link.setAttribute("href", url);
  link.setAttribute("download", `${filename}.csv`);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
