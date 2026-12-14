import{R as b,r as _,j as o,H as me,L as he,f as fe}from"./app-CptAg1TM.js";import pe from"./_detalleDiagnostico-D7IOIMqQ.js";import{M as ge,S as xe}from"./SinPermisoImprimir-D-u0ChkZ.js";import"./_titulos-5B6XyzVa.js";var Ee=Object.defineProperty,T=Object.getOwnPropertySymbols,X=Object.prototype.hasOwnProperty,W=Object.prototype.propertyIsEnumerable,G=(a,n,l)=>n in a?Ee(a,n,{enumerable:!0,configurable:!0,writable:!0,value:l}):a[n]=l,k=(a,n)=>{for(var l in n||(n={}))X.call(n,l)&&G(a,l,n[l]);if(T)for(var l of T(n))W.call(n,l)&&G(a,l,n[l]);return a},Q=(a,n)=>{var l={};for(var u in a)X.call(a,u)&&n.indexOf(u)<0&&(l[u]=a[u]);if(a!=null&&T)for(var u of T(a))n.indexOf(u)<0&&W.call(a,u)&&(l[u]=a[u]);return l};var S;(a=>{const n=class x{constructor(e,r,t,i){if(this.version=e,this.errorCorrectionLevel=r,this.modules=[],this.isFunction=[],e<x.MIN_VERSION||e>x.MAX_VERSION)throw new RangeError("Version value out of range");if(i<-1||i>7)throw new RangeError("Mask value out of range");this.size=e*4+17;let s=[];for(let c=0;c<this.size;c++)s.push(!1);for(let c=0;c<this.size;c++)this.modules.push(s.slice()),this.isFunction.push(s.slice());this.drawFunctionPatterns();const d=this.addEccAndInterleave(t);if(this.drawCodewords(d),i==-1){let c=1e9;for(let p=0;p<8;p++){this.applyMask(p),this.drawFormatBits(p);const m=this.getPenaltyScore();m<c&&(i=p,c=m),this.applyMask(p)}}g(0<=i&&i<=7),this.mask=i,this.applyMask(i),this.drawFormatBits(i),this.isFunction=[]}static encodeText(e,r){const t=a.QrSegment.makeSegments(e);return x.encodeSegments(t,r)}static encodeBinary(e,r){const t=a.QrSegment.makeBytes(e);return x.encodeSegments([t],r)}static encodeSegments(e,r,t=1,i=40,s=-1,d=!0){if(!(x.MIN_VERSION<=t&&t<=i&&i<=x.MAX_VERSION)||s<-1||s>7)throw new RangeError("Invalid value");let c,p;for(c=t;;c++){const f=x.getNumDataCodewords(c,r)*8,E=v.getTotalBits(e,c);if(E<=f){p=E;break}if(c>=i)throw new RangeError("Data too long")}for(const f of[x.Ecc.MEDIUM,x.Ecc.QUARTILE,x.Ecc.HIGH])d&&p<=x.getNumDataCodewords(c,f)*8&&(r=f);let m=[];for(const f of e){l(f.mode.modeBits,4,m),l(f.numChars,f.mode.numCharCountBits(c),m);for(const E of f.getData())m.push(E)}g(m.length==p);const j=x.getNumDataCodewords(c,r)*8;g(m.length<=j),l(0,Math.min(4,j-m.length),m),l(0,(8-m.length%8)%8,m),g(m.length%8==0);for(let f=236;m.length<j;f^=253)l(f,8,m);let N=[];for(;N.length*8<m.length;)N.push(0);return m.forEach((f,E)=>N[E>>>3]|=f<<7-(E&7)),new x(c,r,N,s)}getModule(e,r){return 0<=e&&e<this.size&&0<=r&&r<this.size&&this.modules[r][e]}getModules(){return this.modules}drawFunctionPatterns(){for(let t=0;t<this.size;t++)this.setFunctionModule(6,t,t%2==0),this.setFunctionModule(t,6,t%2==0);this.drawFinderPattern(3,3),this.drawFinderPattern(this.size-4,3),this.drawFinderPattern(3,this.size-4);const e=this.getAlignmentPatternPositions(),r=e.length;for(let t=0;t<r;t++)for(let i=0;i<r;i++)t==0&&i==0||t==0&&i==r-1||t==r-1&&i==0||this.drawAlignmentPattern(e[t],e[i]);this.drawFormatBits(0),this.drawVersion()}drawFormatBits(e){const r=this.errorCorrectionLevel.formatBits<<3|e;let t=r;for(let s=0;s<10;s++)t=t<<1^(t>>>9)*1335;const i=(r<<10|t)^21522;g(i>>>15==0);for(let s=0;s<=5;s++)this.setFunctionModule(8,s,u(i,s));this.setFunctionModule(8,7,u(i,6)),this.setFunctionModule(8,8,u(i,7)),this.setFunctionModule(7,8,u(i,8));for(let s=9;s<15;s++)this.setFunctionModule(14-s,8,u(i,s));for(let s=0;s<8;s++)this.setFunctionModule(this.size-1-s,8,u(i,s));for(let s=8;s<15;s++)this.setFunctionModule(8,this.size-15+s,u(i,s));this.setFunctionModule(8,this.size-8,!0)}drawVersion(){if(this.version<7)return;let e=this.version;for(let t=0;t<12;t++)e=e<<1^(e>>>11)*7973;const r=this.version<<12|e;g(r>>>18==0);for(let t=0;t<18;t++){const i=u(r,t),s=this.size-11+t%3,d=Math.floor(t/3);this.setFunctionModule(s,d,i),this.setFunctionModule(d,s,i)}}drawFinderPattern(e,r){for(let t=-4;t<=4;t++)for(let i=-4;i<=4;i++){const s=Math.max(Math.abs(i),Math.abs(t)),d=e+i,c=r+t;0<=d&&d<this.size&&0<=c&&c<this.size&&this.setFunctionModule(d,c,s!=2&&s!=4)}}drawAlignmentPattern(e,r){for(let t=-2;t<=2;t++)for(let i=-2;i<=2;i++)this.setFunctionModule(e+i,r+t,Math.max(Math.abs(i),Math.abs(t))!=1)}setFunctionModule(e,r,t){this.modules[r][e]=t,this.isFunction[r][e]=!0}addEccAndInterleave(e){const r=this.version,t=this.errorCorrectionLevel;if(e.length!=x.getNumDataCodewords(r,t))throw new RangeError("Invalid argument");const i=x.NUM_ERROR_CORRECTION_BLOCKS[t.ordinal][r],s=x.ECC_CODEWORDS_PER_BLOCK[t.ordinal][r],d=Math.floor(x.getNumRawDataModules(r)/8),c=i-d%i,p=Math.floor(d/i);let m=[];const j=x.reedSolomonComputeDivisor(s);for(let f=0,E=0;f<i;f++){let R=e.slice(E,E+p-s+(f<c?0:1));E+=R.length;const y=x.reedSolomonComputeRemainder(R,j);f<c&&R.push(0),m.push(R.concat(y))}let N=[];for(let f=0;f<m[0].length;f++)m.forEach((E,R)=>{(f!=p-s||R>=c)&&N.push(E[f])});return g(N.length==d),N}drawCodewords(e){if(e.length!=Math.floor(x.getNumRawDataModules(this.version)/8))throw new RangeError("Invalid argument");let r=0;for(let t=this.size-1;t>=1;t-=2){t==6&&(t=5);for(let i=0;i<this.size;i++)for(let s=0;s<2;s++){const d=t-s,p=(t+1&2)==0?this.size-1-i:i;!this.isFunction[p][d]&&r<e.length*8&&(this.modules[p][d]=u(e[r>>>3],7-(r&7)),r++)}}g(r==e.length*8)}applyMask(e){if(e<0||e>7)throw new RangeError("Mask value out of range");for(let r=0;r<this.size;r++)for(let t=0;t<this.size;t++){let i;switch(e){case 0:i=(t+r)%2==0;break;case 1:i=r%2==0;break;case 2:i=t%3==0;break;case 3:i=(t+r)%3==0;break;case 4:i=(Math.floor(t/3)+Math.floor(r/2))%2==0;break;case 5:i=t*r%2+t*r%3==0;break;case 6:i=(t*r%2+t*r%3)%2==0;break;case 7:i=((t+r)%2+t*r%3)%2==0;break;default:throw new Error("Unreachable")}!this.isFunction[r][t]&&i&&(this.modules[r][t]=!this.modules[r][t])}}getPenaltyScore(){let e=0;for(let s=0;s<this.size;s++){let d=!1,c=0,p=[0,0,0,0,0,0,0];for(let m=0;m<this.size;m++)this.modules[s][m]==d?(c++,c==5?e+=x.PENALTY_N1:c>5&&e++):(this.finderPenaltyAddHistory(c,p),d||(e+=this.finderPenaltyCountPatterns(p)*x.PENALTY_N3),d=this.modules[s][m],c=1);e+=this.finderPenaltyTerminateAndCount(d,c,p)*x.PENALTY_N3}for(let s=0;s<this.size;s++){let d=!1,c=0,p=[0,0,0,0,0,0,0];for(let m=0;m<this.size;m++)this.modules[m][s]==d?(c++,c==5?e+=x.PENALTY_N1:c>5&&e++):(this.finderPenaltyAddHistory(c,p),d||(e+=this.finderPenaltyCountPatterns(p)*x.PENALTY_N3),d=this.modules[m][s],c=1);e+=this.finderPenaltyTerminateAndCount(d,c,p)*x.PENALTY_N3}for(let s=0;s<this.size-1;s++)for(let d=0;d<this.size-1;d++){const c=this.modules[s][d];c==this.modules[s][d+1]&&c==this.modules[s+1][d]&&c==this.modules[s+1][d+1]&&(e+=x.PENALTY_N2)}let r=0;for(const s of this.modules)r=s.reduce((d,c)=>d+(c?1:0),r);const t=this.size*this.size,i=Math.ceil(Math.abs(r*20-t*10)/t)-1;return g(0<=i&&i<=9),e+=i*x.PENALTY_N4,g(0<=e&&e<=2568888),e}getAlignmentPatternPositions(){if(this.version==1)return[];{const e=Math.floor(this.version/7)+2,r=this.version==32?26:Math.ceil((this.version*4+4)/(e*2-2))*2;let t=[6];for(let i=this.size-7;t.length<e;i-=r)t.splice(1,0,i);return t}}static getNumRawDataModules(e){if(e<x.MIN_VERSION||e>x.MAX_VERSION)throw new RangeError("Version number out of range");let r=(16*e+128)*e+64;if(e>=2){const t=Math.floor(e/7)+2;r-=(25*t-10)*t-55,e>=7&&(r-=36)}return g(208<=r&&r<=29648),r}static getNumDataCodewords(e,r){return Math.floor(x.getNumRawDataModules(e)/8)-x.ECC_CODEWORDS_PER_BLOCK[r.ordinal][e]*x.NUM_ERROR_CORRECTION_BLOCKS[r.ordinal][e]}static reedSolomonComputeDivisor(e){if(e<1||e>255)throw new RangeError("Degree out of range");let r=[];for(let i=0;i<e-1;i++)r.push(0);r.push(1);let t=1;for(let i=0;i<e;i++){for(let s=0;s<r.length;s++)r[s]=x.reedSolomonMultiply(r[s],t),s+1<r.length&&(r[s]^=r[s+1]);t=x.reedSolomonMultiply(t,2)}return r}static reedSolomonComputeRemainder(e,r){let t=r.map(i=>0);for(const i of e){const s=i^t.shift();t.push(0),r.forEach((d,c)=>t[c]^=x.reedSolomonMultiply(d,s))}return t}static reedSolomonMultiply(e,r){if(e>>>8||r>>>8)throw new RangeError("Byte out of range");let t=0;for(let i=7;i>=0;i--)t=t<<1^(t>>>7)*285,t^=(r>>>i&1)*e;return g(t>>>8==0),t}finderPenaltyCountPatterns(e){const r=e[1];g(r<=this.size*3);const t=r>0&&e[2]==r&&e[3]==r*3&&e[4]==r&&e[5]==r;return(t&&e[0]>=r*4&&e[6]>=r?1:0)+(t&&e[6]>=r*4&&e[0]>=r?1:0)}finderPenaltyTerminateAndCount(e,r,t){return e&&(this.finderPenaltyAddHistory(r,t),r=0),r+=this.size,this.finderPenaltyAddHistory(r,t),this.finderPenaltyCountPatterns(t)}finderPenaltyAddHistory(e,r){r[0]==0&&(e+=this.size),r.pop(),r.unshift(e)}};n.MIN_VERSION=1,n.MAX_VERSION=40,n.PENALTY_N1=3,n.PENALTY_N2=3,n.PENALTY_N3=40,n.PENALTY_N4=10,n.ECC_CODEWORDS_PER_BLOCK=[[-1,7,10,15,20,26,18,20,24,30,18,20,24,26,30,22,24,28,30,28,28,28,28,30,30,26,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30],[-1,10,16,26,18,24,16,18,22,22,26,30,22,22,24,24,28,28,26,26,26,26,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28],[-1,13,22,18,26,18,24,18,22,20,24,28,26,24,20,30,24,28,28,26,30,28,30,30,30,30,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30],[-1,17,28,22,16,22,28,26,26,24,28,24,28,22,24,24,30,28,28,26,28,30,24,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30]],n.NUM_ERROR_CORRECTION_BLOCKS=[[-1,1,1,1,1,1,2,2,2,2,4,4,4,4,4,6,6,6,6,7,8,8,9,9,10,12,12,12,13,14,15,16,17,18,19,19,20,21,22,24,25],[-1,1,1,1,2,2,4,4,4,5,5,5,8,9,9,10,10,11,13,14,16,17,17,18,20,21,23,25,26,28,29,31,33,35,37,38,40,43,45,47,49],[-1,1,1,2,2,4,4,6,6,8,8,8,10,12,16,12,17,16,18,21,20,23,23,25,27,29,34,34,35,38,40,43,45,48,51,53,56,59,62,65,68],[-1,1,1,2,4,4,4,5,6,8,8,11,11,16,16,18,16,19,21,25,25,25,34,30,32,35,37,40,42,45,48,51,54,57,60,63,66,70,74,77,81]],a.QrCode=n;function l(C,e,r){if(e<0||e>31||C>>>e)throw new RangeError("Value out of range");for(let t=e-1;t>=0;t--)r.push(C>>>t&1)}function u(C,e){return(C>>>e&1)!=0}function g(C){if(!C)throw new Error("Assertion error")}const h=class w{constructor(e,r,t){if(this.mode=e,this.numChars=r,this.bitData=t,r<0)throw new RangeError("Invalid argument");this.bitData=t.slice()}static makeBytes(e){let r=[];for(const t of e)l(t,8,r);return new w(w.Mode.BYTE,e.length,r)}static makeNumeric(e){if(!w.isNumeric(e))throw new RangeError("String contains non-numeric characters");let r=[];for(let t=0;t<e.length;){const i=Math.min(e.length-t,3);l(parseInt(e.substring(t,t+i),10),i*3+1,r),t+=i}return new w(w.Mode.NUMERIC,e.length,r)}static makeAlphanumeric(e){if(!w.isAlphanumeric(e))throw new RangeError("String contains unencodable characters in alphanumeric mode");let r=[],t;for(t=0;t+2<=e.length;t+=2){let i=w.ALPHANUMERIC_CHARSET.indexOf(e.charAt(t))*45;i+=w.ALPHANUMERIC_CHARSET.indexOf(e.charAt(t+1)),l(i,11,r)}return t<e.length&&l(w.ALPHANUMERIC_CHARSET.indexOf(e.charAt(t)),6,r),new w(w.Mode.ALPHANUMERIC,e.length,r)}static makeSegments(e){return e==""?[]:w.isNumeric(e)?[w.makeNumeric(e)]:w.isAlphanumeric(e)?[w.makeAlphanumeric(e)]:[w.makeBytes(w.toUtf8ByteArray(e))]}static makeEci(e){let r=[];if(e<0)throw new RangeError("ECI assignment value out of range");if(e<128)l(e,8,r);else if(e<16384)l(2,2,r),l(e,14,r);else if(e<1e6)l(6,3,r),l(e,21,r);else throw new RangeError("ECI assignment value out of range");return new w(w.Mode.ECI,0,r)}static isNumeric(e){return w.NUMERIC_REGEX.test(e)}static isAlphanumeric(e){return w.ALPHANUMERIC_REGEX.test(e)}getData(){return this.bitData.slice()}static getTotalBits(e,r){let t=0;for(const i of e){const s=i.mode.numCharCountBits(r);if(i.numChars>=1<<s)return 1/0;t+=4+s+i.bitData.length}return t}static toUtf8ByteArray(e){e=encodeURI(e);let r=[];for(let t=0;t<e.length;t++)e.charAt(t)!="%"?r.push(e.charCodeAt(t)):(r.push(parseInt(e.substring(t+1,t+3),16)),t+=2);return r}};h.NUMERIC_REGEX=/^[0-9]*$/,h.ALPHANUMERIC_REGEX=/^[A-Z0-9 $%*+.\/:-]*$/,h.ALPHANUMERIC_CHARSET="0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:";let v=h;a.QrSegment=h})(S||(S={}));(a=>{(n=>{const l=class{constructor(g,h){this.ordinal=g,this.formatBits=h}};l.LOW=new l(0,1),l.MEDIUM=new l(1,0),l.QUARTILE=new l(2,3),l.HIGH=new l(3,2),n.Ecc=l})(a.QrCode||(a.QrCode={}))})(S||(S={}));(a=>{(n=>{const l=class{constructor(g,h){this.modeBits=g,this.numBitsCharCount=h}numCharCountBits(g){return this.numBitsCharCount[Math.floor((g+7)/17)]}};l.NUMERIC=new l(1,[10,12,14]),l.ALPHANUMERIC=new l(2,[9,11,13]),l.BYTE=new l(4,[8,16,16]),l.KANJI=new l(8,[8,10,12]),l.ECI=new l(7,[0,0,0]),n.Mode=l})(a.QrSegment||(a.QrSegment={}))})(S||(S={}));var z=S;var Ce={L:z.QrCode.Ecc.LOW,M:z.QrCode.Ecc.MEDIUM,Q:z.QrCode.Ecc.QUARTILE,H:z.QrCode.Ecc.HIGH},K=128,Z="L",J="#FFFFFF",ee="#000000",te=!1,re=1,Ne=4,we=0,ve=.1;function ie(a,n=0){const l=[];return a.forEach(function(u,g){let h=null;u.forEach(function(v,C){if(!v&&h!==null){l.push(`M${h+n} ${g+n}h${C-h}v1H${h+n}z`),h=null;return}if(C===u.length-1){if(!v)return;h===null?l.push(`M${C+n},${g+n} h1v1H${C+n}z`):l.push(`M${h+n},${g+n} h${C+1-h}v1H${h+n}z`);return}v&&h===null&&(h=C)})}),l.join("")}function oe(a,n){return a.slice().map((l,u)=>u<n.y||u>=n.y+n.h?l:l.map((g,h)=>h<n.x||h>=n.x+n.w?g:!1))}function Me(a,n,l,u){if(u==null)return null;const g=a.length+l*2,h=Math.floor(n*ve),v=g/n,C=(u.width||h)*v,e=(u.height||h)*v,r=u.x==null?a.length/2-C/2:u.x*v,t=u.y==null?a.length/2-e/2:u.y*v,i=u.opacity==null?1:u.opacity;let s=null;if(u.excavate){let c=Math.floor(r),p=Math.floor(t),m=Math.ceil(C+r-c),j=Math.ceil(e+t-p);s={x:c,y:p,w:m,h:j}}const d=u.crossOrigin;return{x:r,y:t,h:e,w:C,excavation:s,opacity:i,crossOrigin:d}}function be(a,n){return n!=null?Math.max(Math.floor(n),0):a?Ne:we}function se({value:a,level:n,minVersion:l,includeMargin:u,marginSize:g,imageSettings:h,size:v,boostLevel:C}){let e=b.useMemo(()=>{const c=(Array.isArray(a)?a:[a]).reduce((p,m)=>(p.push(...z.QrSegment.makeSegments(m)),p),[]);return z.QrCode.encodeSegments(c,Ce[n],l,void 0,void 0,C)},[a,n,l,C]);const{cells:r,margin:t,numCells:i,calculatedImageSettings:s}=b.useMemo(()=>{let d=e.getModules();const c=be(u,g),p=d.length+c*2,m=Me(d,v,c,h);return{cells:d,margin:c,numCells:p,calculatedImageSettings:m}},[e,v,h,u,g]);return{qrcode:e,margin:t,cells:r,numCells:i,calculatedImageSettings:s}}var je=(function(){try{new Path2D().addPath(new Path2D)}catch{return!1}return!0})(),Re=b.forwardRef(function(n,l){const u=n,{value:g,size:h=K,level:v=Z,bgColor:C=J,fgColor:e=ee,includeMargin:r=te,minVersion:t=re,boostLevel:i,marginSize:s,imageSettings:d}=u,p=Q(u,["value","size","level","bgColor","fgColor","includeMargin","minVersion","boostLevel","marginSize","imageSettings"]),{style:m}=p,j=Q(p,["style"]),N=d?.src,f=b.useRef(null),E=b.useRef(null),R=b.useCallback(P=>{f.current=P,typeof l=="function"?l(P):l&&(l.current=P)},[l]),[y,F]=b.useState(!1),{margin:L,cells:B,numCells:D,calculatedImageSettings:A}=se({value:g,level:v,minVersion:t,boostLevel:i,includeMargin:r,marginSize:s,imageSettings:d,size:h});b.useEffect(()=>{if(f.current!=null){const P=f.current,I=P.getContext("2d");if(!I)return;let H=B;const O=E.current,q=A!=null&&O!==null&&O.complete&&O.naturalHeight!==0&&O.naturalWidth!==0;q&&A.excavation!=null&&(H=oe(B,A.excavation));const V=window.devicePixelRatio||1;P.height=P.width=h*V;const Y=h/D*V;I.scale(Y,Y),I.fillStyle=C,I.fillRect(0,0,D,D),I.fillStyle=e,je?I.fill(new Path2D(ie(H,L))):B.forEach(function(le,ce){le.forEach(function(de,ue){de&&I.fillRect(ue+L,ce+L,1,1)})}),A&&(I.globalAlpha=A.opacity),q&&I.drawImage(O,A.x+L,A.y+L,A.w,A.h)}}),b.useEffect(()=>{F(!1)},[N]);const ae=k({height:h,width:h},m);let $=null;return N!=null&&($=b.createElement("img",{src:N,key:N,style:{display:"none"},onLoad:()=>{F(!0)},ref:E,crossOrigin:A?.crossOrigin})),b.createElement(b.Fragment,null,b.createElement("canvas",k({style:ae,height:h,width:h,ref:R,role:"img"},j)),$)});Re.displayName="QRCodeCanvas";var ne=b.forwardRef(function(n,l){const u=n,{value:g,size:h=K,level:v=Z,bgColor:C=J,fgColor:e=ee,includeMargin:r=te,minVersion:t=re,boostLevel:i,title:s,marginSize:d,imageSettings:c}=u,p=Q(u,["value","size","level","bgColor","fgColor","includeMargin","minVersion","boostLevel","title","marginSize","imageSettings"]),{margin:m,cells:j,numCells:N,calculatedImageSettings:f}=se({value:g,level:v,minVersion:t,boostLevel:i,includeMargin:r,marginSize:d,imageSettings:c,size:h});let E=j,R=null;c!=null&&f!=null&&(f.excavation!=null&&(E=oe(j,f.excavation)),R=b.createElement("image",{href:c.src,height:f.h,width:f.w,x:f.x+m,y:f.y+m,preserveAspectRatio:"none",opacity:f.opacity,crossOrigin:f.crossOrigin}));const y=ie(E,m);return b.createElement("svg",k({height:h,width:h,viewBox:`0 0 ${N} ${N}`,ref:l,role:"img"},p),!!s&&b.createElement("title",null,s),b.createElement("path",{fill:C,d:`M0,0 h${N}v${N}H0z`,shapeRendering:"crispEdges"}),b.createElement("path",{fill:e,d:y,shapeRendering:"crispEdges"}),R)});ne.displayName="QRCodeSVG";const ye=`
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

    .reporte-logo { width: 28mm; height: auto; }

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
`,Ae="Prohibida la reproducción total o parcial de este documento sin el permiso por escrito de los encargados del Laboratorio. No es válido sin las firmas y sello oficial. El presente ampara sólo las muestras sometidas a los análisis mencionados.";function U(a){if(!a)return"";const[n,l,u]=String(a).slice(0,10).split("-");return n&&l&&u?`${u}/${l}/${n}`:String(a)}function Ie(a){return!a.edad_unidad||["NR","NA"].includes(a.edad_unidad)?"N/R":[a.edad_valor,a.edad_unidad].filter(Boolean).join(" ")}const Pe=a=>[a?.nombre,a?.apellidos].filter(Boolean).join(" ");function M({etiqueta:a,children:n}){return o.jsxs("p",{children:[o.jsxs("span",{className:"reporte-etiqueta",children:[a,":"]}),n]})}function Se({diagnostico:a}){return a.resultado?o.jsx("div",{className:"reporte-resultado-texto",dangerouslySetInnerHTML:{__html:a.resultado}}):o.jsx("div",{className:"reporte-resultado-texto",children:(a.muestras??[]).map(n=>o.jsxs("p",{children:[n.cantidad," ",n.identificacion,n.resultado?`: ${n.resultado}`:"",n.aretes?` (ARETES: ${n.aretes})`:""]},n.id))})}function ze({historia:a,muestra:n,numero:l,total:u,datosGenerales:g,usuario:h,fechaImpresion:v,impresiones:C,firmaAnalista:e}){const r=n.diagnostico,t=a.medico_muestra,i=n.servicio??{},s=[a.numero_caso,i.siglas].filter(Boolean).join("-"),d=(r.muestras??[]).reduce((y,F)=>y+Number(F.cantidad||0),0)||n.cantidad,c=n.tipos_muestra??[],p=c.length>1?(n.tipos_muestra??[]).map(y=>`${y.pivot?.cantidad??""} ${y.nombre}`.trim()).join(", "):[d,c[0]?.nombre].filter(Boolean).join(" "),m=a.direccion,j=m?[`${m.calle} ${m.numero_exterior??""}`.trim(),m.colonia].filter(Boolean).join(" "):"",N=a.explotacion,f=N?[N.nombre,N.direccion,N.municipio?.nombre,N.estado?.nombre].filter(Boolean).join(", "):"",E=g,R=E?[E.direccion,E.colonia,E.municipio?.nombre,E.estado?.nombre].filter(Boolean).join(", "):"";return o.jsxs("div",{className:"reporte",children:[o.jsxs("div",{className:"reporte-encabezado",children:[o.jsx("img",{src:"/images/logo.png",alt:"Logo",className:"reporte-logo"}),o.jsxs("div",{style:{flex:1},children:[o.jsx("p",{className:"reporte-razon",children:E?.razon_social}),o.jsx("p",{className:"reporte-laboratorio",children:E?.nombre_laboratorio})]})]}),o.jsxs("div",{className:"reporte-titulo",children:[o.jsx("span",{children:"F070"}),o.jsx("span",{children:"Informe de resultados"}),o.jsx("span",{})]}),o.jsxs("div",{className:"reporte-caja",children:[o.jsxs("div",{className:"reporte-fila",children:[o.jsxs("p",{className:"reporte-caso",children:[o.jsx("span",{className:"reporte-etiqueta",children:"Caso:"}),s]}),o.jsxs("div",{className:"reporte-fechas",children:[o.jsx(M,{etiqueta:"Fecha Recepción",children:U(a.fecha_recepcion)}),o.jsx(M,{etiqueta:"Fecha Realización",children:U(r.fecha_realizacion)}),o.jsx(M,{etiqueta:"Fecha Emisión",children:U(r.fecha_emision)})]})]}),o.jsxs("div",{style:{marginTop:"2mm"},children:[o.jsx(M,{etiqueta:"Propietario",children:Pe(a.propietario)}),o.jsx(M,{etiqueta:"Dirección",children:j}),o.jsxs("div",{className:"reporte-fila reporte-fila-continua",children:[o.jsx(M,{etiqueta:"Municipio",children:m?.municipio?.nombre}),o.jsx(M,{etiqueta:"Estado",children:m?.estado?.nombre})]})]})]}),o.jsxs("div",{className:"reporte-caja",children:[o.jsxs("div",{className:"reporte-fila",children:[o.jsx(M,{etiqueta:"Especie",children:a.especie?.nombre}),o.jsx(M,{etiqueta:"Raza",children:a.raza?.nombre}),o.jsx(M,{etiqueta:"Sexo",children:a.sexo}),o.jsx(M,{etiqueta:"Edad",children:Ie(a)})]}),o.jsxs("div",{className:"reporte-fila",style:{marginTop:"1mm"},children:[o.jsx(M,{etiqueta:"Análisis",children:i.descripcion}),o.jsx(M,{etiqueta:"Realizado en",children:p})]}),o.jsx("div",{className:"reporte-fila",style:{marginTop:"2mm"},children:o.jsx(M,{etiqueta:"Método",children:i.metodo?.nombre})})]}),(i.normas??[]).length>0&&o.jsx("div",{className:"reporte-normas",children:i.normas.map(y=>o.jsx("p",{children:y.descripcion||y.nombre},y.id))}),o.jsxs("div",{className:"reporte-caja reporte-resultado",children:[o.jsxs("div",{className:"reporte-resultado-cuerpo",children:[o.jsx("p",{className:"reporte-etiqueta",children:"Resultado:"}),o.jsx(Se,{diagnostico:r}),o.jsx(pe,{extras:r.extras})]}),n.url_validacion&&o.jsxs("div",{className:"reporte-qr",children:[o.jsx(ne,{value:n.url_validacion,level:"M",marginSize:0}),o.jsx("span",{children:"Valide este resultado"})]})]}),o.jsxs("div",{className:"reporte-caja reporte-firmas",children:[o.jsxs("div",{className:"reporte-firma",children:[e,o.jsx("strong",{children:"Analista"})]}),o.jsxs("div",{className:"reporte-firma",children:[E?.jefe_laboratorio,o.jsx("strong",{children:"Jefe de laboratorio"})]})]}),o.jsx("div",{className:"reporte-caja",children:o.jsx(M,{etiqueta:"Comentarios",children:n.notas})}),o.jsx("div",{className:"reporte-caja",children:o.jsxs("div",{className:"reporte-fila",children:[o.jsxs("div",{style:{flex:2},children:[o.jsx(M,{etiqueta:"Explotación",children:f}),o.jsx(M,{etiqueta:"Función Zootécnica",children:a.funcionZootecnica?.nombre}),t&&o.jsx(M,{etiqueta:"Médico de muestra",children:t})]}),o.jsx(M,{etiqueta:"Cantidad de Animales",children:a.animales_explotacion??"N/R"})]})}),o.jsxs("div",{className:"reporte-pie",children:[o.jsxs("div",{children:[o.jsx("p",{children:Ae}),o.jsx("p",{style:{fontWeight:"bold"},children:"El presente resultado invalida impresiones anteriores del mismo."}),R&&o.jsx("p",{style:{marginTop:"2mm"},children:R})]}),o.jsxs("div",{className:"reporte-pie-datos",children:[o.jsxs("span",{children:["Fecha Impresión: ",v]}),o.jsx("span",{}),o.jsxs("span",{children:["Num. Impresión: ",C]}),o.jsxs("span",{children:["Diag. ",l," de ",u]}),o.jsxs("span",{children:["Usuario: ",h]}),o.jsx("span",{children:"Pág. 1 de 1"}),E?.telefono&&o.jsxs("span",{children:["Tel: ",E.telefono]}),o.jsx("span",{}),E?.email&&o.jsxs("span",{children:["E-mail: ",E.email]})]})]})]})}function De({historia:a,muestra:n,numero:l,total:u,datosGenerales:g,firmaAnalista:h,usuario:v,fechaImpresion:C,puedeImprimir:e=!1,puedeReimprimir:r=!1}){const[t,i]=_.useState({impresiones:n.diagnostico?.impresiones??0,fechaImpresion:C}),[s,d]=_.useState(!1),[c,p]=_.useState(!1),[m,j]=_.useState(null);_.useEffect(()=>{c&&(p(!1),window.print())},[c]);const N=t.impresiones>0,f=N?r:e,E=async()=>{d(!0),j(null);try{const{data:R}=await fe.post(route("historias-clinicas.imprimir-resultado",[a.id,n.id]));i({impresiones:R.impresiones,fechaImpresion:R.fechaImpresion}),p(!0)}catch{j("No se pudo registrar la impresión. Intenta de nuevo.")}finally{d(!1)}};return o.jsxs(o.Fragment,{children:[o.jsx(me,{title:`Vista previa caso ${a.numero_caso} — ${n.servicio?.siglas??""}`}),o.jsx("style",{children:ye}),o.jsxs("div",{className:"no-imprimir flex items-center gap-4 p-4",children:[o.jsx(he,{href:route("historias-clinicas.resultados",a.id),className:"text-sm text-indigo-600 hover:text-indigo-900",children:"← Volver a los análisis"}),o.jsx("span",{className:"text-sm font-medium text-gray-500",children:"Vista previa"}),f?o.jsx("button",{type:"button",onClick:E,disabled:s,className:"rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-hover disabled:opacity-50",children:s?"Imprimiendo…":N?"Reimprimir":"Imprimir"}):o.jsx("span",{className:"text-sm text-gray-500",children:N?"No tienes permiso para reimprimir.":ge}),m&&o.jsx("span",{className:"text-sm text-red-600",children:m})]}),!f&&!c&&o.jsx(xe,{}),o.jsx("div",{className:"reporte-fondo",children:o.jsx(ze,{historia:a,muestra:n,numero:l,total:u,datosGenerales:g,firmaAnalista:h,usuario:v,fechaImpresion:t.fechaImpresion,impresiones:t.impresiones})})]})}export{De as default};
