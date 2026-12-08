import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { test } from 'node:test';
import { chromium } from 'playwright-core';

const url = process.env.ORBIT_TEST_URL || 'http://127.0.0.1:4185/';
const captureDir = process.env.ORBIT_CAPTURE_DIR || 'evidence/orbit';
const sizes = [[1914,900],[1920,1080],[1440,900],[1366,768],[768,1024],[390,844]].filter(([width,height])=>!process.env.ORBIT_TEST_SIZE||process.env.ORBIT_TEST_SIZE===width+'x'+height);
const chrome = process.env.ORBIT_CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';

async function serverReady() {
  for(let i=0;i<60;i++){
    try { if((await fetch(url)).ok) return; } catch {}
    await new Promise(resolve=>setTimeout(resolve,125));
  }
  throw new Error('ORBIT preview did not respond.');
}
async function makeRecording(context, frames) {
  if(frames.length<8) return;
  const encoder = await context.newPage();
  const payload = await encoder.evaluate(async (samples) => {
    const canvas = document.createElement('canvas');
    const images = await Promise.all(samples.map(async sample => {
      const image = new Image();
      image.src = 'data:image/jpeg;base64,'+sample.data;
      await image.decode();
      return image;
    }));
    canvas.width=images[0].naturalWidth;canvas.height=images[0].naturalHeight;
    document.body.append(canvas);
    const context=canvas.getContext('2d');
    const destination=canvas.captureStream(30);
    const recorder=new MediaRecorder(destination,{mimeType:'video/webm;codecs=vp8',videoBitsPerSecond:2_000_000});
    const chunks=[];
    recorder.ondataavailable=event=>{if(event.data.size)chunks.push(event.data);};
    const done=new Promise(resolve=>{recorder.onstop=resolve;});
    context.drawImage(images[0],0,0);
    recorder.start();
    for(let i=0;i<images.length;i++){
      context.drawImage(images[i],0,0);
      const interval=i+1<samples.length?(samples[i+1].time-samples[i].time)*1000:200;
      await new Promise(resolve=>setTimeout(resolve,Math.max(30,Math.min(190,interval))));
    }
    recorder.stop();
    await done;
    return await new Promise(resolve=>{
      const reader=new FileReader();
      reader.onload=()=>resolve(reader.result.split(',')[1]);
      reader.readAsDataURL(new Blob(chunks,{type:'video/webm'}));
    });
  },frames);
  await writeFile(captureDir+'/swipe.webm',Buffer.from(payload,'base64'));
  await encoder.close();
}
test('ORBIT in six viewport sizes and reduced motion', { timeout:360_000 }, async t => {
  const server=process.env.ORBIT_TEST_URL?null:spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--port','4185','--configLoader','runner'],{stdio:'inherit'});
  if(server)t.after(()=>server.kill());
  await serverReady();
  const browser=await chromium.launch({
    executablePath:existsSync(chrome)?chrome:undefined,
    headless:true,
    args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-gpu-sandbox'],
  });
  t.after(()=>browser.close());
  await mkdir(captureDir,{recursive:true});

  for(const [width,height] of sizes){
    await t.test(width+'×'+height,async()=>{
      const context=await browser.newContext({viewport:{width,height},hasTouch:width<480,isMobile:width<480});
      try {
        const page=await context.newPage();
        const errors=[];
        page.on('pageerror',error=>errors.push(error.message));
        page.on('console',message=>{if(message.type()==='error')errors.push(message.text()+' '+(message.location().url||''));});
        await page.goto(url,{waitUntil:'networkidle'});
        const heading=page.getByRole('heading',{level:1});
        const stage=page.locator('.stage');
        await heading.waitFor();
        assert.equal(await heading.getAttribute('aria-label'),'The Quiet Signal');
        const auto=page.getByRole('button',{name:'Auto browse'});
        assert.equal(await auto.getAttribute('aria-pressed'),'true');
        await auto.press('Space');
        assert.equal(await auto.getAttribute('aria-pressed'),'false');
        if (await heading.getAttribute('aria-label') !== 'The Quiet Signal') {
          await stage.press('Home');
          await stage.press('ArrowRight');
          await stage.press('ArrowRight');
        }
        await page.waitForFunction(()=>document.querySelector('.stage').dataset.renderer==='webgl',null,{timeout:25_000});
        await page.locator('canvas[data-settled=true]').waitFor({timeout:25_000});
        await page.waitForFunction(()=>document.querySelector('.stage').dataset.phase==='idle');
        assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth),true);
        await page.screenshot({path:captureDir+'/'+width+'x'+height+'.jpg',type:'jpeg',quality:91});
        const box=await stage.boundingBox();
        const x=box.x+box.width*.57, y=box.y+box.height*.53;
        if (width>=1000) {
          await page.mouse.move(x,y);
          await page.waitForFunction(()=>document.querySelector('.stage').dataset.hover==='yes');
          if (width === 1914) {
            await page.waitForTimeout(320);
            await page.screenshot({path:captureDir+'/outline.jpg',type:'jpeg',quality:91});
          }
        }
        let transport;
        const frames=[];
        if(width===1440){
          transport=await context.newCDPSession(page);
          transport.on('Page.screencastFrame',frame=>{
            void transport.send('Page.screencastFrameAck',{sessionId:frame.sessionId}).catch(()=>{});
            if(frames.length<85)frames.push({data:frame.data,time:frame.metadata.timestamp ?? performance.now()/1000});
          });
          await transport.send('Page.startScreencast',{format:'jpeg',quality:74,maxWidth:960,maxHeight:660,everyNthFrame:1});
        }
        if (width < 480) {
          const touch = await context.newCDPSession(page);
          await touch.send('Input.dispatchTouchEvent', { type:'touchStart', touchPoints:[{x,y}] });
          for(let step=1;step<=9;step++) {
            await touch.send('Input.dispatchTouchEvent', { type:'touchMove', touchPoints:[{x:x-70*step/9,y}] });
          }
          await page.waitForTimeout(140);
          await touch.send('Input.dispatchTouchEvent', { type:'touchEnd', touchPoints:[] });
          await touch.detach();
        } else {
          await page.mouse.move(x,y);
          await page.mouse.down();
          await page.mouse.move(x-box.width*.125,y,{steps:12});
          assert.equal(await stage.getAttribute('data-phase'),'drag');
          if (width === 1914) await page.screenshot({path:captureDir+'/mid-drag.jpg',type:'jpeg',quality:91});
          await page.waitForTimeout(130);
          await page.mouse.up();
        }
        await page.waitForFunction(()=>document.querySelector('.stage').dataset.phase==='idle',null,{timeout:5000});
        assert.equal(await heading.getAttribute('aria-label'),'Hollow Season');
        if(transport){
          await page.waitForTimeout(850);
          await transport.send('Page.stopScreencast');
          await makeRecording(context,frames);
        }
        if(width===1440){
          await page.waitForTimeout(850);
          await page.mouse.click(box.x+box.width*.87,box.y+box.height*.36);
          await page.waitForFunction(()=>document.querySelector('.orbit').dataset.selected==='4',null,{timeout:5000});
          await stage.press('ArrowLeft');
          await stage.press('ArrowLeft');
          assert.equal(await heading.getAttribute('aria-label'),'The Quiet Signal');
        }
        await stage.press('End');
        assert.equal(await heading.getAttribute('aria-label'),'A House of Tide');
        await stage.press('ArrowRight');
        assert.equal(await heading.getAttribute('aria-label'),'Glass Meridian');
        await stage.press('ArrowLeft');
        assert.equal(await heading.getAttribute('aria-label'),'A House of Tide');
        if (width === 1914) {
          await auto.click();
          await page.waitForFunction(()=>document.querySelector('.orbit').dataset.selected==='0',null,{timeout:8000});
          assert.equal(await auto.getAttribute('aria-pressed'),'true');
        }
        await page.getByRole('button',{name:'Film index'}).click();
        await page.getByRole('button',{name:/Low Sun/}).click();
        assert.equal(await heading.getAttribute('aria-label'),'Low Sun');
        await page.getByRole('button',{name:'Film notes'}).click();
        const notes=page.getByRole('dialog',{name:'Low Sun'});
        assert.ok(await notes.isVisible());
        await notes.getByRole('button',{name:'Close film notes'}).click();
        assert.deepEqual(errors,[]);
      } finally { await context.close(); }
    });
  }
  const page = await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
  await page.goto(url);
  await page.waitForFunction(()=>document.querySelector('.stage').dataset.renderer==='flat');
  assert.ok(await page.getByRole('button',{name:'Auto browse'}).isDisabled());
  await page.getByRole('button',{name:'Next film'}).click();
  assert.equal(await page.getByRole('heading',{level:1}).getAttribute('aria-label'),'Hollow Season');
  await page.close();
});
