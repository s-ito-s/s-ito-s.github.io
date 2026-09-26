
/*
* Checks if a point is inside a rectangle.
* pos: { x, y }
* rect: { x, y, w, h }
*/
function rectangle(pos, rect) {
  return pos.x >= rect.x && 
    pos.x <= rect.x + rect.w && 
    pos.y >= rect.y && 
    pos.y <= rect.y + rect.h;
}

/*
* Checks if a point is inside a circle.
* pos: { x, y }
* circle: { x, y, r }
*/
function circle(pos, circle) {
  const dx = pos.x - circle.x;
  const dy = pos.y - circle.y;
  return dx * dx + dy * dy <= circle.r * circle.r;
}

/*
* Checks if a point is inside a triangle.
* pos: { x, y }
* triangle: [ { x, y }, { x, y }, { x, y } ]
*/
function triangle(pos, triangle) {
  const [a, b, c] = triangle;
  const area = (p1, p2, p3) => Math.abs((p1.x*(p2.y-p3.y) + p2.x*(p3.y-p1.y) + p3.x*(p1.y-p2.y)) / 2);
  const A = area(a, b, c);
  const A1 = area(pos, b, c);
  const A2 = area(a, pos, c);
  const A3 = area(a, b, pos);
  return A === A1 + A2 + A3;
}

/*
* Checks if a point is inside an ellipse.
* pos: { x, y }
* ellipse: { x, y, rx, ry }
*/
function ellipse(pos, ellipse) {
  const dx = pos.x - ellipse.x;
  const dy = pos.y - ellipse.y;
  return (dx * dx) / (ellipse.rx * ellipse.rx) + (dy * dy) / (ellipse.ry * ellipse.ry) <= 1;
}
