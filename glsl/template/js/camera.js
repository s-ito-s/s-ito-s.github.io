const MIN_DISTANCE = 0.5;
const MAX_DISTANCE = 200;
const MAX_PITCH = Math.PI * 0.49;

class Camera {
  constructor( {element, options = {}} ) {
    // イベントを受け取る要素
    this.element = element;

    // カメラの初期設定
    this.target = [...(options.target ?? [0, 0, 0])];
    this.distance = options.distance ?? 5;
    this.yaw = options.yaw ?? 0.0;
    this.pitch = options.pitch ?? 0.2;
    this.fov = options.fov ?? (50 * Math.PI) / 180;

    // マウス操作用の内部状態
    this._pointers = new Map();
    this._pinchDistance = 0;

    // イベントハンドラの初期化
    this.initEventHandlers();
  }

  get direction () {
    const cp = Math.cos(this.pitch);
    return [-cp * Math.sin(this.yaw), -Math.sin(this.pitch), -cp * Math.cos(this.yaw)];
  }

  get position () {
    const dir = this.direction;
    return [
      this.target[0] - dir[0] * this.distance,
      this.target[1] - dir[1] * this.distance,
      this.target[2] - dir[2] * this.distance,
    ];
  }

  get right () {
    const f = this.direction;
    const r = [-f[2], 0, f[0]];
    const rlen = Math.hypot(r[0], r[1], r[2]) || 1;
    return [r[0] / rlen, r[1] / rlen, r[2] / rlen];    
  }

  get up () {
    const f = this.direction;
    const r = this.right;
    return [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
  }  

  initEventHandlers = () => {
    const el = this.element;
    
    el.addEventListener('pointerdown', (e) => {
      el.setPointerCapture(e.pointerId);
      this._pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, shift: e.shiftKey, button: e.button });
      this._pinchDistance = this.pointerDistance();
    });

    el.addEventListener('pointermove', (e) => {
      const prev = this._pointers.get(e.pointerId);
      if (!prev) return;
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      this._pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, shift: e.shiftKey, button: prev.button });

      if (this._pointers.size >= 2) {
        const d = this.pointerDistance();
        if (this._pinchDistance > 0 && d > 0) this.zoom(this._pinchDistance / d);
        this._pinchDistance = d;
        return;
      }

      if (e.shiftKey || prev.button === 2 || prev.button === 1) {
        this.pan(dx, dy);
      } else {
        this.orbit(dx, dy);
      }
    });
        
    el.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.zoom(Math.exp(e.deltaY * 0.0012));
    }, { passive: false });

    const release = (e) => {
      this._pointers.delete(e.pointerId);
      this._pinchDistance = this.pointerDistance();
    };
    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', release);
    
    el.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  pointerDistance = () => {
    if (this._pointers.size < 2) return 0;
    const [a, b] = [...this._pointers.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  orbit = (dx, dy) => {
    const speed = 0.005;
    this.yaw -= dx * speed;
    this.pitch = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, this.pitch + dy * speed));
  }

  pan = (dx, dy) => {
    const scale = (this.distance * Math.tan(this.fov * 0.5) * 2) / this.element.clientHeight;
    const [rx, ry, rz] = this.right;
    const [ux, uy, uz] = this.up;
    this.target[0] += (-dx * rx + dy * ux) * scale;
    this.target[1] += (-dx * ry + dy * uy) * scale;
    this.target[2] += (-dx * rz + dy * uz) * scale;
  }

  zoom = (factor) => {
    this.distance = Math.max(MIN_DISTANCE, Math.min(MAX_DISTANCE, this.distance * factor));
  }
}