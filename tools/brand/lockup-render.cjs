const {chromium}=require('playwright');
const J=[['maxi-lockup.png',1024,1024,'#FFFFFF','#1C1A2E','mark-ink.svg',200],
['maxi-lockup-light.png',1024,1024,'','#FFFFFF','mark-paper.svg',200],
['maxi-lockup-transparent.png',1024,1024,'','#1C1A2E','mark-ink.svg',200],
['maxi-lockup-transparent1.png',1024,400,'','#1C1A2E','mark-ink.svg',190]];
(async()=>{const b=await chromium.launch();for(const [f,w,h,bg,fg,mk,s] of J){const p=await b.newPage({viewport:{width:w,height:h}});
await p.goto(`file:///home/user/lockups/l.html?w=${w}&h=${h}&bg=${encodeURIComponent(bg)}&fg=${encodeURIComponent(fg)}&mk=${mk}&s=${s}`);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
await p.screenshot({path:'/home/user/lockups/'+f,omitBackground:!bg});await p.close();}
// preview sheet
await b.close();})();
