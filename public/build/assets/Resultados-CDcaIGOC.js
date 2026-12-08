import{R as j,r as F,j as s,H as ue,L as he,f as fe}from"./app-fCV2RUYs.js";import pe from"./_detalleDiagnostico-BiJ4OoIX.js";import{M as ge,S as xe}from"./SinPermisoImprimir-CJN1cPrW.js";import"./_titulos-5B6XyzVa.js";var Ee=Object.defineProperty,T=Object.getOwnPropertySymbols,X=Object.prototype.hasOwnProperty,W=Object.prototype.propertyIsEnumerable,G=(a,n,l)=>n in a?Ee(a,n,{enumerable:!0,configurable:!0,writable:!0,value:l}):a[n]=l,k=(a,n)=>{for(var l in n||(n={}))X.call(n,l)&&G(a,l,n[l]);if(T)for(var l of T(n))W.call(n,l)&&G(a,l,n[l]);return a},Q=(a,n)=>{var l={};for(var m in a)X.call(a,m)&&n.indexOf(m)<0&&(l[m]=a[m]);if(a!=null&&T)for(var m of T(a))n.indexOf(m)<0&&W.call(a,m)&&(l[m]=a[m]);return l};var L;(a=>{const n=class x{constructor(e,r,t,i){if(this.version=e,this.errorCorrectionLevel=r,this.modules=[],this.isFunction=[],e<x.MIN_VERSION||e>x.MAX_VERSION)throw new RangeError("Version value out of range");if(i<-1||i>7)throw new RangeError("Mask value out of range");this.size=e*4+17;let o=[];for(let c=0;c<this.size;c++)o.push(!1);for(let c=0;c<this.size;c++)this.modules.push(o.slice()),this.isFunction.push(o.slice());this.drawFunctionPatterns();const d=this.addEccAndInterleave(t);if(this.drawCodewords(d),i==-1){let c=1e9;for(let f=0;f<8;f++){this.applyMask(f),this.drawFormatBits(f);const u=this.getPenaltyScore();u<c&&(i=f,c=u),this.applyMask(f)}}g(0<=i&&i<=7),this.mask=i,this.applyMask(i),this.drawFormatBits(i),this.isFunction=[]}static encodeText(e,r){const t=a.QrSegment.makeSegments(e);return x.encodeSegments(t,r)}static encodeBinary(e,r){const t=a.QrSegment.makeBytes(e);return x.encodeSegments([t],r)}static encodeSegments(e,r,t=1,i=40,o=-1,d=!0){if(!(x.MIN_VERSION<=t&&t<=i&&i<=x.MAX_VERSION)||o<-1||o>7)throw new RangeError("Invalid value");let c,f;for(c=t;;c++){const p=x.getNumDataCodewords(c,r)*8,E=w.getTotalBits(e,c);if(E<=p){f=E;break}if(c>=i)throw new RangeError("Data too long")}for(const p of[x.Ecc.MEDIUM,x.Ecc.QUARTILE,x.Ecc.HIGH])d&&f<=x.getNumDataCodewords(c,p)*8&&(r=p);let u=[];for(const p of e){l(p.mode.modeBits,4,u),l(p.numChars,p.mode.numCharCountBits(c),u);for(const E of p.getData())u.push(E)}g(u.length==f);const M=x.getNumDataCodewords(c,r)*8;g(u.length<=M),l(0,Math.min(4,M-u.length),u),l(0,(8-u.length%8)%8,u),g(u.length%8==0);for(let p=236;u.length<M;p^=253)l(p,8,u);let N=[];for(;N.length*8<u.length;)N.push(0);return u.forEach((p,E)=>N[E>>>3]|=p<<7-(E&7)),new x(c,r,N,o)}getModule(e,r){return 0<=e&&e<this.size&&0<=r&&r<this.size&&this.modules[r][e]}getModules(){return this.modules}drawFunctionPatterns(){for(let t=0;t<this.size;t++)this.setFunctionModule(6,t,t%2==0),this.setFunctionModule(t,6,t%2==0);this.drawFinderPattern(3,3),this.drawFinderPattern(this.size-4,3),this.drawFinderPattern(3,this.size-4);const e=this.getAlignmentPatternPositions(),r=e.length;for(let t=0;t<r;t++)for(let i=0;i<r;i++)t==0&&i==0||t==0&&i==r-1||t==r-1&&i==0||this.drawAlignmentPattern(e[t],e[i]);this.drawFormatBits(0),this.drawVersion()}drawFormatBits(e){const r=this.errorCorrectionLevel.formatBits<<3|e;let t=r;for(let o=0;o<10;o++)t=t<<1^(t>>>9)*1335;const i=(r<<10|t)^21522;g(i>>>15==0);for(let o=0;o<=5;o++)this.setFunctionModule(8,o,m(i,o));this.setFunctionModule(8,7,m(i,6)),this.setFunctionModule(8,8,m(i,7)),this.setFunctionModule(7,8,m(i,8));for(let o=9;o<15;o++)this.setFunctionModule(14-o,8,m(i,o));for(let o=0;o<8;o++)this.setFunctionModule(this.size-1-o,8,m(i,o));for(let o=8;o<15;o++)this.setFunctionModule(8,this.size-15+o,m(i,o));this.setFunctionModule(8,this.size-8,!0)}drawVersion(){if(this.version<7)return;let e=this.version;for(let t=0;t<12;t++)e=e<<1^(e>>>11)*7973;const r=this.version<<12|e;g(r>>>18==0);for(let t=0;t<18;t++){const i=m(r,t),o=this.size-11+t%3,d=Math.floor(t/3);this.setFunctionModule(o,d,i),this.setFunctionModule(d,o,i)}}drawFinderPattern(e,r){for(let t=-4;t<=4;t++)for(let i=-4;i<=4;i++){const o=Math.max(Math.abs(i),Math.abs(t)),d=e+i,c=r+t;0<=d&&d<this.size&&0<=c&&c<this.size&&this.setFunctionModule(d,c,o!=2&&o!=4)}}drawAlignmentPattern(e,r){for(let t=-2;t<=2;t++)for(let i=-2;i<=2;i++)this.setFunctionModule(e+i,r+t,Math.max(Math.abs(i),Math.abs(t))!=1)}setFunctionModule(e,r,t){this.modules[r][e]=t,this.isFunction[r][e]=!0}addEccAndInterleave(e){const r=this.version,t=this.errorCorrectionLevel;if(e.length!=x.getNumDataCodewords(r,t))throw new RangeError("Invalid argument");const i=x.NUM_ERROR_CORRECTION_BLOCKS[t.ordinal][r],o=x.ECC_CODEWORDS_PER_BLOCK[t.ordinal][r],d=Math.floor(x.getNumRawDataModules(r)/8),c=i-d%i,f=Math.floor(d/i);let u=[];const M=x.reedSolomonComputeDivisor(o);for(let p=0,E=0;p<i;p++){let R=e.slice(E,E+f-o+(p<c?0:1));E+=R.length;const P=x.reedSolomonComputeRemainder(R,M);p<c&&R.push(0),u.push(R.concat(P))}let N=[];for(let p=0;p<u[0].length;p++)u.forEach((E,R)=>{(p!=f-o||R>=c)&&N.push(E[p])});return g(N.length==d),N}drawCodewords(e){if(e.length!=Math.floor(x.getNumRawDataModules(this.version)/8))throw new RangeError("Invalid argument");let r=0;for(let t=this.size-1;t>=1;t-=2){t==6&&(t=5);for(let i=0;i<this.size;i++)for(let o=0;o<2;o++){const d=t-o,f=(t+1&2)==0?this.size-1-i:i;!this.isFunction[f][d]&&r<e.length*8&&(this.modules[f][d]=m(e[r>>>3],7-(r&7)),r++)}}g(r==e.length*8)}applyMask(e){if(e<0||e>7)throw new RangeError("Mask value out of range");for(let r=0;r<this.size;r++)for(let t=0;t<this.size;t++){let i;switch(e){case 0:i=(t+r)%2==0;break;case 1:i=r%2==0;break;case 2:i=t%3==0;break;case 3:i=(t+r)%3==0;break;case 4:i=(Math.floor(t/3)+Math.floor(r/2))%2==0;break;case 5:i=t*r%2+t*r%3==0;break;case 6:i=(t*r%2+t*r%3)%2==0;break;case 7:i=((t+r)%2+t*r%3)%2==0;break;default:throw new Error("Unreachable")}!this.isFunction[r][t]&&i&&(this.modules[r][t]=!this.modules[r][t])}}getPenaltyScore(){let e=0;for(let o=0;o<this.size;o++){let d=!1,c=0,f=[0,0,0,0,0,0,0];for(let u=0;u<this.size;u++)this.modules[o][u]==d?(c++,c==5?e+=x.PENALTY_N1:c>5&&e++):(this.finderPenaltyAddHistory(c,f),d||(e+=this.finderPenaltyCountPatterns(f)*x.PENALTY_N3),d=this.modules[o][u],c=1);e+=this.finderPenaltyTerminateAndCount(d,c,f)*x.PENALTY_N3}for(let o=0;o<this.size;o++){let d=!1,c=0,f=[0,0,0,0,0,0,0];for(let u=0;u<this.size;u++)this.modules[u][o]==d?(c++,c==5?e+=x.PENALTY_N1:c>5&&e++):(this.finderPenaltyAddHistory(c,f),d||(e+=this.finderPenaltyCountPatterns(f)*x.PENALTY_N3),d=this.modules[u][o],c=1);e+=this.finderPenaltyTerminateAndCount(d,c,f)*x.PENALTY_N3}for(let o=0;o<this.size-1;o++)for(let d=0;d<this.size-1;d++){const c=this.modules[o][d];c==this.modules[o][d+1]&&c==this.modules[o+1][d]&&c==this.modules[o+1][d+1]&&(e+=x.PENALTY_N2)}let r=0;for(const o of this.modules)r=o.reduce((d,c)=>d+(c?1:0),r);const t=this.size*this.size,i=Math.ceil(Math.abs(r*20-t*10)/t)-1;return g(0<=i&&i<=9),e+=i*x.PENALTY_N4,g(0<=e&&e<=2568888),e}getAlignmentPatternPositions(){if(this.version==1)return[];{const e=Math.floor(this.version/7)+2,r=this.version==32?26:Math.ceil((this.version*4+4)/(e*2-2))*2;let t=[6];for(let i=this.size-7;t.length<e;i-=r)t.splice(1,0,i);return t}}static getNumRawDataModules(e){if(e<x.MIN_VERSION||e>x.MAX_VERSION)throw new RangeError("Version number out of range");let r=(16*e+128)*e+64;if(e>=2){const t=Math.floor(e/7)+2;r-=(25*t-10)*t-55,e>=7&&(r-=36)}return g(208<=r&&r<=29648),r}static getNumDataCodewords(e,r){return Math.floor(x.getNumRawDataModules(e)/8)-x.ECC_CODEWORDS_PER_BLOCK[r.ordinal][e]*x.NUM_ERROR_CORRECTION_BLOCKS[r.ordinal][e]}static reedSolomonComputeDivisor(e){if(e<1||e>255)throw new RangeError("Degree out of range");let r=[];for(let i=0;i<e-1;i++)r.push(0);r.push(1);let t=1;for(let i=0;i<e;i++){for(let o=0;o<r.length;o++)r[o]=x.reedSolomonMultiply(r[o],t),o+1<r.length&&(r[o]^=r[o+1]);t=x.reedSolomonMultiply(t,2)}return r}static reedSolomonComputeRemainder(e,r){let t=r.map(i=>0);for(const i of e){const o=i^t.shift();t.push(0),r.forEach((d,c)=>t[c]^=x.reedSolomonMultiply(d,o))}return t}static reedSolomonMultiply(e,r){if(e>>>8||r>>>8)throw new RangeError("Byte out of range");let t=0;for(let i=7;i>=0;i--)t=t<<1^(t>>>7)*285,t^=(r>>>i&1)*e;return g(t>>>8==0),t}finderPenaltyCountPatterns(e){const r=e[1];g(r<=this.size*3);const t=r>0&&e[2]==r&&e[3]==r*3&&e[4]==r&&e[5]==r;return(t&&e[0]>=r*4&&e[6]>=r?1:0)+(t&&e[6]>=r*4&&e[0]>=r?1:0)}finderPenaltyTerminateAndCount(e,r,t){return e&&(this.finderPenaltyAddHistory(r,t),r=0),r+=this.size,this.finderPenaltyAddHistory(r,t),this.finderPenaltyCountPatterns(t)}finderPenaltyAddHistory(e,r){r[0]==0&&(e+=this.size),r.pop(),r.unshift(e)}};n.MIN_VERSION=1,n.MAX_VERSION=40,n.PENALTY_N1=3,n.PENALTY_N2=3,n.PENALTY_N3=40,n.PENALTY_N4=10,n.ECC_CODEWORDS_PER_BLOCK=[[-1,7,10,15,20,26,18,20,24,30,18,20,24,26,30,22,24,28,30,28,28,28,28,30,30,26,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30],[-1,10,16,26,18,24,16,18,22,22,26,30,22,22,24,24,28,28,26,26,26,26,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28],[-1,13,22,18,26,18,24,18,22,20,24,28,26,24,20,30,24,28,28,26,30,28,30,30,30,30,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30],[-1,17,28,22,16,22,28,26,26,24,28,24,28,22,24,24,30,28,28,26,28,30,24,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30]],n.NUM_ERROR_CORRECTION_BLOCKS=[[-1,1,1,1,1,1,2,2,2,2,4,4,4,4,4,6,6,6,6,7,8,8,9,9,10,12,12,12,13,14,15,16,17,18,19,19,20,21,22,24,25],[-1,1,1,1,2,2,4,4,4,5,5,5,8,9,9,10,10,11,13,14,16,17,17,18,20,21,23,25,26,28,29,31,33,35,37,38,40,43,45,47,49],[-1,1,1,2,2,4,4,6,6,8,8,8,10,12,16,12,17,16,18,21,20,23,23,25,27,29,34,34,35,38,40,43,45,48,51,53,56,59,62,65,68],[-1,1,1,2,4,4,4,5,6,8,8,11,11,16,16,18,16,19,21,25,25,25,34,30,32,35,37,40,42,45,48,51,54,57,60,63,66,70,74,77,81]],a.QrCode=n;function l(v,e,r){if(e<0||e>31||v>>>e)throw new RangeError("Value out of range");for(let t=e-1;t>=0;t--)r.push(v>>>t&1)}function m(v,e){return(v>>>e&1)!=0}function g(v){if(!v)throw new Error("Assertion error")}const h=class b{constructor(e,r,t){if(this.mode=e,this.numChars=r,this.bitData=t,r<0)throw new RangeError("Invalid argument");this.bitData=t.slice()}static makeBytes(e){let r=[];for(const t of e)l(t,8,r);return new b(b.Mode.BYTE,e.length,r)}static makeNumeric(e){if(!b.isNumeric(e))throw new RangeError("String contains non-numeric characters");let r=[];for(let t=0;t<e.length;){const i=Math.min(e.length-t,3);l(parseInt(e.substring(t,t+i),10),i*3+1,r),t+=i}return new b(b.Mode.NUMERIC,e.length,r)}static makeAlphanumeric(e){if(!b.isAlphanumeric(e))throw new RangeError("String contains unencodable characters in alphanumeric mode");let r=[],t;for(t=0;t+2<=e.length;t+=2){let i=b.ALPHANUMERIC_CHARSET.indexOf(e.charAt(t))*45;i+=b.ALPHANUMERIC_CHARSET.indexOf(e.charAt(t+1)),l(i,11,r)}return t<e.length&&l(b.ALPHANUMERIC_CHARSET.indexOf(e.charAt(t)),6,r),new b(b.Mode.ALPHANUMERIC,e.length,r)}static makeSegments(e){return e==""?[]:b.isNumeric(e)?[b.makeNumeric(e)]:b.isAlphanumeric(e)?[b.makeAlphanumeric(e)]:[b.makeBytes(b.toUtf8ByteArray(e))]}static makeEci(e){let r=[];if(e<0)throw new RangeError("ECI assignment value out of range");if(e<128)l(e,8,r);else if(e<16384)l(2,2,r),l(e,14,r);else if(e<1e6)l(6,3,r),l(e,21,r);else throw new RangeError("ECI assignment value out of range");return new b(b.Mode.ECI,0,r)}static isNumeric(e){return b.NUMERIC_REGEX.test(e)}static isAlphanumeric(e){return b.ALPHANUMERIC_REGEX.test(e)}getData(){return this.bitData.slice()}static getTotalBits(e,r){let t=0;for(const i of e){const o=i.mode.numCharCountBits(r);if(i.numChars>=1<<o)return 1/0;t+=4+o+i.bitData.length}return t}static toUtf8ByteArray(e){e=encodeURI(e);let r=[];for(let t=0;t<e.length;t++)e.charAt(t)!="%"?r.push(e.charCodeAt(t)):(r.push(parseInt(e.substring(t+1,t+3),16)),t+=2);return r}};h.NUMERIC_REGEX=/^[0-9]*$/,h.ALPHANUMERIC_REGEX=/^[A-Z0-9 $%*+.\/:-]*$/,h.ALPHANUMERIC_CHARSET="0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:";let w=h;a.QrSegment=h})(L||(L={}));(a=>{(n=>{const l=class{constructor(g,h){this.ordinal=g,this.formatBits=h}};l.LOW=new l(0,1),l.MEDIUM=new l(1,0),l.QUARTILE=new l(2,3),l.HIGH=new l(3,2),n.Ecc=l})(a.QrCode||(a.QrCode={}))})(L||(L={}));(a=>{(n=>{const l=class{constructor(g,h){this.modeBits=g,this.numBitsCharCount=h}numCharCountBits(g){return this.numBitsCharCount[Math.floor((g+7)/17)]}};l.NUMERIC=new l(1,[10,12,14]),l.ALPHANUMERIC=new l(2,[9,11,13]),l.BYTE=new l(4,[8,16,16]),l.KANJI=new l(8,[8,10,12]),l.ECI=new l(7,[0,0,0]),n.Mode=l})(a.QrSegment||(a.QrSegment={}))})(L||(L={}));var _=L;var ve={L:_.QrCode.Ecc.LOW,M:_.QrCode.Ecc.MEDIUM,Q:_.QrCode.Ecc.QUARTILE,H:_.QrCode.Ecc.HIGH},K=128,Z="L",J="#FFFFFF",ee="#000000",te=!1,re=1,Ne=4,be=0,we=.1;function ie(a,n=0){const l=[];return a.forEach(function(m,g){let h=null;m.forEach(function(w,v){if(!w&&h!==null){l.push(`M${h+n} ${g+n}h${v-h}v1H${h+n}z`),h=null;return}if(v===m.length-1){if(!w)return;h===null?l.push(`M${v+n},${g+n} h1v1H${v+n}z`):l.push(`M${h+n},${g+n} h${v+1-h}v1H${h+n}z`);return}w&&h===null&&(h=v)})}),l.join("")}function se(a,n){return a.slice().map((l,m)=>m<n.y||m>=n.y+n.h?l:l.map((g,h)=>h<n.x||h>=n.x+n.w?g:!1))}function Ce(a,n,l,m){if(m==null)return null;const g=a.length+l*2,h=Math.floor(n*we),w=g/n,v=(m.width||h)*w,e=(m.height||h)*w,r=m.x==null?a.length/2-v/2:m.x*w,t=m.y==null?a.length/2-e/2:m.y*w,i=m.opacity==null?1:m.opacity;let o=null;if(m.excavate){let c=Math.floor(r),f=Math.floor(t),u=Math.ceil(v+r-c),M=Math.ceil(e+t-f);o={x:c,y:f,w:u,h:M}}const d=m.crossOrigin;return{x:r,y:t,h:e,w:v,excavation:o,opacity:i,crossOrigin:d}}function je(a,n){return n!=null?Math.max(Math.floor(n),0):a?Ne:be}function oe({value:a,level:n,minVersion:l,includeMargin:m,marginSize:g,imageSettings:h,size:w,boostLevel:v}){let e=j.useMemo(()=>{const c=(Array.isArray(a)?a:[a]).reduce((f,u)=>(f.push(..._.QrSegment.makeSegments(u)),f),[]);return _.QrCode.encodeSegments(c,ve[n],l,void 0,void 0,v)},[a,n,l,v]);const{cells:r,margin:t,numCells:i,calculatedImageSettings:o}=j.useMemo(()=>{let d=e.getModules();const c=je(m,g),f=d.length+c*2,u=Ce(d,w,c,h);return{cells:d,margin:c,numCells:f,calculatedImageSettings:u}},[e,w,h,m,g]);return{qrcode:e,margin:t,cells:r,numCells:i,calculatedImageSettings:o}}var Me=(function(){try{new Path2D().addPath(new Path2D)}catch{return!1}return!0})(),Re=j.forwardRef(function(n,l){const m=n,{value:g,size:h=K,level:w=Z,bgColor:v=J,fgColor:e=ee,includeMargin:r=te,minVersion:t=re,boostLevel:i,marginSize:o,imageSettings:d}=m,f=Q(m,["value","size","level","bgColor","fgColor","includeMargin","minVersion","boostLevel","marginSize","imageSettings"]),{style:u}=f,M=Q(f,["style"]),N=d?.src,p=j.useRef(null),E=j.useRef(null),R=j.useCallback(z=>{p.current=z,typeof l=="function"?l(z):l&&(l.current=z)},[l]),[P,y]=j.useState(!1),{margin:S,cells:B,numCells:D,calculatedImageSettings:A}=oe({value:g,level:w,minVersion:t,boostLevel:i,includeMargin:r,marginSize:o,imageSettings:d,size:h});j.useEffect(()=>{if(p.current!=null){const z=p.current,I=z.getContext("2d");if(!I)return;let H=B;const O=E.current,q=A!=null&&O!==null&&O.complete&&O.naturalHeight!==0&&O.naturalWidth!==0;q&&A.excavation!=null&&(H=se(B,A.excavation));const V=window.devicePixelRatio||1;z.height=z.width=h*V;const Y=h/D*V;I.scale(Y,Y),I.fillStyle=v,I.fillRect(0,0,D,D),I.fillStyle=e,Me?I.fill(new Path2D(ie(H,S))):B.forEach(function(le,ce){le.forEach(function(de,me){de&&I.fillRect(me+S,ce+S,1,1)})}),A&&(I.globalAlpha=A.opacity),q&&I.drawImage(O,A.x+S,A.y+S,A.w,A.h)}}),j.useEffect(()=>{y(!1)},[N]);const ae=k({height:h,width:h},u);let $=null;return N!=null&&($=j.createElement("img",{src:N,key:N,style:{display:"none"},onLoad:()=>{y(!0)},ref:E,crossOrigin:A?.crossOrigin})),j.createElement(j.Fragment,null,j.createElement("canvas",k({style:ae,height:h,width:h,ref:R,role:"img"},M)),$)});Re.displayName="QRCodeCanvas";var ne=j.forwardRef(function(n,l){const m=n,{value:g,size:h=K,level:w=Z,bgColor:v=J,fgColor:e=ee,includeMargin:r=te,minVersion:t=re,boostLevel:i,title:o,marginSize:d,imageSettings:c}=m,f=Q(m,["value","size","level","bgColor","fgColor","includeMargin","minVersion","boostLevel","title","marginSize","imageSettings"]),{margin:u,cells:M,numCells:N,calculatedImageSettings:p}=oe({value:g,level:w,minVersion:t,boostLevel:i,includeMargin:r,marginSize:d,imageSettings:c,size:h});let E=M,R=null;c!=null&&p!=null&&(p.excavation!=null&&(E=se(M,p.excavation)),R=j.createElement("image",{href:c.src,height:p.h,width:p.w,x:p.x+u,y:p.y+u,preserveAspectRatio:"none",opacity:p.opacity,crossOrigin:p.crossOrigin}));const P=ie(E,u);return j.createElement("svg",k({height:h,width:h,viewBox:`0 0 ${N} ${N}`,ref:l,role:"img"},f),!!o&&j.createElement("title",null,o),j.createElement("path",{fill:v,d:`M0,0 h${N}v${N}H0z`,shapeRendering:"crispEdges"}),j.createElement("path",{fill:e,d:P,shapeRendering:"crispEdges"}),R)});ne.displayName="QRCodeSVG";const ye=`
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
`,Ae="Prohibida la reproducción total o parcial de este documento sin el permiso por escrito de los encargados del Laboratorio. No es válido sin las firmas y sello oficial. El presente ampara sólo las muestras sometidas a los análisis mencionados.";function U(a){if(!a)return"";const[n,l,m]=String(a).slice(0,10).split("-");return n&&l&&m?`${m}/${l}/${n}`:String(a)}function Ie(a){return!a.edad_unidad||["NR","NA"].includes(a.edad_unidad)?"N/R":[a.edad_valor,a.edad_unidad].filter(Boolean).join(" ")}const Pe=a=>[a?.nombre,a?.apellidos].filter(Boolean).join(" ");function C({etiqueta:a,children:n}){return s.jsxs("p",{children:[s.jsxs("span",{className:"reporte-etiqueta",children:[a,":"]}),n]})}function Se({diagnostico:a}){return a.resultado?s.jsx("div",{className:"reporte-resultado-texto",dangerouslySetInnerHTML:{__html:a.resultado}}):s.jsx("div",{className:"reporte-resultado-texto",children:(a.muestras??[]).map(n=>s.jsxs("p",{children:[n.cantidad," ",n.identificacion,n.resultado?`: ${n.resultado}`:"",n.aretes?` (ARETES: ${n.aretes})`:""]},n.id))})}function ze({historia:a,muestra:n,numero:l,total:m,datosGenerales:g,usuario:h,fechaImpresion:w,impresiones:v}){const e=n.diagnostico,r=e.extras?.observaciones?.texto,t=a.medico_muestra,i=n.servicio??{},o=[a.numero_caso,i.siglas].filter(Boolean).join("-"),d=(e.muestras??[]).reduce((y,S)=>y+Number(S.cantidad||0),0)||n.cantidad,c=n.tipos_muestra??[],f=c.length>1?(n.tipos_muestra??[]).map(y=>`${y.pivot?.cantidad??""} ${y.nombre}`.trim()).join(", "):[d,c[0]?.nombre].filter(Boolean).join(" "),u=a.direccion,M=u?[`${u.calle} ${u.numero_exterior??""}`.trim(),u.colonia].filter(Boolean).join(" "):"",N=a.explotacion,p=N?[N.nombre,N.direccion,N.municipio?.nombre,N.estado?.nombre].filter(Boolean).join(", "):"",E=g,R=n.es_influenza_aviar_pcr&&E?.medico_responsable||i.area?.analista_responsable?.nombre,P=E?[E.direccion,E.colonia,E.municipio?.nombre,E.estado?.nombre].filter(Boolean).join(", "):"";return s.jsxs("div",{className:"reporte",children:[s.jsxs("div",{className:"reporte-encabezado",children:[s.jsx("img",{src:"/images/logo.png",alt:"Logo",className:"reporte-logo"}),s.jsxs("div",{style:{flex:1},children:[s.jsx("p",{className:"reporte-razon",children:E?.razon_social}),s.jsx("p",{className:"reporte-laboratorio",children:E?.nombre_laboratorio})]})]}),s.jsxs("div",{className:"reporte-titulo",children:[s.jsx("span",{children:"F070"}),s.jsx("span",{children:"Reporte de Resultados"}),s.jsx("span",{})]}),s.jsxs("div",{className:"reporte-caja",children:[s.jsxs("div",{className:"reporte-fila",children:[s.jsxs("p",{className:"reporte-caso",children:[s.jsx("span",{className:"reporte-etiqueta",children:"Caso:"}),o]}),s.jsxs("div",{className:"reporte-fechas",children:[s.jsx(C,{etiqueta:"Fecha Recepción",children:U(a.fecha_recepcion)}),s.jsx(C,{etiqueta:"Fecha Realización",children:U(e.fecha_realizacion)}),s.jsx(C,{etiqueta:"Fecha Emisión",children:U(e.fecha_emision)})]})]}),s.jsxs("div",{style:{marginTop:"2mm"},children:[s.jsx(C,{etiqueta:"Propietario",children:Pe(a.propietario)}),s.jsx(C,{etiqueta:"Dirección",children:M}),s.jsxs("div",{className:"reporte-fila",children:[s.jsx(C,{etiqueta:"Municipio",children:u?.municipio?.nombre}),s.jsx(C,{etiqueta:"Estado",children:u?.estado?.nombre})]})]})]}),s.jsxs("div",{className:"reporte-caja",children:[s.jsxs("div",{className:"reporte-fila",children:[s.jsx(C,{etiqueta:"Especie",children:a.especie?.nombre}),s.jsx(C,{etiqueta:"Raza",children:a.raza?.nombre}),s.jsx(C,{etiqueta:"Sexo",children:a.sexo}),s.jsx(C,{etiqueta:"Edad",children:Ie(a)})]}),s.jsxs("div",{className:"reporte-fila",style:{marginTop:"1mm"},children:[s.jsx(C,{etiqueta:"Análisis",children:i.descripcion}),s.jsx(C,{etiqueta:"Realizado en",children:f})]}),s.jsx("div",{className:"reporte-fila",style:{marginTop:"2mm"},children:s.jsx(C,{etiqueta:"Método",children:i.metodo?.nombre})})]}),(i.normas??[]).length>0&&s.jsx("div",{className:"reporte-normas",children:i.normas.map(y=>s.jsx("p",{children:y.descripcion||y.nombre},y.id))}),s.jsxs("div",{className:"reporte-caja reporte-resultado",children:[s.jsxs("div",{className:"reporte-resultado-cuerpo",children:[s.jsx("p",{className:"reporte-etiqueta",children:"Resultado:"}),s.jsx(Se,{diagnostico:e}),s.jsx(pe,{extras:e.extras})]}),n.url_validacion&&s.jsxs("div",{className:"reporte-qr",children:[s.jsx(ne,{value:n.url_validacion,level:"M",marginSize:0}),s.jsx("span",{children:"Valide este resultado"})]})]}),s.jsxs("div",{className:"reporte-caja",children:[s.jsx("p",{className:"reporte-etiqueta",children:"Observaciones:"}),r&&s.jsx("p",{className:"reporte-observaciones",children:r})]}),s.jsxs("div",{className:"reporte-caja reporte-firmas",children:[s.jsxs("div",{className:"reporte-firma",children:[R,s.jsx("strong",{children:"Analista"})]}),s.jsxs("div",{className:"reporte-firma",children:[E?.jefe_laboratorio,s.jsx("strong",{children:"Jefe de Laboratorio"})]})]}),s.jsx("div",{className:"reporte-caja",children:s.jsx(C,{etiqueta:"Comentarios",children:n.notas})}),s.jsx("div",{className:"reporte-caja",children:s.jsxs("div",{className:"reporte-fila",children:[s.jsxs("div",{style:{flex:2},children:[s.jsx(C,{etiqueta:"Explotación",children:p}),s.jsx(C,{etiqueta:"Función Zootécnica",children:a.funcionZootecnica?.nombre}),t&&s.jsx(C,{etiqueta:"Médico de muestra",children:t})]}),s.jsx(C,{etiqueta:"Cantidad de Animales",children:a.animales_explotacion??"N/R"})]})}),s.jsxs("div",{className:"reporte-pie",children:[s.jsxs("div",{children:[s.jsx("p",{children:Ae}),s.jsx("p",{style:{fontWeight:"bold"},children:"El presente resultado invalida impresiones anteriores del mismo."}),P&&s.jsx("p",{style:{marginTop:"2mm"},children:P})]}),s.jsxs("div",{className:"reporte-pie-datos",children:[s.jsxs("span",{children:["Fecha Impresión: ",w]}),s.jsx("span",{}),s.jsxs("span",{children:["Num. Impresión: ",v]}),s.jsxs("span",{children:["Diag. ",l," de ",m]}),s.jsxs("span",{children:["Usuario: ",h]}),s.jsx("span",{children:"Pág. 1 de 1"}),E?.telefono&&s.jsxs("span",{children:["Tel: ",E.telefono]}),s.jsx("span",{}),E?.email&&s.jsxs("span",{children:["E-mail: ",E.email]})]})]})]})}function De({historia:a,muestra:n,numero:l,total:m,datosGenerales:g,usuario:h,fechaImpresion:w,puedeImprimir:v=!1,puedeReimprimir:e=!1}){const[r,t]=F.useState({impresiones:n.diagnostico?.impresiones??0,fechaImpresion:w}),[i,o]=F.useState(!1),[d,c]=F.useState(!1),[f,u]=F.useState(null);F.useEffect(()=>{d&&(c(!1),window.print())},[d]);const M=r.impresiones>0,N=M?e:v,p=async()=>{o(!0),u(null);try{const{data:E}=await fe.post(route("historias-clinicas.imprimir-resultado",[a.id,n.id]));t({impresiones:E.impresiones,fechaImpresion:E.fechaImpresion}),c(!0)}catch{u("No se pudo registrar la impresión. Intenta de nuevo.")}finally{o(!1)}};return s.jsxs(s.Fragment,{children:[s.jsx(ue,{title:`Vista previa caso ${a.numero_caso} — ${n.servicio?.siglas??""}`}),s.jsx("style",{children:ye}),s.jsxs("div",{className:"no-imprimir flex items-center gap-4 p-4",children:[s.jsx(he,{href:route("historias-clinicas.resultados",a.id),className:"text-sm text-indigo-600 hover:text-indigo-900",children:"← Volver a los análisis"}),s.jsx("span",{className:"text-sm font-medium text-gray-500",children:"Vista previa"}),N?s.jsx("button",{type:"button",onClick:p,disabled:i,className:"rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-hover disabled:opacity-50",children:i?"Imprimiendo…":M?"Reimprimir":"Imprimir"}):s.jsx("span",{className:"text-sm text-gray-500",children:M?"No tienes permiso para reimprimir.":ge}),f&&s.jsx("span",{className:"text-sm text-red-600",children:f})]}),!N&&!d&&s.jsx(xe,{}),s.jsx("div",{className:"reporte-fondo",children:s.jsx(ze,{historia:a,muestra:n,numero:l,total:m,datosGenerales:g,usuario:h,fechaImpresion:r.fechaImpresion,impresiones:r.impresiones})})]})}export{De as default};
