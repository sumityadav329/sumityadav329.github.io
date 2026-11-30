import * as THREE from 'three';

const CODE_LINES = [
  { color: '#e67e51', text: 'def inspect_surface(frame, model):' },
  { color: '#f5efe6', text: '    tensor = normalize(frame)' },
  { color: '#a8a29e', text: '    score, mask = model.forward(tensor)' },
  { color: '#78716c', text: '    # smooth studio inference loop' },
  { color: '#f5efe6', text: '    return score.item(), mask' },
  { color: '#a8a29e', text: '' },
  { color: '#e67e51', text: 'class StudioRuntime:' },
  { color: '#f5efe6', text: '    def __init__(self, fps=60):' },
  { color: '#a8a29e', text: '        self.fps = fps' },
  { color: '#a8a29e', text: '        self.ready = True' },
  { color: '#e67e51', text: '    async def stream(self):' },
  { color: '#f5efe6', text: '        yield self.fps' }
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

  let lastDrawTime = -1;

  function drawCenterScreen(time) {
    const ctx = centerCtx;
    const w = centerCanvas.width;
    const h = centerCanvas.height;

    ctx.fillStyle = '#181615';
    ctx.fillRect(0, 0, w, h);

    // Warm dark sidebar
    ctx.fillStyle = '#201d1b';
    ctx.fillRect(0, 0, 178, h);
    ctx.fillStyle = 'rgba(245, 239, 230, 0.08)';
    ctx.fillRect(178, 0, 1, h);

    // Abstract file lines (purely visual aesthetic)
    for (let i = 0; i < 10; i++) {
      const y = 56 + i * 38;
      ctx.fillStyle = i === 1 ? 'rgba(212, 91, 50, 0.45)' : 'rgba(245, 239, 230, 0.09)';
      ctx.fillRect(26, y, 64 + ((i * 41) % 62), 9);
    }

    // Minimalist animated code editor
    const active = Math.floor(time * 2) % CODE_LINES.length;
    CODE_LINES.forEach((line, idx) => {
      const y = 78 + idx * 32;
      if (idx === active) {
        ctx.fillStyle = 'rgba(212, 91, 50, 0.14)';
        ctx.fillRect(180, y - 20, 470, 26);
      }
      ctx.fillStyle = '#57534e';
      ctx.font = '400 14px "JetBrains Mono", monospace';
      ctx.fillText(String(idx + 1).padStart(2, '0'), 202, y);

      ctx.fillStyle = line.color;
      ctx.fillText(line.text, 238, y);
    });

    // Right aesthetic graphic preview
    const px = 670;
    ctx.fillStyle = '#201d1b';
    ctx.fillRect(px, 34, 322, h - 68);

    for (let r = 0; r < 4; r++) {
      ctx.strokeStyle =
        r === 0 ? '#e67e51' : `rgba(245, 239, 230, ${(0.38 - r * 0.08).toFixed(2)})`;
      ctx.lineWidth = r === 0 ? 2.6 : 1.4;
      ctx.beginPath();
      for (let x = 0; x <= 278; x += 6) {
        const nx = x / 278;
        const y =
          256 +
          Math.sin(nx * Math.PI * 2.5 + time * 1.5 + r * 0.5) * (62 - r * 10) * Math.sin(nx * Math.PI);
        if (x === 0) ctx.moveTo(px + 22 + x, y);
        else ctx.lineTo(px + 22 + x, y);
      }
      ctx.stroke();
    }

    centerTex.needsUpdate = true;
  }

  function drawLeftScreen(time) {
    const ctx = leftCtx;
    const w = leftCanvas.width;
    const h = leftCanvas.height;

    ctx.fillStyle = '#181615';
    ctx.fillRect(0, 0, w, h);

    const shift = Math.floor(time * 1.8) % 22;
    for (let i = 0; i < 22; i++) {
      const y = 48 + i * 31;
      const seed = (i + shift) % 22;
      const indent = (seed % 4) * 24;
      const barW = 86 + ((seed * 47) % 240);
      ctx.fillStyle =
        seed % 6 === 0
          ? '#e67e51'
          : seed % 3 === 0
            ? 'rgba(245, 239, 230, 0.42)'
            : 'rgba(168, 162, 158, 0.22)';
      ctx.fillRect(38 + indent, y, Math.min(barW, w - 76 - indent), 8);
    }

    leftTex.needsUpdate = true;
  }

  function drawRightScreen(time) {
    const ctx = rightCtx;
    const w = rightCanvas.width;
    const h = rightCanvas.height;

    ctx.fillStyle = '#181615';
    ctx.fillRect(0, 0, w, h);

    const cx = w * 0.5;
    const cy = h * 0.5;
    for (let r = 44; r <= 146; r += 34) {
      ctx.strokeStyle = 'rgba(245, 239, 230, 0.10)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    const a = time * 0.75;
    ctx.strokeStyle = '#e67e51';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, 112, a, a + Math.PI * 0.65);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(245, 239, 230, 0.52)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 78, -a * 1.15, -a * 1.15 + Math.PI * 0.8);
    ctx.stroke();

    rightTex.needsUpdate = true;
  }

  return {
    centerTex,
    leftTex,
    rightTex,
    update(time, force = false) {
      if (!force && time - lastDrawTime < 0.09) return;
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
