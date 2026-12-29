export function formatCurrency(amount: number, decimals = 0): string {
  return (
    '¥' +
    amount.toLocaleString('zh-CN', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })
  );
}

export function formatNumber(num: number): string {
  return num.toLocaleString('zh-CN');
}

export function formatPercent(ratio: number, decimals = 1): string {
  return `${(ratio * 100).toFixed(decimals)}%`;
}

export function formatDateYMD(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatDateTime(date: Date): string {
  const ymd = formatDateYMD(date);
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  return `${ymd} ${hh}:${mm}:${ss}`;
}

export function getDaysAgoDate(daysAgo: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d;
}

export const LOGISTICS_COMPANIES = [
  { name: '顺丰速运', prefix: 'SF' },
  { name: '中通快递', prefix: 'ZT' },
  { name: '圆通速递', prefix: 'YT' },
  { name: '申通快递', prefix: 'ST' },
  { name: '极兔速递', prefix: 'JT' },
  { name: '德邦快递', prefix: 'DPK' },
] as const;

export function generateTrackingNo(companyName: string): string {
  const matched = LOGISTICS_COMPANIES.find((c) => c.name === companyName) || LOGISTICS_COMPANIES[0];
  let digits = '';
  for (let i = 0; i < 12; i++) {
    digits += Math.floor(Math.random() * 10).toString();
  }
  return `${matched.prefix}${digits}`;
}

export function generateTmallOrderNo(date: Date): string {
  const y = String(date.getFullYear()).slice(-2);
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  let tail = '';
  for (let i = 0; i < 12; i++) {
    tail += Math.floor(Math.random() * 10).toString();
  }
  return `24${y}${m}${d}${tail}`;
}

export function exportToCsv(filename: string, headers: string[], rows: (string | number)[][]): void {
  const csvLines = [
    headers.join(','),
    ...rows.map((row) =>
      row
        .map((cell) => {
          const str = String(cell);
          return str.includes(',') || str.includes('"') || str.includes('\n')
            ? `"${str.replace(/"/g, '""')}"`
            : str;
        })
        .join(',')
    ),
  ];
  const blob = new Blob(['\uFEFF' + csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
