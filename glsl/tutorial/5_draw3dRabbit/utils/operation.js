
function union(a, b) {
  return Math.min(a, b);
}

function smoothUnion(a, b, k) {
  const h = Math.max(0, k - Math.abs(a - b));
  return Math.min(a, b) - h * h * 0.25 / k;
}

function mirrorX(p) {
  return {
    x: Math.abs(p.x),
    y: p.y,
    z: p.z
  };
}