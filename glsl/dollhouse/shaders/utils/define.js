const UTILS_DEFINE = `#version 300 es
precision highp float;
precision highp int;

#define RM_MAX_STEPS 160     // 1 レイあたりの最大ステップ数
#define RM_MAX_DIST 80.0     // これより遠ければ「当たらなかった」と見なす
#define RM_SURF_DIST 0.0015  // 表面と見なす距離のしきい値
#define RM_NORMAL_EPS 0.0008 // 法線を求める差分の幅
`;