(function (global) {
  'use strict';

  const STAR_BG = [
    [36, 48], [352, 42], [48, 344], [360, 340], [28, 198],
    [372, 206], [122, 28], [284, 30], [72, 295], [332, 292]
  ];

  function buildStarfieldSvg() {
    return STAR_BG.map(([x, y], idx) => {
      const r = idx % 3 === 0 ? 1.6 : 1.1;
      const op = idx % 2 === 0 ? 0.35 : 0.2;
      return `<circle cx="${x}" cy="${y}" r="${r}" fill="#cbd5e1" opacity="${op}" />`;
    }).join('');
  }

  function renderThumbnail(container, design, isMystery) {
    if (!container) return;
    if (isMystery) {
      container.innerHTML = `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <circle cx="60" cy="60" r="46" fill="rgba(251, 191, 36, 0.06)" stroke="rgba(251, 191, 36, 0.28)" stroke-dasharray="4 4" />
          <circle cx="34" cy="36" r="2.2" fill="#ff6b6b" />
          <circle cx="86" cy="36" r="2.2" fill="#38bdf8" />
          <circle cx="60" cy="94" r="2.2" fill="#fbbf24" />
          <text x="60" y="69" text-anchor="middle" fill="#fbbf24" font-size="34" font-weight="800">?</text>
        </svg>
      `;
      return;
    }

    const pts = design.dotsByDifficulty.easy;
    const polyPts = pts.map(([x, y]) => `${(x * 0.3).toFixed(1)},${(y * 0.3).toFixed(1)}`).join(' ');
    const dots = pts.map(([x, y]) =>
      `<circle cx="${(x * 0.3).toFixed(1)}" cy="${(y * 0.3).toFixed(1)}" r="2.4" fill="#fbbf24" />`
    ).join('');

    container.innerHTML = `
      <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <polygon points="${polyPts}" fill="rgba(56, 189, 248, 0.08)" stroke="rgba(148, 163, 184, 0.55)" stroke-width="1.6" stroke-linejoin="round" stroke-dasharray="3 2" />
        ${dots}
      </svg>
    `;
  }

  function renderAnswerPreview(container, design, difficulty, answeredCount) {
    if (!container) return;
    const pts = design.dotsByDifficulty[difficulty] || design.dotsByDifficulty.easy;
    const dots = pts.map(([x, y], idx) => {
      const lit = idx < answeredCount;
      const isCurrent = idx === answeredCount;
      const fill = lit ? '#ff6b6b' : isCurrent ? '#fbbf24' : '#334155';
      const r = lit ? 6 : isCurrent ? 7 : 4.5;
      return `
        ${isCurrent ? `<circle cx="${x}" cy="${y}" r="13" fill="none" stroke="#fbbf24" stroke-width="2" class="dot-pulse" />` : ''}
        <circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" />
      `;
    }).join('');

    container.innerHTML = `
      <svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        ${buildStarfieldSvg()}
        ${dots}
      </svg>
    `;
  }

  function renderGameCanvas(container, opts) {
    if (!container) return;
    const {
      design,
      difficulty,
      connectedEdges,
      animateLast = false,
      showRevealArt = false,
      showNumbers = true
    } = opts;

    const pts = design.dotsByDifficulty[difficulty] || design.dotsByDifficulty.easy;
    const total = pts.length;
    const clampedEdges = Math.max(0, Math.min(connectedEdges, total));

    // Build connected line segments: edge i connects pts[i] -> pts[(i + 1) % total]
    let linesSvg = '';
    for (let i = 0; i < clampedEdges; i++) {
      const [x1, y1] = pts[i];
      const [x2, y2] = pts[(i + 1) % total];
      const isLast = animateLast && i === clampedEdges - 1;
      linesSvg += `
        <line
          x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"
          stroke="url(#duality-line-grad)"
          stroke-width="${showRevealArt ? 2.5 : 3.6}"
          stroke-linecap="round"
          opacity="${showRevealArt ? 0.55 : 0.95}"
          class="${isLast ? 'dot-line-animated' : ''}"
        />
      `;
    }

    // Build dot nodes
    let dotsSvg = '';
    pts.forEach(([x, y], idx) => {
      const isAnchorLit = idx === 0 || idx <= clampedEdges;
      const isTarget = clampedEdges < total && idx === (clampedEdges + 1) % total;
      const isStartCursor = clampedEdges < total && idx === clampedEdges;

      if (showRevealArt) {
        dotsSvg += `<circle cx="${x}" cy="${y}" r="3.6" fill="#fde68a" opacity="0.7" />`;
        return;
      }

      if (isTarget) {
        dotsSvg += `<circle cx="${x}" cy="${y}" r="14" fill="none" stroke="#38bdf8" stroke-width="2" class="dot-pulse" />`;
      } else if (isStartCursor) {
        dotsSvg += `<circle cx="${x}" cy="${y}" r="11" fill="none" stroke="#fbbf24" stroke-width="1.6" opacity="0.6" />`;
      }

      const fill = isAnchorLit ? '#fbbf24' : isTarget ? '#38bdf8' : '#475569';
      const r = isAnchorLit ? 6 : isTarget ? 6.5 : 4.2;

      dotsSvg += `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="#080d1a" stroke-width="1.5" />`;

      if (showNumbers) {
        const label = idx + 1;
        const labelColor = isAnchorLit ? '#fde68a' : isTarget ? '#7dd3fc' : '#64748b';
        dotsSvg += `
          <text
            x="${x}" y="${y - 11}"
            text-anchor="middle"
            font-size="11"
            font-weight="700"
            fill="${labelColor}"
          >${label}</text>
        `;
      }
    });

    const artLayer = showRevealArt
      ? `<g class="reveal-art-group">${design.revealMarkup}</g>`
      : '';

    const svgHtml = `
      <svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Connect the dots canvas">
        <defs>
          <linearGradient id="duality-line-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#ff6b6b" />
            <stop offset="50%" stop-color="#fbbf24" />
            <stop offset="100%" stop-color="#38bdf8" />
          </linearGradient>
        </defs>
        <rect width="400" height="400" fill="transparent" />
        ${buildStarfieldSvg()}
        ${artLayer}
        <g>${linesSvg}</g>
        <g>${dotsSvg}</g>
      </svg>
    `;

    container.innerHTML = svgHtml;
    return svgHtml;
  }

  function buildDownloadableSvg(design, difficulty, p1Name, p2Name, accuracy) {
    const pts = design.dotsByDifficulty[difficulty] || design.dotsByDifficulty.easy;
    const total = pts.length;
    let lines = '';
    for (let i = 0; i < total; i++) {
      const [x1, y1] = pts[i];
      const [x2, y2] = pts[(i + 1) % total];
      lines += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#fde68a" stroke-width="2" opacity="0.45" />`;
    }
    const dots = pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2" fill="#fde68a" opacity="0.75" />`).join('');

    return `<?xml version="1.0" encoding="UTF-8"?>
<svg viewBox="0 0 400 445" width="800" height="890" xmlns="http://www.w3.org/2000/svg">
  <rect width="400" height="445" fill="#080d1a" />
  ${buildStarfieldSvg()}
  ${design.revealMarkup}
  ${lines}
  ${dots}
  <text x="200" y="396" text-anchor="middle" fill="#f1f5f9" font-family="sans-serif" font-size="16" font-weight="700">DUALITY · ${design.name}</text>
  <text x="200" y="420" text-anchor="middle" fill="#94a3b8" font-family="sans-serif" font-size="12">${p1Name} &amp; ${p2Name} · ${accuracy}% Sync (${difficulty.toUpperCase()})</text>
</svg>`;
  }

  global.Duality = global.Duality || {};
  global.Duality.Canvas = {
    renderThumbnail,
    renderAnswerPreview,
    renderGameCanvas,
    buildDownloadableSvg
  };
})(window);
