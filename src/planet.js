// Ray intersections in planet coordinates. The ring plane and moons share the same depth buffer.
(() => {
  const canvas = document.getElementById("planet");
  const gl = canvas.getContext("webgl", {
    alpha: true,
    premultipliedAlpha: false,
    antialias: false,
  });
  if (!gl) return;
  const fragment = `
precision highp float;
uniform vec2 res;
uniform vec3 view;
uniform sampler2D tex;
mat2 rot(float t){float c=cos(t),s=sin(t);return mat2(c,s,-s,c);}
float noise(vec2 p){return texture2D(tex,p/256.).r;}
float belt(float d){
 float a=smoothstep(1.21,1.38,d)*(1.-smoothstep(1.91,2.09,d));
 a*=1.-.93*smoothstep(1.64,1.66,d)*(1.-smoothstep(1.693,1.71,d));
 a*=1.-.85*smoothstep(1.91,1.925,d)*(1.-smoothstep(1.94,1.95,d));
 return a*(.45+.28*noise(vec2(d*285.,5.))+.23*noise(vec2(d*59.,2.))+.06*cos(580.*d));
}
void main(){
 vec2 uv=(gl_FragCoord.xy-.5*res)/min(res.x/4.4,res.y/2.76);
 uv=rot(-view.y)*uv;
 vec3 rd=normalize(vec3(uv,-6.)),ro=vec3(0.,0.,6.);
 vec3 sun=normalize(vec3(-.92,.43,.25));
 vec3 plane=normalize(vec3(0.,1.,view.z));
 vec3 col=vec3(0.);
 float alpha=0.,depth=50.;
 float b=dot(rd,ro),h=b*b-35.;
 float dist=length(cross(rd,ro));
 float rim=max(0.,dot(normalize(vec3(uv,.001)),sun));
 if(h>0.){
  depth=-b-sqrt(h);
  vec3 p=ro+rd*depth;
  vec3 n=normalize(p);
  vec3 q=p;q.yz=rot(-atan(view.z))*q.yz;q.xz=rot(view.x)*q.xz;
  vec2 st=vec2(q.x+q.z*.7,q.y)*14.;
  float swirl=noise(st*.7)+noise(st*2.)*.5+noise(st*6.)*.2+noise(st*17.)*.09;
  float lat=q.y+.037*swirl;
  float storms=.4*noise(vec2(lat*21.,1.))+.34*noise(vec2(lat*95.,3.))+.18*noise(vec2(lat*260.,7.))+.08*noise(vec2(lat*590.,2.));
  vec3 base=mix(vec3(.08,.19,.44),vec3(.49,.82,.94),smoothstep(.21,.67,storms));
  base=mix(base,vec3(.96,.77,.62),smoothstep(.55,.77,storms)*.94);
  float light=max(0.,dot(n,sun));
  float shadow=-dot(plane,p)/dot(plane,sun);
  if(shadow>0.)light*=1.-.85*belt(length(p+shadow*sun));
  col=base*(.046+.99*pow(light,.67));
  col+=vec3(.23,.64,1.)*pow(1.-max(0.,dot(n,-rd)),3.)*(.25+rim);
  col+=vec3(.72,.9,1.)*exp(-abs(dist-1.)*140.)*(.12+rim);
  alpha=1.;
 }else{
  col=vec3(.24,.52,1.);
  alpha=(.12+.8*rim)*exp(-abs(dist-1.)*14.)+.15*rim*exp(-abs(dist-1.)*3.);
 }
 float t=-dot(plane,ro)/dot(plane,rd);
 if(t>0.&&t<depth){
  vec3 p=ro+rd*t;float d=length(p),a=belt(d);
  float shadow=dot(p,sun)<0.?smoothstep(.94,1.08,length(cross(p,sun))):1.;
  vec3 dust=mix(vec3(.48,.72,.95),vec3(1.,.82,.62),smoothstep(1.32,1.85,d))*(.23+.88*shadow);
  float newA=a+alpha*(1.-a);
  col=(dust*a+col*alpha*(1.-a))/max(.001,newA);alpha=newA;
  if(a>.1)depth=t;
 }
 for(int i=0;i<2;i++){
  float f=float(i),angle=view.x*(1.1+f*.55)+2.47+f*3.25;
  vec3 moon=vec3(cos(angle)*1.69,.39-f*.99,sin(angle)*1.73);
  vec3 delta=ro-moon;
  float rad=.105-.047*f;
  float mb=dot(delta,rd),mh=mb*mb-dot(delta,delta)+rad*rad;
  if(mh>0.&&-mb-sqrt(mh)<depth){
   vec3 mn=normalize(delta+rd*(-mb-sqrt(mh)));
   col=vec3(.96,.84,.72)*(.08+max(0.,dot(mn,sun)))*(.7+.4*noise(mn.xy*5.));alpha=1.;
  }
 }
 gl_FragColor=vec4(col,alpha);
}`;
  const program = gl.createProgram();
  function shader(type, code) {
    const obj = gl.createShader(type);
    gl.shaderSource(obj, code);
    gl.compileShader(obj);
    if (!gl.getShaderParameter(obj, gl.COMPILE_STATUS))
      throw Error(gl.getShaderInfoLog(obj));
    gl.attachShader(program, obj);
  }
  shader(
    gl.VERTEX_SHADER,
    "attribute vec2 xy;void main(){gl_Position=vec4(xy,0.,1.);}",
  );
  shader(gl.FRAGMENT_SHADER, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  const attr = gl.getAttribLocation(program, "xy");
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  gl.vertexAttribPointer(attr, 2, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(attr);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.LUMINANCE,
    256,
    256,
    0,
    gl.LUMINANCE,
    gl.UNSIGNED_BYTE,
    crypto.getRandomValues(new Uint8Array(65536)),
  );
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  const resolution = gl.getUniformLocation(program, "res"),
    view = gl.getUniformLocation(program, "view");
  let angle = 0,
    tilt = 0.32,
    pitch = 0.29,
    drag = null,
    visible = false,
    timer,
    last = 0;
  let depth = 0;
  function orbitScroll() {
    depth = motionEnabled()
      ? Math.min(1, Math.max(0, scrollY / Math.max(220, canvas.offsetHeight)))
      : 0;
    canvas.style.transform = `translateY(${depth * 28}%) scale(${1 + depth * 0.48})`;
    canvas.style.opacity = 1 - depth ** 2;
    canvas.style.pointerEvents = depth > 0.8 ? "none" : "";
    draw();
  }
  let queued = false;
  addEventListener(
    "scroll",
    () => {
      if (!queued && document.body.classList.contains("home")) {
        queued = true;
        requestAnimationFrame(() => {
          queued = false;
          orbitScroll();
        });
      }
    },
    { passive: true },
  );
  window.orbitScroll = orbitScroll;
  function draw() {
    clearTimeout(timer);
    if (!visible || document.hidden || !canvas.offsetWidth) return;
    const d = Math.min(devicePixelRatio, 1.7, 1000 / canvas.offsetWidth);
    let w = Math.round(canvas.offsetWidth * d),
      h = Math.round(canvas.offsetHeight * d);
    if (w !== canvas.width || h !== canvas.height) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
    const now = performance.now();
    if (motionEnabled() && !drag) angle += Math.min(100, now - last) * 0.00015;
    last = now;
    gl.uniform2f(resolution, w, h);
    gl.uniform3f(
      view,
      angle + depth * 1.9,
      tilt - depth * 0.54,
      pitch + depth * 0.22,
    );
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (motionEnabled() && !drag) timer = setTimeout(draw, 32);
  }
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    drag = [e.clientX, e.clientY, angle, pitch, tilt];
  };
  canvas.onpointermove = (e) => {
    if (!drag) return;
    angle = drag[2] + (e.clientX - drag[0]) * 0.013;
    pitch = Math.min(
      0.67,
      Math.max(0.06, drag[3] + (e.clientY - drag[1]) * 0.004),
    );
    tilt = drag[4] + (e.clientX - drag[0]) * 0.0018;
    draw();
  };
  canvas.onlostpointercapture = () => {
    drag = null;
    draw();
  };
  canvas.onkeydown = (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      angle += e.key === "ArrowLeft" ? -0.35 : 0.35;
      draw();
    }
  };
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    draw();
  }).observe(canvas);
  document.addEventListener("visibilitychange", draw);
  window.addEventListener("resize", draw);
  document.documentElement.classList.add("space");
})();
