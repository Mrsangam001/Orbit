import { discs, imageUrl } from './catalogue.mjs';
import { wrap, clamp, nearestSlot } from './physics.mjs';

function mountGallery(root) {
  const find = (selector) => root.querySelector(selector);
  const area = find('[data-stage-area]');
  const stage = find('[data-stage]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const flip = find('[data-flip]');
  const cycle = find('[data-cycle]');
  const index = find('[data-index]');
  const drawer = find('[data-index-dialog]');
  const replay = document.querySelector('[data-replay]');
  const status = find('[data-status]');
  let slot = 0;
  let showingBack = false;
  let renderer;
  let rendererVersion = 0;
  let gesture;
  const cue = find('[data-disc-cue]');
  let wheelTimer, wheelPosition;
  let entered = false;
  let cycleTimer;
  cycle.addEventListener('click',()=>{
    if(cycleTimer) {
      clearInterval(cycleTimer);
      cycleTimer = undefined;
    } else {
      cycleTimer = setInterval(()=>{
        if(document.hidden || drawer.open || root.dataset.opening !== undefined || gesture || wheelPosition!==undefined ||
          area===document.activeElement || !cue.hidden) return;
        select(slot+1);
      },3500);
    }
    cycle.setAttribute('aria-pressed',String(Boolean(cycleTimer)));
  });
  function hideCue() {
    cue.hidden = true;
    delete area.dataset.overDisc;
    area.querySelector('.flat-disc[data-pointed]')?.removeAttribute('data-pointed');
    renderer?.highlight(undefined);
  }
  function showCue(event, box) {
    const index = pickDisc(event.clientX,event.clientY);
    if (index === undefined) return hideCue();
    const hovered = discs[wrap(index,discs.length)];
    const text = hovered.title;
    if(cue.textContent!==text) cue.textContent = text;
    cue.hidden = false;
    area.dataset.overDisc = 'true';
    cue.style.left = clamp(event.clientX-box.left,100,box.width-100)+'px';
    cue.style.top = clamp(event.clientY-box.top-20,25,box.height-5)+'px';
    if (stage.dataset.renderer !== 'webgl') {
      area.querySelector('.flat-disc[data-pointed]')?.removeAttribute('data-pointed');
      area.querySelector('[data-offset="' + (index - slot) + '"]')?.setAttribute('data-pointed', '');
    }
    renderer?.highlight(index);
  }

  async function configureScene() {
    const version = ++rendererVersion;
    renderer?.dispose();
    renderer = undefined;
    stage.dataset.renderer = 'flat';
    replay.hidden = true;
    if (reduced.matches) return;
    try {
      const { createStage } = await import('./stage.mjs');
      if (version !== rendererVersion) return;
      renderer = createStage(find('canvas'), discs, slot, (active) => {
        stage.dataset.renderer = active ? 'webgl' : 'flat';
      }, running => {
        if (running) root.dataset.opening = '';
        else delete root.dataset.opening;
      }, !entered);
      replay.hidden = !renderer;
      entered = Boolean(renderer);
      renderer?.flip(showingBack);
    } catch {
      stage.dataset.renderer = 'flat';
    }
  }
  function setFace(back) {
    showingBack = back;
    stage.dataset.flipped = String(back);
    flip.setAttribute('aria-pressed', String(back));
    find('[data-face]').textContent = back ? 'Reverse' : 'Front';
    renderer?.flip(back);
  }
  function updateDiscs() {
    for (const item of area.querySelectorAll('[data-offset]')) {
      const disc = discs[wrap(slot + Number(item.dataset.offset), discs.length)];
      item.querySelector('img').src = imageUrl(disc);
      item.querySelector('b').textContent = disc.title;
      item.style.setProperty('--stock', disc.color);
      item.style.setProperty('--label-ink', disc.labelInk);
    }
  }
  function select(next, release = 0) {
    clearTimeout(wheelTimer);
    wheelPosition = undefined;
    hideCue();
    stage.style.removeProperty('--drag');
    renderer?.skipOpening();
    renderer?.moveTo(next, false, release);
    if (next === slot) return;
    slot = next;
    const index = wrap(slot, discs.length);
    refreshIndex(index);
    setFace(false);
    find('[data-current]').textContent = String(index + 1).padStart(2, '0');
    updateDiscs();
    status.textContent = discs[index].title + ' of ' + discs.length;
  }

  function pickDisc(x,y) {
    if (renderer && stage.dataset.renderer === 'webgl') return renderer.pick(x,y);
    const discs = [...area.querySelectorAll('[data-offset]')].reverse();
    for (const disc of discs) {
      const box = disc.getBoundingClientRect();
      const nx = (x-box.left-box.width/2)/(box.width*.47);
      const ny = (y-box.top-box.height/2)/(box.height*.47);
      if (nx*nx+ny*ny<=1) return slot+Number(disc.dataset.offset);
    }
    return undefined;
  }

  function refreshIndex(current) {
    for (const choice of drawer.querySelectorAll('[data-pick]')) {
      if (Number(choice.dataset.pick) === current) choice.setAttribute('aria-current', 'true');
      else choice.removeAttribute('aria-current');
    }
  }

  replay.addEventListener('click', () => {
    hideCue();
    setFace(false);
    renderer?.replay();
  });
  index.addEventListener('click', () => {
    renderer?.skipOpening();
    refreshIndex(wrap(slot, discs.length));
    drawer.showModal();
    drawer.querySelector('[aria-current="true"]')?.focus();
  });
  find('[data-index-close]').addEventListener('click', () => drawer.close());
  drawer.addEventListener('click', event => {
    const choice = event.target.closest('[data-pick]');
    if (!choice) return;
    select(nearestSlot(Number(choice.dataset.pick), slot, discs.length));
    drawer.close();
  });
  find('[data-prev]').addEventListener('click', () => select(slot - 1));
  find('[data-next]').addEventListener('click', () => select(slot + 1));
  flip.addEventListener('click', () => setFace(!showingBack));
  area.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    switch (event.key) {
      case 'ArrowRight': select(slot + 1); break;
      case 'ArrowLeft': select(slot - 1); break;
      case 'Home': select(slot - wrap(slot, discs.length)); break;
      case 'End': select(slot + discs.length - 1 - wrap(slot, discs.length)); break;
      case ' ':
      case 'Enter': renderer?.skipOpening(); setFace(!showingBack); break;
      default: return;
    }
    event.preventDefault();
  });
  area.addEventListener('dragstart', (event) => event.preventDefault());
  area.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || !event.isPrimary || gesture) return;
    renderer?.skipOpening();
    clearTimeout(wheelTimer);
    wheelPosition = undefined;
    hideCue();
    gesture = { id:event.pointerId, x:event.clientX, y:event.clientY, base:renderer?.position() ?? slot,
      lastX:event.clientX, lastTime:event.timeStamp, speed:0, horizontal:false, vertical:false };
    try { area.setPointerCapture(event.pointerId); } catch {}
  });
  area.addEventListener('pointermove', (event) => {
    const box = area.getBoundingClientRect();
    if (!gesture) {
      if (event.pointerType === 'mouse') {
        renderer?.tilt((event.clientX-box.left)/box.width*2-1,(event.clientY-box.top)/box.height*2-1);
        showCue(event,box);
      }
      return;
    }
    if (event.pointerId !== gesture.id || gesture.vertical) return;
    const dx = event.clientX - gesture.x, dy = event.clientY - gesture.y;
    if (!gesture.horizontal && Math.max(Math.abs(dx), Math.abs(dy)) > 8) {
      gesture.horizontal = Math.abs(dx) >= Math.abs(dy);
      gesture.vertical = !gesture.horizontal;
    }
    if (!gesture.horizontal) return;
    const elapsed=event.timeStamp-gesture.lastTime;
    if(elapsed>=8){
      const speed=(gesture.lastX-event.clientX)/elapsed;
      gesture.speed=gesture.speed*.35+speed*.65;
      gesture.lastX=event.clientX;
      gesture.lastTime=event.timeStamp;
    }
    renderer?.moveTo(gesture.base - dx/dragWidth(box), true);
    stage.style.setProperty('--drag', dx * .68 + 'px');
    area.dataset.dragging = 'true';
  });
  function dragWidth(box) { return Math.min(box.width*.64,box.height*.75); }
  function finish(event, cancelled) {
    if (!gesture || gesture.id !== event.pointerId) return;
    const active = gesture;
    gesture = undefined;
    delete area.dataset.dragging;
    if (area.hasPointerCapture(event.pointerId)) area.releasePointerCapture(event.pointerId);
    const dx = event.clientX - active.x;
    const box = area.getBoundingClientRect();
    if (!cancelled && active.horizontal && Math.abs(dx) > Math.min(55,box.width*.10)) {
      const run = -dx/dragWidth(box);
      const speed = event.timeStamp-active.lastTime<110 ? active.speed : 0;
      const glide = Math.abs(run)>.42 ? clamp(speed*145/dragWidth(box),-2.1,2.1) : 0;
      const advance = Math.sign(run)*Math.max(1,Math.min(4,Math.round(Math.abs(run+glide))));
      select(slot+advance,clamp(speed*1000/dragWidth(box),-8,8));
    } else {
      select(slot);
      if (!cancelled && !active.horizontal && !active.vertical && Math.abs(dx) < 7) {
        const selected = pickDisc(event.clientX, event.clientY);
        if (selected === slot) setFace(!showingBack);
        else if (selected !== undefined) select(selected);
      }
    }
  }
  area.addEventListener('pointerup', (event) => finish(event,false));
  area.addEventListener('pointercancel', (event) => finish(event,true));
  area.addEventListener('lostpointercapture', (event) => finish(event,true));
  area.addEventListener('pointerleave', () => { renderer?.tilt(0,0); hideCue(); });
  area.addEventListener('wheel', (event) => {
    if (event.ctrlKey) return;
    const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY);
    const canUseVertical = document.documentElement.scrollHeight <= window.innerHeight + 1;
    if (!horizontal && !event.shiftKey && !canUseVertical) return;
    const delta = horizontal ? event.deltaX : event.deltaY;
    if (!delta) return;
    event.preventDefault();
    renderer?.skipOpening();
    const box = area.getBoundingClientRect();
    const pixels = delta*(event.deltaMode===1 ? 16 : event.deltaMode===2 ? box.width : 1);
    wheelPosition = (wheelPosition ?? renderer?.position() ?? slot)+pixels/dragWidth(box);
    renderer?.moveTo(wheelPosition,true);
    stage.style.setProperty('--drag', (slot-wheelPosition)*dragWidth(box)*.68+'px');
    hideCue();
    clearTimeout(wheelTimer);
    wheelTimer=setTimeout(()=>{
      const distance=wheelPosition-slot;
      const destination=slot+(Math.abs(distance)<.12 ? 0 : Math.sign(distance)*Math.max(1,Math.round(Math.abs(distance))));
      select(destination);
    },105);
  }, {passive:false});
  for (const control of [find('[data-arrows]'), flip, cycle, index]) control.hidden = false;
  setFace(false);
  reduced.addEventListener('change', configureScene);
  void configureScene();
}

const gallery = document.querySelector('[data-gallery]');
if (gallery) mountGallery(gallery);
