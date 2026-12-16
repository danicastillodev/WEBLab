import{R as j,r as S,j as o,H as he,L as fe,f as pe}from"./app-MLSnMHg6.js";import ge from"./_detalleDiagnostico-BcDR0gKv.js";import{M as xe,S as Ee}from"./SinPermisoImprimir-TBzBhpDO.js";import"./_titulos-5B6XyzVa.js";var Ce=Object.defineProperty,F=Object.getOwnPropertySymbols,X=Object.prototype.hasOwnProperty,K=Object.prototype.propertyIsEnumerable,G=(a,s,l)=>s in a?Ce(a,s,{enumerable:!0,configurable:!0,writable:!0,value:l}):a[s]=l,U=(a,s)=>{for(var l in s||(s={}))X.call(s,l)&&G(a,l,s[l]);if(F)for(var l of F(s))K.call(s,l)&&G(a,l,s[l]);return a},k=(a,s)=>{var l={};for(var d in a)X.call(a,d)&&s.indexOf(d)<0&&(l[d]=a[d]);if(a!=null&&F)for(var d of F(a))s.indexOf(d)<0&&K.call(a,d)&&(l[d]=a[d]);return l};var P;(a=>{const s=class x{constructor(e,r,t,i){if(this.version=e,this.errorCorrectionLevel=r,this.modules=[],this.isFunction=[],e<x.MIN_VERSION||e>x.MAX_VERSION)throw new RangeError("Version value out of range");if(i<-1||i>7)throw new RangeError("Mask value out of range");this.size=e*4+17;let n=[];for(let c=0;c<this.size;c++)n.push(!1);for(let c=0;c<this.size;c++)this.modules.push(n.slice()),this.isFunction.push(n.slice());this.drawFunctionPatterns();const u=this.addEccAndInterleave(t);if(this.drawCodewords(u),i==-1){let c=1e9;for(let f=0;f<8;f++){this.applyMask(f),this.drawFormatBits(f);const h=this.getPenaltyScore();h<c&&(i=f,c=h),this.applyMask(f)}}g(0<=i&&i<=7),this.mask=i,this.applyMask(i),this.drawFormatBits(i),this.isFunction=[]}static encodeText(e,r){const t=a.QrSegment.makeSegments(e);return x.encodeSegments(t,r)}static encodeBinary(e,r){const t=a.QrSegment.makeBytes(e);return x.encodeSegments([t],r)}static encodeSegments(e,r,t=1,i=40,n=-1,u=!0){if(!(x.MIN_VERSION<=t&&t<=i&&i<=x.MAX_VERSION)||n<-1||n>7)throw new RangeError("Invalid value");let c,f;for(c=t;;c++){const m=x.getNumDataCodewords(c,r)*8,w=v.getTotalBits(e,c);if(w<=m){f=w;break}if(c>=i)throw new RangeError("Data too long")}for(const m of[x.Ecc.MEDIUM,x.Ecc.QUARTILE,x.Ecc.HIGH])u&&f<=x.getNumDataCodewords(c,m)*8&&(r=m);let h=[];for(const m of e){l(m.mode.modeBits,4,h),l(m.numChars,m.mode.numCharCountBits(c),h);for(const w of m.getData())h.push(w)}g(h.length==f);const b=x.getNumDataCodewords(c,r)*8;g(h.length<=b),l(0,Math.min(4,b-h.length),h),l(0,(8-h.length%8)%8,h),g(h.length%8==0);for(let m=236;h.length<b;m^=253)l(m,8,h);let N=[];for(;N.length*8<h.length;)N.push(0);return h.forEach((m,w)=>N[w>>>3]|=m<<7-(w&7)),new x(c,r,N,n)}getModule(e,r){return 0<=e&&e<this.size&&0<=r&&r<this.size&&this.modules[r][e]}getModules(){return this.modules}drawFunctionPatterns(){for(let t=0;t<this.size;t++)this.setFunctionModule(6,t,t%2==0),this.setFunctionModule(t,6,t%2==0);this.drawFinderPattern(3,3),this.drawFinderPattern(this.size-4,3),this.drawFinderPattern(3,this.size-4);const e=this.getAlignmentPatternPositions(),r=e.length;for(let t=0;t<r;t++)for(let i=0;i<r;i++)t==0&&i==0||t==0&&i==r-1||t==r-1&&i==0||this.drawAlignmentPattern(e[t],e[i]);this.drawFormatBits(0),this.drawVersion()}drawFormatBits(e){const r=this.errorCorrectionLevel.formatBits<<3|e;let t=r;for(let n=0;n<10;n++)t=t<<1^(t>>>9)*1335;const i=(r<<10|t)^21522;g(i>>>15==0);for(let n=0;n<=5;n++)this.setFunctionModule(8,n,d(i,n));this.setFunctionModule(8,7,d(i,6)),this.setFunctionModule(8,8,d(i,7)),this.setFunctionModule(7,8,d(i,8));for(let n=9;n<15;n++)this.setFunctionModule(14-n,8,d(i,n));for(let n=0;n<8;n++)this.setFunctionModule(this.size-1-n,8,d(i,n));for(let n=8;n<15;n++)this.setFunctionModule(8,this.size-15+n,d(i,n));this.setFunctionModule(8,this.size-8,!0)}drawVersion(){if(this.version<7)return;let e=this.version;for(let t=0;t<12;t++)e=e<<1^(e>>>11)*7973;const r=this.version<<12|e;g(r>>>18==0);for(let t=0;t<18;t++){const i=d(r,t),n=this.size-11+t%3,u=Math.floor(t/3);this.setFunctionModule(n,u,i),this.setFunctionModule(u,n,i)}}drawFinderPattern(e,r){for(let t=-4;t<=4;t++)for(let i=-4;i<=4;i++){const n=Math.max(Math.abs(i),Math.abs(t)),u=e+i,c=r+t;0<=u&&u<this.size&&0<=c&&c<this.size&&this.setFunctionModule(u,c,n!=2&&n!=4)}}drawAlignmentPattern(e,r){for(let t=-2;t<=2;t++)for(let i=-2;i<=2;i++)this.setFunctionModule(e+i,r+t,Math.max(Math.abs(i),Math.abs(t))!=1)}setFunctionModule(e,r,t){this.modules[r][e]=t,this.isFunction[r][e]=!0}addEccAndInterleave(e){const r=this.version,t=this.errorCorrectionLevel;if(e.length!=x.getNumDataCodewords(r,t))throw new RangeError("Invalid argument");const i=x.NUM_ERROR_CORRECTION_BLOCKS[t.ordinal][r],n=x.ECC_CODEWORDS_PER_BLOCK[t.ordinal][r],u=Math.floor(x.getNumRawDataModules(r)/8),c=i-u%i,f=Math.floor(u/i);let h=[];const b=x.reedSolomonComputeDivisor(n);for(let m=0,w=0;m<i;m++){let C=e.slice(w,w+f-n+(m<c?0:1));w+=C.length;const z=x.reedSolomonComputeRemainder(C,b);m<c&&C.push(0),h.push(C.concat(z))}let N=[];for(let m=0;m<h[0].length;m++)h.forEach((w,C)=>{(m!=f-n||C>=c)&&N.push(w[m])});return g(N.length==u),N}drawCodewords(e){if(e.length!=Math.floor(x.getNumRawDataModules(this.version)/8))throw new RangeError("Invalid argument");let r=0;for(let t=this.size-1;t>=1;t-=2){t==6&&(t=5);for(let i=0;i<this.size;i++)for(let n=0;n<2;n++){const u=t-n,f=(t+1&2)==0?this.size-1-i:i;!this.isFunction[f][u]&&r<e.length*8&&(this.modules[f][u]=d(e[r>>>3],7-(r&7)),r++)}}g(r==e.length*8)}applyMask(e){if(e<0||e>7)throw new RangeError("Mask value out of range");for(let r=0;r<this.size;r++)for(let t=0;t<this.size;t++){let i;switch(e){case 0:i=(t+r)%2==0;break;case 1:i=r%2==0;break;case 2:i=t%3==0;break;case 3:i=(t+r)%3==0;break;case 4:i=(Math.floor(t/3)+Math.floor(r/2))%2==0;break;case 5:i=t*r%2+t*r%3==0;break;case 6:i=(t*r%2+t*r%3)%2==0;break;case 7:i=((t+r)%2+t*r%3)%2==0;break;default:throw new Error("Unreachable")}!this.isFunction[r][t]&&i&&(this.modules[r][t]=!this.modules[r][t])}}getPenaltyScore(){let e=0;for(let n=0;n<this.size;n++){let u=!1,c=0,f=[0,0,0,0,0,0,0];for(let h=0;h<this.size;h++)this.modules[n][h]==u?(c++,c==5?e+=x.PENALTY_N1:c>5&&e++):(this.finderPenaltyAddHistory(c,f),u||(e+=this.finderPenaltyCountPatterns(f)*x.PENALTY_N3),u=this.modules[n][h],c=1);e+=this.finderPenaltyTerminateAndCount(u,c,f)*x.PENALTY_N3}for(let n=0;n<this.size;n++){let u=!1,c=0,f=[0,0,0,0,0,0,0];for(let h=0;h<this.size;h++)this.modules[h][n]==u?(c++,c==5?e+=x.PENALTY_N1:c>5&&e++):(this.finderPenaltyAddHistory(c,f),u||(e+=this.finderPenaltyCountPatterns(f)*x.PENALTY_N3),u=this.modules[h][n],c=1);e+=this.finderPenaltyTerminateAndCount(u,c,f)*x.PENALTY_N3}for(let n=0;n<this.size-1;n++)for(let u=0;u<this.size-1;u++){const c=this.modules[n][u];c==this.modules[n][u+1]&&c==this.modules[n+1][u]&&c==this.modules[n+1][u+1]&&(e+=x.PENALTY_N2)}let r=0;for(const n of this.modules)r=n.reduce((u,c)=>u+(c?1:0),r);const t=this.size*this.size,i=Math.ceil(Math.abs(r*20-t*10)/t)-1;return g(0<=i&&i<=9),e+=i*x.PENALTY_N4,g(0<=e&&e<=2568888),e}getAlignmentPatternPositions(){if(this.version==1)return[];{const e=Math.floor(this.version/7)+2,r=this.version==32?26:Math.ceil((this.version*4+4)/(e*2-2))*2;let t=[6];for(let i=this.size-7;t.length<e;i-=r)t.splice(1,0,i);return t}}static getNumRawDataModules(e){if(e<x.MIN_VERSION||e>x.MAX_VERSION)throw new RangeError("Version number out of range");let r=(16*e+128)*e+64;if(e>=2){const t=Math.floor(e/7)+2;r-=(25*t-10)*t-55,e>=7&&(r-=36)}return g(208<=r&&r<=29648),r}static getNumDataCodewords(e,r){return Math.floor(x.getNumRawDataModules(e)/8)-x.ECC_CODEWORDS_PER_BLOCK[r.ordinal][e]*x.NUM_ERROR_CORRECTION_BLOCKS[r.ordinal][e]}static reedSolomonComputeDivisor(e){if(e<1||e>255)throw new RangeError("Degree out of range");let r=[];for(let i=0;i<e-1;i++)r.push(0);r.push(1);let t=1;for(let i=0;i<e;i++){for(let n=0;n<r.length;n++)r[n]=x.reedSolomonMultiply(r[n],t),n+1<r.length&&(r[n]^=r[n+1]);t=x.reedSolomonMultiply(t,2)}return r}static reedSolomonComputeRemainder(e,r){let t=r.map(i=>0);for(const i of e){const n=i^t.shift();t.push(0),r.forEach((u,c)=>t[c]^=x.reedSolomonMultiply(u,n))}return t}static reedSolomonMultiply(e,r){if(e>>>8||r>>>8)throw new RangeError("Byte out of range");let t=0;for(let i=7;i>=0;i--)t=t<<1^(t>>>7)*285,t^=(r>>>i&1)*e;return g(t>>>8==0),t}finderPenaltyCountPatterns(e){const r=e[1];g(r<=this.size*3);const t=r>0&&e[2]==r&&e[3]==r*3&&e[4]==r&&e[5]==r;return(t&&e[0]>=r*4&&e[6]>=r?1:0)+(t&&e[6]>=r*4&&e[0]>=r?1:0)}finderPenaltyTerminateAndCount(e,r,t){return e&&(this.finderPenaltyAddHistory(r,t),r=0),r+=this.size,this.finderPenaltyAddHistory(r,t),this.finderPenaltyCountPatterns(t)}finderPenaltyAddHistory(e,r){r[0]==0&&(e+=this.size),r.pop(),r.unshift(e)}};s.MIN_VERSION=1,s.MAX_VERSION=40,s.PENALTY_N1=3,s.PENALTY_N2=3,s.PENALTY_N3=40,s.PENALTY_N4=10,s.ECC_CODEWORDS_PER_BLOCK=[[-1,7,10,15,20,26,18,20,24,30,18,20,24,26,30,22,24,28,30,28,28,28,28,30,30,26,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30],[-1,10,16,26,18,24,16,18,22,22,26,30,22,22,24,24,28,28,26,26,26,26,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28],[-1,13,22,18,26,18,24,18,22,20,24,28,26,24,20,30,24,28,28,26,30,28,30,30,30,30,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30],[-1,17,28,22,16,22,28,26,26,24,28,24,28,22,24,24,30,28,28,26,28,30,24,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30]],s.NUM_ERROR_CORRECTION_BLOCKS=[[-1,1,1,1,1,1,2,2,2,2,4,4,4,4,4,6,6,6,6,7,8,8,9,9,10,12,12,12,13,14,15,16,17,18,19,19,20,21,22,24,25],[-1,1,1,1,2,2,4,4,4,5,5,5,8,9,9,10,10,11,13,14,16,17,17,18,20,21,23,25,26,28,29,31,33,35,37,38,40,43,45,47,49],[-1,1,1,2,2,4,4,6,6,8,8,8,10,12,16,12,17,16,18,21,20,23,23,25,27,29,34,34,35,38,40,43,45,48,51,53,56,59,62,65,68],[-1,1,1,2,4,4,4,5,6,8,8,11,11,16,16,18,16,19,21,25,25,25,34,30,32,35,37,40,42,45,48,51,54,57,60,63,66,70,74,77,81]],a.QrCode=s;function l(E,e,r){if(e<0||e>31||E>>>e)throw new RangeError("Value out of range");for(let t=e-1;t>=0;t--)r.push(E>>>t&1)}function d(E,e){return(E>>>e&1)!=0}function g(E){if(!E)throw new Error("Assertion error")}const p=class M{constructor(e,r,t){if(this.mode=e,this.numChars=r,this.bitData=t,r<0)throw new RangeError("Invalid argument");this.bitData=t.slice()}static makeBytes(e){let r=[];for(const t of e)l(t,8,r);return new M(M.Mode.BYTE,e.length,r)}static makeNumeric(e){if(!M.isNumeric(e))throw new RangeError("String contains non-numeric characters");let r=[];for(let t=0;t<e.length;){const i=Math.min(e.length-t,3);l(parseInt(e.substring(t,t+i),10),i*3+1,r),t+=i}return new M(M.Mode.NUMERIC,e.length,r)}static makeAlphanumeric(e){if(!M.isAlphanumeric(e))throw new RangeError("String contains unencodable characters in alphanumeric mode");let r=[],t;for(t=0;t+2<=e.length;t+=2){let i=M.ALPHANUMERIC_CHARSET.indexOf(e.charAt(t))*45;i+=M.ALPHANUMERIC_CHARSET.indexOf(e.charAt(t+1)),l(i,11,r)}return t<e.length&&l(M.ALPHANUMERIC_CHARSET.indexOf(e.charAt(t)),6,r),new M(M.Mode.ALPHANUMERIC,e.length,r)}static makeSegments(e){return e==""?[]:M.isNumeric(e)?[M.makeNumeric(e)]:M.isAlphanumeric(e)?[M.makeAlphanumeric(e)]:[M.makeBytes(M.toUtf8ByteArray(e))]}static makeEci(e){let r=[];if(e<0)throw new RangeError("ECI assignment value out of range");if(e<128)l(e,8,r);else if(e<16384)l(2,2,r),l(e,14,r);else if(e<1e6)l(6,3,r),l(e,21,r);else throw new RangeError("ECI assignment value out of range");return new M(M.Mode.ECI,0,r)}static isNumeric(e){return M.NUMERIC_REGEX.test(e)}static isAlphanumeric(e){return M.ALPHANUMERIC_REGEX.test(e)}getData(){return this.bitData.slice()}static getTotalBits(e,r){let t=0;for(const i of e){const n=i.mode.numCharCountBits(r);if(i.numChars>=1<<n)return 1/0;t+=4+n+i.bitData.length}return t}static toUtf8ByteArray(e){e=encodeURI(e);let r=[];for(let t=0;t<e.length;t++)e.charAt(t)!="%"?r.push(e.charCodeAt(t)):(r.push(parseInt(e.substring(t+1,t+3),16)),t+=2);return r}};p.NUMERIC_REGEX=/^[0-9]*$/,p.ALPHANUMERIC_REGEX=/^[A-Z0-9 $%*+.\/:-]*$/,p.ALPHANUMERIC_CHARSET="0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:";let v=p;a.QrSegment=p})(P||(P={}));(a=>{(s=>{const l=class{constructor(g,p){this.ordinal=g,this.formatBits=p}};l.LOW=new l(0,1),l.MEDIUM=new l(1,0),l.QUARTILE=new l(2,3),l.HIGH=new l(3,2),s.Ecc=l})(a.QrCode||(a.QrCode={}))})(P||(P={}));(a=>{(s=>{const l=class{constructor(g,p){this.modeBits=g,this.numBitsCharCount=p}numCharCountBits(g){return this.numBitsCharCount[Math.floor((g+7)/17)]}};l.NUMERIC=new l(1,[10,12,14]),l.ALPHANUMERIC=new l(2,[9,11,13]),l.BYTE=new l(4,[8,16,16]),l.KANJI=new l(8,[8,10,12]),l.ECI=new l(7,[0,0,0]),s.Mode=l})(a.QrSegment||(a.QrSegment={}))})(P||(P={}));var L=P;var Ne={L:L.QrCode.Ecc.LOW,M:L.QrCode.Ecc.MEDIUM,Q:L.QrCode.Ecc.QUARTILE,H:L.QrCode.Ecc.HIGH},Z=128,J="L",ee="#FFFFFF",te="#000000",re=!1,ie=1,we=4,Me=0,ve=.1;function oe(a,s=0){const l=[];return a.forEach(function(d,g){let p=null;d.forEach(function(v,E){if(!v&&p!==null){l.push(`M${p+s} ${g+s}h${E-p}v1H${p+s}z`),p=null;return}if(E===d.length-1){if(!v)return;p===null?l.push(`M${E+s},${g+s} h1v1H${E+s}z`):l.push(`M${p+s},${g+s} h${E+1-p}v1H${p+s}z`);return}v&&p===null&&(p=E)})}),l.join("")}function ne(a,s){return a.slice().map((l,d)=>d<s.y||d>=s.y+s.h?l:l.map((g,p)=>p<s.x||p>=s.x+s.w?g:!1))}function be(a,s,l,d){if(d==null)return null;const g=a.length+l*2,p=Math.floor(s*ve),v=g/s,E=(d.width||p)*v,e=(d.height||p)*v,r=d.x==null?a.length/2-E/2:d.x*v,t=d.y==null?a.length/2-e/2:d.y*v,i=d.opacity==null?1:d.opacity;let n=null;if(d.excavate){let c=Math.floor(r),f=Math.floor(t),h=Math.ceil(E+r-c),b=Math.ceil(e+t-f);n={x:c,y:f,w:h,h:b}}const u=d.crossOrigin;return{x:r,y:t,h:e,w:E,excavation:n,opacity:i,crossOrigin:u}}function je(a,s){return s!=null?Math.max(Math.floor(s),0):a?we:Me}function se({value:a,level:s,minVersion:l,includeMargin:d,marginSize:g,imageSettings:p,size:v,boostLevel:E}){let e=j.useMemo(()=>{const c=(Array.isArray(a)?a:[a]).reduce((f,h)=>(f.push(...L.QrSegment.makeSegments(h)),f),[]);return L.QrCode.encodeSegments(c,Ne[s],l,void 0,void 0,E)},[a,s,l,E]);const{cells:r,margin:t,numCells:i,calculatedImageSettings:n}=j.useMemo(()=>{let u=e.getModules();const c=je(d,g),f=u.length+c*2,h=be(u,v,c,p);return{cells:u,margin:c,numCells:f,calculatedImageSettings:h}},[e,v,p,d,g]);return{qrcode:e,margin:t,cells:r,numCells:i,calculatedImageSettings:n}}var Re=(function(){try{new Path2D().addPath(new Path2D)}catch{return!1}return!0})(),ye=j.forwardRef(function(s,l){const d=s,{value:g,size:p=Z,level:v=J,bgColor:E=ee,fgColor:e=te,includeMargin:r=re,minVersion:t=ie,boostLevel:i,marginSize:n,imageSettings:u}=d,f=k(d,["value","size","level","bgColor","fgColor","includeMargin","minVersion","boostLevel","marginSize","imageSettings"]),{style:h}=f,b=k(f,["style"]),N=u?.src,m=j.useRef(null),w=j.useRef(null),C=j.useCallback(I=>{m.current=I,typeof l=="function"?l(I):l&&(l.current=I)},[l]),[z,$]=j.useState(!1),{margin:O,cells:T,numCells:B,calculatedImageSettings:y}=se({value:g,level:v,minVersion:t,boostLevel:i,includeMargin:r,marginSize:n,imageSettings:u,size:p});j.useEffect(()=>{if(m.current!=null){const I=m.current,A=I.getContext("2d");if(!A)return;let H=T;const _=w.current,q=y!=null&&_!==null&&_.complete&&_.naturalHeight!==0&&_.naturalWidth!==0;q&&y.excavation!=null&&(H=ne(T,y.excavation));const V=window.devicePixelRatio||1;I.height=I.width=p*V;const Y=p/B*V;A.scale(Y,Y),A.fillStyle=E,A.fillRect(0,0,B,B),A.fillStyle=e,Re?A.fill(new Path2D(oe(H,O))):T.forEach(function(ce,de){ce.forEach(function(ue,me){ue&&A.fillRect(me+O,de+O,1,1)})}),y&&(A.globalAlpha=y.opacity),q&&A.drawImage(_,y.x+O,y.y+O,y.w,y.h)}}),j.useEffect(()=>{$(!1)},[N]);const le=U({height:p,width:p},h);let Q=null;return N!=null&&(Q=j.createElement("img",{src:N,key:N,style:{display:"none"},onLoad:()=>{$(!0)},ref:w,crossOrigin:y?.crossOrigin})),j.createElement(j.Fragment,null,j.createElement("canvas",U({style:le,height:p,width:p,ref:C,role:"img"},b)),Q)});ye.displayName="QRCodeCanvas";var ae=j.forwardRef(function(s,l){const d=s,{value:g,size:p=Z,level:v=J,bgColor:E=ee,fgColor:e=te,includeMargin:r=re,minVersion:t=ie,boostLevel:i,title:n,marginSize:u,imageSettings:c}=d,f=k(d,["value","size","level","bgColor","fgColor","includeMargin","minVersion","boostLevel","title","marginSize","imageSettings"]),{margin:h,cells:b,numCells:N,calculatedImageSettings:m}=se({value:g,level:v,minVersion:t,boostLevel:i,includeMargin:r,marginSize:u,imageSettings:c,size:p});let w=b,C=null;c!=null&&m!=null&&(m.excavation!=null&&(w=ne(b,m.excavation)),C=j.createElement("image",{href:c.src,height:m.h,width:m.w,x:m.x+h,y:m.y+h,preserveAspectRatio:"none",opacity:m.opacity,crossOrigin:m.crossOrigin}));const z=oe(w,h);return j.createElement("svg",U({height:p,width:p,viewBox:`0 0 ${N} ${N}`,ref:l,role:"img"},f),!!n&&j.createElement("title",null,n),j.createElement("path",{fill:E,d:`M0,0 h${N}v${N}H0z`,shapeRendering:"crispEdges"}),j.createElement("path",{fill:e,d:z,shapeRendering:"crispEdges"}),C)});ae.displayName="QRCodeSVG";const Ae=`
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
`,Ie="Prohibida la reproducción total o parcial de este documento sin el permiso por escrito de los encargados del Laboratorio. No es válido sin las firmas y sello oficial. El presente ampara sólo las muestras sometidas a los análisis mencionados.";function D(a){if(!a)return"";const[s,l,d]=String(a).slice(0,10).split("-");return s&&l&&d?`${d}/${l}/${s}`:String(a)}function Se(a){return!a.edad_unidad||["NR","NA"].includes(a.edad_unidad)?"N/R":[a.edad_valor,a.edad_unidad].filter(Boolean).join(" ")}const Pe=a=>[a?.nombre,a?.apellidos].filter(Boolean).join(" ");function R({etiqueta:a,children:s}){return o.jsxs("p",{children:[o.jsxs("span",{className:"reporte-etiqueta",children:[a,":"]}),s]})}function ze({diagnostico:a}){return a.resultado?o.jsx("div",{className:"reporte-resultado-texto",dangerouslySetInnerHTML:{__html:a.resultado}}):o.jsx("div",{className:"reporte-resultado-texto",children:(a.muestras??[]).map(s=>o.jsxs("p",{children:[s.cantidad," ",s.identificacion,s.resultado?`: ${s.resultado}`:"",s.aretes?` (ARETES: ${s.aretes})`:""]},s.id))})}const W=22;function Le({texto:a}){const s=S.useRef(null);return S.useLayoutEffect(()=>{const l=()=>{const d=s.current;if(!d)return;d.style.fontSize=`${W}pt`;const g=d.clientWidth/d.scrollWidth;g<1&&(d.style.fontSize=`${Math.floor(W*g*10)/10}pt`)};l(),document.fonts?.ready.then(l)},[a]),o.jsx("p",{ref:s,className:"reporte-razon",children:a})}function Oe({historia:a,muestra:s,numero:l,total:d,datosGenerales:g,usuario:p,fechaImpresion:v,impresiones:E,firmaAnalista:e}){const r=s.diagnostico;a.medico_muestra;const t=s.servicio??{},i=[a.numero_caso,t.siglas].filter(Boolean).join("-"),n=(r.muestras??[]).reduce((C,z)=>C+Number(z.cantidad||0),0)||s.cantidad,u=s.tipos_muestra??[],c=u.length>1?(s.tipos_muestra??[]).map(C=>`${C.pivot?.cantidad??""} ${C.nombre}`.trim()).join(", "):[n,u[0]?.nombre].filter(Boolean).join(" "),f=a.direccion,h=f?[`${f.calle} ${f.numero_exterior??""}`.trim(),f.colonia].filter(Boolean).join(" "):"",b=a.explotacion,N=b?[b.nombre,b.direccion,b.municipio?.nombre,b.estado?.nombre].filter(Boolean).join(", "):"",m=g,w=m?[m.direccion,m.colonia,m.municipio?.nombre,m.estado?.nombre].filter(Boolean).join(", "):"";return o.jsxs("div",{className:"reporte",children:[o.jsxs("div",{className:"reporte-encabezado",children:[o.jsx("img",{src:"/images/logo.png",alt:"Logo",className:"reporte-logo"}),o.jsxs("div",{style:{flex:1,minWidth:0},children:[o.jsx(Le,{texto:m?.razon_social}),o.jsx("p",{className:"reporte-laboratorio",children:m?.nombre_laboratorio})]})]}),o.jsxs("div",{className:"reporte-titulo",children:[o.jsx("span",{children:"F070"}),o.jsx("span",{children:"Informe de resultados"}),o.jsx("span",{})]}),o.jsxs("div",{className:"reporte-caja",children:[o.jsxs("div",{className:"reporte-fila",children:[o.jsxs("p",{className:"reporte-caso",children:[o.jsx("span",{className:"reporte-etiqueta",children:"Caso:"}),i]}),o.jsxs("div",{className:"reporte-fechas",children:[o.jsx(R,{etiqueta:"Fecha Recepción",children:D(a.fecha_recepcion)}),o.jsx(R,{etiqueta:"Fecha Realización",children:D(r.fecha_realizacion)}),o.jsx(R,{etiqueta:"Fecha Emisión",children:D(r.fecha_emision)})]})]}),o.jsxs("div",{style:{marginTop:"2mm"},children:[o.jsx(R,{etiqueta:"Propietario",children:Pe(a.propietario)}),o.jsx(R,{etiqueta:"Dirección",children:h}),o.jsxs("div",{className:"reporte-fila reporte-fila-continua",children:[o.jsx(R,{etiqueta:"Municipio",children:f?.municipio?.nombre}),o.jsx(R,{etiqueta:"Estado",children:f?.estado?.nombre})]})]})]}),o.jsxs("div",{className:"reporte-caja",children:[o.jsxs("div",{className:"reporte-fila",children:[o.jsx(R,{etiqueta:"Especie",children:a.especie?.nombre}),o.jsx(R,{etiqueta:"Raza",children:a.raza?.nombre}),o.jsx(R,{etiqueta:"Sexo",children:a.sexo}),o.jsx(R,{etiqueta:"Edad",children:Se(a)})]}),o.jsx("div",{style:{marginTop:"2mm"},children:o.jsx(R,{etiqueta:"Explotación",children:N})}),o.jsxs("div",{className:"reporte-fila reporte-fila-continua",children:[o.jsx(R,{etiqueta:"Función Zootécnica",children:a.funcionZootecnica?.nombre}),o.jsx(R,{etiqueta:"Cantidad de Animales",children:a.animales_explotacion??"N/R"})]}),o.jsxs("div",{className:"reporte-fila",style:{marginTop:"1mm"},children:[o.jsx(R,{etiqueta:"Análisis",children:t.descripcion}),o.jsx(R,{etiqueta:"Realizado en",children:c})]}),o.jsx("div",{className:"reporte-fila",style:{marginTop:"2mm"},children:o.jsx(R,{etiqueta:"Método",children:t.metodo?.nombre})})]}),(t.normas??[]).length>0&&o.jsx("div",{className:"reporte-normas",children:t.normas.map(C=>C.descripcion?o.jsx("p",{dangerouslySetInnerHTML:{__html:C.descripcion}},C.id):o.jsx("p",{children:C.nombre},C.id))}),o.jsxs("div",{className:"reporte-caja reporte-resultado",children:[o.jsxs("div",{className:"reporte-resultado-cuerpo",children:[o.jsx("p",{className:"reporte-etiqueta",children:"Resultado:"}),o.jsx(ze,{diagnostico:r}),o.jsx(ge,{extras:r.extras})]}),s.url_validacion&&o.jsxs("div",{className:"reporte-qr",children:[o.jsx(ae,{value:s.url_validacion,level:"M",marginSize:0}),o.jsx("span",{children:"Valide este resultado"})]})]}),o.jsxs("div",{className:"reporte-caja reporte-firmas",children:[o.jsxs("div",{className:"reporte-firma",children:[e,o.jsx("strong",{children:"Analista"})]}),o.jsxs("div",{className:"reporte-firma",children:[m?.jefe_laboratorio,o.jsx("strong",{children:"Jefe de laboratorio"})]})]}),o.jsx("div",{className:"reporte-caja",children:o.jsx(R,{etiqueta:"Comentarios",children:s.notas})}),o.jsxs("div",{className:"reporte-pie",children:[o.jsxs("div",{children:[o.jsx("p",{children:Ie}),o.jsx("p",{style:{fontWeight:"bold"},children:"El presente resultado invalida impresiones anteriores del mismo."}),w&&o.jsx("p",{style:{marginTop:"2mm"},children:w})]}),o.jsxs("div",{className:"reporte-pie-datos",children:[o.jsxs("span",{children:["Fecha Impresión: ",v]}),o.jsx("span",{}),o.jsxs("span",{children:["Num. Impresión: ",E]}),o.jsxs("span",{children:["Diag. ",l," de ",d]}),o.jsxs("span",{children:["Usuario: ",p]}),o.jsx("span",{children:"Pág. 1 de 1"}),m?.telefono&&o.jsxs("span",{children:["Tel: ",m.telefono]}),o.jsx("span",{}),m?.email&&o.jsxs("span",{children:["E-mail: ",m.email]})]})]})]})}function ke({historia:a,muestra:s,numero:l,total:d,datosGenerales:g,firmaAnalista:p,usuario:v,fechaImpresion:E,puedeImprimir:e=!1,puedeReimprimir:r=!1}){const[t,i]=S.useState({impresiones:s.diagnostico?.impresiones??0,fechaImpresion:E}),[n,u]=S.useState(!1),[c,f]=S.useState(!1),[h,b]=S.useState(null);S.useEffect(()=>{c&&(f(!1),window.print())},[c]);const N=t.impresiones>0,m=N?r:e,w=async()=>{u(!0),b(null);try{const{data:C}=await pe.post(route("historias-clinicas.imprimir-resultado",[a.id,s.id]));i({impresiones:C.impresiones,fechaImpresion:C.fechaImpresion}),f(!0)}catch{b("No se pudo registrar la impresión. Intenta de nuevo.")}finally{u(!1)}};return o.jsxs(o.Fragment,{children:[o.jsx(he,{title:`Vista previa caso ${a.numero_caso} — ${s.servicio?.siglas??""}`}),o.jsx("style",{children:Ae}),o.jsxs("div",{className:"no-imprimir flex items-center gap-4 p-4",children:[o.jsx(fe,{href:route("historias-clinicas.resultados",a.id),className:"text-sm text-indigo-600 hover:text-indigo-900",children:"← Volver a los análisis"}),o.jsx("span",{className:"text-sm font-medium text-gray-500",children:"Vista previa"}),m?o.jsx("button",{type:"button",onClick:w,disabled:n,className:"rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-hover disabled:opacity-50",children:n?"Imprimiendo…":N?"Reimprimir":"Imprimir"}):o.jsx("span",{className:"text-sm text-gray-500",children:N?"No tienes permiso para reimprimir.":xe}),h&&o.jsx("span",{className:"text-sm text-red-600",children:h})]}),!m&&!c&&o.jsx(Ee,{}),o.jsx("div",{className:"reporte-fondo",children:o.jsx(Oe,{historia:a,muestra:s,numero:l,total:d,datosGenerales:g,firmaAnalista:p,usuario:v,fechaImpresion:t.fechaImpresion,impresiones:t.impresiones})})]})}export{ke as default};
