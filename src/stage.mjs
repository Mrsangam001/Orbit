import { imageUrl } from './catalogue.mjs';
import { clamp, springStep, wrap, openingPose, openingDuration, shelfCenter } from './physics.mjs';

const vertexSource = `
attribute vec3 aVertex;
attribute vec2 aUv;
attribute vec3 aNormal;
uniform vec3 uRotation;
uniform vec3 uOffset;
uniform float uAspect;
uniform float uScale;
varying vec2 vUv;
varying vec3 vNormal;
vec3 rotate(vec3 p) {
  float sx = sin(uRotation.x), cx = cos(uRotation.x);
  float sy = sin(uRotation.y), cy = cos(uRotation.y);
  float sz = sin(uRotation.z), cz = cos(uRotation.z);
  vec3 a = vec3(p.x, p.y * cx - p.z * sx, p.y * sx + p.z * cx);
  vec3 b = vec3(a.x * cy + a.z * sy, a.y, -a.x * sy + a.z * cy);
  return vec3(b.x * cz - b.y * sz, b.x * sz + b.y * cz, b.z);
}
void main() {
  vec3 world = rotate(aVertex) * uScale + uOffset;
  float lens = 1.0 / (1.0 - world.z * 0.26);
  gl_Position = vec4(world.x * lens / uAspect, world.y * lens, -world.z * 0.65, 1.0);
  vUv = aUv;
  vNormal = rotate(aNormal);
}`;

const fragmentSource = `precision mediump float;
uniform sampler2D uPhoto;
uniform float uSide;
uniform float uVisibility;
uniform float uTrace;
varying vec2 vUv;
varying vec3 vNormal;
void main() {
  vec2 p = (vUv - .5) * 2.0;
  float radius = length(p);
  float angle = atan(p.y, p.x);
  vec3 n = normalize(vNormal);
  float sweep = cos(2.0*angle - 3.1*n.x + 0.6);
  float shine = pow(max(0.0,sweep),7.0);
  vec3 spectrum = 0.55 + 0.38*cos(5.0*angle + 5.5*n.x + vec3(0.0,2.1,4.2));
  vec3 metal = mix(vec3(.60,.63,.64),vec3(.96,.96,.91),shine);
  vec3 label = texture2D(uPhoto,vUv).rgb * (.93 + .07*dot(n,normalize(vec3(-.4,.5,1.0))));
  vec3 rear = mix(metal,spectrum, .12+.54*shine);
  vec3 face = uSide < .5 ? label + (.023+.035*shine)*spectrum : rear;
  if (radius > .974 || radius < .224) face = metal;
  if (radius > .983 && radius < .994) face = mix(metal,spectrum,.10);
  if (radius < .202) face = mix(vec3(.61,.63,.65),vec3(.85,.86,.84),.5+.5*cos(angle-.8));
  if (radius < .155 || abs(radius-.215)<.005) face *= .77;
  if (uSide > 1.5) face = metal*.83;
  if (uSide > 2.5) {
    float turn = fract((angle + 1.12) / 6.2831853 + (radius > 1.04 ? .10 : 0.0));
    if (turn > uTrace) discard;
    face = vec3(.025,.023,.025);
  }
  gl_FragColor = vec4(face*uVisibility,1.0);
}`;

function compile(gl, kind, source) {
  const shader = gl.createShader(kind);
  if (!shader) throw new Error('Unable to allocate WebGL shader.');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(message || 'WebGL shader compilation failed.');
  }
  return shader;
}

function createProgram(gl) {
  const vertex = compile(gl, gl.VERTEX_SHADER, vertexSource);
  let fragment;
  let program;
  try {
    fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
    program = gl.createProgram();
    if (!program) throw new Error('Unable to allocate WebGL program.');
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program) || 'WebGL program link failed.');
    }
    return program;
  } catch (error) {
    if (program) gl.deleteProgram(program);
    throw error;
  } finally {
    gl.deleteShader(vertex);
    if (fragment) gl.deleteShader(fragment);
  }
}

const segments = 144;
const faceCount = segments * 6;

function discMesh() {
  const vertices=[];
  function point(i,r,z) {
    const angle=i*2*Math.PI/segments;
    return [Math.cos(angle)*r,Math.sin(angle)*r,z];
  }
  function band(inner,outer,z1,z2,side) {
    for(let i=0;i<segments;i++) {
      const a=point(i,inner,z1), b=point(i,outer,z2);
      const c=point(i+1,outer,z2), d=point(i+1,inner,z1);
      for(const p of [a,b,c,a,c,d]) {
        const n=side===0 ? [0,0,1] : side===1 ? [0,0,-1] : [p[0]/inner,p[1]/inner,0];
        vertices.push(...p,.5+p[0],.5-p[1],...n);
      }
    }
  }
  band(.066,.5,.006,.006,0);
  band(.066,.5,-.006,-.006,1);
  band(.5,.5,.006,-.006,2);
  band(.066,.066,-.006,.006,2);
  band(.514,.516,.004,.004,0);
  band(.528,.5293,.004,.004,0);
  return new Float32Array(vertices);
}

