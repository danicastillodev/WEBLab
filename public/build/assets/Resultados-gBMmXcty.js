import{R as C,_ as Y,r as P,j as o,H as fe,L as ge,f as xe}from"./app-DgVtACSg.js";import Ee from"./_detalleDiagnostico-BMygLwf4.js";import{b as be,a as we}from"./_resultados-CexbnC26.js";import{M as Ne,S as je}from"./SinPermisoImprimir-BVxE8tqD.js";import"./_titulos-5B6XyzVa.js";var ve=Object.defineProperty,F=Object.getOwnPropertySymbols,Z=Object.prototype.hasOwnProperty,J=Object.prototype.propertyIsEnumerable,W=(n,a,s)=>a in n?ve(n,a,{enumerable:!0,configurable:!0,writable:!0,value:s}):n[a]=s,U=(n,a)=>{for(var s in a||(a={}))Z.call(a,s)&&W(n,s,a[s]);if(F)for(var s of F(a))J.call(a,s)&&W(n,s,a[s]);return n},$=(n,a)=>{var s={};for(var c in n)Z.call(n,c)&&a.indexOf(c)<0&&(s[c]=n[c]);if(n!=null&&F)for(var c of F(n))a.indexOf(c)<0&&J.call(n,c)&&(s[c]=n[c]);return s};var L;(n=>{const a=class b{constructor(e,r,t,i){if(this.version=e,this.errorCorrectionLevel=r,this.modules=[],this.isFunction=[],e<b.MIN_VERSION||e>b.MAX_VERSION)throw new RangeError("Version value out of range");if(i<-1||i>7)throw new RangeError("Mask value out of range");this.size=e*4+17;let l=[];for(let d=0;d<this.size;d++)l.push(!1);for(let d=0;d<this.size;d++)this.modules.push(l.slice()),this.isFunction.push(l.slice());this.drawFunctionPatterns();const m=this.addEccAndInterleave(t);if(this.drawCodewords(m),i==-1){let d=1e9;for(let x=0;x<8;x++){this.applyMask(x),this.drawFormatBits(x);const u=this.getPenaltyScore();u<d&&(i=x,d=u),this.applyMask(x)}}f(0<=i&&i<=7),this.mask=i,this.applyMask(i),this.drawFormatBits(i),this.isFunction=[]}static encodeText(e,r){const t=n.QrSegment.makeSegments(e);return b.encodeSegments(t,r)}static encodeBinary(e,r){const t=n.QrSegment.makeBytes(e);return b.encodeSegments([t],r)}static encodeSegments(e,r,t=1,i=40,l=-1,m=!0){if(!(b.MIN_VERSION<=t&&t<=i&&i<=b.MAX_VERSION)||l<-1||l>7)throw new RangeError("Invalid value");let d,x;for(d=t;;d++){const g=b.getNumDataCodewords(d,r)*8,w=p.getTotalBits(e,d);if(w<=g){x=w;break}if(d>=i)throw new RangeError("Data too long")}for(const g of[b.Ecc.MEDIUM,b.Ecc.QUARTILE,b.Ecc.HIGH])m&&x<=b.getNumDataCodewords(d,g)*8&&(r=g);let u=[];for(const g of e){s(g.mode.modeBits,4,u),s(g.numChars,g.mode.numCharCountBits(d),u);for(const w of g.getData())u.push(w)}f(u.length==x);const R=b.getNumDataCodewords(d,r)*8;f(u.length<=R),s(0,Math.min(4,R-u.length),u),s(0,(8-u.length%8)%8,u),f(u.length%8==0);for(let g=236;u.length<R;g^=253)s(g,8,u);let N=[];for(;N.length*8<u.length;)N.push(0);return u.forEach((g,w)=>N[w>>>3]|=g<<7-(w&7)),new b(d,r,N,l)}getModule(e,r){return 0<=e&&e<this.size&&0<=r&&r<this.size&&this.modules[r][e]}getModules(){return this.modules}drawFunctionPatterns(){for(let t=0;t<this.size;t++)this.setFunctionModule(6,t,t%2==0),this.setFunctionModule(t,6,t%2==0);this.drawFinderPattern(3,3),this.drawFinderPattern(this.size-4,3),this.drawFinderPattern(3,this.size-4);const e=this.getAlignmentPatternPositions(),r=e.length;for(let t=0;t<r;t++)for(let i=0;i<r;i++)t==0&&i==0||t==0&&i==r-1||t==r-1&&i==0||this.drawAlignmentPattern(e[t],e[i]);this.drawFormatBits(0),this.drawVersion()}drawFormatBits(e){const r=this.errorCorrectionLevel.formatBits<<3|e;let t=r;for(let l=0;l<10;l++)t=t<<1^(t>>>9)*1335;const i=(r<<10|t)^21522;f(i>>>15==0);for(let l=0;l<=5;l++)this.setFunctionModule(8,l,c(i,l));this.setFunctionModule(8,7,c(i,6)),this.setFunctionModule(8,8,c(i,7)),this.setFunctionModule(7,8,c(i,8));for(let l=9;l<15;l++)this.setFunctionModule(14-l,8,c(i,l));for(let l=0;l<8;l++)this.setFunctionModule(this.size-1-l,8,c(i,l));for(let l=8;l<15;l++)this.setFunctionModule(8,this.size-15+l,c(i,l));this.setFunctionModule(8,this.size-8,!0)}drawVersion(){if(this.version<7)return;let e=this.version;for(let t=0;t<12;t++)e=e<<1^(e>>>11)*7973;const r=this.version<<12|e;f(r>>>18==0);for(let t=0;t<18;t++){const i=c(r,t),l=this.size-11+t%3,m=Math.floor(t/3);this.setFunctionModule(l,m,i),this.setFunctionModule(m,l,i)}}drawFinderPattern(e,r){for(let t=-4;t<=4;t++)for(let i=-4;i<=4;i++){const l=Math.max(Math.abs(i),Math.abs(t)),m=e+i,d=r+t;0<=m&&m<this.size&&0<=d&&d<this.size&&this.setFunctionModule(m,d,l!=2&&l!=4)}}drawAlignmentPattern(e,r){for(let t=-2;t<=2;t++)for(let i=-2;i<=2;i++)this.setFunctionModule(e+i,r+t,Math.max(Math.abs(i),Math.abs(t))!=1)}setFunctionModule(e,r,t){this.modules[r][e]=t,this.isFunction[r][e]=!0}addEccAndInterleave(e){const r=this.version,t=this.errorCorrectionLevel;if(e.length!=b.getNumDataCodewords(r,t))throw new RangeError("Invalid argument");const i=b.NUM_ERROR_CORRECTION_BLOCKS[t.ordinal][r],l=b.ECC_CODEWORDS_PER_BLOCK[t.ordinal][r],m=Math.floor(b.getNumRawDataModules(r)/8),d=i-m%i,x=Math.floor(m/i);let u=[];const R=b.reedSolomonComputeDivisor(l);for(let g=0,w=0;g<i;g++){let y=e.slice(w,w+x-l+(g<d?0:1));w+=y.length;const v=b.reedSolomonComputeRemainder(y,R);g<d&&y.push(0),u.push(y.concat(v))}let N=[];for(let g=0;g<u[0].length;g++)u.forEach((w,y)=>{(g!=x-l||y>=d)&&N.push(w[g])});return f(N.length==m),N}drawCodewords(e){if(e.length!=Math.floor(b.getNumRawDataModules(this.version)/8))throw new RangeError("Invalid argument");let r=0;for(let t=this.size-1;t>=1;t-=2){t==6&&(t=5);for(let i=0;i<this.size;i++)for(let l=0;l<2;l++){const m=t-l,x=(t+1&2)==0?this.size-1-i:i;!this.isFunction[x][m]&&r<e.length*8&&(this.modules[x][m]=c(e[r>>>3],7-(r&7)),r++)}}f(r==e.length*8)}applyMask(e){if(e<0||e>7)throw new RangeError("Mask value out of range");for(let r=0;r<this.size;r++)for(let t=0;t<this.size;t++){let i;switch(e){case 0:i=(t+r)%2==0;break;case 1:i=r%2==0;break;case 2:i=t%3==0;break;case 3:i=(t+r)%3==0;break;case 4:i=(Math.floor(t/3)+Math.floor(r/2))%2==0;break;case 5:i=t*r%2+t*r%3==0;break;case 6:i=(t*r%2+t*r%3)%2==0;break;case 7:i=((t+r)%2+t*r%3)%2==0;break;default:throw new Error("Unreachable")}!this.isFunction[r][t]&&i&&(this.modules[r][t]=!this.modules[r][t])}}getPenaltyScore(){let e=0;for(let l=0;l<this.size;l++){let m=!1,d=0,x=[0,0,0,0,0,0,0];for(let u=0;u<this.size;u++)this.modules[l][u]==m?(d++,d==5?e+=b.PENALTY_N1:d>5&&e++):(this.finderPenaltyAddHistory(d,x),m||(e+=this.finderPenaltyCountPatterns(x)*b.PENALTY_N3),m=this.modules[l][u],d=1);e+=this.finderPenaltyTerminateAndCount(m,d,x)*b.PENALTY_N3}for(let l=0;l<this.size;l++){let m=!1,d=0,x=[0,0,0,0,0,0,0];for(let u=0;u<this.size;u++)this.modules[u][l]==m?(d++,d==5?e+=b.PENALTY_N1:d>5&&e++):(this.finderPenaltyAddHistory(d,x),m||(e+=this.finderPenaltyCountPatterns(x)*b.PENALTY_N3),m=this.modules[u][l],d=1);e+=this.finderPenaltyTerminateAndCount(m,d,x)*b.PENALTY_N3}for(let l=0;l<this.size-1;l++)for(let m=0;m<this.size-1;m++){const d=this.modules[l][m];d==this.modules[l][m+1]&&d==this.modules[l+1][m]&&d==this.modules[l+1][m+1]&&(e+=b.PENALTY_N2)}let r=0;for(const l of this.modules)r=l.reduce((m,d)=>m+(d?1:0),r);const t=this.size*this.size,i=Math.ceil(Math.abs(r*20-t*10)/t)-1;return f(0<=i&&i<=9),e+=i*b.PENALTY_N4,f(0<=e&&e<=2568888),e}getAlignmentPatternPositions(){if(this.version==1)return[];{const e=Math.floor(this.version/7)+2,r=this.version==32?26:Math.ceil((this.version*4+4)/(e*2-2))*2;let t=[6];for(let i=this.size-7;t.length<e;i-=r)t.splice(1,0,i);return t}}static getNumRawDataModules(e){if(e<b.MIN_VERSION||e>b.MAX_VERSION)throw new RangeError("Version number out of range");let r=(16*e+128)*e+64;if(e>=2){const t=Math.floor(e/7)+2;r-=(25*t-10)*t-55,e>=7&&(r-=36)}return f(208<=r&&r<=29648),r}static getNumDataCodewords(e,r){return Math.floor(b.getNumRawDataModules(e)/8)-b.ECC_CODEWORDS_PER_BLOCK[r.ordinal][e]*b.NUM_ERROR_CORRECTION_BLOCKS[r.ordinal][e]}static reedSolomonComputeDivisor(e){if(e<1||e>255)throw new RangeError("Degree out of range");let r=[];for(let i=0;i<e-1;i++)r.push(0);r.push(1);let t=1;for(let i=0;i<e;i++){for(let l=0;l<r.length;l++)r[l]=b.reedSolomonMultiply(r[l],t),l+1<r.length&&(r[l]^=r[l+1]);t=b.reedSolomonMultiply(t,2)}return r}static reedSolomonComputeRemainder(e,r){let t=r.map(i=>0);for(const i of e){const l=i^t.shift();t.push(0),r.forEach((m,d)=>t[d]^=b.reedSolomonMultiply(m,l))}return t}static reedSolomonMultiply(e,r){if(e>>>8||r>>>8)throw new RangeError("Byte out of range");let t=0;for(let i=7;i>=0;i--)t=t<<1^(t>>>7)*285,t^=(r>>>i&1)*e;return f(t>>>8==0),t}finderPenaltyCountPatterns(e){const r=e[1];f(r<=this.size*3);const t=r>0&&e[2]==r&&e[3]==r*3&&e[4]==r&&e[5]==r;return(t&&e[0]>=r*4&&e[6]>=r?1:0)+(t&&e[6]>=r*4&&e[0]>=r?1:0)}finderPenaltyTerminateAndCount(e,r,t){return e&&(this.finderPenaltyAddHistory(r,t),r=0),r+=this.size,this.finderPenaltyAddHistory(r,t),this.finderPenaltyCountPatterns(t)}finderPenaltyAddHistory(e,r){r[0]==0&&(e+=this.size),r.pop(),r.unshift(e)}};a.MIN_VERSION=1,a.MAX_VERSION=40,a.PENALTY_N1=3,a.PENALTY_N2=3,a.PENALTY_N3=40,a.PENALTY_N4=10,a.ECC_CODEWORDS_PER_BLOCK=[[-1,7,10,15,20,26,18,20,24,30,18,20,24,26,30,22,24,28,30,28,28,28,28,30,30,26,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30],[-1,10,16,26,18,24,16,18,22,22,26,30,22,22,24,24,28,28,26,26,26,26,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28],[-1,13,22,18,26,18,24,18,22,20,24,28,26,24,20,30,24,28,28,26,30,28,30,30,30,30,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30],[-1,17,28,22,16,22,28,26,26,24,28,24,28,22,24,24,30,28,28,26,28,30,24,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30]],a.NUM_ERROR_CORRECTION_BLOCKS=[[-1,1,1,1,1,1,2,2,2,2,4,4,4,4,4,6,6,6,6,7,8,8,9,9,10,12,12,12,13,14,15,16,17,18,19,19,20,21,22,24,25],[-1,1,1,1,2,2,4,4,4,5,5,5,8,9,9,10,10,11,13,14,16,17,17,18,20,21,23,25,26,28,29,31,33,35,37,38,40,43,45,47,49],[-1,1,1,2,2,4,4,6,6,8,8,8,10,12,16,12,17,16,18,21,20,23,23,25,27,29,34,34,35,38,40,43,45,48,51,53,56,59,62,65,68],[-1,1,1,2,4,4,4,5,6,8,8,11,11,16,16,18,16,19,21,25,25,25,34,30,32,35,37,40,42,45,48,51,54,57,60,63,66,70,74,77,81]],n.QrCode=a;function s(E,e,r){if(e<0||e>31||E>>>e)throw new RangeError("Value out of range");for(let t=e-1;t>=0;t--)r.push(E>>>t&1)}function c(E,e){return(E>>>e&1)!=0}function f(E){if(!E)throw new Error("Assertion error")}const h=class j{constructor(e,r,t){if(this.mode=e,this.numChars=r,this.bitData=t,r<0)throw new RangeError("Invalid argument");this.bitData=t.slice()}static makeBytes(e){let r=[];for(const t of e)s(t,8,r);return new j(j.Mode.BYTE,e.length,r)}static makeNumeric(e){if(!j.isNumeric(e))throw new RangeError("String contains non-numeric characters");let r=[];for(let t=0;t<e.length;){const i=Math.min(e.length-t,3);s(parseInt(e.substring(t,t+i),10),i*3+1,r),t+=i}return new j(j.Mode.NUMERIC,e.length,r)}static makeAlphanumeric(e){if(!j.isAlphanumeric(e))throw new RangeError("String contains unencodable characters in alphanumeric mode");let r=[],t;for(t=0;t+2<=e.length;t+=2){let i=j.ALPHANUMERIC_CHARSET.indexOf(e.charAt(t))*45;i+=j.ALPHANUMERIC_CHARSET.indexOf(e.charAt(t+1)),s(i,11,r)}return t<e.length&&s(j.ALPHANUMERIC_CHARSET.indexOf(e.charAt(t)),6,r),new j(j.Mode.ALPHANUMERIC,e.length,r)}static makeSegments(e){return e==""?[]:j.isNumeric(e)?[j.makeNumeric(e)]:j.isAlphanumeric(e)?[j.makeAlphanumeric(e)]:[j.makeBytes(j.toUtf8ByteArray(e))]}static makeEci(e){let r=[];if(e<0)throw new RangeError("ECI assignment value out of range");if(e<128)s(e,8,r);else if(e<16384)s(2,2,r),s(e,14,r);else if(e<1e6)s(6,3,r),s(e,21,r);else throw new RangeError("ECI assignment value out of range");return new j(j.Mode.ECI,0,r)}static isNumeric(e){return j.NUMERIC_REGEX.test(e)}static isAlphanumeric(e){return j.ALPHANUMERIC_REGEX.test(e)}getData(){return this.bitData.slice()}static getTotalBits(e,r){let t=0;for(const i of e){const l=i.mode.numCharCountBits(r);if(i.numChars>=1<<l)return 1/0;t+=4+l+i.bitData.length}return t}static toUtf8ByteArray(e){e=encodeURI(e);let r=[];for(let t=0;t<e.length;t++)e.charAt(t)!="%"?r.push(e.charCodeAt(t)):(r.push(parseInt(e.substring(t+1,t+3),16)),t+=2);return r}};h.NUMERIC_REGEX=/^[0-9]*$/,h.ALPHANUMERIC_REGEX=/^[A-Z0-9 $%*+.\/:-]*$/,h.ALPHANUMERIC_CHARSET="0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:";let p=h;n.QrSegment=h})(L||(L={}));(n=>{(a=>{const s=class{constructor(f,h){this.ordinal=f,this.formatBits=h}};s.LOW=new s(0,1),s.MEDIUM=new s(1,0),s.QUARTILE=new s(2,3),s.HIGH=new s(3,2),a.Ecc=s})(n.QrCode||(n.QrCode={}))})(L||(L={}));(n=>{(a=>{const s=class{constructor(f,h){this.modeBits=f,this.numBitsCharCount=h}numCharCountBits(f){return this.numBitsCharCount[Math.floor((f+7)/17)]}};s.NUMERIC=new s(1,[10,12,14]),s.ALPHANUMERIC=new s(2,[9,11,13]),s.BYTE=new s(4,[8,16,16]),s.KANJI=new s(8,[8,10,12]),s.ECI=new s(7,[0,0,0]),a.Mode=s})(n.QrSegment||(n.QrSegment={}))})(L||(L={}));var z=L;var Ce={L:z.QrCode.Ecc.LOW,M:z.QrCode.Ecc.MEDIUM,Q:z.QrCode.Ecc.QUARTILE,H:z.QrCode.Ecc.HIGH},ee=128,te="L",re="#FFFFFF",ie="#000000",oe=!1,ne=1,Me=4,Re=0,ye=.1;function se(n,a=0){const s=[];return n.forEach(function(c,f){let h=null;c.forEach(function(p,E){if(!p&&h!==null){s.push(`M${h+a} ${f+a}h${E-h}v1H${h+a}z`),h=null;return}if(E===c.length-1){if(!p)return;h===null?s.push(`M${E+a},${f+a} h1v1H${E+a}z`):s.push(`M${h+a},${f+a} h${E+1-h}v1H${h+a}z`);return}p&&h===null&&(h=E)})}),s.join("")}function ae(n,a){return n.slice().map((s,c)=>c<a.y||c>=a.y+a.h?s:s.map((f,h)=>h<a.x||h>=a.x+a.w?f:!1))}function Ae(n,a,s,c){if(c==null)return null;const f=n.length+s*2,h=Math.floor(a*ye),p=f/a,E=(c.width||h)*p,e=(c.height||h)*p,r=c.x==null?n.length/2-E/2:c.x*p,t=c.y==null?n.length/2-e/2:c.y*p,i=c.opacity==null?1:c.opacity;let l=null;if(c.excavate){let d=Math.floor(r),x=Math.floor(t),u=Math.ceil(E+r-d),R=Math.ceil(e+t-x);l={x:d,y:x,w:u,h:R}}const m=c.crossOrigin;return{x:r,y:t,h:e,w:E,excavation:l,opacity:i,crossOrigin:m}}function Ie(n,a){return a!=null?Math.max(Math.floor(a),0):n?Me:Re}function le({value:n,level:a,minVersion:s,includeMargin:c,marginSize:f,imageSettings:h,size:p,boostLevel:E}){let e=C.useMemo(()=>{const d=(Array.isArray(n)?n:[n]).reduce((x,u)=>(x.push(...z.QrSegment.makeSegments(u)),x),[]);return z.QrCode.encodeSegments(d,Ce[a],s,void 0,void 0,E)},[n,a,s,E]);const{cells:r,margin:t,numCells:i,calculatedImageSettings:l}=C.useMemo(()=>{let m=e.getModules();const d=Ie(c,f),x=m.length+d*2,u=Ae(m,p,d,h);return{cells:m,margin:d,numCells:x,calculatedImageSettings:u}},[e,p,h,c,f]);return{qrcode:e,margin:t,cells:r,numCells:i,calculatedImageSettings:l}}var Pe=(function(){try{new Path2D().addPath(new Path2D)}catch{return!1}return!0})(),Se=C.forwardRef(function(a,s){const c=a,{value:f,size:h=ee,level:p=te,bgColor:E=re,fgColor:e=ie,includeMargin:r=oe,minVersion:t=ne,boostLevel:i,marginSize:l,imageSettings:m}=c,x=$(c,["value","size","level","bgColor","fgColor","includeMargin","minVersion","boostLevel","marginSize","imageSettings"]),{style:u}=x,R=$(x,["style"]),N=m?.src,g=C.useRef(null),w=C.useRef(null),y=C.useCallback(_=>{g.current=_,typeof s=="function"?s(_):s&&(s.current=_)},[s]),[v,S]=C.useState(!1),{margin:O,cells:D,numCells:B,calculatedImageSettings:A}=le({value:f,level:p,minVersion:t,boostLevel:i,includeMargin:r,marginSize:l,imageSettings:m,size:h});C.useEffect(()=>{if(g.current!=null){const _=g.current,I=_.getContext("2d");if(!I)return;let H=D;const T=w.current,q=A!=null&&T!==null&&T.complete&&T.naturalHeight!==0&&T.naturalWidth!==0;q&&A.excavation!=null&&(H=ae(D,A.excavation));const V=window.devicePixelRatio||1;_.height=_.width=h*V;const G=h/B*V;I.scale(G,G),I.fillStyle=E,I.fillRect(0,0,B,B),I.fillStyle=e,Pe?I.fill(new Path2D(se(H,O))):D.forEach(function(me,ue){me.forEach(function(he,pe){he&&I.fillRect(pe+O,ue+O,1,1)})}),A&&(I.globalAlpha=A.opacity),q&&I.drawImage(T,A.x+O,A.y+O,A.w,A.h)}}),C.useEffect(()=>{S(!1)},[N]);const de=U({height:h,width:h},u);let Q=null;return N!=null&&(Q=C.createElement("img",{src:N,key:N,style:{display:"none"},onLoad:()=>{S(!0)},ref:w,crossOrigin:A?.crossOrigin})),C.createElement(C.Fragment,null,C.createElement("canvas",U({style:de,height:h,width:h,ref:y,role:"img"},R)),Q)});Se.displayName="QRCodeCanvas";var ce=C.forwardRef(function(a,s){const c=a,{value:f,size:h=ee,level:p=te,bgColor:E=re,fgColor:e=ie,includeMargin:r=oe,minVersion:t=ne,boostLevel:i,title:l,marginSize:m,imageSettings:d}=c,x=$(c,["value","size","level","bgColor","fgColor","includeMargin","minVersion","boostLevel","title","marginSize","imageSettings"]),{margin:u,cells:R,numCells:N,calculatedImageSettings:g}=le({value:f,level:p,minVersion:t,boostLevel:i,includeMargin:r,marginSize:m,imageSettings:d,size:h});let w=R,y=null;d!=null&&g!=null&&(g.excavation!=null&&(w=ae(R,g.excavation)),y=C.createElement("image",{href:d.src,height:g.h,width:g.w,x:g.x+u,y:g.y+u,preserveAspectRatio:"none",opacity:g.opacity,crossOrigin:g.crossOrigin}));const v=se(w,u);return C.createElement("svg",U({height:h,width:h,viewBox:`0 0 ${N} ${N}`,ref:s,role:"img"},x),!!l&&C.createElement("title",null,l),C.createElement("path",{fill:E,d:`M0,0 h${N}v${N}H0z`,shapeRendering:"crispEdges"}),C.createElement("path",{fill:e,d:v,shapeRendering:"crispEdges"}),y)});ce.displayName="QRCodeSVG";const _e=2;let X=null;function Le(){return X??=Promise.all([Y(()=>import("./pdf-DnloWjiT.js"),[]),Y(()=>import("./pdf.worker.min-CXRAt8b1.js"),[])]).then(([n,a])=>(n.GlobalWorkerOptions.workerSrc=a.default,n)),X}async function ze(n){const s=await(await Le()).getDocument({url:n,withCredentials:!0}).promise;try{const c=[];for(let f=1;f<=s.numPages;f++){const h=await s.getPage(f),p=h.getViewport({scale:_e}),E=document.createElement("canvas");E.width=Math.ceil(p.width),E.height=Math.ceil(p.height),await h.render({canvas:E,viewport:p}).promise,c.push(E.toDataURL("image/png")),h.cleanup()}return c}finally{s.destroy()}}const Oe=`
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
        white-space: nowrap;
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
        margin-top: 6mm;
        font-size: 6.5pt;
        text-align: center;
    }

    .reporte-qr svg { width: 26mm; height: 26mm; }

    .reporte-pie-datos {
        display: grid;
        grid-template-columns: auto auto;
        column-gap: 4mm;
        white-space: nowrap;
    }

    .reporte-anexo-titulo {
        display: flex;
        justify-content: space-between;
        gap: 4mm;
        border-bottom: 1px solid #000;
        padding-bottom: 1mm;
        margin-bottom: 3mm;
        font-size: 9pt;
    }

    .reporte-anexo-imagen {
        display: block;
        max-width: 100%;
        max-height: 235mm;
        margin: 0 auto;
        object-fit: contain;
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
`,Te="Prohibida la reproducción total o parcial de este documento sin el permiso por escrito de los encargados del Laboratorio. No es válido sin las firmas y sello oficial. El presente ampara sólo las muestras sometidas a los análisis mencionados.";function k(n){if(!n)return"";const[a,s,c]=String(n).slice(0,10).split("-");return a&&s&&c?`${c}/${s}/${a}`:String(n)}function Fe(n){return!n.edad_unidad||["NR","NA"].includes(n.edad_unidad)?"N/R":[n.edad_valor,n.edad_unidad].filter(Boolean).join(" ")}const De=n=>[n?.nombre,n?.apellidos].filter(Boolean).join(" ");function M({etiqueta:n,children:a}){return o.jsxs("p",{children:[o.jsxs("span",{className:"reporte-etiqueta",children:[n,":"]}),a]})}function Be({diagnostico:n,servicio:a}){const s=c=>be(a)?we(c,a):c;return n.resultado?o.jsx("div",{className:"reporte-resultado-texto",dangerouslySetInnerHTML:{__html:n.resultado}}):o.jsx("div",{className:"reporte-resultado-texto",children:(n.muestras??[]).map(c=>o.jsxs("p",{children:[c.cantidad," ",c.identificacion,c.resultado?`: ${s(c.resultado)}`:"",c.aretes?` (ARETES: ${c.aretes})`:""]},c.id))})}const K=22;function ke({texto:n}){const a=P.useRef(null);return P.useLayoutEffect(()=>{const s=()=>{const c=a.current;if(!c)return;c.style.fontSize=`${K}pt`;const f=c.clientWidth/c.scrollWidth;f<1&&(c.style.fontSize=`${Math.floor(K*f*10)/10}pt`)};s(),document.fonts?.ready.then(s)},[n]),o.jsx("p",{ref:a,className:"reporte-razon",children:n})}function Ue(n){const[a,s]=P.useState({}),c=n.filter(p=>p.tipo==="pdf"&&!(p.id in a));P.useEffect(()=>{let p=!0;return n.filter(E=>E.tipo==="pdf").forEach(E=>{ze(E.url).then(e=>p&&s(r=>({...r,[E.id]:e}))).catch(()=>p&&s(e=>({...e,[E.id]:null})))}),()=>{p=!1}},[n]);const f=n.flatMap(p=>{if(p.tipo==="imagen")return[{key:p.id,nombre:p.nombre,src:p.url}];if(p.tipo!=="pdf"||!a[p.id])return[];const E=a[p.id].length;return a[p.id].map((e,r)=>({key:`${p.id}-${r}`,nombre:E>1?`${p.nombre} (pág. ${r+1} de ${E})`:p.nombre,src:e}))}),h=n.filter(p=>p.tipo==="pdf"&&a[p.id]===null).map(p=>p.nombre);return{paginas:f,cargando:c.length>0,fallidos:h}}function $e({paginas:n,caso:a}){return n.map((s,c)=>o.jsxs("div",{className:"reporte",children:[o.jsxs("div",{className:"reporte-anexo-titulo",children:[o.jsxs("strong",{children:["Anexo ",c+1," de ",n.length," · Caso ",a]}),o.jsx("span",{children:s.nombre})]}),o.jsx("img",{src:s.src,alt:s.nombre,className:"reporte-anexo-imagen"})]},s.key))}function Qe({historia:n,muestra:a,numero:s,total:c,datosGenerales:f,usuario:h,fechaImpresion:p,impresiones:E,firmaAnalista:e,anexos:r=[]}){const t=a.diagnostico;n.medico_muestra;const i=a.servicio??{},l=[n.numero_caso,i.siglas].filter(Boolean).join("-"),m=(t.muestras??[]).reduce((v,S)=>v+Number(S.cantidad||0),0)||a.cantidad,d=a.tipos_muestra??[],x=d.length>1?(a.tipos_muestra??[]).map(v=>`${v.pivot?.cantidad??""} ${v.nombre}`.trim()).join(", "):[m,d[0]?.nombre].filter(Boolean).join(" "),u=n.direccion,R=u?[`${u.calle} ${u.numero_exterior??""}`.trim(),u.colonia].filter(Boolean).join(" "):"",N=n.explotacion,g=N?[N.nombre,N.direccion,N.municipio?.nombre,N.estado?.nombre].filter(Boolean).join(", "):"",w=f,y=w?[w.direccion,w.colonia,w.municipio?.nombre,w.estado?.nombre].filter(Boolean).join(", "):"";return o.jsxs("div",{className:"reporte",children:[o.jsxs("div",{className:"reporte-encabezado",children:[o.jsx("img",{src:"/images/logo.png",alt:"Logo",className:"reporte-logo"}),o.jsxs("div",{style:{flex:1,minWidth:0},children:[o.jsx(ke,{texto:w?.razon_social}),o.jsx("p",{className:"reporte-laboratorio",children:w?.nombre_laboratorio})]})]}),o.jsxs("div",{className:"reporte-titulo",children:[o.jsx("span",{children:"F070"}),o.jsx("span",{children:"Informe de resultados"}),o.jsx("span",{})]}),o.jsxs("div",{className:"reporte-caja",children:[o.jsxs("div",{className:"reporte-fila",children:[o.jsxs("p",{className:"reporte-caso",children:[o.jsx("span",{className:"reporte-etiqueta",children:"Caso:"}),l]}),o.jsxs("div",{className:"reporte-fechas",children:[o.jsx(M,{etiqueta:"Fecha Recepción",children:k(n.fecha_recepcion)}),o.jsx(M,{etiqueta:"Fecha Realización",children:k(t.fecha_realizacion)}),o.jsx(M,{etiqueta:"Fecha Emisión",children:k(t.fecha_emision)})]})]}),o.jsxs("div",{style:{marginTop:"2mm"},children:[o.jsx(M,{etiqueta:"Propietario",children:De(n.propietario)}),o.jsx(M,{etiqueta:"Dirección",children:R}),o.jsxs("div",{className:"reporte-fila reporte-fila-continua",children:[o.jsx(M,{etiqueta:"Municipio",children:u?.municipio?.nombre}),o.jsx(M,{etiqueta:"Estado",children:u?.estado?.nombre})]})]})]}),o.jsxs("div",{className:"reporte-caja",children:[o.jsxs("div",{className:"reporte-fila",children:[o.jsx(M,{etiqueta:"Especie",children:n.especie?.nombre}),o.jsx(M,{etiqueta:"Raza",children:n.raza?.nombre}),o.jsx(M,{etiqueta:"Sexo",children:n.sexo}),o.jsx(M,{etiqueta:"Edad",children:Fe(n)})]}),o.jsx("div",{style:{marginTop:"2mm"},children:o.jsx(M,{etiqueta:"Explotación",children:g})}),o.jsxs("div",{className:"reporte-fila reporte-fila-continua",children:[o.jsx(M,{etiqueta:"Función Zootécnica",children:n.funcionZootecnica?.nombre}),o.jsx(M,{etiqueta:"Cantidad de Animales",children:n.animales_explotacion??"N/R"})]}),o.jsxs("div",{className:"reporte-fila",style:{marginTop:"1mm"},children:[o.jsx(M,{etiqueta:"Análisis",children:i.descripcion}),o.jsx(M,{etiqueta:"Realizado en",children:x})]}),o.jsx("div",{className:"reporte-fila",style:{marginTop:"2mm"},children:o.jsx(M,{etiqueta:"Método",children:i.metodo?.nombre})})]}),(i.normas??[]).length>0&&o.jsx("div",{className:"reporte-normas",children:i.normas.map(v=>v.descripcion?o.jsx("p",{dangerouslySetInnerHTML:{__html:v.descripcion}},v.id):o.jsx("p",{children:v.nombre},v.id))}),o.jsxs("div",{className:"reporte-caja reporte-resultado",children:[o.jsxs("div",{className:"reporte-resultado-cuerpo",children:[o.jsx("p",{className:"reporte-etiqueta",children:"Resultado:"}),o.jsx(Be,{diagnostico:t,servicio:i}),o.jsx(Ee,{extras:t.extras}),r.length>0&&o.jsxs("p",{style:{marginTop:"2mm"},children:[o.jsx("span",{className:"reporte-etiqueta",children:"Anexos:"}),r.map(v=>v.nombre).join(", ")]})]}),a.url_validacion&&o.jsxs("div",{className:"reporte-qr",children:[o.jsx(ce,{value:a.url_validacion,level:"M",marginSize:0}),o.jsx("span",{children:"Valide este resultado"})]})]}),o.jsxs("div",{className:"reporte-caja reporte-firmas",children:[o.jsxs("div",{className:"reporte-firma",children:[e,o.jsx("strong",{children:"Analista"})]}),o.jsxs("div",{className:"reporte-firma",children:[w?.jefe_laboratorio,o.jsx("strong",{children:"Jefe de laboratorio"})]})]}),o.jsx("div",{className:"reporte-caja",children:o.jsx(M,{etiqueta:"Comentarios",children:a.notas})}),o.jsxs("div",{className:"reporte-pie",children:[o.jsxs("div",{children:[o.jsx("p",{children:Te}),o.jsx("p",{style:{fontWeight:"bold"},children:"El presente resultado invalida impresiones anteriores del mismo."}),y&&o.jsx("p",{style:{marginTop:"2mm"},children:y})]}),o.jsxs("div",{className:"reporte-pie-datos",children:[o.jsxs("span",{children:["Fecha Impresión: ",p]}),o.jsx("span",{}),o.jsxs("span",{children:["Num. Impresión: ",E]}),o.jsxs("span",{children:["Diag. ",s," de ",c]}),o.jsxs("span",{children:["Usuario: ",h]}),o.jsx("span",{children:"Pág. 1 de 1"}),w?.telefono&&o.jsxs("span",{children:["Tel: ",w.telefono]}),o.jsx("span",{}),w?.email&&o.jsxs("span",{children:["E-mail: ",w.email]})]})]})]})}function Ke({historia:n,muestra:a,numero:s,total:c,datosGenerales:f,firmaAnalista:h,usuario:p,fechaImpresion:E,anexos:e=[],puedeImprimir:r=!1,puedeReimprimir:t=!1}){const[i,l]=P.useState({impresiones:a.diagnostico?.impresiones??0,fechaImpresion:E}),[m,d]=P.useState(!1),[x,u]=P.useState(!1),[R,N]=P.useState(null),g=Ue(e);P.useEffect(()=>{x&&(u(!1),window.print())},[x]);const w=i.impresiones>0,y=w?t:r,v=async()=>{d(!0),N(null);try{const{data:S}=await xe.post(route("historias-clinicas.imprimir-resultado",[n.id,a.id]));l({impresiones:S.impresiones,fechaImpresion:S.fechaImpresion}),u(!0)}catch{N("No se pudo registrar la impresión. Intenta de nuevo.")}finally{d(!1)}};return o.jsxs(o.Fragment,{children:[o.jsx(fe,{title:`Vista previa caso ${n.numero_caso} — ${a.servicio?.siglas??""}`}),o.jsx("style",{children:Oe}),o.jsxs("div",{className:"no-imprimir flex items-center gap-4 p-4",children:[o.jsx(ge,{href:route("historias-clinicas.resultados",n.id),className:"text-sm text-indigo-600 hover:text-indigo-900",children:"← Volver a los análisis"}),o.jsx("span",{className:"text-sm font-medium text-gray-500",children:"Vista previa"}),y?o.jsx("button",{type:"button",onClick:v,disabled:m||g.cargando,className:"rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-hover disabled:opacity-50",children:m?"Imprimiendo…":w?"Reimprimir":"Imprimir"}):o.jsx("span",{className:"text-sm text-gray-500",children:w?"No tienes permiso para reimprimir.":Ne}),g.cargando&&o.jsx("span",{className:"text-sm text-gray-500",children:"Preparando anexos…"}),g.fallidos.length>0&&o.jsxs("span",{className:"text-sm text-red-600",children:["No se pudo preparar para imprimir: ",g.fallidos.join(", ")]}),R&&o.jsx("span",{className:"text-sm text-red-600",children:R})]}),!y&&!x&&o.jsx(je,{}),o.jsxs("div",{className:"reporte-fondo",children:[o.jsx(Qe,{historia:n,muestra:a,numero:s,total:c,datosGenerales:f,firmaAnalista:h,usuario:p,fechaImpresion:i.fechaImpresion,impresiones:i.impresiones,anexos:e}),o.jsx($e,{paginas:g.paginas,caso:[n.numero_caso,a.servicio?.siglas].filter(Boolean).join("-")})]})]})}export{Ke as default};
