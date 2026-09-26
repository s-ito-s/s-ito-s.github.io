const SCENE_CONST = `
// ---------------------------------------------------------------- 光源設定
const vec3 SUN_DIR    = normalize(vec3(-0.50, 0.72, 0.80));
const vec3 SUN_COLOR  = vec3(1.00, 0.92, 0.76) * 3.0;
const vec3 FILL_DIR   = normalize(vec3(0.45, 0.30, 0.84));  // 開いている手前側からの回り込み
const vec3 FILL_COLOR = vec3(0.74, 0.80, 0.92) * 0.45;
const vec3 SKY_COLOR  = vec3(0.55, 0.72, 0.94);
const vec3 BOUNCE_COL = vec3(0.52, 0.40, 0.30);  // 床からの照り返し
const vec3 LAMP_COLOR = vec3(1.00, 0.78, 0.46) * 1.5;

// ---------------------------------------------------------------- 部屋の寸法
const float ROOM_X = 2.6;   // 床の広さ（±X）
const float ROOM_Z = 2.2;   // 床の広さ（±Z）
const float ROOM_H = 2.2;   // 壁の高さ
const vec3  WIN_C  = vec3(0.85, 1.32, -2.28);   // 窓の中心（奥の壁）
const vec2  WIN_R  = vec2(0.50, 0.40);          // 窓の半分の大きさ
const vec3  PICTURE_POS = vec3(-1.72, 1.55, -2.18);
const vec3  RUG_POS  = vec3(-0.98, 0.0, 0.56);
const vec3  LAMP_BASE = vec3(2.15, 0.0, -1.05);              // ランプの足元
const vec3  LAMP_POS  = LAMP_BASE + vec3(0.0, 0.92, 0.0);    // ランプの光源位置

// ---------------------------------------------------------------- 配色
const vec3 EYE_COL      = vec3(0.05, 0.04, 0.04);
const vec3 NOSE_COL     = vec3(0.80, 0.36, 0.40);
const vec3 CHEEK_COL    = vec3(0.94, 0.56, 0.55);

const vec3 RABBIT_FUR   = vec3(0.93, 0.90, 0.85);
const vec3 RABBIT_MUZZ  = vec3(1.00, 0.98, 0.95);
const vec3 RABBIT_INNER = vec3(0.92, 0.60, 0.64);
const vec3 RABBIT_CLOTH = vec3(0.42, 0.66, 0.82);  // 水色のワンピース

const vec3 SQ_FUR       = vec3(0.74, 0.38, 0.15);
const vec3 SQ_MUZZ      = vec3(0.96, 0.88, 0.76);
const vec3 SQ_INNER     = vec3(0.85, 0.52, 0.40);
const vec3 SQ_CLOTH     = vec3(0.40, 0.56, 0.30);  // 若草色のサロペット

const vec3 WOOD_MID       = vec3(0.66, 0.44, 0.26);
const vec3 WOOD_DARK      = vec3(0.44, 0.28, 0.18);
const vec3 TRIM_COL       = vec3(0.97, 0.95, 0.91);  // 窓枠・幅木
const vec3 SOFA_COL       = vec3(0.50, 0.64, 0.72);
const vec3 CUSHION_COL    = vec3(0.86, 0.60, 0.55);
const vec3 CURTAIN_COL    = vec3(0.95, 0.86, 0.72);
const vec3 RUG_COL        = vec3(0.86, 0.74, 0.62);
const vec3 LAMP_SHADE_COL = vec3(1.00, 0.93, 0.78);

const float ID_FLOCK = 1.0;  // 起毛（フロッキー加工）の面
const float ID_FLOOR = 2.0;  // 床板
const float ID_WALL  = 3.0;  // 壁紙
const float ID_WOOD  = 4.0;  // 木の家具
const float ID_RUG   = 5.0;  // ラグ（模様を描いたあと起毛として扱う）

// 起毛のパラメータ
const float FLOCK_FREQ = 95.0;   // 毛羽の細かさ
const float FLOCK_BUMP = 0.0016; // 法線をゆらす強さ
const float FLOCK_WRAP = 0.30;   // 光の回り込み（毛の隙間に入る光）
`;