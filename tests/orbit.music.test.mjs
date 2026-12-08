import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { test } from 'node:test';
import { chromium } from 'playwright-core';

const url = process.env.ORBIT_TEST_URL || 'http://127.0.0.1:4185/';
const chrome = process.env.ORBIT_CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const evidence = 'evidence/orbit-music';
async function ready() {
  for(let attempt=0;attempt<60;attempt++) {
    try { if ((await fetch(url)).ok) return; } catch {}
    await new Promise(resolve=>setTimeout(resolve,125));
  }
  throw new Error('ORBIT preview did not respond.');
}

test('ORBIT loops the carousel, plays tracks from the library, and saves settings', { timeout:180_000 }, async t=>{
  if (!process.env.ORBIT_TEST_URL) {
    const server = spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--port','4185','--configLoader','runner'],{stdio:'inherit'});
    t.after(()=>server.kill());
  }
  await ready();
  await mkdir(evidence,{recursive:true});
  const browser = await chromium.launch({
    executablePath:existsSync(chrome)?chrome:undefined, headless:true,
    args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-gpu-sandbox'],
  });
  t.after(()=>browser.close());
  const context = await browser.newContext({viewport:{width:1440,height:900}});
  const page = await context.newPage();
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',message=>{if(message.type()==='error') errors.push(message.text());});
  await page.goto(url);
  await page.locator('canvas[data-settled=true]').waitFor({timeout:30000});
  assert.equal(await page.locator('.stage').getAttribute('data-renderer'),'webgl');
  const root = page.locator('.orbit-music');
  const title = page.getByRole('heading',{level:1});
  assert.equal(await title.getAttribute('aria-label'),'Sindoor Se (From Eetha)');
  assert.equal(await page.getByRole('slider',{name:'Playback position'}).count(),0);
  assert.equal(await root.getAttribute('data-wallpaper'),'photo');
  assert.equal(await page.getByRole('button',{name:'Add music'}).count(),0);
  const stage = page.locator('.stage');
  await stage.press('ArrowLeft');
  await page.waitForFunction(()=>document.querySelector('.orbit-music').dataset.selected==='36');
  assert.equal(await title.getAttribute('aria-label'),'Dard-e-Dil Dard-e-Jigar');
  await stage.press('ArrowRight');
  await page.waitForFunction(()=>document.querySelector('.orbit-music').dataset.selected==='0');
  await page.waitForFunction(()=>document.querySelector('.stage').dataset.phase==='idle');
  let hoveredAt;
  for (const point of [{x:700,y:350},{x:760,y:440},{x:830,y:540},{x:1000,y:300},{x:1170,y:170}]) {
    await page.mouse.move(point.x,point.y);
    if (await page.locator('.stage').getAttribute('data-hover')==='yes') { hoveredAt=point; break; }
  }
  assert.ok(hoveredAt,'moving the pointer over a DVD should activate its outline');
  await page.mouse.move(hoveredAt.x+24,hoveredAt.y+18);
  await page.waitForTimeout(420);
  await page.screenshot({path:evidence+'/hover-outline.jpg',type:'jpeg',quality:90});

  await page.evaluate(() => {
    const root = document.querySelector('.orbit-music');
    const audio = document.querySelector('audio');
    window.orbitIntroTrace = [];
    const observer = new MutationObserver(() => {
      const step = root.dataset.intro;
      if (step) window.orbitIntroTrace.push({ step, at: performance.now(), paused: audio.paused });
    });
    observer.observe(root,{attributes:true,attributeFilter:['data-intro']});
    audio.addEventListener('play',() => {
      window.orbitIntroTrace.push({ step:'play', at:performance.now() });
      observer.disconnect();
    },{once:true});
  });
  await page.mouse.click(hoveredAt.x,hoveredAt.y);
  await page.waitForURL('**/#now-playing');
  await page.getByRole('heading',{name:'Sindoor Se (From Eetha)',exact:true}).waitFor();
  assert.equal(await page.locator('.player-visual').getAttribute('data-renderer'),'webgl');
  await page.waitForFunction(()=>document.querySelector('audio').currentTime>.25);
  const introTrace = await page.evaluate(() => window.orbitIntroTrace);
  assert.deepEqual(introTrace.map(event => event.step),['launch','arrival','play']);
  assert.ok(introTrace[0].paused && introTrace[1].paused);
  assert.ok(introTrace[2].at - introTrace[0].at >= 900);
  const firstTime = await page.locator('audio').evaluate(audio=>audio.currentTime);
  await page.waitForFunction(previous=>document.querySelector('audio').currentTime>previous+.25,firstTime,{timeout:5000});
  await page.getByRole('button',{name:'Next track'}).click();
  await page.getByRole('heading',{name:'Raanjhan',exact:true}).waitFor();
  await page.waitForFunction(()=>document.querySelector('audio').currentSrc.includes('raanjhan-preet-sirohi') && document.querySelector('audio').currentTime>.15);
  await page.locator('audio').evaluate(audio => { audio.currentTime = audio.duration - .15; });
  await page.getByRole('heading',{name:'Madhosh',exact:true}).waitFor();
  await page.waitForFunction(()=>document.querySelector('audio').currentSrc.includes('madhosh') && document.querySelector('audio').currentTime>.15);
  await page.getByRole('button',{name:'Back to discs'}).click();
  await page.waitForFunction(()=>document.querySelector('.orbit-music').dataset.view==='browse');
  assert.equal(await page.locator('audio').evaluate(media=>media.paused),false);
  await page.getByRole('button',{name:'Player',exact:true}).click();
  await page.getByRole('heading',{name:'Madhosh',exact:true}).waitFor();
  await page.getByRole('button',{name:'Pause',exact:true}).click();
  assert.equal(await page.locator('audio').evaluate(media=>media.paused),true);
  await page.screenshot({path:evidence+'/desktop.jpg',type:'jpeg',quality:90});

  await page.getByRole('button',{name:'Library',exact:true}).click();
  const library = page.getByRole('dialog',{name:'Music library'});
  assert.equal(await library.locator('ul li').count(),37);
  assert.equal(await library.getByRole('button',{name:/import/i}).count(),0);
  const stack = library.getByRole('group',{name:/Album case stack/});
  await stack.press('ArrowDown');
  await library.getByRole('heading',{name:'Rafta Rafta',exact:true}).waitFor();
  await library.getByRole('button',{name:'Previous album case'}).click();
  await library.getByRole('heading',{name:'Madhosh',exact:true}).waitFor();
  const search = library.getByRole('searchbox',{name:'Search tracks'});
  await search.fill('raaz 3');
  assert.equal(await library.locator('ul li').count(),2);
  await search.fill('no matching song');
  await library.getByText('No tracks match your search.').waitFor();
  await search.fill('Preet Sirohi');
  await library.getByRole('list',{name:'Tracks'}).getByRole('button',{name:/Raanjhan/}).click();
  await page.waitForFunction(()=>document.querySelector('audio').currentSrc.includes('raanjhan-preet-sirohi') && document.querySelector('audio').currentTime>.15);
  await library.getByRole('button',{name:'Pause selected track'}).click();
  assert.equal(await page.locator('audio').evaluate(media=>media.paused),true);
  await search.fill('');
  await page.screenshot({path:evidence+'/library.jpg',type:'jpeg',quality:90});
  await page.keyboard.press('Escape');
  await library.waitFor({state:'hidden'});

  async function wallpaper() {
    await page.getByRole('button',{name:'Wallpaper',exact:true}).click();
    return page.getByRole('dialog',{name:'Wallpaper',exact:true});
  }
  let settings = await wallpaper();
  await settings.getByLabel('Website wallpaper image').setInputFiles('public/textures/house-of-tide.jpg');
  await settings.getByText('Wallpaper saved on this device.').waitFor();
  const originalBackground = await root.evaluate(el=>el.style.getPropertyValue('--wallpaper-image'));
  assert.match(originalBackground,/blob:/);
  await settings.getByLabel('DVD artwork image').setInputFiles('public/textures/low-sun.jpg');
  await settings.getByText('Disc artwork updated.').waitFor();
  const override = await settings.locator('.artwork-preview img').getAttribute('src');
  assert.match(override,/blob:/);
  assert.ok(!originalBackground.includes(override));
  assert.equal(await root.evaluate(el=>el.style.getPropertyValue('--wallpaper-image')),originalBackground);
  await page.screenshot({path:evidence+'/wallpaper.jpg',type:'jpeg',quality:90});
  await settings.getByRole('button',{name:'Graphite'}).click();
  await settings.getByRole('button',{name:'Paper',exact:true}).click();
  await page.waitForFunction(()=>document.querySelector('.orbit-music').dataset.wallpaper==='paper');
  await settings.getByRole('button',{name:'Saved image',exact:true}).click();
  await page.waitForFunction(()=>document.querySelector('.orbit-music').dataset.wallpaper==='photo');
  await page.reload();
  await page.waitForFunction(()=>document.querySelector('.orbit-music').style.getPropertyValue('--wallpaper-image').includes('blob:'));
  assert.equal(await root.getAttribute('data-theme'),'graphite');
  await page.getByRole('button',{name:'Library',exact:true}).click();
  await library.getByRole('list',{name:'Tracks'}).getByRole('button',{name:/Raanjhan/}).click();
  await library.getByRole('button',{name:'Close music library'}).click();
  settings = await wallpaper();
  assert.match(await settings.locator('.artwork-preview img').getAttribute('src'),/^blob:/);
  await settings.getByRole('button',{name:'Follow disc'}).click();
  await page.waitForFunction(()=>document.querySelector('.orbit-music').style.getPropertyValue('--wallpaper-image').includes(document.querySelector('.artwork-preview img').getAttribute('src')));
  await settings.getByRole('button',{name:'Restore original'}).click();
  await settings.getByText('Original disc art restored.').waitFor();
  assert.doesNotMatch(await settings.locator('.artwork-preview img').getAttribute('src'),/^blob:/);
  assert.deepEqual(errors,[]);
  await context.close();

  const phone = await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  await phone.goto(url);
  assert.equal(await phone.getByRole('button',{name:'Add music'}).count(),0);
  assert.equal(await phone.locator('.stage').getAttribute('data-renderer'),'flat');
  assert.ok(await phone.getByRole('button',{name:'Library',exact:true}).isVisible());
  assert.ok(await phone.getByRole('button',{name:'Wallpaper',exact:true}).isVisible());
  assert.equal(await phone.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  await phone.screenshot({path:evidence+'/phone.jpg',type:'jpeg',quality:90});
  await phone.getByRole('button',{name:'Library',exact:true}).click();
  const phoneLibrary = phone.getByRole('dialog',{name:'Music library'});
  await phoneLibrary.getByRole('searchbox',{name:'Search tracks'}).waitFor();
  assert.equal(await phoneLibrary.evaluate(el=>el.scrollWidth<=el.clientWidth),true);
  await phone.screenshot({path:evidence+'/library-phone.jpg',type:'jpeg',quality:90});
  const mobileStack = await phoneLibrary.getByRole('group',{name:/Album case stack/}).boundingBox();
  const touch = await phone.context().newCDPSession(phone);
  const touchX = Math.floor(mobileStack.x + 48);
  const touchY = Math.floor(mobileStack.y + mobileStack.height * .64);
  await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:touchX,y:touchY}]});
  for (const distance of [18,38,61,89]) {
    await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:touchX,y:touchY-distance}]});
  }
  await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await phoneLibrary.getByRole('heading',{name:'Raanjhan',exact:true}).waitFor();
  await touch.detach();
  await phoneLibrary.getByRole('button',{name:'Close music library'}).click();
  await phone.locator('.stage').press('Enter');
  await phone.getByRole('slider',{name:'Playback position'}).waitFor();
  assert.equal(await phone.locator('.player-visual').getAttribute('data-renderer'),'flat');
  assert.equal(await phone.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  await phone.screenshot({path:evidence+'/player-phone.jpg',type:'jpeg',quality:90,fullPage:true});
  await phone.close();
});
