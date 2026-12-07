const {chromium}=require('playwright'),fs=require('fs'),path=require('node:path');
const {startStaticServer}=require('./static-server.cjs');
const artifacts=path.join(__dirname,'artifacts');fs.mkdirSync(artifacts,{recursive:true});
(async()=>{
 const local=process.env.SITE_URL?null:await startStaticServer(path.join(__dirname,'..'));
 let browser;
 try {
 browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:1440,height:1050}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(process.env.SITE_URL||local.url,{waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);const log=[];
 function assert(value,name){log.push({name,ok:!!value});if(!value)console.error('FAIL',name);}
 assert(await page.evaluate(()=>fpPlayback.index===1&&document.getElementById('fpExactAnswer').hidden),'Default first step, answer hidden');
 assert(await page.locator('#fpFxKb').isHidden(),'Keyboard collapsed');
 const tests=await page.evaluate(()=>{const out=[];for(const[fx,a,expected]of [['x^2','2','4'],['x^3','1','3'],['x^2+3*x','2','7'],['0.1*x^2','1/3','1/15'],['sin(x)','pi/6','sqrt(3)/2'],['sin(x^2)','2','4*cos(4)'],['exp(sin(x))','1','exp(sin(1))*cos(1)'],['x^2*cos(x)','2','4*cos(2)-4*sin(2)'],['ln(x^2+1)','2','4/5'],['cbrt(x)','8','1/12'],['tan(x)','pi/4','2'],['log(x)','10','1/(10*log(10))']]){document.getElementById('fpFxInput').value=fx;document.getElementById('fpAtInput').value=a;runFirstPrinciples();const proof=fpCurrentProof;setFpStep(proof.rows.length);out.push({fx,a,correct:FPExact.exact(`(${proof.result})-(${expected})`)==='0',xResidue:proof.rows.some(r=>/\bx\b/.test(r.rhs)),errors:document.querySelectorAll('#fpSteps .katex-error').length,result:proof.result,steps:proof.rows.length});}return out;});
 tests.forEach(r=>assert(r.correct&&!r.xResidue&&!r.errors,'Exact FP '+r.fx+' at '+r.a));
 await page.evaluate(()=>{document.getElementById('fpFxInput').value='x^2';document.getElementById('fpAtInput').value='2';runFirstPrinciples();fpPlayback.delay=50;});
 await page.click('#fpPlay');await page.waitForTimeout(130);await page.click('#fpPlay');const stopped=await page.evaluate(()=>fpPlayback.index);await page.waitForTimeout(160);assert(await page.evaluate(i=>fpPlayback.index===i,stopped),'Pause stops reveal');
 await page.click('#fpReplay');assert(await page.evaluate(()=>fpPlayback.index===1&&document.getElementById('fpExactAnswer').hidden),'Restart hides answer');
 await page.click('#fpNext');assert(await page.evaluate(()=>fpPlayback.index===2),'Next reveals one step');await page.click('#fpPrev');assert(await page.evaluate(()=>fpPlayback.index===1),'Previous step works');
 await page.click('#fpAll');assert(await page.evaluate(()=>!document.getElementById('fpExactAnswer').hidden),'Manual show-all works');
 await page.evaluate(()=>{document.getElementById('hSlider').value='0';drawFpGraph();});assert(await page.evaluate(()=>document.getElementById('hValDisplay').textContent==='0'&&!document.getElementById('fpSecantInfo').innerText.includes('undefined')),'h=0 tangent, no zero division');
 const algebra=await page.evaluate(()=>{const r=analyzeCurve('x^3-3*x',-3,3,null),s=analyzeCurve('x^3-x',-3,3,null),t=buildTangent('sin(x)',safeDerivative('sin(x)'),'2');return {r:r.criticalPoints,s:s.criticalPoints,t,ln:safeDerivative('ln(x^2+1)'),lnValue:evalAt(safeDerivative('ln(x^2+1)'),2)};});
 assert(algebra.r.length===2&&algebra.r.every(p=>p.exact),'Exact cubic stationary points');assert(algebra.s.every(p=>p.exact&&p.xTex.includes('sqrt')),'Exact radical stationary points');assert(algebra.t.mTex.includes('cos')&&algebra.t.mTex.includes('2'),'Exact tangent cos(2)');assert(Math.abs(algebra.lnValue-.8)<1e-10,'Natural log evaluation/derivative consistent');
 await page.click('[data-tab="areav"]');
 const av=await page.evaluate(()=>{const out=[];for(const[fx,gx,a,b,mode,axis]of [['x^2','0',0,1,'area',0],['x^2','x',0,1,'area',0],['x','0',-1,1,'area',0],['x','0',0,1,'volx',0],['x','0',0,1,'voly',0],['x','0',0,1,'volx',1],['sin(x^2)','0',0,1,'area',0]]){buildAvResult({fxRaw:fx,gxRaw:gx,a,b,mode,axis});out.push({fx,gx,mode,axis,text:document.getElementById('avResultBody').innerText,tex:[...document.querySelectorAll('#avResultBody annotation')].map(n=>n.textContent),error:!!document.querySelector('#avResultBody .error-box')});}return out;});
 assert(av[0].tex.at(-1)==='A=\\frac{1}{3}','Exact area 1/3');assert(av[1].tex.at(-1)==='A=\\frac{1}{6}','Crossing order area positive 1/6');assert(av[2].tex.at(-1)==='A=1','Split at crossing x=0');assert(av[3].tex.at(-1).includes('pi')&&!av[3].error,'Exact volume pi/3');assert(av[4].tex.at(-1).includes('pi')&&!av[4].error,'Exact shell volume');assert(!av[5].error&&av[5].tex.at(-1).includes('pi'),'Off-axis washer region correctly evaluated');assert(av[6].text.includes('估算')&&av[6].tex.at(-1).includes('approx'),'Unsupported integral honestly approximate');
 await page.evaluate(()=>{document.getElementById('avFxInput').value='x';document.getElementById('avGxInput').value='0';document.getElementById('avAInput').value='0';document.getElementById('avBInput').value='1';document.querySelector('[name="avMode"][value="volx"]').checked=true;runAreaVolume();});assert(await page.evaluate(()=>!!threeSolid&&threeSolid.geometry.attributes.position.count===2*101*65),'Consistent 3D grid with both surfaces');
 await page.click('[data-tab="reference"]');
 const curriculum=await page.evaluate(()=>{const out=[];for(const topic of M2_TOPICS){selectM2(topic.id);m2Step=topic.steps.length;document.getElementById('m2Hub').querySelector('.m2-worked .btn-primary').click();const input=document.querySelector('.m2-practice input');input.value=topic.answer;document.querySelector('.m2-practice .btn-primary').click();out.push({id:topic.id,errors:document.querySelectorAll('#m2Hub .katex-error').length,feedback:document.querySelector('.m2-feedback').textContent});}return out;});curriculum.forEach(t=>assert(!t.errors&&t.feedback.startsWith('正確'),'M2 formula rendering and practice '+t.id));
 await page.screenshot({path:path.join(artifacts,'m2-reference-desktop.png'),fullPage:true});
 await page.click('[data-tab="ai"]');await page.fill('#aiInput','Find dy/dx if x^2 + y^2 = 25.');await page.click('#aiSolveBtn');await page.waitForTimeout(100);assert(await page.locator('#aiResult').innerText().then(t=>!t.includes('error')&&t.includes('y')),'Implicit circle solution');
 await page.click('#langToggle');assert(await page.locator('[data-tab="firstprinciples"]').innerText().then(s=>s.includes('First Principles')),'English translation');assert(await page.evaluate(()=>![...document.querySelectorAll('[data-i18n]')].some(n=>n.textContent===n.dataset.i18n)),'No raw translation keys');
 await page.click('#langToggle');await page.click('[data-tab="firstprinciples"]');await page.evaluate(()=>{document.getElementById('fpFxInput').value='x^2';document.getElementById('fpAtInput').value='2';runFirstPrinciples();setFpStep(fpCurrentProof.rows.length);});
 await page.screenshot({path:path.join(artifacts,'first-principles-desktop.png'),fullPage:true});
 await page.setViewportSize({width:390,height:844});await page.screenshot({path:path.join(artifacts,'first-principles-mobile.png'),fullPage:true});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Mobile no horizontal body overflow');
 await page.evaluate(()=>{document.getElementById('fpFxInput').value='exp(sin(x))';document.getElementById('fpAtInput').value='1';runFirstPrinciples();setFpStep(fpCurrentProof.rows.length);});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Mobile composite proof contains overflow');
 await page.screenshot({path:path.join(artifacts,'composite-mobile.png'),fullPage:true});
 assert(errors.length===0,'No uncaught browser errors');
 fs.writeFileSync(path.join(artifacts,'test-results.json'),JSON.stringify({log,tests,algebra,av,curriculum,errors},null,2));console.log(JSON.stringify({passed:log.filter(x=>x.ok).length,total:log.length,failures:log.filter(x=>!x.ok),errors,av},null,2));process.exitCode=log.some(x=>!x.ok)?1:0;
 } finally {
  if(browser) await browser.close();
  if(local) await new Promise(resolve=>local.server.close(resolve));
 }
})().catch(e=>{console.error(e);process.exitCode=1;});
