const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
for(let i=1;i<=8;i++){await p.goto('about:blank');await p.goto('file://'+__dirname+'/frames.html#'+i);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);await p.screenshot({path:__dirname+'/f'+i+'.jpg',quality:92,type:'jpeg'});}
await b.close();})();
