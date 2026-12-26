import React, { useEffect, useRef, useState } from 'react';
import { ImageIcon } from '@radix-ui/react-icons';

const key = `landscape.wallpaper.${window.ship}`;

function readWallpaper() {
  try {
    return localStorage.getItem(key) || 'Moonlight';
  } catch {
    return 'Moonlight';
  }
}

// Draw once per viewport size. A stable seed keeps the stars still on resize.
function drawSea(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = w * scale;
  canvas.height = h * scale;
  ctx.scale(scale, scale);
  let seed = 36;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  const horizon = h * 0.59;
  const x = w * 0.73;
  const y = h * 0.25;
  const r = Math.min(w, h) * 0.038;
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#091325');
  sky.addColorStop(0.589, '#617d95');
  sky.addColorStop(0.59, '#415b72');
  sky.addColorStop(1, '#0a1624');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < (w * h) / 720; i += 1) {
    const t = random();
    ctx.fillStyle = `rgba(240,248,255,${random() * (1 - t) * 0.85})`;
    const size = 0.5 + random() ** 6 * 1.4;
    ctx.fillRect(random() * w, t * horizon, size, size);
  }
  const glow = ctx.createRadialGradient(x, y, r, x, y, r * 10);
  glow.addColorStop(0, 'rgba(255,246,235,.45)');
  glow.addColorStop(0.25, 'rgba(255,245,230,.13)');
  glow.addColorStop(1, 'rgba(255,245,230,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 2 * Math.PI);
  ctx.fillStyle = '#fff9ed';
  ctx.fill();
  for (let i = 0; i < (w * h) / 55; i += 1) {
    const t = random();
    const offset = random() * w;
    const distance = (offset - x) / (r * (1 + t * 3));
    const shine = Math.exp(-distance * distance) * random() * 0.42;
    ctx.fillStyle =
      random() < 0.35
        ? 'rgba(3,16,33,.075)'
        : `rgba(212,231,255,${shine + random() * 0.045})`;
    const width = random() * (16 + t * 90);
    ctx.fillRect(
      offset - width / 2,
      horizon + t * (h - horizon),
      width,
      0.5 + t
    );
  }
}

export default function Wallpaper() {
  const [value, setValue] = useState(readWallpaper);
  const [error, setError] = useState('');
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const element = canvas.current;
    if (!element) return undefined;
    const draw = () => drawSea(element);
    draw();
    window.addEventListener('resize', draw);
    return () => window.removeEventListener('resize', draw);
  }, [value]);

  function save(next: string) {
    setValue(next);
    try {
      localStorage.setItem(key, next);
      setError('');
    } catch {
      setError('Preview only. Browser storage is full or unavailable.');
    }
  }

  return (
    <>
      <div className="desktop-sky" aria-hidden="true">
        {value === 'Moonlight' && <canvas ref={canvas} />}
        {value.startsWith('data:image/') && <img src={value} alt="" />}
        {value.startsWith('#') && <div style={{ background: value }} />}
      </div>
      <details className="wallpaper-picker">
        <summary aria-label="Change background" title="Change background">
          <ImageIcon width={20} height={20} />
        </summary>
        <div className="wallpaper-options">
          <strong>Desktop background</strong>
          <button type="button" onClick={() => save('Moonlight')}>
            Moonlight
          </button>
          <label>
            Solid color
            <input
              type="color"
              value={value.startsWith('#') ? value : '#243c53'}
              onChange={(event) => save(event.target.value)}
            />
          </label>
          <label>
            Choose an image
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={async (event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                event.target.value = '';
                const url = URL.createObjectURL(file);
                try {
                  const image = new Image();
                  image.src = url;
                  await image.decode();
                  const resized = document.createElement('canvas');
                  const ratio = Math.min(
                    1,
                    2048 / Math.max(image.width, image.height)
                  );
                  resized.width = Math.max(1, image.width * ratio);
                  resized.height = Math.max(1, image.height * ratio);
                  resized
                    .getContext('2d')
                    ?.drawImage(image, 0, 0, resized.width, resized.height);
                  save(resized.toDataURL('image/jpeg', 0.86));
                } catch {
                  setError('Could not open this image. Try another file.');
                } finally {
                  URL.revokeObjectURL(url);
                }
              }}
            />
          </label>
          {error && <p role="alert">{error}</p>}
        </div>
      </details>
    </>
  );
}
