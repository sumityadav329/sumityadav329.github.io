import * as THREE from 'three';

const CODE_LINES = [
  { color: '#c084fc', text: 'from anomalib.models import Patchcore' },
  { color: '#c084fc', text: 'import onnxruntime as ort, cv2' },
  { color: '#64748b', text: '# Nordic Vision (NOVM) Inspection Pipeline' },
  { color: '#38bdf8', text: 'class InspectionEngine:' },
  { color: '#e2e8f0', text: '    def __init__(self, model_path: str):' },
  { color: '#94a3b8', text: '        self.sess = ort.InferenceSession(model_path)' },
  { color: '#94a3b8', text: '        self.plc  = PLCController("192.168.10.24")' },
  { color: '#e2e8f0', text: '' },
  { color: '#38bdf8', text: '    def inspect_frame(self, cam_frame):' },
  { color: '#94a3b8', text: '        tensor = preprocess_genicam(cam_frame)' },
  { color: '#4ade80', text: '        score, heatmap = self.sess.run(None, {"x": tensor})' },
  { color: '#fbbf24', text: '        if score > self.threshold:' },
  { color: '#f87171', text: '            self.plc.trigger_reject(coil=4)' },
  { color: '#4ade80', text: '        return {"anomaly": float(score), "ok": score <= 0.32}' },
  { color: '#e2e8f0', text: '' },
  { color: '#64748b', text: '# FastAPI + PostgreSQL E-QMS Sync' },
  { color: '#c084fc', text: '@router.post("/api/v1/eqms/inspection")' },
  { color: '#38bdf8', text: 'async def record_batch(payload: InspectionResult):' },
  { color: '#94a3b8', text: '    await redis.publish("mes:events", payload.json())' },
  { color: '#4ade80', text: '    return {"status": "synced", "lot": payload.lot_id}' }
];

