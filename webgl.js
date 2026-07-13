/* ============================================================
   navi.core — raw-WebGL wireframe torus knot. hologram glitch.
   window.HeroGL.setColor([r,g,b]) syncs to the active world.
   ============================================================ */
(function () {
  const canvas = document.getElementById('gl');
  if (!canvas) return;
  const gl = canvas.getContext('webgl', { antialias: true, alpha: true, preserveDrawingBuffer: true });
  if (!gl) { canvas.style.display = 'none'; return; }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const M = {
    ident: () => [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1],
    mul(a, b) { const o = new Array(16);
      for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++)
        o[c*4+r] = a[r]*b[c*4] + a[4+r]*b[c*4+1] + a[8+r]*b[c*4+2] + a[12+r]*b[c*4+3];
      return o; },
    persp(fov, asp, n, f) { const t = 1/Math.tan(fov/2), d = n-f;
      return [t/asp,0,0,0, 0,t,0,0, 0,0,(f+n)/d,-1, 0,0,(2*f*n)/d,0]; },
    translate(x,y,z){ const m=M.ident(); m[12]=x; m[13]=y; m[14]=z; return m; },
    rotX(a){ const c=Math.cos(a),s=Math.sin(a); return [1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,0,1]; },
    rotY(a){ const c=Math.cos(a),s=Math.sin(a); return [c,0,-s,0, 0,1,0,0, s,0,c,0, 0,0,0,1]; },
  };

  function torusKnot(radius, tube, tubular, radial, p, q) {
    const pos = [], nor = [], tri = [];
    const cur = (u) => { const qp = q/p*u, cs = Math.cos(qp);
      return [radius*(2+cs)*0.5*Math.cos(u), radius*(2+cs)*0.5*Math.sin(u), radius*Math.sin(qp)*0.5]; };
    const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
    const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
    const norm=(a)=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l];};
    for (let i = 0; i <= tubular; i++) {
      const u = i/tubular*p*Math.PI*2, P1 = cur(u), P2 = cur(u+0.01);
      const T = norm(sub(P2,P1)); let N = norm(add(P2,P1)); const B = norm(cross(T,N)); N = norm(cross(B,T));
      for (let j = 0; j <= radial; j++) {
        const v = j/radial*Math.PI*2, cx = -tube*Math.cos(v), cy = tube*Math.sin(v);
        const nx = cx*N[0]+cy*B[0], ny = cx*N[1]+cy*B[1], nz = cx*N[2]+cy*B[2];
        pos.push(P1[0]+nx, P1[1]+ny, P1[2]+nz);
        const nn = norm([nx,ny,nz]); nor.push(nn[0],nn[1],nn[2]);
      }
    }
    for (let i = 0; i < tubular; i++) for (let j = 0; j < radial; j++) {
      const a=(radial+1)*i+j, b=(radial+1)*(i+1)+j, c=(radial+1)*(i+1)+j+1, d=(radial+1)*i+j+1;
      tri.push(a,b, b,c, c,a, a,d);   // edges → wireframe
    }
    return { pos: new Float32Array(pos), nor: new Float32Array(nor), idx: new Uint16Array(tri) };
  }

  const vs = `
    attribute vec3 aPos, aNor;
    uniform mat4 uProj, uModel, uRot; uniform float uTime, uGlitch;
    varying float vFace;
    void main() {
      vec3 p = aPos;
      float g = step(0.86, fract(sin(floor(p.y*6.0)+uTime*3.7)*43758.5)); // glitch band
      p += aNor * g * 0.16 * sin(uTime*40.0) * uGlitch;
      vec4 world = uModel * vec4(p, 1.0);
      vFace = normalize(mat3(uRot) * aNor).z;
      gl_Position = uProj * world;
    }`;
  const fs = `
    precision mediump float;
    varying float vFace; uniform vec3 uColor;
    void main() {
      float d = 0.45 + 0.55 * (vFace * 0.5 + 0.5);   // depth fade
      gl_FragColor = vec4(uColor * d, 0.9);
    }`;

  function sh(t, src){ const s=gl.createShader(t); gl.shaderSource(s,src); gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(s)); return s; }
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(prog); gl.useProgram(prog);

  const geo = torusKnot(1.0, 0.34, 130, 16, 2, 3);
  function buf(data, attr, size){ const b=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,b);
    gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW); const l=gl.getAttribLocation(prog,attr);
    gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l,size,gl.FLOAT,false,0,0); }
  buf(geo.pos,'aPos',3); buf(geo.nor,'aNor',3);
  const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, geo.idx, gl.STATIC_DRAW);

  const uProj=gl.getUniformLocation(prog,'uProj'), uModel=gl.getUniformLocation(prog,'uModel'),
        uRot=gl.getUniformLocation(prog,'uRot'), uColor=gl.getUniformLocation(prog,'uColor'),
        uTime=gl.getUniformLocation(prog,'uTime'), uGlitch=gl.getUniformLocation(prog,'uGlitch');
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE);   // additive glow

  let color = [0.18, 0.89, 0.84];
  let glitch = 1.0;
  let mx=0, my=0, tmx=0, tmy=0;

  function resize(){ const dpr=Math.min(devicePixelRatio||1,2), w=canvas.clientWidth, h=canvas.clientHeight;
    canvas.width=w*dpr; canvas.height=h*dpr; gl.viewport(0,0,canvas.width,canvas.height);
    gl.uniformMatrix4fv(uProj,false,M.persp(0.9, w/h||1, 0.1, 100)); }
  new ResizeObserver(resize).observe(canvas); resize();

  if (!reduce) addEventListener('pointermove', (e)=>{ tmx=(e.clientX/innerWidth-0.5)*2; tmy=(e.clientY/innerHeight-0.5)*2; });

  let t = 0;
  function frame(){
    t += reduce ? 0 : 0.006;
    mx += (tmx-mx)*0.06; my += (tmy-my)*0.06;
    gl.clear(gl.COLOR_BUFFER_BIT);
    const rot = M.mul(M.rotY(t + mx*0.7), M.rotX(t*0.6 + my*0.5));
    gl.uniformMatrix4fv(uModel, false, M.mul(M.translate(0,0,-4.3), rot));
    gl.uniformMatrix4fv(uRot, false, rot);
    gl.uniform3fv(uColor, color); gl.uniform1f(uTime, t); gl.uniform1f(uGlitch, glitch);
    gl.drawElements(gl.LINES, geo.idx.length, gl.UNSIGNED_SHORT, 0);
    requestAnimationFrame(frame);
  }
  frame();
  window.HeroGL = {
    setColor: (rgb) => { color = rgb; },
    setGlitch: (on) => { glitch = on ? 1.0 : 0.0; },
  };
})();
