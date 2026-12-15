import{R as M,r as _,j as s,H as ue,L as he,f as fe}from"./app-B7kg0lXN.js";import pe from"./_detalleDiagnostico-Bur4OV8t.js";import{M as ge,S as xe}from"./SinPermisoImprimir-CYxxNdKM.js";import"./_titulos-5B6XyzVa.js";var Ee=Object.defineProperty,T=Object.getOwnPropertySymbols,X=Object.prototype.hasOwnProperty,W=Object.prototype.propertyIsEnumerable,G=(a,n,l)=>n in a?Ee(a,n,{enumerable:!0,configurable:!0,writable:!0,value:l}):a[n]=l,k=(a,n)=>{for(var l in n||(n={}))X.call(n,l)&&G(a,l,n[l]);if(T)for(var l of T(n))W.call(n,l)&&G(a,l,n[l]);return a},Q=(a,n)=>{var l={};for(var m in a)X.call(a,m)&&n.indexOf(m)<0&&(l[m]=a[m]);if(a!=null&&T)for(var m of T(a))n.indexOf(m)<0&&W.call(a,m)&&(l[m]=a[m]);return l};var S;(a=>{const n=class x{constructor(e,r,t,i){if(this.version=e,this.errorCorrectionLevel=r,this.modules=[],this.isFunction=[],e<x.MIN_VERSION||e>x.MAX_VERSION)throw new RangeError("Version value out of range");if(i<-1||i>7)throw new RangeError("Mask value out of range");this.size=e*4+17;let o=[];for(let c=0;c<this.size;c++)o.push(!1);for(let c=0;c<this.size;c++)this.modules.push(o.slice()),this.isFunction.push(o.slice());this.drawFunctionPatterns();const d=this.addEccAndInterleave(t);if(this.drawCodewords(d),i==-1){let c=1e9;for(let p=0;p<8;p++){this.applyMask(p),this.drawFormatBits(p);const u=this.getPenaltyScore();u<c&&(i=p,c=u),this.applyMask(p)}}g(0<=i&&i<=7),this.mask=i,this.applyMask(i),this.drawFormatBits(i),this.isFunction=[]}static encodeText(e,r){const t=a.QrSegment.makeSegments(e);return x.encodeSegments(t,r)}static encodeBinary(e,r){const t=a.QrSegment.makeBytes(e);return x.encodeSegments([t],r)}static encodeSegments(e,r,t=1,i=40,o=-1,d=!0){if(!(x.MIN_VERSION<=t&&t<=i&&i<=x.MAX_VERSION)||o<-1||o>7)throw new RangeError("Invalid value");let c,p;for(c=t;;c++){const f=x.getNumDataCodewords(c,r)*8,E=v.getTotalBits(e,c);if(E<=f){p=E;break}if(c>=i)throw new RangeError("Data too long")}for(const f of[x.Ecc.MEDIUM,x.Ecc.QUARTILE,x.Ecc.HIGH])d&&p<=x.getNumDataCodewords(c,f)*8&&(r=f);let u=[];for(const f of e){l(f.mode.modeBits,4,u),l(f.numChars,f.mode.numCharCountBits(c),u);for(const E of f.getData())u.push(E)}g(u.length==p);const j=x.getNumDataCodewords(c,r)*8;g(u.length<=j),l(0,Math.min(4,j-u.length),u),l(0,(8-u.length%8)%8,u),g(u.length%8==0);for(let f=236;u.length<j;f^=253)l(f,8,u);let N=[];for(;N.length*8<u.length;)N.push(0);return u.forEach((f,E)=>N[E>>>3]|=f<<7-(E&7)),new x(c,r,N,o)}getModule(e,r){return 0<=e&&e<this.size&&0<=r&&r<this.size&&this.modules[r][e]}getModules(){return this.modules}drawFunctionPatterns(){for(let t=0;t<this.size;t++)this.setFunctionModule(6,t,t%2==0),this.setFunctionModule(t,6,t%2==0);this.drawFinderPattern(3,3),this.drawFinderPattern(this.size-4,3),this.drawFinderPattern(3,this.size-4);const e=this.getAlignmentPatternPositions(),r=e.length;for(let t=0;t<r;t++)for(let i=0;i<r;i++)t==0&&i==0||t==0&&i==r-1||t==r-1&&i==0||this.drawAlignmentPattern(e[t],e[i]);this.drawFormatBits(0),this.drawVersion()}drawFormatBits(e){const r=this.errorCorrectionLevel.formatBits<<3|e;let t=r;for(let o=0;o<10;o++)t=t<<1^(t>>>9)*1335;const i=(r<<10|t)^21522;g(i>>>15==0);for(let o=0;o<=5;o++)this.setFunctionModule(8,o,m(i,o));this.setFunctionModule(8,7,m(i,6)),this.setFunctionModule(8,8,m(i,7)),this.setFunctionModule(7,8,m(i,8));for(let o=9;o<15;o++)this.setFunctionModule(14-o,8,m(i,o));for(let o=0;o<8;o++)this.setFunctionModule(this.size-1-o,8,m(i,o));for(let o=8;o<15;o++)this.setFunctionModule(8,this.size-15+o,m(i,o));this.setFunctionModule(8,this.size-8,!0)}drawVersion(){if(this.version<7)return;let e=this.version;for(let t=0;t<12;t++)e=e<<1^(e>>>11)*7973;const r=this.version<<12|e;g(r>>>18==0);for(let t=0;t<18;t++){const i=m(r,t),o=this.size-11+t%3,d=Math.floor(t/3);this.setFunctionModule(o,d,i),this.setFunctionModule(d,o,i)}}drawFinderPattern(e,r){for(let t=-4;t<=4;t++)for(let i=-4;i<=4;i++){const o=Math.max(Math.abs(i),Math.abs(t)),d=e+i,c=r+t;0<=d&&d<this.size&&0<=c&&c<this.size&&this.setFunctionModule(d,c,o!=2&&o!=4)}}drawAlignmentPattern(e,r){for(let t=-2;t<=2;t++)for(let i=-2;i<=2;i++)this.setFunctionModule(e+i,r+t,Math.max(Math.abs(i),Math.abs(t))!=1)}setFunctionModule(e,r,t){this.modules[r][e]=t,this.isFunction[r][e]=!0}addEccAndInterleave(e){const r=this.version,t=this.errorCorrectionLevel;if(e.length!=x.getNumDataCodewords(r,t))throw new RangeError("Invalid argument");const i=x.NUM_ERROR_CORRECTION_BLOCKS[t.ordinal][r],o=x.ECC_CODEWORDS_PER_BLOCK[t.ordinal][r],d=Math.floor(x.getNumRawDataModules(r)/8),c=i-d%i,p=Math.floor(d/i);let u=[];const j=x.reedSolomonComputeDivisor(o);for(let f=0,E=0;f<i;f++){let R=e.slice(E,E+p-o+(f<c?0:1));E+=R.length;const y=x.reedSolomonComputeRemainder(R,j);f<c&&R.push(0),u.push(R.concat(y))}let N=[];for(let f=0;f<u[0].length;f++)u.forEach((E,R)=>{(f!=p-o||R>=c)&&N.push(E[f])});return g(N.length==d),N}drawCodewords(e){if(e.length!=Math.floor(x.getNumRawDataModules(this.version)/8))throw new RangeError("Invalid argument");let r=0;for(let t=this.size-1;t>=1;t-=2){t==6&&(t=5);for(let i=0;i<this.size;i++)for(let o=0;o<2;o++){const d=t-o,p=(t+1&2)==0?this.size-1-i:i;!this.isFunction[p][d]&&r<e.length*8&&(this.modules[p][d]=m(e[r>>>3],7-(r&7)),r++)}}g(r==e.length*8)}applyMask(e){if(e<0||e>7)throw new RangeError("Mask value out of range");for(let r=0;r<this.size;r++)for(let t=0;t<this.size;t++){let i;switch(e){case 0:i=(t+r)%2==0;break;case 1:i=r%2==0;break;case 2:i=t%3==0;break;case 3:i=(t+r)%3==0;break;case 4:i=(Math.floor(t/3)+Math.floor(r/2))%2==0;break;case 5:i=t*r%2+t*r%3==0;break;case 6:i=(t*r%2+t*r%3)%2==0;break;case 7:i=((t+r)%2+t*r%3)%2==0;break;default:throw new Error("Unreachable")}!this.isFunction[r][t]&&i&&(this.modules[r][t]=!this.modules[r][t])}}getPenaltyScore(){let e=0;for(let o=0;o<this.size;o++){let d=!1,c=0,p=[0,0,0,0,0,0,0];for(let u=0;u<this.size;u++)this.modules[o][u]==d?(c++,c==5?e+=x.PENALTY_N1:c>5&&e++):(this.finderPenaltyAddHistory(c,p),d||(e+=this.finderPenaltyCountPatterns(p)*x.PENALTY_N3),d=this.modules[o][u],c=1);e+=this.finderPenaltyTerminateAndCount(d,c,p)*x.PENALTY_N3}for(let o=0;o<this.size;o++){let d=!1,c=0,p=[0,0,0,0,0,0,0];for(let u=0;u<this.size;u++)this.modules[u][o]==d?(c++,c==5?e+=x.PENALTY_N1:c>5&&e++):(this.finderPenaltyAddHistory(c,p),d||(e+=this.finderPenaltyCountPatterns(p)*x.PENALTY_N3),d=this.modules[u][o],c=1);e+=this.finderPenaltyTerminateAndCount(d,c,p)*x.PENALTY_N3}for(let o=0;o<this.size-1;o++)for(let d=0;d<this.size-1;d++){const c=this.modules[o][d];c==this.modules[o][d+1]&&c==this.modules[o+1][d]&&c==this.modules[o+1][d+1]&&(e+=x.PENALTY_N2)}let r=0;for(const o of this.modules)r=o.reduce((d,c)=>d+(c?1:0),r);const t=this.size*this.size,i=Math.ceil(Math.abs(r*20-t*10)/t)-1;return g(0<=i&&i<=9),e+=i*x.PENALTY_N4,g(0<=e&&e<=2568888),e}getAlignmentPatternPositions(){if(this.version==1)return[];{const e=Math.floor(this.version/7)+2,r=this.version==32?26:Math.ceil((this.version*4+4)/(e*2-2))*2;let t=[6];for(let i=this.size-7;t.length<e;i-=r)t.splice(1,0,i);return t}}static getNumRawDataModules(e){if(e<x.MIN_VERSION||e>x.MAX_VERSION)throw new RangeError("Version number out of range");let r=(16*e+128)*e+64;if(e>=2){const t=Math.floor(e/7)+2;r-=(25*t-10)*t-55,e>=7&&(r-=36)}return g(208<=r&&r<=29648),r}static getNumDataCodewords(e,r){return Math.floor(x.getNumRawDataModules(e)/8)-x.ECC_CODEWORDS_PER_BLOCK[r.ordinal][e]*x.NUM_ERROR_CORRECTION_BLOCKS[r.ordinal][e]}static reedSolomonComputeDivisor(e){if(e<1||e>255)throw new RangeError("Degree out of range");let r=[];for(let i=0;i<e-1;i++)r.push(0);r.push(1);let t=1;for(let i=0;i<e;i++){for(let o=0;o<r.length;o++)r[o]=x.reedSolomonMultiply(r[o],t),o+1<r.length&&(r[o]^=r[o+1]);t=x.reedSolomonMultiply(t,2)}return r}static reedSolomonComputeRemainder(e,r){let t=r.map(i=>0);for(const i of e){const o=i^t.shift();t.push(0),r.forEach((d,c)=>t[c]^=x.reedSolomonMultiply(d,o))}return t}static reedSolomonMultiply(e,r){if(e>>>8||r>>>8)throw new RangeError("Byte out of range");let t=0;for(let i=7;i>=0;i--)t=t<<1^(t>>>7)*285,t^=(r>>>i&1)*e;return g(t>>>8==0),t}finderPenaltyCountPatterns(e){const r=e[1];g(r<=this.size*3);const t=r>0&&e[2]==r&&e[3]==r*3&&e[4]==r&&e[5]==r;return(t&&e[0]>=r*4&&e[6]>=r?1:0)+(t&&e[6]>=r*4&&e[0]>=r?1:0)}finderPenaltyTerminateAndCount(e,r,t){return e&&(this.finderPenaltyAddHistory(r,t),r=0),r+=this.size,this.finderPenaltyAddHistory(r,t),this.finderPenaltyCountPatterns(t)}finderPenaltyAddHistory(e,r){r[0]==0&&(e+=this.size),r.pop(),r.unshift(e)}};n.MIN_VERSION=1,n.MAX_VERSION=40,n.PENALTY_N1=3,n.PENALTY_N2=3,n.PENALTY_N3=40,n.PENALTY_N4=10,n.ECC_CODEWORDS_PER_BLOCK=[[-1,7,10,15,20,26,18,20,24,30,18,20,24,26,30,22,24,28,30,28,28,28,28,30,30,26,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30],[-1,10,16,26,18,24,16,18,22,22,26,30,22,22,24,24,28,28,26,26,26,26,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28],[-1,13,22,18,26,18,24,18,22,20,24,28,26,24,20,30,24,28,28,26,30,28,30,30,30,30,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30],[-1,17,28,22,16,22,28,26,26,24,28,24,28,22,24,24,30,28,28,26,28,30,24,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30]],n.NUM_ERROR_CORRECTION_BLOCKS=[[-1,1,1,1,1,1,2,2,2,2,4,4,4,4,4,6,6,6,6,7,8,8,9,9,10,12,12,12,13,14,15,16,17,18,19,19,20,21,22,24,25],[-1,1,1,1,2,2,4,4,4,5,5,5,8,9,9,10,10,11,13,14,16,17,17,18,20,21,23,25,26,28,29,31,33,35,37,38,40,43,45,47,49],[-1,1,1,2,2,4,4,6,6,8,8,8,10,12,16,12,17,16,18,21,20,23,23,25,27,29,34,34,35,38,40,43,45,48,51,53,56,59,62,65,68],[-1,1,1,2,4,4,4,5,6,8,8,11,11,16,16,18,16,19,21,25,25,25,34,30,32,35,37,40,42,45,48,51,54,57,60,63,66,70,74,77,81]],a.QrCode=n;function l(C,e,r){if(e<0||e>31||C>>>e)throw new RangeError("Value out of range");for(let t=e-1;t>=0;t--)r.push(C>>>t&1)}function m(C,e){return(C>>>e&1)!=0}function g(C){if(!C)throw new Error("Assertion error")}const h=class w{constructor(e,r,t){if(this.mode=e,this.numChars=r,this.bitData=t,r<0)throw new RangeError("Invalid argument");this.bitData=t.slice()}static makeBytes(e){let r=[];for(const t of e)l(t,8,r);return new w(w.Mode.BYTE,e.length,r)}static makeNumeric(e){if(!w.isNumeric(e))throw new RangeError("String contains non-numeric characters");let r=[];for(let t=0;t<e.length;){const i=Math.min(e.length-t,3);l(parseInt(e.substring(t,t+i),10),i*3+1,r),t+=i}return new w(w.Mode.NUMERIC,e.length,r)}static makeAlphanumeric(e){if(!w.isAlphanumeric(e))throw new RangeError("String contains unencodable characters in alphanumeric mode");let r=[],t;for(t=0;t+2<=e.length;t+=2){let i=w.ALPHANUMERIC_CHARSET.indexOf(e.charAt(t))*45;i+=w.ALPHANUMERIC_CHARSET.indexOf(e.charAt(t+1)),l(i,11,r)}return t<e.length&&l(w.ALPHANUMERIC_CHARSET.indexOf(e.charAt(t)),6,r),new w(w.Mode.ALPHANUMERIC,e.length,r)}static makeSegments(e){return e==""?[]:w.isNumeric(e)?[w.makeNumeric(e)]:w.isAlphanumeric(e)?[w.makeAlphanumeric(e)]:[w.makeBytes(w.toUtf8ByteArray(e))]}static makeEci(e){let r=[];if(e<0)throw new RangeError("ECI assignment value out of range");if(e<128)l(e,8,r);else if(e<16384)l(2,2,r),l(e,14,r);else if(e<1e6)l(6,3,r),l(e,21,r);else throw new RangeError("ECI assignment value out of range");return new w(w.Mode.ECI,0,r)}static isNumeric(e){return w.NUMERIC_REGEX.test(e)}static isAlphanumeric(e){return w.ALPHANUMERIC_REGEX.test(e)}getData(){return this.bitData.slice()}static getTotalBits(e,r){let t=0;for(const i of e){const o=i.mode.numCharCountBits(r);if(i.numChars>=1<<o)return 1/0;t+=4+o+i.bitData.length}return t}static toUtf8ByteArray(e){e=encodeURI(e);let r=[];for(let t=0;t<e.length;t++)e.charAt(t)!="%"?r.push(e.charCodeAt(t)):(r.push(parseInt(e.substring(t+1,t+3),16)),t+=2);return r}};h.NUMERIC_REGEX=/^[0-9]*$/,h.ALPHANUMERIC_REGEX=/^[A-Z0-9 $%*+.\/:-]*$/,h.ALPHANUMERIC_CHARSET="0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:";let v=h;a.QrSegment=h})(S||(S={}));(a=>{(n=>{const l=class{constructor(g,h){this.ordinal=g,this.formatBits=h}};l.LOW=new l(0,1),l.MEDIUM=new l(1,0),l.QUARTILE=new l(2,3),l.HIGH=new l(3,2),n.Ecc=l})(a.QrCode||(a.QrCode={}))})(S||(S={}));(a=>{(n=>{const l=class{constructor(g,h){this.modeBits=g,this.numBitsCharCount=h}numCharCountBits(g){return this.numBitsCharCount[Math.floor((g+7)/17)]}};l.NUMERIC=new l(1,[10,12,14]),l.ALPHANUMERIC=new l(2,[9,11,13]),l.BYTE=new l(4,[8,16,16]),l.KANJI=new l(8,[8,10,12]),l.ECI=new l(7,[0,0,0]),n.Mode=l})(a.QrSegment||(a.QrSegment={}))})(S||(S={}));var z=S;var Ce={L:z.QrCode.Ecc.LOW,M:z.QrCode.Ecc.MEDIUM,Q:z.QrCode.Ecc.QUARTILE,H:z.QrCode.Ecc.HIGH},K=128,Z="L",J="#FFFFFF",ee="#000000",te=!1,re=1,Ne=4,we=0,ve=.1;function ie(a,n=0){const l=[];return a.forEach(function(m,g){let h=null;m.forEach(function(v,C){if(!v&&h!==null){l.push(`M${h+n} ${g+n}h${C-h}v1H${h+n}z`),h=null;return}if(C===m.length-1){if(!v)return;h===null?l.push(`M${C+n},${g+n} h1v1H${C+n}z`):l.push(`M${h+n},${g+n} h${C+1-h}v1H${h+n}z`);return}v&&h===null&&(h=C)})}),l.join("")}function oe(a,n){return a.slice().map((l,m)=>m<n.y||m>=n.y+n.h?l:l.map((g,h)=>h<n.x||h>=n.x+n.w?g:!1))}function be(a,n,l,m){if(m==null)return null;const g=a.length+l*2,h=Math.floor(n*ve),v=g/n,C=(m.width||h)*v,e=(m.height||h)*v,r=m.x==null?a.length/2-C/2:m.x*v,t=m.y==null?a.length/2-e/2:m.y*v,i=m.opacity==null?1:m.opacity;let o=null;if(m.excavate){let c=Math.floor(r),p=Math.floor(t),u=Math.ceil(C+r-c),j=Math.ceil(e+t-p);o={x:c,y:p,w:u,h:j}}const d=m.crossOrigin;return{x:r,y:t,h:e,w:C,excavation:o,opacity:i,crossOrigin:d}}function Me(a,n){return n!=null?Math.max(Math.floor(n),0):a?Ne:we}function se({value:a,level:n,minVersion:l,includeMargin:m,marginSize:g,imageSettings:h,size:v,boostLevel:C}){let e=M.useMemo(()=>{const c=(Array.isArray(a)?a:[a]).reduce((p,u)=>(p.push(...z.QrSegment.makeSegments(u)),p),[]);return z.QrCode.encodeSegments(c,Ce[n],l,void 0,void 0,C)},[a,n,l,C]);const{cells:r,margin:t,numCells:i,calculatedImageSettings:o}=M.useMemo(()=>{let d=e.getModules();const c=Me(m,g),p=d.length+c*2,u=be(d,v,c,h);return{cells:d,margin:c,numCells:p,calculatedImageSettings:u}},[e,v,h,m,g]);return{qrcode:e,margin:t,cells:r,numCells:i,calculatedImageSettings:o}}var je=(function(){try{new Path2D().addPath(new Path2D)}catch{return!1}return!0})(),Re=M.forwardRef(function(n,l){const m=n,{value:g,size:h=K,level:v=Z,bgColor:C=J,fgColor:e=ee,includeMargin:r=te,minVersion:t=re,boostLevel:i,marginSize:o,imageSettings:d}=m,p=Q(m,["value","size","level","bgColor","fgColor","includeMargin","minVersion","boostLevel","marginSize","imageSettings"]),{style:u}=p,j=Q(p,["style"]),N=d?.src,f=M.useRef(null),E=M.useRef(null),R=M.useCallback(P=>{f.current=P,typeof l=="function"?l(P):l&&(l.current=P)},[l]),[y,F]=M.useState(!1),{margin:L,cells:B,numCells:D,calculatedImageSettings:A}=se({value:g,level:v,minVersion:t,boostLevel:i,includeMargin:r,marginSize:o,imageSettings:d,size:h});M.useEffect(()=>{if(f.current!=null){const P=f.current,I=P.getContext("2d");if(!I)return;let H=B;const O=E.current,q=A!=null&&O!==null&&O.complete&&O.naturalHeight!==0&&O.naturalWidth!==0;q&&A.excavation!=null&&(H=oe(B,A.excavation));const V=window.devicePixelRatio||1;P.height=P.width=h*V;const Y=h/D*V;I.scale(Y,Y),I.fillStyle=C,I.fillRect(0,0,D,D),I.fillStyle=e,je?I.fill(new Path2D(ie(H,L))):B.forEach(function(le,ce){le.forEach(function(de,me){de&&I.fillRect(me+L,ce+L,1,1)})}),A&&(I.globalAlpha=A.opacity),q&&I.drawImage(O,A.x+L,A.y+L,A.w,A.h)}}),M.useEffect(()=>{F(!1)},[N]);const ae=k({height:h,width:h},u);let $=null;return N!=null&&($=M.createElement("img",{src:N,key:N,style:{display:"none"},onLoad:()=>{F(!0)},ref:E,crossOrigin:A?.crossOrigin})),M.createElement(M.Fragment,null,M.createElement("canvas",k({style:ae,height:h,width:h,ref:R,role:"img"},j)),$)});Re.displayName="QRCodeCanvas";var ne=M.forwardRef(function(n,l){const m=n,{value:g,size:h=K,level:v=Z,bgColor:C=J,fgColor:e=ee,includeMargin:r=te,minVersion:t=re,boostLevel:i,title:o,marginSize:d,imageSettings:c}=m,p=Q(m,["value","size","level","bgColor","fgColor","includeMargin","minVersion","boostLevel","title","marginSize","imageSettings"]),{margin:u,cells:j,numCells:N,calculatedImageSettings:f}=se({value:g,level:v,minVersion:t,boostLevel:i,includeMargin:r,marginSize:d,imageSettings:c,size:h});let E=j,R=null;c!=null&&f!=null&&(f.excavation!=null&&(E=oe(j,f.excavation)),R=M.createElement("image",{href:c.src,height:f.h,width:f.w,x:f.x+u,y:f.y+u,preserveAspectRatio:"none",opacity:f.opacity,crossOrigin:f.crossOrigin}));const y=ie(E,u);return M.createElement("svg",k({height:h,width:h,viewBox:`0 0 ${N} ${N}`,ref:l,role:"img"},p),!!o&&M.createElement("title",null,o),M.createElement("path",{fill:C,d:`M0,0 h${N}v${N}H0z`,shapeRendering:"crispEdges"}),M.createElement("path",{fill:e,d:y,shapeRendering:"crispEdges"}),R)});ne.displayName="QRCodeSVG";const ye=`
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

    .reporte-logo { width: 32mm; height: auto; }

    .reporte-razon {
        font-size: 18pt;
        line-height: 1.15;
        text-wrap: balance;
        font-style: italic;
        color: #1e3a8a;
        text-align: center;
    }

    .reporte-laboratorio {
        font-weight: bold;
        text-align: center;
        font-size: 11pt;
        margin-top: 1mm;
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

    .reporte-titulo span:nth-child(2) { font-size: 12pt; }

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

    /* Cada dato ocupa sólo lo que mide, uno tras otro. */
    .reporte-fila-continua { gap: 8mm; }
    .reporte-fila-continua > * { flex: none; }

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

    .reporte-firma strong { display: block; text-transform: none; }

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
`,Ae="Prohibida la reproducción total o parcial de este documento sin el permiso por escrito de los encargados del Laboratorio. No es válido sin las firmas y sello oficial. El presente ampara sólo las muestras sometidas a los análisis mencionados.";function U(a){if(!a)return"";const[n,l,m]=String(a).slice(0,10).split("-");return n&&l&&m?`${m}/${l}/${n}`:String(a)}function Ie(a){return!a.edad_unidad||["NR","NA"].includes(a.edad_unidad)?"N/R":[a.edad_valor,a.edad_unidad].filter(Boolean).join(" ")}const Pe=a=>[a?.nombre,a?.apellidos].filter(Boolean).join(" ");function b({etiqueta:a,children:n}){return s.jsxs("p",{children:[s.jsxs("span",{className:"reporte-etiqueta",children:[a,":"]}),n]})}function Se({diagnostico:a}){return a.resultado?s.jsx("div",{className:"reporte-resultado-texto",dangerouslySetInnerHTML:{__html:a.resultado}}):s.jsx("div",{className:"reporte-resultado-texto",children:(a.muestras??[]).map(n=>s.jsxs("p",{children:[n.cantidad," ",n.identificacion,n.resultado?`: ${n.resultado}`:"",n.aretes?` (ARETES: ${n.aretes})`:""]},n.id))})}function ze({historia:a,muestra:n,numero:l,total:m,datosGenerales:g,usuario:h,fechaImpresion:v,impresiones:C,firmaAnalista:e}){const r=n.diagnostico,t=a.medico_muestra,i=n.servicio??{},o=[a.numero_caso,i.siglas].filter(Boolean).join("-"),d=(r.muestras??[]).reduce((y,F)=>y+Number(F.cantidad||0),0)||n.cantidad,c=n.tipos_muestra??[],p=c.length>1?(n.tipos_muestra??[]).map(y=>`${y.pivot?.cantidad??""} ${y.nombre}`.trim()).join(", "):[d,c[0]?.nombre].filter(Boolean).join(" "),u=a.direccion,j=u?[`${u.calle} ${u.numero_exterior??""}`.trim(),u.colonia].filter(Boolean).join(" "):"",N=a.explotacion,f=N?[N.nombre,N.direccion,N.municipio?.nombre,N.estado?.nombre].filter(Boolean).join(", "):"",E=g,R=E?[E.direccion,E.colonia,E.municipio?.nombre,E.estado?.nombre].filter(Boolean).join(", "):"";return s.jsxs("div",{className:"reporte",children:[s.jsxs("div",{className:"reporte-encabezado",children:[s.jsx("img",{src:"/images/logo.png",alt:"Logo",className:"reporte-logo"}),s.jsxs("div",{style:{flex:1},children:[s.jsx("p",{className:"reporte-razon",children:E?.razon_social}),s.jsx("p",{className:"reporte-laboratorio",children:E?.nombre_laboratorio})]})]}),s.jsxs("div",{className:"reporte-titulo",children:[s.jsx("span",{children:"F070"}),s.jsx("span",{children:"Informe de resultados"}),s.jsx("span",{})]}),s.jsxs("div",{className:"reporte-caja",children:[s.jsxs("div",{className:"reporte-fila",children:[s.jsxs("p",{className:"reporte-caso",children:[s.jsx("span",{className:"reporte-etiqueta",children:"Caso:"}),o]}),s.jsxs("div",{className:"reporte-fechas",children:[s.jsx(b,{etiqueta:"Fecha Recepción",children:U(a.fecha_recepcion)}),s.jsx(b,{etiqueta:"Fecha Realización",children:U(r.fecha_realizacion)}),s.jsx(b,{etiqueta:"Fecha Emisión",children:U(r.fecha_emision)})]})]}),s.jsxs("div",{style:{marginTop:"2mm"},children:[s.jsx(b,{etiqueta:"Propietario",children:Pe(a.propietario)}),s.jsx(b,{etiqueta:"Dirección",children:j}),s.jsxs("div",{className:"reporte-fila reporte-fila-continua",children:[s.jsx(b,{etiqueta:"Municipio",children:u?.municipio?.nombre}),s.jsx(b,{etiqueta:"Estado",children:u?.estado?.nombre})]})]})]}),s.jsxs("div",{className:"reporte-caja",children:[s.jsxs("div",{className:"reporte-fila",children:[s.jsx(b,{etiqueta:"Especie",children:a.especie?.nombre}),s.jsx(b,{etiqueta:"Raza",children:a.raza?.nombre}),s.jsx(b,{etiqueta:"Sexo",children:a.sexo}),s.jsx(b,{etiqueta:"Edad",children:Ie(a)})]}),s.jsxs("div",{className:"reporte-fila",style:{marginTop:"1mm"},children:[s.jsx(b,{etiqueta:"Análisis",children:i.descripcion}),s.jsx(b,{etiqueta:"Realizado en",children:p})]}),s.jsx("div",{className:"reporte-fila",style:{marginTop:"2mm"},children:s.jsx(b,{etiqueta:"Método",children:i.metodo?.nombre})}),s.jsxs("div",{className:"reporte-fila",style:{marginTop:"2mm"},children:[s.jsxs("div",{style:{flex:2},children:[s.jsx(b,{etiqueta:"Explotación",children:f}),s.jsx(b,{etiqueta:"Función Zootécnica",children:a.funcionZootecnica?.nombre}),t&&s.jsx(b,{etiqueta:"Médico de muestra",children:t})]}),s.jsx(b,{etiqueta:"Cantidad de Animales",children:a.animales_explotacion??"N/R"})]})]}),(i.normas??[]).length>0&&s.jsx("div",{className:"reporte-normas",children:i.normas.map(y=>s.jsx("p",{children:y.descripcion||y.nombre},y.id))}),s.jsxs("div",{className:"reporte-caja reporte-resultado",children:[s.jsxs("div",{className:"reporte-resultado-cuerpo",children:[s.jsx("p",{className:"reporte-etiqueta",children:"Resultado:"}),s.jsx(Se,{diagnostico:r}),s.jsx(pe,{extras:r.extras})]}),n.url_validacion&&s.jsxs("div",{className:"reporte-qr",children:[s.jsx(ne,{value:n.url_validacion,level:"M",marginSize:0}),s.jsx("span",{children:"Valide este resultado"})]})]}),s.jsxs("div",{className:"reporte-caja reporte-firmas",children:[s.jsxs("div",{className:"reporte-firma",children:[e,s.jsx("strong",{children:"Analista"})]}),s.jsxs("div",{className:"reporte-firma",children:[E?.jefe_laboratorio,s.jsx("strong",{children:"Jefe de laboratorio"})]})]}),s.jsx("div",{className:"reporte-caja",children:s.jsx(b,{etiqueta:"Comentarios",children:n.notas})}),s.jsxs("div",{className:"reporte-pie",children:[s.jsxs("div",{children:[s.jsx("p",{children:Ae}),s.jsx("p",{style:{fontWeight:"bold"},children:"El presente resultado invalida impresiones anteriores del mismo."}),R&&s.jsx("p",{style:{marginTop:"2mm"},children:R})]}),s.jsxs("div",{className:"reporte-pie-datos",children:[s.jsxs("span",{children:["Fecha Impresión: ",v]}),s.jsx("span",{}),s.jsxs("span",{children:["Num. Impresión: ",C]}),s.jsxs("span",{children:["Diag. ",l," de ",m]}),s.jsxs("span",{children:["Usuario: ",h]}),s.jsx("span",{children:"Pág. 1 de 1"}),E?.telefono&&s.jsxs("span",{children:["Tel: ",E.telefono]}),s.jsx("span",{}),E?.email&&s.jsxs("span",{children:["E-mail: ",E.email]})]})]})]})}function De({historia:a,muestra:n,numero:l,total:m,datosGenerales:g,firmaAnalista:h,usuario:v,fechaImpresion:C,puedeImprimir:e=!1,puedeReimprimir:r=!1}){const[t,i]=_.useState({impresiones:n.diagnostico?.impresiones??0,fechaImpresion:C}),[o,d]=_.useState(!1),[c,p]=_.useState(!1),[u,j]=_.useState(null);_.useEffect(()=>{c&&(p(!1),window.print())},[c]);const N=t.impresiones>0,f=N?r:e,E=async()=>{d(!0),j(null);try{const{data:R}=await fe.post(route("historias-clinicas.imprimir-resultado",[a.id,n.id]));i({impresiones:R.impresiones,fechaImpresion:R.fechaImpresion}),p(!0)}catch{j("No se pudo registrar la impresión. Intenta de nuevo.")}finally{d(!1)}};return s.jsxs(s.Fragment,{children:[s.jsx(ue,{title:`Vista previa caso ${a.numero_caso} — ${n.servicio?.siglas??""}`}),s.jsx("style",{children:ye}),s.jsxs("div",{className:"no-imprimir flex items-center gap-4 p-4",children:[s.jsx(he,{href:route("historias-clinicas.resultados",a.id),className:"text-sm text-indigo-600 hover:text-indigo-900",children:"← Volver a los análisis"}),s.jsx("span",{className:"text-sm font-medium text-gray-500",children:"Vista previa"}),f?s.jsx("button",{type:"button",onClick:E,disabled:o,className:"rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-hover disabled:opacity-50",children:o?"Imprimiendo…":N?"Reimprimir":"Imprimir"}):s.jsx("span",{className:"text-sm text-gray-500",children:N?"No tienes permiso para reimprimir.":ge}),u&&s.jsx("span",{className:"text-sm text-red-600",children:u})]}),!f&&!c&&s.jsx(xe,{}),s.jsx("div",{className:"reporte-fondo",children:s.jsx(ze,{historia:a,muestra:n,numero:l,total:m,datosGenerales:g,firmaAnalista:h,usuario:v,fechaImpresion:t.fechaImpresion,impresiones:t.impresiones})})]})}export{De as default};
