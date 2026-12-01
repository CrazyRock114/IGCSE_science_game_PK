export function drawHistoryChart(canvas, firstScore, observations, selected) {
  const { width, height } = canvas.getBoundingClientRect();
  if (!width || !height) return;

  const scale = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const pen = canvas.getContext('2d');
  if (!pen) return;

  pen.scale(scale, scale);
  pen.font = '12px system-ui, sans-serif';
  const left = 36;
  const right = width - 15;
  const top = 18;
  const bottom = height - 32;
  const x = (index) => left + (right - left) * index / observations.length;
  const y = (score) => bottom - (bottom - top) * score / 100;

  pen.fillStyle = '#eef4f1';
  pen.fillRect(x(selected + 1) - 7, top, 14, bottom - top);

  pen.textAlign = 'right';
  pen.textBaseline = 'middle';
  pen.fillStyle = '#52656a';
  pen.strokeStyle = '#e4ece8';
  for (const value of [0, 25, 50, 75, 100]) {
    pen.fillText(value, left - 7, y(value));
    pen.beginPath();
    pen.moveTo(left, y(value));
    pen.lineTo(right, y(value));
    pen.stroke();
  }

  const series = [
    { key: 'candidate', color: '#996211', width: 4, dash: [6, 5], radius: 7 },
    { key: 'live', color: '#22644d', width: 2, dash: [], radius: 4 },
  ];
  for (const { key, color, width: lineWidth, dash, radius } of series) {
    pen.strokeStyle = color;
    pen.lineWidth = lineWidth;
    pen.setLineDash(dash);
    pen.beginPath();
    pen.moveTo(x(0), y(firstScore));
    observations.forEach((entry, index) => pen.lineTo(x(index + 1), y(entry[key])));
    pen.stroke();

    pen.lineWidth = 2;
    pen.setLineDash([]);
    for (const [index, entry] of observations.entries()) {
      pen.beginPath();
      pen.arc(x(index + 1), y(entry[key]), radius, 0, 2 * Math.PI);
      pen.fillStyle = key === 'live' ? color : '#fff';
      pen.fill();
      pen.stroke();
    }
  }
  pen.fillStyle = '#697b7d';
  pen.beginPath();
  pen.arc(x(0), y(firstScore), 4, 0, 2 * Math.PI);
  pen.fill();

  pen.textBaseline = 'top';
  pen.textAlign = 'left';
  pen.fillText('首版', left, bottom + 11);
  const step = Math.max(1, Math.ceil(observations.length / Math.max(1, Math.floor((right - left) / 110))));
  for (let i = step; i <= observations.length; i += step) {
    if (i >= observations.length - step + 1) break;
    pen.textAlign = 'center';
    pen.fillText(observations[i - 1].id, x(i), bottom + 11);
  }
  pen.textAlign = 'right';
  pen.fillText(observations.at(-1).id, right, bottom + 11);
}
