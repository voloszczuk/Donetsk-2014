import { ControlInput } from '../vehicle/physics';

export type CameraMode = 'chase' | 'streetview';

export function createTouchHud(
  container: HTMLElement,
  onUnlockAudio: () => void,
  onToggleCamera: () => CameraMode
): { getInput: () => ControlInput; setTelemetry: (kmh: number, mode: CameraMode) => void } {
  const input: ControlInput = { throttle: 0, brake: 0, steer: 0 };

  const hud = document.createElement('div');
  hud.style.cssText = `
    position: fixed; inset: 0; pointer-events: none; z-index: 10;
    padding: calc(12px + var(--sat)) calc(14px + var(--sar)) calc(14px + var(--sab)) calc(14px + var(--sal));
    display: flex; flex-direction: column; justify-content: space-between;
  `;

  const topBar = document.createElement('div');
  topBar.style.cssText = 'display:flex; justify-content:space-between; align-items:center; gap:8px;';

  const badge = document.createElement('div');
  badge.style.cssText = `
    pointer-events: auto; background: rgba(15,20,30,0.72); color: #eef3f8;
    backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.12);
    border-radius: 999px; padding: 8px 14px; font-size: 13px; font-weight: 600;
  `;
  badge.textContent = '0 KM/H · CHASE';

  const camBtn = document.createElement('button');
  camBtn.type = 'button';
  camBtn.style.cssText = `
    pointer-events: auto; background: rgba(255,255,255,0.14); color: #fff;
    backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.22);
    border-radius: 999px; padding: 8px 14px; font-size: 13px; font-weight: 600;
  `;
  camBtn.textContent = 'Switch Cam';
  camBtn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    onUnlockAudio();
    const next = onToggleCamera();
    camBtn.textContent = next === 'streetview' ? 'Cam: Street View' : 'Cam: Chase';
  });

  topBar.append(badge, camBtn);

  const controls = document.createElement('div');
  controls.style.cssText = 'display:flex; justify-content:space-between; align-items:flex-end; gap:12px;';

  const steerPad = document.createElement('div');
  steerPad.style.cssText = `
    pointer-events: auto; width: 176px; height: 74px; border-radius: 22px;
    background: rgba(15,20,30,0.65); border: 1px solid rgba(255,255,255,0.16);
    display: flex; align-items: center; justify-content: space-between; padding: 0 18px;
    color: rgba(255,255,255,0.85); font-size: 14px; font-weight: 600;
  `;
  steerPad.innerHTML = '<span>◀</span><span>STEER</span><span>▶</span>';

  const updateSteer = (clientX: number) => {
    const rect = steerPad.getBoundingClientRect();
    const norm = ((clientX - rect.left) / rect.width) * 2 - 1;
    input.steer = Math.max(-1, Math.min(1, norm * 1.35));
  };

  steerPad.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    onUnlockAudio();
    steerPad.setPointerCapture(e.pointerId);
    updateSteer(e.clientX);
  });
  steerPad.addEventListener('pointermove', (e) => {
    if (steerPad.hasPointerCapture(e.pointerId)) updateSteer(e.clientX);
  });
  const releaseSteer = () => {
    input.steer = 0;
  };
  steerPad.addEventListener('pointerup', releaseSteer);
  steerPad.addEventListener('pointercancel', releaseSteer);

  const pedals = document.createElement('div');
  pedals.style.cssText = 'display:flex; gap:10px; pointer-events:auto;';

  const makePedal = (label: string, onChange: (active: boolean) => void) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = label;
    btn.style.cssText = `
      width: 78px; height: 74px; border-radius: 22px;
      background: rgba(24,32,48,0.78); color: #fff;
      border: 1px solid rgba(255,255,255,0.18); font-size: 13px; font-weight: 700;
    `;
    const down = (e: PointerEvent) => {
      e.preventDefault();
      onUnlockAudio();
      btn.style.background = 'rgba(255,255,255,0.28)';
      onChange(true);
    };
    const up = () => {
      btn.style.background = 'rgba(24,32,48,0.78)';
      onChange(false);
    };
    btn.addEventListener('pointerdown', down);
    btn.addEventListener('pointerup', up);
    btn.addEventListener('pointercancel', up);
    btn.addEventListener('pointerleave', up);
    return btn;
  };

  const brakeBtn = makePedal('BRAKE', (a) => (input.brake = a ? 1 : 0));
  const gasBtn = makePedal('GAS', (a) => (input.throttle = a ? 1 : 0));
  pedals.append(brakeBtn, gasBtn);

  controls.append(steerPad, pedals);
  hud.append(topBar, controls);
  container.appendChild(hud);

  return {
    getInput: () => input,
    setTelemetry: (kmh, mode) => {
      badge.textContent = `${Math.round(kmh)} KM/H · ${mode === 'streetview' ? 'STREET VIEW' : 'CHASE'}`;
    }
  };
}