function labelTexture(disc,image) {
  const surface=document.createElement('canvas');
  surface.width=surface.height=768;
  const ink=surface.getContext('2d');
  ink.fillStyle=disc.color;
  ink.fillRect(0,0,768,768);
  if(image) {
    ink.save();
    const offset = (disc.id - 1) % 5;
    const crop = image.naturalWidth * (.82 + offset * .027);
    ink.filter = 'sepia(.20) hue-rotate(' + (offset * 31 - 39) + 'deg) saturate(1.3)';
    ink.drawImage(image, (image.naturalWidth - crop) * .5, (image.naturalHeight - crop) * .35, crop, crop, 0, 0, 768, 768);
    ink.restore();
  }
  const gradient=ink.createLinearGradient(0,160,0,768);
  gradient.addColorStop(0,'#00000008');
  gradient.addColorStop(.65,'#0000000c');
  gradient.addColorStop(1,'#11151c8c');
  ink.fillStyle=gradient;
  ink.fillRect(0,0,768,768);
  const stock = disc.color;
  const type=disc.labelInk || '#303c39';
  ink.save();
  ink.translate(384,145);
  ink.rotate(-.10);
  ink.fillStyle=stock;
  ink.fillRect(-530,-215,1060,283);
  ink.fillStyle=type;
  ink.fillRect(-530,69,1060,3);
  ink.textAlign='center';
  ink.font='bold 14px Consolas, monospace';
  ink.fillText('F I E L D L I G H T',0,-57,380);
  ink.font=((disc.id - 1)%3===0 ? 'bold 84px Arial' : 'italic bold 93px Georgia');
  const uppercase = (disc.id - 1)%4===3;
  ink.fillText(uppercase ? disc.title.toUpperCase() : disc.title,0,41,535);
  ink.restore();
  ink.fillStyle='#fff3d8'; ink.textAlign='center';
  ink.font='bold 11px Consolas, monospace';
  const credit = (disc.title + '   •   FIELDLIGHT   •   ').toUpperCase();
  const count=140;
  ink.font='bold 10px Consolas, monospace';
  for(let i=0;i<count;i++){
    const a=Math.PI*(.08+1.84*i/count);
    ink.save(); ink.translate(384+346*Math.sin(a),384-346*Math.cos(a)); ink.rotate(a);
    ink.fillStyle=(a<.97 || a>5.37) ? type : '#f8eddb';
    ink.fillText(credit[i%credit.length],0,0); ink.restore();
  }
  ink.strokeStyle='#e5e0c266'; ink.lineWidth=1.2;
  ink.beginPath(); ink.arc(384,384,363,0,Math.PI*2); ink.stroke();
  return surface;
}

