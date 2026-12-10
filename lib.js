/* Shared text analysis: sentence split, word types, heuristic AI score. */
const AIW="delve delves delving tapestry testament pivotal crucial vibrant intricate intricacies meticulous meticulously showcase showcases showcasing underscore underscores underscoring robust seamless seamlessly leverage leveraging foster fostering garner enhance enhancing landscape realm myriad navigate navigating embark harness unlock elevate transformative paramount furthermore moreover additionally comprehensive multifaceted nuanced innovative dynamic holistic synergy streamline enduring bolster interplay noteworthy commendable utilize facilitate endeavor ever-evolving game-changer cutting-edge".split(" ");
const AISET=new Set(AIW);
const FN=new Set("a an the and or but so of to in on at by for with from as is are was were be been it its this that these those i you we they he she my our your their not no do does did have has had can will would should could just than then there here if when what which who how all any some more most very also into about up out over".split(" "));
const PHR=[/\bnot (just|only|merely)\b[^.]*\bbut\b/i,/\b(it|this|that)('s| is) not [^.]+[,;—–] ?(it|this|that)('s| is)\b/i,/\bin today's [\w\s-]*world\b/i,/\bit('s| is) (important|worth|crucial) (to note|noting)\b/i,/\bplays? a (crucial|key|pivotal|vital) role\b/i,/\b(serves|stands) as\b/i,/\ba testament to\b/i,/\brich tapestry\b/i,/^(in conclusion|overall|ultimately|in summary),/i,/\b(let's|let us) (dive|delve|explore)\b/i,/\bwhether you're\b/i,/\bnavigat(e|ing) the (complexities|challenges)\b/i,/\bhere's (the thing|what you need)\b/i,/\bi hope this helps\b|\blet me know if\b|\bfeel free to\b|^(certainly|of course|great question)\b/i,/\bthe (real|key) (question|takeaway|win)\b/i];
const TRANS=/^(additionally|moreover|furthermore|overall|in conclusion|ultimately|importantly|notably|in summary|consequently|however),/i;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const sents=t=>t.replace(/\s+/g," ").trim().split(/(?<=[.!?])\s+(?=["'(A-Z0-9])/).filter(s=>/\w/.test(s));
const words=s=>s.match(/[A-Za-z0-9'’-]+/g)||[];
const clamp=x=>Math.max(0,Math.min(1,x));
function wtype(w,i){const l=w.toLowerCase().replace(/[’']s$/,"");if(AISET.has(l))return"a";if(FN.has(l))return"f";if(/\d/.test(w)||(i>0&&/^[A-Z]/.test(w)&&l!=="i")||w.length>=10)return"h";return""}
function phraseHit(s){return PHR.some(r=>r.test(s))||TRANS.test(s)}
function analyse(text){const ss=sents(text),ws=words(text),n=ws.length||1;const L=ss.map(s=>words(s).length);const m=L.reduce((a,b)=>a+b,0)/(L.length||1);const sd=Math.sqrt(L.reduce((a,b)=>a+(b-m)**2,0)/(L.length||1));const cv=m?sd/m:0;
 const aiw=ws.filter(w=>AISET.has(w.toLowerCase())).length/n*100;
 const ph=ss.filter(phraseHit).length/(ss.length||1);
 const dash=(text.match(/—|–| -- /g)||[]).length/n*100;
 const con=(text.match(/\b\w+(n't|'re|'s|'ll|'ve|'m|'d|’re|’s|n’t|’ll|’ve|’m)\b/gi)||[]).length/n*100;
 const spec=ws.filter((w,i)=>/\d/.test(w)).length/n*100+ss.reduce((a,s)=>a+words(s).slice(1).filter(w=>/^[A-Z][a-z]/.test(w)&&w!=="I").length,0)/n*100;
 const tri=(text.match(/\b\w+, \w+(?: \w+)?,? and \w+/g)||[]).length/(ss.length||1);
 const hid=(text.match(/[​-‍⁠﻿]|[Ѐ-ӿ](?=[a-z])|(?<=[a-z])[Ѐ-ӿ]| ,/g)||[]).length;
 const S=[["Even sentence length",clamp((0.62-cv)/0.42),`cv ${cv.toFixed(2)}`,.24],["Stock AI words",clamp(aiw/2.2),`${aiw.toFixed(1)}/100w`,.2],["Stock phrases & openers",clamp(ph/0.35),`${Math.round(ph*100)}% sent.`,.2],["Few contractions",clamp((1.6-con)/1.6),`${con.toFixed(1)}/100w`,.1],["Dash habit",clamp(dash/0.8),`${dash.toFixed(1)}/100w`,.08],["Few specifics",clamp((3-spec)/3),`${spec.toFixed(1)}/100w`,.1],["Lists of three",clamp(tri/0.3),`${tri.toFixed(2)}/sent.`,.08]];
 let p=S.reduce((a,s)=>a+s[1]*s[3],0);p=1/(1+Math.exp(-9*(p-0.42)));
 return{p,S,n:ws.length,ss:ss.length,cv,hid,m}}
