import{R as j,j as i,H as ue,L as he}from"./app-DoR4UBPn.js";import me,{Hallazgos as fe}from"./_detalleDiagnostico-DRlC0o7Z.js";import"./_titulos-5B6XyzVa.js";var pe=Object.defineProperty,F=Object.getOwnPropertySymbols,V=Object.prototype.hasOwnProperty,X=Object.prototype.propertyIsEnumerable,G=(l,s,a)=>s in l?pe(l,s,{enumerable:!0,configurable:!0,writable:!0,value:a}):l[s]=a,U=(l,s)=>{for(var a in s||(s={}))V.call(s,a)&&G(l,a,s[a]);if(F)for(var a of F(s))X.call(s,a)&&G(l,a,s[a]);return l},k=(l,s)=>{var a={};for(var d in l)V.call(l,d)&&s.indexOf(d)<0&&(a[d]=l[d]);if(l!=null&&F)for(var d of F(l))s.indexOf(d)<0&&X.call(l,d)&&(a[d]=l[d]);return a};var S;(l=>{const s=class x{constructor(e,r,t,o){if(this.version=e,this.errorCorrectionLevel=r,this.modules=[],this.isFunction=[],e<x.MIN_VERSION||e>x.MAX_VERSION)throw new RangeError("Version value out of range");if(o<-1||o>7)throw new RangeError("Mask value out of range");this.size=e*4+17;let n=[];for(let c=0;c<this.size;c++)n.push(!1);for(let c=0;c<this.size;c++)this.modules.push(n.slice()),this.isFunction.push(n.slice());this.drawFunctionPatterns();const u=this.addEccAndInterleave(t);if(this.drawCodewords(u),o==-1){let c=1e9;for(let p=0;p<8;p++){this.applyMask(p),this.drawFormatBits(p);const f=this.getPenaltyScore();f<c&&(o=p,c=f),this.applyMask(p)}}g(0<=o&&o<=7),this.mask=o,this.applyMask(o),this.drawFormatBits(o),this.isFunction=[]}static encodeText(e,r){const t=l.QrSegment.makeSegments(e);return x.encodeSegments(t,r)}static encodeBinary(e,r){const t=l.QrSegment.makeBytes(e);return x.encodeSegments([t],r)}static encodeSegments(e,r,t=1,o=40,n=-1,u=!0){if(!(x.MIN_VERSION<=t&&t<=o&&o<=x.MAX_VERSION)||n<-1||n>7)throw new RangeError("Invalid value");let c,p;for(c=t;;c++){const h=x.getNumDataCodewords(c,r)*8,b=C.getTotalBits(e,c);if(b<=h){p=b;break}if(c>=o)throw new RangeError("Data too long")}for(const h of[x.Ecc.MEDIUM,x.Ecc.QUARTILE,x.Ecc.HIGH])u&&p<=x.getNumDataCodewords(c,h)*8&&(r=h);let f=[];for(const h of e){a(h.mode.modeBits,4,f),a(h.numChars,h.mode.numCharCountBits(c),f);for(const b of h.getData())f.push(b)}g(f.length==p);const M=x.getNumDataCodewords(c,r)*8;g(f.length<=M),a(0,Math.min(4,M-f.length),f),a(0,(8-f.length%8)%8,f),g(f.length%8==0);for(let h=236;f.length<M;h^=253)a(h,8,f);let v=[];for(;v.length*8<f.length;)v.push(0);return f.forEach((h,b)=>v[b>>>3]|=h<<7-(b&7)),new x(c,r,v,n)}getModule(e,r){return 0<=e&&e<this.size&&0<=r&&r<this.size&&this.modules[r][e]}getModules(){return this.modules}drawFunctionPatterns(){for(let t=0;t<this.size;t++)this.setFunctionModule(6,t,t%2==0),this.setFunctionModule(t,6,t%2==0);this.drawFinderPattern(3,3),this.drawFinderPattern(this.size-4,3),this.drawFinderPattern(3,this.size-4);const e=this.getAlignmentPatternPositions(),r=e.length;for(let t=0;t<r;t++)for(let o=0;o<r;o++)t==0&&o==0||t==0&&o==r-1||t==r-1&&o==0||this.drawAlignmentPattern(e[t],e[o]);this.drawFormatBits(0),this.drawVersion()}drawFormatBits(e){const r=this.errorCorrectionLevel.formatBits<<3|e;let t=r;for(let n=0;n<10;n++)t=t<<1^(t>>>9)*1335;const o=(r<<10|t)^21522;g(o>>>15==0);for(let n=0;n<=5;n++)this.setFunctionModule(8,n,d(o,n));this.setFunctionModule(8,7,d(o,6)),this.setFunctionModule(8,8,d(o,7)),this.setFunctionModule(7,8,d(o,8));for(let n=9;n<15;n++)this.setFunctionModule(14-n,8,d(o,n));for(let n=0;n<8;n++)this.setFunctionModule(this.size-1-n,8,d(o,n));for(let n=8;n<15;n++)this.setFunctionModule(8,this.size-15+n,d(o,n));this.setFunctionModule(8,this.size-8,!0)}drawVersion(){if(this.version<7)return;let e=this.version;for(let t=0;t<12;t++)e=e<<1^(e>>>11)*7973;const r=this.version<<12|e;g(r>>>18==0);for(let t=0;t<18;t++){const o=d(r,t),n=this.size-11+t%3,u=Math.floor(t/3);this.setFunctionModule(n,u,o),this.setFunctionModule(u,n,o)}}drawFinderPattern(e,r){for(let t=-4;t<=4;t++)for(let o=-4;o<=4;o++){const n=Math.max(Math.abs(o),Math.abs(t)),u=e+o,c=r+t;0<=u&&u<this.size&&0<=c&&c<this.size&&this.setFunctionModule(u,c,n!=2&&n!=4)}}drawAlignmentPattern(e,r){for(let t=-2;t<=2;t++)for(let o=-2;o<=2;o++)this.setFunctionModule(e+o,r+t,Math.max(Math.abs(o),Math.abs(t))!=1)}setFunctionModule(e,r,t){this.modules[r][e]=t,this.isFunction[r][e]=!0}addEccAndInterleave(e){const r=this.version,t=this.errorCorrectionLevel;if(e.length!=x.getNumDataCodewords(r,t))throw new RangeError("Invalid argument");const o=x.NUM_ERROR_CORRECTION_BLOCKS[t.ordinal][r],n=x.ECC_CODEWORDS_PER_BLOCK[t.ordinal][r],u=Math.floor(x.getNumRawDataModules(r)/8),c=o-u%o,p=Math.floor(u/o);let f=[];const M=x.reedSolomonComputeDivisor(n);for(let h=0,b=0;h<o;h++){let R=e.slice(b,b+p-n+(h<c?0:1));b+=R.length;const y=x.reedSolomonComputeRemainder(R,M);h<c&&R.push(0),f.push(R.concat(y))}let v=[];for(let h=0;h<f[0].length;h++)f.forEach((b,R)=>{(h!=p-n||R>=c)&&v.push(b[h])});return g(v.length==u),v}drawCodewords(e){if(e.length!=Math.floor(x.getNumRawDataModules(this.version)/8))throw new RangeError("Invalid argument");let r=0;for(let t=this.size-1;t>=1;t-=2){t==6&&(t=5);for(let o=0;o<this.size;o++)for(let n=0;n<2;n++){const u=t-n,p=(t+1&2)==0?this.size-1-o:o;!this.isFunction[p][u]&&r<e.length*8&&(this.modules[p][u]=d(e[r>>>3],7-(r&7)),r++)}}g(r==e.length*8)}applyMask(e){if(e<0||e>7)throw new RangeError("Mask value out of range");for(let r=0;r<this.size;r++)for(let t=0;t<this.size;t++){let o;switch(e){case 0:o=(t+r)%2==0;break;case 1:o=r%2==0;break;case 2:o=t%3==0;break;case 3:o=(t+r)%3==0;break;case 4:o=(Math.floor(t/3)+Math.floor(r/2))%2==0;break;case 5:o=t*r%2+t*r%3==0;break;case 6:o=(t*r%2+t*r%3)%2==0;break;case 7:o=((t+r)%2+t*r%3)%2==0;break;default:throw new Error("Unreachable")}!this.isFunction[r][t]&&o&&(this.modules[r][t]=!this.modules[r][t])}}getPenaltyScore(){let e=0;for(let n=0;n<this.size;n++){let u=!1,c=0,p=[0,0,0,0,0,0,0];for(let f=0;f<this.size;f++)this.modules[n][f]==u?(c++,c==5?e+=x.PENALTY_N1:c>5&&e++):(this.finderPenaltyAddHistory(c,p),u||(e+=this.finderPenaltyCountPatterns(p)*x.PENALTY_N3),u=this.modules[n][f],c=1);e+=this.finderPenaltyTerminateAndCount(u,c,p)*x.PENALTY_N3}for(let n=0;n<this.size;n++){let u=!1,c=0,p=[0,0,0,0,0,0,0];for(let f=0;f<this.size;f++)this.modules[f][n]==u?(c++,c==5?e+=x.PENALTY_N1:c>5&&e++):(this.finderPenaltyAddHistory(c,p),u||(e+=this.finderPenaltyCountPatterns(p)*x.PENALTY_N3),u=this.modules[f][n],c=1);e+=this.finderPenaltyTerminateAndCount(u,c,p)*x.PENALTY_N3}for(let n=0;n<this.size-1;n++)for(let u=0;u<this.size-1;u++){const c=this.modules[n][u];c==this.modules[n][u+1]&&c==this.modules[n+1][u]&&c==this.modules[n+1][u+1]&&(e+=x.PENALTY_N2)}let r=0;for(const n of this.modules)r=n.reduce((u,c)=>u+(c?1:0),r);const t=this.size*this.size,o=Math.ceil(Math.abs(r*20-t*10)/t)-1;return g(0<=o&&o<=9),e+=o*x.PENALTY_N4,g(0<=e&&e<=2568888),e}getAlignmentPatternPositions(){if(this.version==1)return[];{const e=Math.floor(this.version/7)+2,r=this.version==32?26:Math.ceil((this.version*4+4)/(e*2-2))*2;let t=[6];for(let o=this.size-7;t.length<e;o-=r)t.splice(1,0,o);return t}}static getNumRawDataModules(e){if(e<x.MIN_VERSION||e>x.MAX_VERSION)throw new RangeError("Version number out of range");let r=(16*e+128)*e+64;if(e>=2){const t=Math.floor(e/7)+2;r-=(25*t-10)*t-55,e>=7&&(r-=36)}return g(208<=r&&r<=29648),r}static getNumDataCodewords(e,r){return Math.floor(x.getNumRawDataModules(e)/8)-x.ECC_CODEWORDS_PER_BLOCK[r.ordinal][e]*x.NUM_ERROR_CORRECTION_BLOCKS[r.ordinal][e]}static reedSolomonComputeDivisor(e){if(e<1||e>255)throw new RangeError("Degree out of range");let r=[];for(let o=0;o<e-1;o++)r.push(0);r.push(1);let t=1;for(let o=0;o<e;o++){for(let n=0;n<r.length;n++)r[n]=x.reedSolomonMultiply(r[n],t),n+1<r.length&&(r[n]^=r[n+1]);t=x.reedSolomonMultiply(t,2)}return r}static reedSolomonComputeRemainder(e,r){let t=r.map(o=>0);for(const o of e){const n=o^t.shift();t.push(0),r.forEach((u,c)=>t[c]^=x.reedSolomonMultiply(u,n))}return t}static reedSolomonMultiply(e,r){if(e>>>8||r>>>8)throw new RangeError("Byte out of range");let t=0;for(let o=7;o>=0;o--)t=t<<1^(t>>>7)*285,t^=(r>>>o&1)*e;return g(t>>>8==0),t}finderPenaltyCountPatterns(e){const r=e[1];g(r<=this.size*3);const t=r>0&&e[2]==r&&e[3]==r*3&&e[4]==r&&e[5]==r;return(t&&e[0]>=r*4&&e[6]>=r?1:0)+(t&&e[6]>=r*4&&e[0]>=r?1:0)}finderPenaltyTerminateAndCount(e,r,t){return e&&(this.finderPenaltyAddHistory(r,t),r=0),r+=this.size,this.finderPenaltyAddHistory(r,t),this.finderPenaltyCountPatterns(t)}finderPenaltyAddHistory(e,r){r[0]==0&&(e+=this.size),r.pop(),r.unshift(e)}};s.MIN_VERSION=1,s.MAX_VERSION=40,s.PENALTY_N1=3,s.PENALTY_N2=3,s.PENALTY_N3=40,s.PENALTY_N4=10,s.ECC_CODEWORDS_PER_BLOCK=[[-1,7,10,15,20,26,18,20,24,30,18,20,24,26,30,22,24,28,30,28,28,28,28,30,30,26,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30],[-1,10,16,26,18,24,16,18,22,22,26,30,22,22,24,24,28,28,26,26,26,26,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28],[-1,13,22,18,26,18,24,18,22,20,24,28,26,24,20,30,24,28,28,26,30,28,30,30,30,30,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30],[-1,17,28,22,16,22,28,26,26,24,28,24,28,22,24,24,30,28,28,26,28,30,24,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30]],s.NUM_ERROR_CORRECTION_BLOCKS=[[-1,1,1,1,1,1,2,2,2,2,4,4,4,4,4,6,6,6,6,7,8,8,9,9,10,12,12,12,13,14,15,16,17,18,19,19,20,21,22,24,25],[-1,1,1,1,2,2,4,4,4,5,5,5,8,9,9,10,10,11,13,14,16,17,17,18,20,21,23,25,26,28,29,31,33,35,37,38,40,43,45,47,49],[-1,1,1,2,2,4,4,6,6,8,8,8,10,12,16,12,17,16,18,21,20,23,23,25,27,29,34,34,35,38,40,43,45,48,51,53,56,59,62,65,68],[-1,1,1,2,4,4,4,5,6,8,8,11,11,16,16,18,16,19,21,25,25,25,34,30,32,35,37,40,42,45,48,51,54,57,60,63,66,70,74,77,81]],l.QrCode=s;function a(E,e,r){if(e<0||e>31||E>>>e)throw new RangeError("Value out of range");for(let t=e-1;t>=0;t--)r.push(E>>>t&1)}function d(E,e){return(E>>>e&1)!=0}function g(E){if(!E)throw new Error("Assertion error")}const m=class w{constructor(e,r,t){if(this.mode=e,this.numChars=r,this.bitData=t,r<0)throw new RangeError("Invalid argument");this.bitData=t.slice()}static makeBytes(e){let r=[];for(const t of e)a(t,8,r);return new w(w.Mode.BYTE,e.length,r)}static makeNumeric(e){if(!w.isNumeric(e))throw new RangeError("String contains non-numeric characters");let r=[];for(let t=0;t<e.length;){const o=Math.min(e.length-t,3);a(parseInt(e.substring(t,t+o),10),o*3+1,r),t+=o}return new w(w.Mode.NUMERIC,e.length,r)}static makeAlphanumeric(e){if(!w.isAlphanumeric(e))throw new RangeError("String contains unencodable characters in alphanumeric mode");let r=[],t;for(t=0;t+2<=e.length;t+=2){let o=w.ALPHANUMERIC_CHARSET.indexOf(e.charAt(t))*45;o+=w.ALPHANUMERIC_CHARSET.indexOf(e.charAt(t+1)),a(o,11,r)}return t<e.length&&a(w.ALPHANUMERIC_CHARSET.indexOf(e.charAt(t)),6,r),new w(w.Mode.ALPHANUMERIC,e.length,r)}static makeSegments(e){return e==""?[]:w.isNumeric(e)?[w.makeNumeric(e)]:w.isAlphanumeric(e)?[w.makeAlphanumeric(e)]:[w.makeBytes(w.toUtf8ByteArray(e))]}static makeEci(e){let r=[];if(e<0)throw new RangeError("ECI assignment value out of range");if(e<128)a(e,8,r);else if(e<16384)a(2,2,r),a(e,14,r);else if(e<1e6)a(6,3,r),a(e,21,r);else throw new RangeError("ECI assignment value out of range");return new w(w.Mode.ECI,0,r)}static isNumeric(e){return w.NUMERIC_REGEX.test(e)}static isAlphanumeric(e){return w.ALPHANUMERIC_REGEX.test(e)}getData(){return this.bitData.slice()}static getTotalBits(e,r){let t=0;for(const o of e){const n=o.mode.numCharCountBits(r);if(o.numChars>=1<<n)return 1/0;t+=4+n+o.bitData.length}return t}static toUtf8ByteArray(e){e=encodeURI(e);let r=[];for(let t=0;t<e.length;t++)e.charAt(t)!="%"?r.push(e.charCodeAt(t)):(r.push(parseInt(e.substring(t+1,t+3),16)),t+=2);return r}};m.NUMERIC_REGEX=/^[0-9]*$/,m.ALPHANUMERIC_REGEX=/^[A-Z0-9 $%*+.\/:-]*$/,m.ALPHANUMERIC_CHARSET="0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:";let C=m;l.QrSegment=m})(S||(S={}));(l=>{(s=>{const a=class{constructor(g,m){this.ordinal=g,this.formatBits=m}};a.LOW=new a(0,1),a.MEDIUM=new a(1,0),a.QUARTILE=new a(2,3),a.HIGH=new a(3,2),s.Ecc=a})(l.QrCode||(l.QrCode={}))})(S||(S={}));(l=>{(s=>{const a=class{constructor(g,m){this.modeBits=g,this.numBitsCharCount=m}numCharCountBits(g){return this.numBitsCharCount[Math.floor((g+7)/17)]}};a.NUMERIC=new a(1,[10,12,14]),a.ALPHANUMERIC=new a(2,[9,11,13]),a.BYTE=new a(4,[8,16,16]),a.KANJI=new a(8,[8,10,12]),a.ECI=new a(7,[0,0,0]),s.Mode=a})(l.QrSegment||(l.QrSegment={}))})(S||(S={}));var z=S;var ge={L:z.QrCode.Ecc.LOW,M:z.QrCode.Ecc.MEDIUM,Q:z.QrCode.Ecc.QUARTILE,H:z.QrCode.Ecc.HIGH},W=128,K="L",Z="#FFFFFF",J="#000000",ee=!1,te=1,xe=4,Ee=0,we=.1;function re(l,s=0){const a=[];return l.forEach(function(d,g){let m=null;d.forEach(function(C,E){if(!C&&m!==null){a.push(`M${m+s} ${g+s}h${E-m}v1H${m+s}z`),m=null;return}if(E===d.length-1){if(!C)return;m===null?a.push(`M${E+s},${g+s} h1v1H${E+s}z`):a.push(`M${m+s},${g+s} h${E+1-m}v1H${m+s}z`);return}C&&m===null&&(m=E)})}),a.join("")}function oe(l,s){return l.slice().map((a,d)=>d<s.y||d>=s.y+s.h?a:a.map((g,m)=>m<s.x||m>=s.x+s.w?g:!1))}function Ce(l,s,a,d){if(d==null)return null;const g=l.length+a*2,m=Math.floor(s*we),C=g/s,E=(d.width||m)*C,e=(d.height||m)*C,r=d.x==null?l.length/2-E/2:d.x*C,t=d.y==null?l.length/2-e/2:d.y*C,o=d.opacity==null?1:d.opacity;let n=null;if(d.excavate){let c=Math.floor(r),p=Math.floor(t),f=Math.ceil(E+r-c),M=Math.ceil(e+t-p);n={x:c,y:p,w:f,h:M}}const u=d.crossOrigin;return{x:r,y:t,h:e,w:E,excavation:n,opacity:o,crossOrigin:u}}function be(l,s){return s!=null?Math.max(Math.floor(s),0):l?xe:Ee}function ie({value:l,level:s,minVersion:a,includeMargin:d,marginSize:g,imageSettings:m,size:C,boostLevel:E}){let e=j.useMemo(()=>{const c=(Array.isArray(l)?l:[l]).reduce((p,f)=>(p.push(...z.QrSegment.makeSegments(f)),p),[]);return z.QrCode.encodeSegments(c,ge[s],a,void 0,void 0,E)},[l,s,a,E]);const{cells:r,margin:t,numCells:o,calculatedImageSettings:n}=j.useMemo(()=>{let u=e.getModules();const c=be(d,g),p=u.length+c*2,f=Ce(u,C,c,m);return{cells:u,margin:c,numCells:p,calculatedImageSettings:f}},[e,C,m,d,g]);return{qrcode:e,margin:t,cells:r,numCells:o,calculatedImageSettings:n}}var ve=(function(){try{new Path2D().addPath(new Path2D)}catch{return!1}return!0})(),Ne=j.forwardRef(function(s,a){const d=s,{value:g,size:m=W,level:C=K,bgColor:E=Z,fgColor:e=J,includeMargin:r=ee,minVersion:t=te,boostLevel:o,marginSize:n,imageSettings:u}=d,p=k(d,["value","size","level","bgColor","fgColor","includeMargin","minVersion","boostLevel","marginSize","imageSettings"]),{style:f}=p,M=k(p,["style"]),v=u?.src,h=j.useRef(null),b=j.useRef(null),R=j.useCallback(I=>{h.current=I,typeof a=="function"?a(I):a&&(a.current=I)},[a]),[y,_]=j.useState(!1),{margin:L,cells:T,numCells:B,calculatedImageSettings:A}=ie({value:g,level:C,minVersion:t,boostLevel:o,includeMargin:r,marginSize:n,imageSettings:u,size:m});j.useEffect(()=>{if(h.current!=null){const I=h.current,P=I.getContext("2d");if(!P)return;let H=T;const O=b.current,$=A!=null&&O!==null&&O.complete&&O.naturalHeight!==0&&O.naturalWidth!==0;$&&A.excavation!=null&&(H=oe(T,A.excavation));const q=window.devicePixelRatio||1;I.height=I.width=m*q;const Y=m/B*q;P.scale(Y,Y),P.fillStyle=E,P.fillRect(0,0,B,B),P.fillStyle=e,ve?P.fill(new Path2D(re(H,L))):T.forEach(function(ae,le){ae.forEach(function(ce,de){ce&&P.fillRect(de+L,le+L,1,1)})}),A&&(P.globalAlpha=A.opacity),$&&P.drawImage(O,A.x+L,A.y+L,A.w,A.h)}}),j.useEffect(()=>{_(!1)},[v]);const se=U({height:m,width:m},f);let Q=null;return v!=null&&(Q=j.createElement("img",{src:v,key:v,style:{display:"none"},onLoad:()=>{_(!0)},ref:b,crossOrigin:A?.crossOrigin})),j.createElement(j.Fragment,null,j.createElement("canvas",U({style:se,height:m,width:m,ref:R,role:"img"},M)),Q)});Ne.displayName="QRCodeCanvas";var ne=j.forwardRef(function(s,a){const d=s,{value:g,size:m=W,level:C=K,bgColor:E=Z,fgColor:e=J,includeMargin:r=ee,minVersion:t=te,boostLevel:o,title:n,marginSize:u,imageSettings:c}=d,p=k(d,["value","size","level","bgColor","fgColor","includeMargin","minVersion","boostLevel","title","marginSize","imageSettings"]),{margin:f,cells:M,numCells:v,calculatedImageSettings:h}=ie({value:g,level:C,minVersion:t,boostLevel:o,includeMargin:r,marginSize:u,imageSettings:c,size:m});let b=M,R=null;c!=null&&h!=null&&(h.excavation!=null&&(b=oe(M,h.excavation)),R=j.createElement("image",{href:c.src,height:h.h,width:h.w,x:h.x+f,y:h.y+f,preserveAspectRatio:"none",opacity:h.opacity,crossOrigin:h.crossOrigin}));const y=re(b,f);return j.createElement("svg",U({height:m,width:m,viewBox:`0 0 ${v} ${v}`,ref:a,role:"img"},p),!!n&&j.createElement("title",null,n),j.createElement("path",{fill:E,d:`M0,0 h${v}v${v}H0z`,shapeRendering:"crispEdges"}),j.createElement("path",{fill:e,d:y,shapeRendering:"crispEdges"}),R)});ne.displayName="QRCodeSVG";const je=`
    @page {
        size: letter;
        margin: 10mm;
    }

    .reporte-fondo {
        background: #f3f4f6;
        padding: 24px 0;
    }

    .reporte {
        width: 196mm;
        min-height: 259mm;
        margin: 0 auto 24px;
        padding: 8mm;
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        background: #fff;
        color: #000;
        font-family: Arial, Helvetica, sans-serif;
        font-size: 8.5pt;
        line-height: 1.3;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.15);
    }

    .reporte p { margin: 0; }

    .reporte-encabezado {
        display: flex;
        align-items: center;
        gap: 4mm;
    }

    .reporte-logo { width: 18mm; height: auto; }

    .reporte-razon {
        font-size: 15pt;
        white-space: nowrap;
        font-style: italic;
        color: #1e3a8a;
        text-align: center;
    }

    .reporte-laboratorio {
        font-weight: bold;
        text-align: center;
        font-size: 8pt;
    }

    .reporte-titulo {
        display: grid;
        grid-template-columns: 1fr auto 1fr;
        align-items: end;
        margin-top: 3mm;
        padding-bottom: 1mm;
        border-bottom: 1.5px solid #1e3a8a;
        font-weight: bold;
    }

    .reporte-titulo span:nth-child(2) { font-size: 9pt; }

    .reporte-caja {
        border: 1px solid #000;
        padding: 2mm 3mm;
        margin-top: 2mm;
    }

    .reporte-fila {
        display: flex;
        gap: 4mm;
    }

    .reporte-fila > * { flex: 1; }

    .reporte-etiqueta {
        font-weight: bold;
        color: #1e3a8a;
        margin-right: 1.5mm;
    }

    .reporte-caso {
        font-size: 13pt;
        font-weight: bold;
    }

    .reporte-fechas { text-align: right; }

    .reporte-normas {
        margin-top: 2mm;
        font-size: 7.5pt;
        text-transform: uppercase;
        text-align: justify;
    }

    .reporte-resultado {
        flex: 1;
        min-height: 45mm;
        display: flex;
        align-items: flex-start;
        gap: 4mm;
    }

    .reporte-resultado-cuerpo {
        flex: 1;
        min-width: 0;
    }

    .reporte-resultado-texto {
        margin-top: 1mm;
        text-transform: uppercase;
    }

    .reporte-resultado-texto ul,
    .reporte-resultado-texto ol { margin: 0; padding-left: 5mm; }

    .reporte-hallazgos {
        margin-top: 1mm;
        white-space: pre-line;
    }

    .reporte-detalle { margin-top: 2mm; }

    .reporte-tabla {
        border-collapse: collapse;
        margin-top: 1mm;
        font-size: 8pt;
    }

    .reporte-tabla th,
    .reporte-tabla td {
        border: 1px solid #9ca3af;
        padding: 0.5mm 2mm;
        text-align: left;
    }

    .reporte-tabla th { background: #eef2ff; }

    .reporte-observaciones {
        margin-top: 1mm;
        white-space: pre-line;
    }

    .reporte-firmas {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12mm;
        align-items: end;
        min-height: 28mm;
    }

    .reporte-firma {
        border-top: 1px solid #000;
        padding-top: 1mm;
        text-align: center;
        text-transform: uppercase;
    }

    .reporte-firma strong { display: block; }

    .reporte-pie {
        display: flex;
        justify-content: space-between;
        gap: 6mm;
        margin-top: 2mm;
        font-size: 7pt;
    }

    .reporte-qr {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 1mm;
        font-size: 6pt;
        text-align: center;
    }

    .reporte-qr svg { width: 20mm; height: 20mm; }

    .reporte-pie-datos {
        display: grid;
        grid-template-columns: auto auto;
        column-gap: 4mm;
        white-space: nowrap;
    }

    @media print {
        html, body { background: #fff; }

        .no-imprimir { display: none !important; }

        .reporte-fondo { background: #fff; padding: 0; }

        .reporte {
            width: auto;
            min-height: 257mm;
            margin: 0;
            padding: 0;
            box-shadow: none;
            break-after: page;
        }

        .reporte:last-child { break-after: auto; }
    }
`,Me="Prohibida la reproducción total o parcial de este documento sin el permiso por escrito de los encargados del Laboratorio. No es válido sin las firmas y sello oficial. El presente ampara sólo las muestras sometidas a los análisis mencionados.";function D(l){if(!l)return"";const[s,a,d]=String(l).slice(0,10).split("-");return s&&a&&d?`${d}/${a}/${s}`:String(l)}function Re(l){return!l.edad_unidad||["NR","NA"].includes(l.edad_unidad)?"N/R":[l.edad_valor,l.edad_unidad].filter(Boolean).join(" ")}const ye=l=>[l?.nombre,l?.apellidos].filter(Boolean).join(" ");function N({etiqueta:l,children:s}){return i.jsxs("p",{children:[i.jsxs("span",{className:"reporte-etiqueta",children:[l,":"]}),s]})}function Ae({diagnostico:l}){return l.resultado?i.jsx("div",{className:"reporte-resultado-texto",dangerouslySetInnerHTML:{__html:l.resultado}}):i.jsx("div",{className:"reporte-resultado-texto",children:(l.muestras??[]).map(s=>i.jsxs("p",{children:[s.cantidad," ",s.identificacion,": ",s.resultado,s.aretes?` (ARETES: ${s.aretes})`:""]},s.id))})}function Pe({historia:l,muestra:s,numero:a,total:d,datosGenerales:g,usuario:m,fechaImpresion:C}){const E=s.diagnostico,e=E.extras?.observaciones?.texto,r=l.medico_muestra,t=s.servicio??{},o=[l.numero_caso,t.siglas].filter(Boolean).join("-"),n=(E.muestras??[]).reduce((y,_)=>y+Number(_.cantidad||0),0)||s.cantidad,u=s.tipos_muestra??[],c=u.length>1?(s.tipos_muestra??[]).map(y=>`${y.pivot?.cantidad??""} ${y.nombre}`.trim()).join(", "):[n,u[0]?.nombre].filter(Boolean).join(" "),p=l.direccion,f=p?[`${p.calle} ${p.numero_exterior??""}`.trim(),p.colonia].filter(Boolean).join(" "):"",M=l.explotacion,v=M?[M.nombre,M.direccion,M.municipio?.nombre,M.estado?.nombre].filter(Boolean).join(", "):"",h=g,b=s.es_influenza_aviar_pcr&&h?.medico_responsable||E.emisor?.name||t.analista?.nombre,R=h?[h.direccion,h.colonia,h.municipio?.nombre,h.estado?.nombre].filter(Boolean).join(", "):"";return i.jsxs("div",{className:"reporte",children:[i.jsxs("div",{className:"reporte-encabezado",children:[i.jsx("img",{src:"/images/logo.png",alt:"Logo",className:"reporte-logo"}),i.jsxs("div",{style:{flex:1},children:[i.jsx("p",{className:"reporte-razon",children:h?.razon_social}),i.jsx("p",{className:"reporte-laboratorio",children:h?.nombre_laboratorio})]})]}),i.jsxs("div",{className:"reporte-titulo",children:[i.jsx("span",{children:"F070"}),i.jsx("span",{children:"Reporte de Resultados"}),i.jsx("span",{})]}),i.jsxs("div",{className:"reporte-caja",children:[i.jsxs("div",{className:"reporte-fila",children:[i.jsxs("p",{className:"reporte-caso",children:[i.jsx("span",{className:"reporte-etiqueta",children:"Caso:"}),o]}),i.jsxs("div",{className:"reporte-fechas",children:[i.jsx(N,{etiqueta:"Fecha Recepción",children:D(l.fecha_recepcion)}),i.jsx(N,{etiqueta:"Fecha Realización",children:D(E.fecha_realizacion)}),i.jsx(N,{etiqueta:"Fecha Emisión",children:D(E.fecha_emision)})]})]}),i.jsxs("div",{style:{marginTop:"2mm"},children:[i.jsx(N,{etiqueta:"Propietario",children:ye(l.propietario)}),i.jsx(N,{etiqueta:"Dirección",children:f}),i.jsxs("div",{className:"reporte-fila",children:[i.jsx(N,{etiqueta:"Municipio",children:p?.municipio?.nombre}),i.jsx(N,{etiqueta:"Estado",children:p?.estado?.nombre})]})]})]}),i.jsxs("div",{className:"reporte-caja",children:[i.jsxs("div",{className:"reporte-fila",children:[i.jsx(N,{etiqueta:"Especie",children:l.especie?.nombre}),i.jsx(N,{etiqueta:"Raza",children:l.raza?.nombre}),i.jsx(N,{etiqueta:"Sexo",children:l.sexo}),i.jsx(N,{etiqueta:"Edad",children:Re(l)})]}),i.jsxs("div",{className:"reporte-fila",style:{marginTop:"1mm"},children:[i.jsx(N,{etiqueta:"Análisis",children:t.descripcion}),i.jsx(N,{etiqueta:"Realizado en",children:c})]}),i.jsx("div",{className:"reporte-fila",style:{marginTop:"2mm"},children:i.jsx(N,{etiqueta:"Método",children:t.metodo?.nombre})})]}),(t.normas??[]).length>0&&i.jsx("div",{className:"reporte-normas",children:t.normas.map(y=>i.jsx("p",{children:y.descripcion||y.nombre},y.id))}),i.jsx(fe,{extras:E.extras}),i.jsxs("div",{className:"reporte-caja reporte-resultado",children:[i.jsxs("div",{className:"reporte-resultado-cuerpo",children:[i.jsx("p",{className:"reporte-etiqueta",children:"Resultado:"}),i.jsx(Ae,{diagnostico:E}),i.jsx(me,{extras:E.extras})]}),s.url_validacion&&i.jsxs("div",{className:"reporte-qr",children:[i.jsx(ne,{value:s.url_validacion,level:"M",marginSize:0}),i.jsx("span",{children:"Valide este resultado"})]})]}),i.jsxs("div",{className:"reporte-caja",children:[i.jsx("p",{className:"reporte-etiqueta",children:"Observaciones:"}),e&&i.jsx("p",{className:"reporte-observaciones",children:e})]}),i.jsxs("div",{className:"reporte-caja reporte-firmas",children:[i.jsxs("div",{className:"reporte-firma",children:[b,i.jsx("strong",{children:"Analista"})]}),i.jsxs("div",{className:"reporte-firma",children:[h?.jefe_laboratorio,i.jsx("strong",{children:"Jefe de Laboratorio"})]})]}),i.jsx("div",{className:"reporte-caja",children:i.jsx(N,{etiqueta:"Comentarios",children:s.notas})}),i.jsx("div",{className:"reporte-caja",children:i.jsxs("div",{className:"reporte-fila",children:[i.jsxs("div",{style:{flex:2},children:[i.jsx(N,{etiqueta:"Explotación",children:v}),i.jsx(N,{etiqueta:"Función Zootécnica",children:l.funcionZootecnica?.nombre}),r&&i.jsx(N,{etiqueta:"Médico de muestra",children:r})]}),i.jsx(N,{etiqueta:"Cantidad de Animales",children:l.animales_explotacion??"N/R"})]})}),i.jsxs("div",{className:"reporte-pie",children:[i.jsxs("div",{children:[i.jsx("p",{children:Me}),i.jsx("p",{style:{fontWeight:"bold"},children:"El presente resultado invalida impresiones anteriores del mismo."}),R&&i.jsx("p",{style:{marginTop:"2mm"},children:R})]}),i.jsxs("div",{className:"reporte-pie-datos",children:[i.jsxs("span",{children:["Fecha Impresión: ",C]}),i.jsx("span",{}),i.jsxs("span",{children:["Num. Impresión: ",E.impresiones]}),i.jsxs("span",{children:["Diag. ",a," de ",d]}),i.jsxs("span",{children:["Usuario: ",m]}),i.jsxs("span",{children:["Pág. ",a," de ",d]}),h?.telefono&&i.jsxs("span",{children:["Tel: ",h.telefono]}),i.jsx("span",{}),h?.email&&i.jsxs("span",{children:["E-mail: ",h.email]})]})]})]})}function _e({historia:l,analisis:s,datosGenerales:a,usuario:d,fechaImpresion:g}){return i.jsxs(i.Fragment,{children:[i.jsx(ue,{title:`Resultados caso ${l.numero_caso}`}),i.jsx("style",{children:je}),i.jsxs("div",{className:"no-imprimir flex items-center gap-4 p-4",children:[i.jsx(he,{href:route("historias-clinicas.show",l.id),className:"text-sm text-indigo-600 hover:text-indigo-900",children:"← Volver a la historia clínica"}),i.jsx("button",{type:"button",onClick:()=>window.print(),className:"rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-hover",children:"Imprimir"})]}),i.jsx("div",{className:"reporte-fondo",children:s.map((m,C)=>i.jsx(Pe,{historia:l,muestra:m,numero:C+1,total:s.length,datosGenerales:a,usuario:d,fechaImpresion:g},m.id))})]})}export{_e as default};
