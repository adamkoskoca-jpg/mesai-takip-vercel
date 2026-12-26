(() => {
  "use strict";
  if (window.MesaiCsv) return;

  function cell(value) {
    return '"' + String(value === null || value === undefined ? "" : value).replace(/"/g, '""') + '"';
  }

  function line(cells) {
    return cells.map(cell).join(";");
  }

  function num(value) {
    const n = Number(value);
    if (!Number.isFinite(n)) return "";
    return n.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function build(headers, rows) {
    const lines = [line(headers)];
    (rows || []).forEach((row) => lines.push(line(row)));
    return "\uFEFF" + lines.join("\r\n") + "\r\n";
  }

  function download(filename, headers, rows) {
    const csv = build(headers, rows);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  window.MesaiCsv = { cell, line, num, build, download };
})();
