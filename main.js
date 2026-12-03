const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
addEventListener('pointermove', e => { mouse.tx = e.clientX / W * 2 - 1; mouse.ty = e.clientY / H * 2 - 1; });
let paused = false, t = 0, last = performance.now();
addEventListener('keydown', e => { if (e.key === ' ') { paused = !paused; e.preventDefault(); } });

function frameLoop(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; if (!paused) t += dt;
  mouse.x += (mouse.tx - mouse.x) * 0.05; mouse.y += (mouse.ty - mouse.y) * 0.05;
  const ay = Math.sin(t * 0.23) * 0.10 + mouse.x * 0.28, ax = Math.sin(t * 0.17 + 1) * 0.04 + mouse.y * 0.16;
  const cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sx = Math.sin(ax);
  // R = Rx * Ry  (column-major)
  const R = [cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy];
  const asp = cv.width / cv.height;
  gl.depthMask(true);   // must be on, or the depth buffer is never cleared
  gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
  gl.uniformMatrix3fv(U.uR, false, R);
  gl.uniform1f(U.uT, t); gl.uniform1f(U.uAsp, asp);
  gl.uniform1f(U.uF, Math.min(6 / 2.0, 6 * asp / 1.8));
  gl.uniform1f(U.uPs, Math.max(1.6, Math.min(cv.height, cv.width * 1.2) / 900 * 2.5));
  gl.uniform1f(U.uHair, 1.0 + 0.45 * Math.sin(t * 0.55));

  gl.disable(gl.BLEND); gl.depthMask(true);
  gl.uniform1f(U.uAlpha, 1); gl.uniform1f(U.uBias, 0);
  bind(B.pts); gl.drawArrays(gl.POINTS, 0, B.pts.n);

  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
  gl.uniform1f(U.uAlpha, 0.2);
  bind(B.conn); gl.drawArrays(gl.LINES, 0, B.conn.n);
  gl.uniform1f(U.uAlpha, 0.7); gl.uniform1f(U.uBias, 0.004);
  bind(B.hair); gl.drawArrays(gl.LINES, 0, B.hair.n);
  requestAnimationFrame(frameLoop);
}
requestAnimationFrame(frameLoop);