export function createDynamicScreens(maxAnisotropy = 4) {
  const centerCanvas = document.createElement('canvas');
  centerCanvas.width = 1024;
  centerCanvas.height = 512;
  const centerCtx = centerCanvas.getContext('2d');
  const centerTex = new THREE.CanvasTexture(centerCanvas);
  centerTex.colorSpace = THREE.SRGBColorSpace;
  centerTex.anisotropy = maxAnisotropy;

  const leftCanvas = document.createElement('canvas');
  leftCanvas.width = 512;
  leftCanvas.height = 768;
  const leftCtx = leftCanvas.getContext('2d');
  const leftTex = new THREE.CanvasTexture(leftCanvas);
  leftTex.colorSpace = THREE.SRGBColorSpace;
  leftTex.anisotropy = maxAnisotropy;

  const rightCanvas = document.createElement('canvas');
  rightCanvas.width = 640;
  rightCanvas.height = 420;
  const rightCtx = rightCanvas.getContext('2d');
  const rightTex = new THREE.CanvasTexture(rightCanvas);
  rightTex.colorSpace = THREE.SRGBColorSpace;
  rightTex.anisotropy = maxAnisotropy;

  let currentMode = 'vision';
  let scanActive = true;
  let lastDrawTime = -1;

  function drawCenterScreen(time) {
    const ctx = centerCtx;
    const w = centerCanvas.width;
    const h = centerCanvas.height;

    ctx.fillStyle = '#090e1a';
    ctx.fillRect(0, 0, w, h);

    // Top window chrome
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 0, w, 40);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 39, w, 1);

    const titles = {
      vision: 'Nordic Vision (NOVM) — PatchCore Industrial Anomaly Inspection',
      erp: 'Nordic ERP · MES · E-QMS — Operations & Quality Control',
      'nordic-os': 'BUSY-Nordic ONE & Nordic OS — Engineering & Finance Sync',
      'ai-recommender': 'AI Chatbot & Recommender Engine — Collaborative Filtering'
    };

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(titles[currentMode] || titles.vision, 22, 26);

    ctx.fillStyle = '#60a5fa';
    ctx.font = '500 13px "JetBrains Mono", monospace';
    ctx.fillText('GenICam 60 FPS  |  ONNX FP16', w - 255, 25);

    if (currentMode === 'vision') {
      drawVisionViewport(ctx, time, w, h);
    } else if (currentMode === 'erp') {
      drawErpViewport(ctx, time, w, h);
    } else if (currentMode === 'nordic-os') {
      drawNordicOsViewport(ctx, time, w, h);
    } else {
      drawRecommenderViewport(ctx, time, w, h);
    }

    centerTex.needsUpdate = true;
  }

  function drawVisionViewport(ctx, time, w, h) {
    // Left camera viewport
    const vx = 24;
    const vy = 60;
    const vw = 610;
    const vh = 424;

    ctx.fillStyle = '#0d1526';
    ctx.fillRect(vx, vy, vw, vh);
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2;
    ctx.strokeRect(vx, vy, vw, vh);

    // Subtle calibration grid
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
    ctx.lineWidth = 1;
    for (let x = vx + 40; x < vx + vw; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, vy);
      ctx.lineTo(x, vy + vh);
      ctx.stroke();
    }
    for (let y = vy + 40; y < vy + vh; y += 40) {
      ctx.beginPath();
      ctx.moveTo(vx, y);
      ctx.lineTo(vx + vw, y);
      ctx.stroke();
    }

    // Inspected precision metallic component silhouette
    const cx = vx + vw * 0.5;
    const cy = vy + vh * 0.5;
    ctx.save();
    ctx.translate(cx, cy);

    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-190, -110, 380, 220, 18);
    ctx.fill();
    ctx.stroke();

    // Machined cutouts
    ctx.fillStyle = '#0b1220';
    ctx.beginPath();
    ctx.arc(-110, 0, 38, 0, Math.PI * 2);
    ctx.arc(110, 0, 38, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-42, -52, 84, 104);

    // PatchCore anomaly heatmap hotspot
    const anomalyPulse = 0.72 + Math.sin(time * 2.8) * 0.22;
    const dx = 48;
    const dy = -26;
    const grad = ctx.createRadialGradient(dx, dy, 4, dx, dy, 54);
    grad.addColorStop(0, `rgba(249, 115, 22, ${0.85 * anomalyPulse})`);
    grad.addColorStop(0.45, `rgba(234, 179, 8, ${0.42 * anomalyPulse})`);
    grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(dx, dy, 54, 0, Math.PI * 2);
    ctx.fill();

    // Detection bounding box
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 2;
    ctx.strokeRect(dx - 30, dy - 26, 60, 52);
    ctx.fillStyle = '#f97316';
    ctx.font = '600 12px "JetBrains Mono", monospace';
    ctx.fillText('DEFECT 0.94', dx - 30, dy - 33);

    // Dimensional callouts
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.7)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-190, 134);
    ctx.lineTo(190, 134);
    ctx.stroke();
    ctx.fillStyle = '#7dd3fc';
    ctx.font = '500 12px "JetBrains Mono", monospace';
    ctx.fillText('142.04 mm  (TOL +/- 0.05)', -92, 152);
    ctx.restore();

    // Animated inspection laser sweep
    if (scanActive) {
      const sweepY = vy + ((time * 95) % vh);
      const laserGrad = ctx.createLinearGradient(0, sweepY - 22, 0, sweepY + 4);
      laserGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
      laserGrad.addColorStop(1, 'rgba(56, 189, 248, 0.42)');
      ctx.fillStyle = laserGrad;
      ctx.fillRect(vx + 2, Math.max(vy + 2, sweepY - 22), vw - 4, 24);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(vx + 2, sweepY, vw - 4, 2);
    }

    // Right inspector metrics panel
    const px = 656;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(px, vy, 344, vh);
    ctx.strokeStyle = '#1e293b';
    ctx.strokeRect(px, vy, 344, vh);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('MODEL TELEMETRY', px + 20, vy + 32);

    const rows = [
      ['Backbone', 'WideResNet50 · PatchCore'],
      ['Runtime', 'ONNX Runtime (TensorRT)'],
      ['Inference', `${(11.4 + Math.sin(time * 2) * 0.6).toFixed(1)} ms`],
      ['AUROC', '99.42%'],
      ['PLC Signal', 'Modbus TCP · Coil 04'],
      ['Dataset', '12,480 Golden Samples']
    ];

    rows.forEach(([k, v], i) => {
      const y = vy + 68 + i * 44;
      ctx.fillStyle = '#64748b';
      ctx.font = '500 12px "DM Sans", sans-serif';
      ctx.fillText(k, px + 20, y);
      ctx.fillStyle = '#f1f5f9';
      ctx.font = '500 13px "JetBrains Mono", monospace';
      ctx.fillText(v, px + 20, y + 18);
    });

    // Confidence bar
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(px + 20, vy + 356, 304, 12);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(px + 20, vy + 356, 286, 12);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 12px "JetBrains Mono", monospace';
    ctx.fillText('Anomaly Score Threshold: 0.32', px + 20, vy + 392);
  }

  function drawErpViewport(ctx, time, w, h) {
    const cards = [
      { title: 'Production Orders', value: '148', sub: 'MES Active Lines' },
      { title: 'E-QMS Approvals', value: '99.1%', sub: 'ISO Audit Ready' },
      { title: 'Controlled Docs', value: '1,240', sub: 'Versioned SOPs' },
      { title: 'Defect Escapes', value: '0.02%', sub: '30-Day Rolling' }
    ];

    cards.forEach((card, i) => {
      const x = 24 + i * 246;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x, 62, 232, 114);
      ctx.strokeStyle = '#1e293b';
      ctx.strokeRect(x, 62, 232, 114);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '500 13px "DM Sans", sans-serif';
      ctx.fillText(card.title, x + 18, 92);
      ctx.fillStyle = '#f8fafc';
      ctx.font = '700 28px "JetBrains Mono", monospace';
      ctx.fillText(card.value, x + 18, 132);
      ctx.fillStyle = '#38bdf8';
      ctx.font = '500 12px "DM Sans", sans-serif';
      ctx.fillText(card.sub, x + 18, 158);
    });

    // Production pipeline table
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(24, 198, w - 48, 284);
    ctx.strokeStyle = '#1e293b';
    ctx.strokeRect(24, 198, w - 48, 284);

    const stages = [
      ['WO-2041', 'Optical Housing Batch', 'MES Line 02', 'Approved', 0.92],
      ['WO-2042', 'Precision Sensor Bracket', 'NOVM Station', 'Inspecting', 0.68],
      ['WO-2043', 'PLC Control Enclosure', 'E-QMS Gate', 'Verified', 1.0],
      ['WO-2044', 'CNC Aluminum Flange', 'MES Line 01', 'In Queue', 0.35]
    ];

    stages.forEach((row, idx) => {
      const y = 246 + idx * 58;
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '600 14px "JetBrains Mono", monospace';
      ctx.fillText(row[0], 46, y);
      ctx.font = '500 14px "DM Sans", sans-serif';
      ctx.fillText(row[1], 155, y);
      ctx.fillStyle = '#94a3b8';
      ctx.fillText(row[2], 420, y);
      ctx.fillStyle = row[3] === 'Inspecting' ? '#f59e0b' : '#4ade80';
      ctx.fillText(row[3], 590, y);

      const barW = 240;
      const pct = Math.min(1, row[4] + (idx === 1 ? Math.sin(time * 2) * 0.06 : 0));
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(720, y - 12, barW, 12);
      ctx.fillStyle = idx === 1 ? '#38bdf8' : '#6366f1';
      ctx.fillRect(720, y - 12, barW * pct, 12);
    });
  }

  function drawNordicOsViewport(ctx, time, w, h) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(24, 62, w - 48, h - 86);
    ctx.strokeStyle = '#1e293b';
    ctx.strokeRect(24, 62, w - 48, h - 86);

    const nodes = [
      { x: 180, y: 260, label: 'BUSY Accounting', sub: 'Ledgers & Vouchers' },
      { x: 512, y: 170, label: 'Nordic ONE Bridge', sub: 'FastAPI · Redis · Sync' },
      { x: 512, y: 360, label: 'Nordic OS Core', sub: 'Engineering · Finance · QA' },
      { x: 840, y: 260, label: 'PostgreSQL + MinIO', sub: 'Audit & Object Store' }
    ];

    const links = [
      [0, 1],
      [0, 2],
      [1, 3],
      [2, 3],
      [1, 2]
    ];

    links.forEach(([a, b], idx) => {
      const n1 = nodes[a];
      const n2 = nodes[b];
      ctx.strokeStyle = 'rgba(99, 102, 241, 0.45)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(n1.x, n1.y);
      ctx.lineTo(n2.x, n2.y);
      ctx.stroke();

      const t = (time * 0.45 + idx * 0.21) % 1;
      const px = n1.x + (n2.x - n1.x) * t;
      const py = n1.y + (n2.y - n1.y) * t;
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(px, py, 6, 0, Math.PI * 2);
      ctx.fill();
    });

    nodes.forEach((n) => {
      ctx.fillStyle = '#111827';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(n.x - 115, n.y - 38, 230, 76, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f8fafc';
      ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(n.label, n.x, n.y - 6);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '500 12px "JetBrains Mono", monospace';
      ctx.fillText(n.sub, n.x, n.y + 18);
      ctx.textAlign = 'left';
    });
  }

  function drawRecommenderViewport(ctx, time, w, h) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(24, 62, w - 48, h - 86);
    ctx.strokeStyle = '#1e293b';
    ctx.strokeRect(24, 62, w - 48, h - 86);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Collaborative Filtering Cosine Similarity Matrix', 48, 106);

    const cell = 36;
    const cols = 12;
    const rows = 8;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const val = 0.25 + 0.75 * Math.abs(Math.sin(r * 0.7 + c * 0.5 + time * 0.7));
        ctx.fillStyle = `rgba(99, 102, 241, ${val.toFixed(2)})`;
        ctx.fillRect(48 + c * (cell + 6), 132 + r * (cell + 6), cell, cell);
      }
    }

    const rx = 590;
    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 13px "JetBrains Mono", monospace';
    ctx.fillText('TOP-K RECOMMENDATIONS', rx, 136);

    const items = [
      ['Vector Embeddings', '0.97'],
      ['User-Item SVD', '0.94'],
      ['LLM Query Router', '0.91'],
      ['Streamlit Container', '0.89'],
      ['Render Deployment', '0.87']
    ];
    items.forEach(([name, score], i) => {
      const y = 182 + i * 56;
      ctx.fillStyle = '#111827';
      ctx.fillRect(rx, y - 24, 370, 42);
      ctx.fillStyle = '#f8fafc';
      ctx.font = '500 14px "DM Sans", sans-serif';
      ctx.fillText(name, rx + 16, y + 2);
      ctx.fillStyle = '#4ade80';
      ctx.font = '600 14px "JetBrains Mono", monospace';
      ctx.fillText(score, rx + 310, y + 2);
    });
  }

  function drawLeftScreen(time) {
    const ctx = leftCtx;
    const w = leftCanvas.width;
    const h = leftCanvas.height;

    ctx.fillStyle = '#0a0f1d';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 0, w, 42);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 14px "JetBrains Mono", monospace';
    ctx.fillText('patchcore_pipeline.py', 20, 26);

    const activeLine = Math.floor(time * 2.4) % CODE_LINES.length;

    CODE_LINES.forEach((line, idx) => {
      const y = 78 + idx * 33;
      if (idx === activeLine) {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.12)';
        ctx.fillRect(0, y - 20, w, 28);
      }

      ctx.fillStyle = '#475569';
      ctx.font = '400 13px "JetBrains Mono", monospace';
      ctx.fillText(String(idx + 1).padStart(2, '0'), 14, y);

      ctx.fillStyle = line.color;
      ctx.font = '400 13px "JetBrains Mono", monospace';
      ctx.fillText(line.text, 48, y);

      if (idx === activeLine && Math.floor(time * 3) % 2 === 0) {
        const textWidth = ctx.measureText(line.text).width;
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(52 + textWidth, y - 13, 8, 16);
      }
    });

    leftTex.needsUpdate = true;
  }

  function drawRightScreen(time) {
    const ctx = rightCtx;
    const w = rightCanvas.width;
    const h = rightCanvas.height;

    ctx.fillStyle = '#090e1a';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 0, w, 38);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Training Loss & Factory Throughput', 18, 24);

    // Chart grid
    const gx = 30;
    const gy = 62;
    const gw = w - 60;
    const gh = 175;
    ctx.fillStyle = '#0e1628';
    ctx.fillRect(gx, gy, gw, gh);
    ctx.strokeStyle = '#1e293b';
    ctx.strokeRect(gx, gy, gw, gh);

    // Live curve 1 (indigo)
    ctx.strokeStyle = '#818cf8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let i = 0; i <= 48; i++) {
      const px = gx + (i / 48) * gw;
      const py = gy + gh * 0.65 - Math.exp(-i * 0.08) * 65 + Math.sin(i * 0.35 + time * 2.2) * 8;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Live curve 2 (sky blue)
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 48; i++) {
      const px = gx + (i / 48) * gw;
      const py = gy + gh * 0.42 + Math.cos(i * 0.28 - time * 1.8) * 18;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Lower stack blocks
    const stacks = [
      { label: 'PyTorch / Anomalib', pct: 0.94, color: '#6366f1' },
      { label: 'FastAPI / NestJS', pct: 0.91, color: '#38bdf8' },
      { label: 'PostgreSQL / Redis', pct: 0.88, color: '#4ade80' },
      { label: 'Docker / CI-CD', pct: 0.86, color: '#f59e0b' }
    ];

    stacks.forEach((s, idx) => {
      const y = 264 + idx * 36;
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '500 13px "DM Sans", sans-serif';
      ctx.fillText(s.label, 30, y);

      ctx.fillStyle = '#1e293b';
      ctx.fillRect(210, y - 12, 390, 12);
      ctx.fillStyle = s.color;
      ctx.fillRect(210, y - 12, 390 * s.pct, 12);
    });

    rightTex.needsUpdate = true;
  }

  return {
    centerTex,
    leftTex,
    rightTex,
    setMode(mode) {
      currentMode = mode;
      lastDrawTime = -1;
    },
    getMode() {
      return currentMode;
    },
    setScanActive(active) {
      scanActive = active;
      lastDrawTime = -1;
    },
    update(time, force = false) {
      if (!force && time - lastDrawTime < 0.08) return;
      lastDrawTime = time;
      drawCenterScreen(time);
      drawLeftScreen(time);
      drawRightScreen(time);
    },
    dispose() {
      centerTex.dispose();
      leftTex.dispose();
      rightTex.dispose();
    }
  };
}