export function createStage(canvas, collection, initial, setActive, setOpening, entrance = true) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true, depth: true, premultipliedAlpha: false });
  if (!gl) return undefined;

  let program;
  let buffer;
  let slot = initial;
  let target = initial;
  let velocity = 0;
  let flipTarget = 0, flipPosition = 0;
  let openingElapsed = entrance ? 0 : openingDuration;
  let openingPending = entrance;
  let showingOpening = false;
  const outlines = new Map();
  let dragging = false;
  const poses = [];
  let hovered;
  let pointerX = 0, pointerY = 0, tiltX = 0, tiltY = 0;
  let lastTime = 0;
  let frame = 0;
  let visible = true;
  let disposed = false;
  let lost = false;
  let attributes;
  let uniforms;

  const textures = new Map();
  const images = new Map();

  function initialize() {
    program = createProgram(gl);
    buffer = gl.createBuffer();
    if (!buffer) {
      gl.deleteProgram(program);
      throw new Error('Unable to allocate WebGL vertex buffer.');
    }
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, discMesh(), gl.STATIC_DRAW);
    attributes = ['aVertex', 'aUv', 'aNormal'].map((name) => gl.getAttribLocation(program, name));
    attributes.forEach((index, offset) => {
      const parts = [[3, 0], [2, 12], [3, 20]];
      gl.enableVertexAttribArray(index);
      gl.vertexAttribPointer(index, parts[offset][0], gl.FLOAT, false, 32, parts[offset][1]);
    });
    uniforms = Object.fromEntries(['uRotation', 'uOffset', 'uAspect', 'uScale', 'uPhoto', 'uSide', 'uVisibility', 'uTrace'].map((name) =>
      [name, gl.getUniformLocation(program, name)]));
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 0);
    gl.uniform1i(uniforms.uPhoto, 0);
  }

  function request() {
    if (!disposed && !lost && visible && !document.hidden && !frame) frame = requestAnimationFrame(draw);
  }

  function load(disc) {
    if (images.has(disc.id)) return;
    const image = new Image();
    images.set(disc.id, image);
    const changed = () => {
      const previous = textures.get(disc.id);
      if (previous && !lost && !disposed) gl.deleteTexture(previous);
      textures.delete(disc.id);
      request();
    };
    image.addEventListener('load', changed, { once: true });
    image.addEventListener('error', changed, { once: true });
    image.src = imageUrl(disc);
  }

  function textureFor(disc) {
    const loaded = images.get(disc.id);
    const cached = textures.get(disc.id);
    if (cached) return cached;
    const texture = gl.createTexture();
    if (!texture) return null;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE,
      labelTexture(disc, loaded?.complete && loaded.naturalWidth ? loaded : null));
    textures.set(disc.id, texture);
    return texture;
  }

  function finishOpening() {
    openingElapsed = openingDuration;
    openingPending = false;
    if (showingOpening) setOpening(false);
    showingOpening = false;
  }

  function draw(time) {
    frame = 0;
    if (lost || disposed || !visible || document.hidden) return;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;

    const density = Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(1700000 / (width * height)));
    const pixelWidth = Math.round(width * density), pixelHeight = Math.round(height * density);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
      gl.viewport(0, 0, pixelWidth, pixelHeight);
    }

    const delta = lastTime ? (time - lastTime) / 1000 : 1 / 60;
    lastTime = time;
    ({ position: slot, velocity } = springStep(slot, velocity, target, delta, dragging ? 25 : 14));
    const active = Math.round(slot);
    const centerDisc = collection[wrap(active, collection.length)];
    load(centerDisc);
    const centerImage = images.get(centerDisc.id);
    const ready = centerImage.complete;
    if (openingPending && !ready) return;
    if (openingPending && !showingOpening) {
      showingOpening = true;
      setOpening(true);
    }
    if (openingPending) {
      openingElapsed += Math.min(delta * 1000, 48);
      if (openingElapsed >= openingDuration) finishOpening();
    }
    let outlineChanging = false;
    if (hovered !== undefined && !openingPending && !dragging && !outlines.has(hovered)) outlines.set(hovered, 0);
    for (const [index, progress] of outlines) {
      const activeOutline = index === hovered && !openingPending && !dragging;
      const time = Math.min(delta * 1000, 50);
      const next = clamp(progress + (activeOutline ? time / 330 : -time / 180), 0, 1);
      if (next === 0 && !activeOutline) outlines.delete(index);
      else outlines.set(index, next);
      outlineChanging ||= next !== (activeOutline ? 1 : 0);
    }
    const blend = 1 - Math.exp(-10 * clamp(delta, 0, .05));
    tiltX += (pointerX - tiltX) * blend;
    tiltY += (pointerY - tiltY) * blend;
    flipPosition += (flipTarget-flipPosition)*blend;
    const keepDrawing = openingPending || outlineChanging || Math.abs(flipTarget-flipPosition) > .001 || Math.abs(target - slot) > .001 || Math.abs(velocity) > .01 ||
      Math.abs(tiltX - pointerX) > .001 || Math.abs(tiltY - pointerY) > .001;
    if (!keepDrawing) {
      slot = target;
      velocity = 0;
      lastTime = 0;
    }

    const aspect = width / height;
    const scale = Math.min(1.49, aspect * 1.56);
    gl.uniform1f(uniforms.uAspect,aspect);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    poses.length=0;
    const reach = Math.ceil(aspect / scale) + 1;
    for(let i=active-reach;i<=active+reach;i++) {
      const dist=i-slot;
      const opening = openingPending ? openingPose(openingElapsed, i - active) : null;
      if (opening && !opening.visible) continue;
      const disc=collection[wrap(i,collection.length)];
      const focus=Math.max(0,1-Math.abs(dist));
      load(disc);
      const texture=textureFor(disc);
      if(!texture) continue;
      gl.bindTexture(gl.TEXTURE_2D,texture);
      const flipAngle = focus*flipPosition*Math.PI;
      const arrival = opening?.rest ?? 0;
      const flight = arrival * (i === active ? 1.65 : 1.15);
      const spread = Math.tanh(dist * .68);
      const rx = .24 + .13 * spread + tiltY * .085 * focus + arrival * .44;
      const ry = .49 + .19 * spread + tiltX * .12 * focus + flipAngle + arrival * .7;
      const rz = -.25 + .095 * spread - clamp(velocity * .023, -.13, .13) - arrival * .38;
      const z = clamp(dist * .22, -.78, .78) - arrival * .38;
      const lensInverse = 1 - z * .26;
      const lead = dist > 0;
      const center = shelfCenter(dist, aspect);
      const x = 2 * aspect * center.x * lensInverse + arrival * (i === active ? -.16 : .42);
      const y = (1 - 2 * center.y) * lensInverse + flight;
      const size = scale * (1 + (lead ? .17 : .145) * clamp(dist, -2, 2)) * (1 - arrival * .22);
      gl.uniform3f(uniforms.uRotation,rx,ry,rz);
      gl.uniform3f(uniforms.uOffset,x,y,z);
      gl.uniform1f(uniforms.uScale,size);
      // Rotate the plane normal with the same X/Y/Z convention as the vertex shader.
      const nx=Math.sin(ry)*Math.cos(rx), ny=-Math.sin(rx);
      poses.push({index:i,x,y,z,size,nx:nx*Math.cos(rz)-ny*Math.sin(rz),
        ny:nx*Math.sin(rz)+ny*Math.cos(rz),nz:Math.cos(ry)*Math.cos(rx)});
      gl.uniform1f(uniforms.uVisibility,.93+.07*focus);
      for(let side=0;side<3;side++){
        gl.uniform1f(uniforms.uSide,side);
        gl.drawArrays(gl.TRIANGLES,side*faceCount,side===2 ? faceCount*2 : faceCount);
      }
      const outline = outlines.get(i);
      if (outline > 0) {
        gl.uniform1f(uniforms.uTrace, outline);
        gl.uniform1f(uniforms.uSide, 3);
        gl.drawArrays(gl.TRIANGLES, faceCount * 4, faceCount * 2);
      }

    }
    if (ready) setActive(true);
    if (keepDrawing) request();
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    lastTime = 0;
  }

  const resize = new ResizeObserver(request);
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) request();
    else stop();
  });

  function visibilityChanged() {
    if (document.hidden) stop();
    else request();
  }

  function onLost(event) {
    event.preventDefault();
    lost = true;
    finishOpening();
    stop();
    textures.clear();
    setActive(false);
  }

  function onRestored() {
    if (disposed) return;
    try {
      initialize();
      lost = false;
      request();
    } catch {
      setActive(false);
    }
  }

  initialize();
  resize.observe(canvas);
  intersection.observe(canvas);
  document.addEventListener('visibilitychange', visibilityChanged);
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onRestored);
  request();

  return {
    replay() {
      slot = target;
      velocity = 0;
      flipTarget = flipPosition = 0;
      hovered = undefined;
      outlines.clear();
      openingElapsed = 0;
      openingPending = true;
      request();
    },
    skipOpening() { if (openingPending) { finishOpening(); request(); } },
    highlight(index) { if (hovered !== index) { hovered=index; request(); } },
    position() { return slot; },
    moveTo(value, drag = false, releaseVelocity = 0) {
      if (!drag && dragging) velocity = releaseVelocity;
      target = value;
      dragging = drag;
      request();
    },
    pick(clientX,clientY) {
      const box=canvas.getBoundingClientRect();
      const sx=(2*(clientX-box.left)/box.width-1)*box.width/box.height;
      const sy=1-2*(clientY-box.top)/box.height;
      const camera=1/.26;
      let front=Infinity, index;
      for(const p of poses) {
        const denominator=p.nx*sx+p.ny*sy-p.nz*camera;
        if(Math.abs(denominator)<.00001) continue;
        const t=(p.nx*p.x+p.ny*p.y+p.nz*(p.z-camera))/denominator;
        if(t<0 || t>=front) continue;
        const radius=Math.hypot(sx*t-p.x,sy*t-p.y,camera*(1-t)-p.z);
        if(radius<=p.size*.505){front=t;index=p.index;}
      }
      return index;
    },
    flip(showBack) { flipTarget = Number(showBack); request(); },
    tilt(x, y) { pointerX = x; pointerY = y; request(); },
    dispose() {
      disposed = true;
      finishOpening();
      stop();
      resize.disconnect();
      intersection.disconnect();
      document.removeEventListener('visibilitychange', visibilityChanged);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      for (const texture of textures.values()) gl.deleteTexture(texture);
      textures.clear();
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      setActive(false);
    },
  };
}
