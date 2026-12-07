import{R as M,j as i,H as ue,L as he}from"./app-xsVOeDGL.js";import me,{Hallazgos as fe}from"./_detalleDiagnostico-Cd42lDVk.js";import"./_titulos-5B6XyzVa.js";var pe=Object.defineProperty,F=Object.getOwnPropertySymbols,V=Object.prototype.hasOwnProperty,X=Object.prototype.propertyIsEnumerable,G=(l,s,a)=>s in l?pe(l,s,{enumerable:!0,configurable:!0,writable:!0,value:a}):l[s]=a,D=(l,s)=>{for(var a in s||(s={}))V.call(s,a)&&G(l,a,s[a]);if(F)for(var a of F(s))X.call(s,a)&&G(l,a,s[a]);return l},U=(l,s)=>{var a={};for(var u in l)V.call(l,u)&&s.indexOf(u)<0&&(a[u]=l[u]);if(l!=null&&F)for(var u of F(l))s.indexOf(u)<0&&X.call(l,u)&&(a[u]=l[u]);return a};var I;(l=>{const s=class E{constructor(e,t,r,o){if(this.version=e,this.errorCorrectionLevel=t,this.modules=[],this.isFunction=[],e<E.MIN_VERSION||e>E.MAX_VERSION)throw new RangeError("Version value out of range");if(o<-1||o>7)throw new RangeError("Mask value out of range");this.size=e*4+17;let n=[];for(let c=0;c<this.size;c++)n.push(!1);for(let c=0;c<this.size;c++)this.modules.push(n.slice()),this.isFunction.push(n.slice());this.drawFunctionPatterns();const d=this.addEccAndInterleave(r);if(this.drawCodewords(d),o==-1){let c=1e9;for(let p=0;p<8;p++){this.applyMask(p),this.drawFormatBits(p);const m=this.getPenaltyScore();m<c&&(o=p,c=m),this.applyMask(p)}}g(0<=o&&o<=7),this.mask=o,this.applyMask(o),this.drawFormatBits(o),this.isFunction=[]}static encodeText(e,t){const r=l.QrSegment.makeSegments(e);return E.encodeSegments(r,t)}static encodeBinary(e,t){const r=l.QrSegment.makeBytes(e);return E.encodeSegments([r],t)}static encodeSegments(e,t,r=1,o=40,n=-1,d=!0){if(!(E.MIN_VERSION<=r&&r<=o&&o<=E.MAX_VERSION)||n<-1||n>7)throw new RangeError("Invalid value");let c,p;for(c=r;;c++){const f=E.getNumDataCodewords(c,t)*8,N=b.getTotalBits(e,c);if(N<=f){p=N;break}if(c>=o)throw new RangeError("Data too long")}for(const f of[E.Ecc.MEDIUM,E.Ecc.QUARTILE,E.Ecc.HIGH])d&&p<=E.getNumDataCodewords(c,f)*8&&(t=f);let m=[];for(const f of e){a(f.mode.modeBits,4,m),a(f.numChars,f.mode.numCharCountBits(c),m);for(const N of f.getData())m.push(N)}g(m.length==p);const C=E.getNumDataCodewords(c,t)*8;g(m.length<=C),a(0,Math.min(4,C-m.length),m),a(0,(8-m.length%8)%8,m),g(m.length%8==0);for(let f=236;m.length<C;f^=253)a(f,8,m);let v=[];for(;v.length*8<m.length;)v.push(0);return m.forEach((f,N)=>v[N>>>3]|=f<<7-(N&7)),new E(c,t,v,n)}getModule(e,t){return 0<=e&&e<this.size&&0<=t&&t<this.size&&this.modules[t][e]}getModules(){return this.modules}drawFunctionPatterns(){for(let r=0;r<this.size;r++)this.setFunctionModule(6,r,r%2==0),this.setFunctionModule(r,6,r%2==0);this.drawFinderPattern(3,3),this.drawFinderPattern(this.size-4,3),this.drawFinderPattern(3,this.size-4);const e=this.getAlignmentPatternPositions(),t=e.length;for(let r=0;r<t;r++)for(let o=0;o<t;o++)r==0&&o==0||r==0&&o==t-1||r==t-1&&o==0||this.drawAlignmentPattern(e[r],e[o]);this.drawFormatBits(0),this.drawVersion()}drawFormatBits(e){const t=this.errorCorrectionLevel.formatBits<<3|e;let r=t;for(let n=0;n<10;n++)r=r<<1^(r>>>9)*1335;const o=(t<<10|r)^21522;g(o>>>15==0);for(let n=0;n<=5;n++)this.setFunctionModule(8,n,u(o,n));this.setFunctionModule(8,7,u(o,6)),this.setFunctionModule(8,8,u(o,7)),this.setFunctionModule(7,8,u(o,8));for(let n=9;n<15;n++)this.setFunctionModule(14-n,8,u(o,n));for(let n=0;n<8;n++)this.setFunctionModule(this.size-1-n,8,u(o,n));for(let n=8;n<15;n++)this.setFunctionModule(8,this.size-15+n,u(o,n));this.setFunctionModule(8,this.size-8,!0)}drawVersion(){if(this.version<7)return;let e=this.version;for(let r=0;r<12;r++)e=e<<1^(e>>>11)*7973;const t=this.version<<12|e;g(t>>>18==0);for(let r=0;r<18;r++){const o=u(t,r),n=this.size-11+r%3,d=Math.floor(r/3);this.setFunctionModule(n,d,o),this.setFunctionModule(d,n,o)}}drawFinderPattern(e,t){for(let r=-4;r<=4;r++)for(let o=-4;o<=4;o++){const n=Math.max(Math.abs(o),Math.abs(r)),d=e+o,c=t+r;0<=d&&d<this.size&&0<=c&&c<this.size&&this.setFunctionModule(d,c,n!=2&&n!=4)}}drawAlignmentPattern(e,t){for(let r=-2;r<=2;r++)for(let o=-2;o<=2;o++)this.setFunctionModule(e+o,t+r,Math.max(Math.abs(o),Math.abs(r))!=1)}setFunctionModule(e,t,r){this.modules[t][e]=r,this.isFunction[t][e]=!0}addEccAndInterleave(e){const t=this.version,r=this.errorCorrectionLevel;if(e.length!=E.getNumDataCodewords(t,r))throw new RangeError("Invalid argument");const o=E.NUM_ERROR_CORRECTION_BLOCKS[r.ordinal][t],n=E.ECC_CODEWORDS_PER_BLOCK[r.ordinal][t],d=Math.floor(E.getNumRawDataModules(t)/8),c=o-d%o,p=Math.floor(d/o);let m=[];const C=E.reedSolomonComputeDivisor(n);for(let f=0,N=0;f<o;f++){let R=e.slice(N,N+p-n+(f<c?0:1));N+=R.length;const O=E.reedSolomonComputeRemainder(R,C);f<c&&R.push(0),m.push(R.concat(O))}let v=[];for(let f=0;f<m[0].length;f++)m.forEach((N,R)=>{(f!=p-n||R>=c)&&v.push(N[f])});return g(v.length==d),v}drawCodewords(e){if(e.length!=Math.floor(E.getNumRawDataModules(this.version)/8))throw new RangeError("Invalid argument");let t=0;for(let r=this.size-1;r>=1;r-=2){r==6&&(r=5);for(let o=0;o<this.size;o++)for(let n=0;n<2;n++){const d=r-n,p=(r+1&2)==0?this.size-1-o:o;!this.isFunction[p][d]&&t<e.length*8&&(this.modules[p][d]=u(e[t>>>3],7-(t&7)),t++)}}g(t==e.length*8)}applyMask(e){if(e<0||e>7)throw new RangeError("Mask value out of range");for(let t=0;t<this.size;t++)for(let r=0;r<this.size;r++){let o;switch(e){case 0:o=(r+t)%2==0;break;case 1:o=t%2==0;break;case 2:o=r%3==0;break;case 3:o=(r+t)%3==0;break;case 4:o=(Math.floor(r/3)+Math.floor(t/2))%2==0;break;case 5:o=r*t%2+r*t%3==0;break;case 6:o=(r*t%2+r*t%3)%2==0;break;case 7:o=((r+t)%2+r*t%3)%2==0;break;default:throw new Error("Unreachable")}!this.isFunction[t][r]&&o&&(this.modules[t][r]=!this.modules[t][r])}}getPenaltyScore(){let e=0;for(let n=0;n<this.size;n++){let d=!1,c=0,p=[0,0,0,0,0,0,0];for(let m=0;m<this.size;m++)this.modules[n][m]==d?(c++,c==5?e+=E.PENALTY_N1:c>5&&e++):(this.finderPenaltyAddHistory(c,p),d||(e+=this.finderPenaltyCountPatterns(p)*E.PENALTY_N3),d=this.modules[n][m],c=1);e+=this.finderPenaltyTerminateAndCount(d,c,p)*E.PENALTY_N3}for(let n=0;n<this.size;n++){let d=!1,c=0,p=[0,0,0,0,0,0,0];for(let m=0;m<this.size;m++)this.modules[m][n]==d?(c++,c==5?e+=E.PENALTY_N1:c>5&&e++):(this.finderPenaltyAddHistory(c,p),d||(e+=this.finderPenaltyCountPatterns(p)*E.PENALTY_N3),d=this.modules[m][n],c=1);e+=this.finderPenaltyTerminateAndCount(d,c,p)*E.PENALTY_N3}for(let n=0;n<this.size-1;n++)for(let d=0;d<this.size-1;d++){const c=this.modules[n][d];c==this.modules[n][d+1]&&c==this.modules[n+1][d]&&c==this.modules[n+1][d+1]&&(e+=E.PENALTY_N2)}let t=0;for(const n of this.modules)t=n.reduce((d,c)=>d+(c?1:0),t);const r=this.size*this.size,o=Math.ceil(Math.abs(t*20-r*10)/r)-1;return g(0<=o&&o<=9),e+=o*E.PENALTY_N4,g(0<=e&&e<=2568888),e}getAlignmentPatternPositions(){if(this.version==1)return[];{const e=Math.floor(this.version/7)+2,t=this.version==32?26:Math.ceil((this.version*4+4)/(e*2-2))*2;let r=[6];for(let o=this.size-7;r.length<e;o-=t)r.splice(1,0,o);return r}}static getNumRawDataModules(e){if(e<E.MIN_VERSION||e>E.MAX_VERSION)throw new RangeError("Version number out of range");let t=(16*e+128)*e+64;if(e>=2){const r=Math.floor(e/7)+2;t-=(25*r-10)*r-55,e>=7&&(t-=36)}return g(208<=t&&t<=29648),t}static getNumDataCodewords(e,t){return Math.floor(E.getNumRawDataModules(e)/8)-E.ECC_CODEWORDS_PER_BLOCK[t.ordinal][e]*E.NUM_ERROR_CORRECTION_BLOCKS[t.ordinal][e]}static reedSolomonComputeDivisor(e){if(e<1||e>255)throw new RangeError("Degree out of range");let t=[];for(let o=0;o<e-1;o++)t.push(0);t.push(1);let r=1;for(let o=0;o<e;o++){for(let n=0;n<t.length;n++)t[n]=E.reedSolomonMultiply(t[n],r),n+1<t.length&&(t[n]^=t[n+1]);r=E.reedSolomonMultiply(r,2)}return t}static reedSolomonComputeRemainder(e,t){let r=t.map(o=>0);for(const o of e){const n=o^r.shift();r.push(0),t.forEach((d,c)=>r[c]^=E.reedSolomonMultiply(d,n))}return r}static reedSolomonMultiply(e,t){if(e>>>8||t>>>8)throw new RangeError("Byte out of range");let r=0;for(let o=7;o>=0;o--)r=r<<1^(r>>>7)*285,r^=(t>>>o&1)*e;return g(r>>>8==0),r}finderPenaltyCountPatterns(e){const t=e[1];g(t<=this.size*3);const r=t>0&&e[2]==t&&e[3]==t*3&&e[4]==t&&e[5]==t;return(r&&e[0]>=t*4&&e[6]>=t?1:0)+(r&&e[6]>=t*4&&e[0]>=t?1:0)}finderPenaltyTerminateAndCount(e,t,r){return e&&(this.finderPenaltyAddHistory(t,r),t=0),t+=this.size,this.finderPenaltyAddHistory(t,r),this.finderPenaltyCountPatterns(r)}finderPenaltyAddHistory(e,t){t[0]==0&&(e+=this.size),t.pop(),t.unshift(e)}};s.MIN_VERSION=1,s.MAX_VERSION=40,s.PENALTY_N1=3,s.PENALTY_N2=3,s.PENALTY_N3=40,s.PENALTY_N4=10,s.ECC_CODEWORDS_PER_BLOCK=[[-1,7,10,15,20,26,18,20,24,30,18,20,24,26,30,22,24,28,30,28,28,28,28,30,30,26,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30],[-1,10,16,26,18,24,16,18,22,22,26,30,22,22,24,24,28,28,26,26,26,26,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28],[-1,13,22,18,26,18,24,18,22,20,24,28,26,24,20,30,24,28,28,26,30,28,30,30,30,30,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30],[-1,17,28,22,16,22,28,26,26,24,28,24,28,22,24,24,30,28,28,26,28,30,24,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30]],s.NUM_ERROR_CORRECTION_BLOCKS=[[-1,1,1,1,1,1,2,2,2,2,4,4,4,4,4,6,6,6,6,7,8,8,9,9,10,12,12,12,13,14,15,16,17,18,19,19,20,21,22,24,25],[-1,1,1,1,2,2,4,4,4,5,5,5,8,9,9,10,10,11,13,14,16,17,17,18,20,21,23,25,26,28,29,31,33,35,37,38,40,43,45,47,49],[-1,1,1,2,2,4,4,6,6,8,8,8,10,12,16,12,17,16,18,21,20,23,23,25,27,29,34,34,35,38,40,43,45,48,51,53,56,59,62,65,68],[-1,1,1,2,4,4,4,5,6,8,8,11,11,16,16,18,16,19,21,25,25,25,34,30,32,35,37,40,42,45,48,51,54,57,60,63,66,70,74,77,81]],l.QrCode=s;function a(x,e,t){if(e<0||e>31||x>>>e)throw new RangeError("Value out of range");for(let r=e-1;r>=0;r--)t.push(x>>>r&1)}function u(x,e){return(x>>>e&1)!=0}function g(x){if(!x)throw new Error("Assertion error")}const h=class w{constructor(e,t,r){if(this.mode=e,this.numChars=t,this.bitData=r,t<0)throw new RangeError("Invalid argument");this.bitData=r.slice()}static makeBytes(e){let t=[];for(const r of e)a(r,8,t);return new w(w.Mode.BYTE,e.length,t)}static makeNumeric(e){if(!w.isNumeric(e))throw new RangeError("String contains non-numeric characters");let t=[];for(let r=0;r<e.length;){const o=Math.min(e.length-r,3);a(parseInt(e.substring(r,r+o),10),o*3+1,t),r+=o}return new w(w.Mode.NUMERIC,e.length,t)}static makeAlphanumeric(e){if(!w.isAlphanumeric(e))throw new RangeError("String contains unencodable characters in alphanumeric mode");let t=[],r;for(r=0;r+2<=e.length;r+=2){let o=w.ALPHANUMERIC_CHARSET.indexOf(e.charAt(r))*45;o+=w.ALPHANUMERIC_CHARSET.indexOf(e.charAt(r+1)),a(o,11,t)}return r<e.length&&a(w.ALPHANUMERIC_CHARSET.indexOf(e.charAt(r)),6,t),new w(w.Mode.ALPHANUMERIC,e.length,t)}static makeSegments(e){return e==""?[]:w.isNumeric(e)?[w.makeNumeric(e)]:w.isAlphanumeric(e)?[w.makeAlphanumeric(e)]:[w.makeBytes(w.toUtf8ByteArray(e))]}static makeEci(e){let t=[];if(e<0)throw new RangeError("ECI assignment value out of range");if(e<128)a(e,8,t);else if(e<16384)a(2,2,t),a(e,14,t);else if(e<1e6)a(6,3,t),a(e,21,t);else throw new RangeError("ECI assignment value out of range");return new w(w.Mode.ECI,0,t)}static isNumeric(e){return w.NUMERIC_REGEX.test(e)}static isAlphanumeric(e){return w.ALPHANUMERIC_REGEX.test(e)}getData(){return this.bitData.slice()}static getTotalBits(e,t){let r=0;for(const o of e){const n=o.mode.numCharCountBits(t);if(o.numChars>=1<<n)return 1/0;r+=4+n+o.bitData.length}return r}static toUtf8ByteArray(e){e=encodeURI(e);let t=[];for(let r=0;r<e.length;r++)e.charAt(r)!="%"?t.push(e.charCodeAt(r)):(t.push(parseInt(e.substring(r+1,r+3),16)),r+=2);return t}};h.NUMERIC_REGEX=/^[0-9]*$/,h.ALPHANUMERIC_REGEX=/^[A-Z0-9 $%*+.\/:-]*$/,h.ALPHANUMERIC_CHARSET="0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:";let b=h;l.QrSegment=h})(I||(I={}));(l=>{(s=>{const a=class{constructor(g,h){this.ordinal=g,this.formatBits=h}};a.LOW=new a(0,1),a.MEDIUM=new a(1,0),a.QUARTILE=new a(2,3),a.HIGH=new a(3,2),s.Ecc=a})(l.QrCode||(l.QrCode={}))})(I||(I={}));(l=>{(s=>{const a=class{constructor(g,h){this.modeBits=g,this.numBitsCharCount=h}numCharCountBits(g){return this.numBitsCharCount[Math.floor((g+7)/17)]}};a.NUMERIC=new a(1,[10,12,14]),a.ALPHANUMERIC=new a(2,[9,11,13]),a.BYTE=new a(4,[8,16,16]),a.KANJI=new a(8,[8,10,12]),a.ECI=new a(7,[0,0,0]),s.Mode=a})(l.QrSegment||(l.QrSegment={}))})(I||(I={}));var S=I;var ge={L:S.QrCode.Ecc.LOW,M:S.QrCode.Ecc.MEDIUM,Q:S.QrCode.Ecc.QUARTILE,H:S.QrCode.Ecc.HIGH},W=128,K="L",Z="#FFFFFF",J="#000000",ee=!1,te=1,Ee=4,xe=0,Ce=.1;function re(l,s=0){const a=[];return l.forEach(function(u,g){let h=null;u.forEach(function(b,x){if(!b&&h!==null){a.push(`M${h+s} ${g+s}h${x-h}v1H${h+s}z`),h=null;return}if(x===u.length-1){if(!b)return;h===null?a.push(`M${x+s},${g+s} h1v1H${x+s}z`):a.push(`M${h+s},${g+s} h${x+1-h}v1H${h+s}z`);return}b&&h===null&&(h=x)})}),a.join("")}function oe(l,s){return l.slice().map((a,u)=>u<s.y||u>=s.y+s.h?a:a.map((g,h)=>h<s.x||h>=s.x+s.w?g:!1))}function we(l,s,a,u){if(u==null)return null;const g=l.length+a*2,h=Math.floor(s*Ce),b=g/s,x=(u.width||h)*b,e=(u.height||h)*b,t=u.x==null?l.length/2-x/2:u.x*b,r=u.y==null?l.length/2-e/2:u.y*b,o=u.opacity==null?1:u.opacity;let n=null;if(u.excavate){let c=Math.floor(t),p=Math.floor(r),m=Math.ceil(x+t-c),C=Math.ceil(e+r-p);n={x:c,y:p,w:m,h:C}}const d=u.crossOrigin;return{x:t,y:r,h:e,w:x,excavation:n,opacity:o,crossOrigin:d}}function be(l,s){return s!=null?Math.max(Math.floor(s),0):l?Ee:xe}function ie({value:l,level:s,minVersion:a,includeMargin:u,marginSize:g,imageSettings:h,size:b,boostLevel:x}){let e=M.useMemo(()=>{const c=(Array.isArray(l)?l:[l]).reduce((p,m)=>(p.push(...S.QrSegment.makeSegments(m)),p),[]);return S.QrCode.encodeSegments(c,ge[s],a,void 0,void 0,x)},[l,s,a,x]);const{cells:t,margin:r,numCells:o,calculatedImageSettings:n}=M.useMemo(()=>{let d=e.getModules();const c=be(u,g),p=d.length+c*2,m=we(d,b,c,h);return{cells:d,margin:c,numCells:p,calculatedImageSettings:m}},[e,b,h,u,g]);return{qrcode:e,margin:r,cells:t,numCells:o,calculatedImageSettings:n}}var ve=(function(){try{new Path2D().addPath(new Path2D)}catch{return!1}return!0})(),Ne=M.forwardRef(function(s,a){const u=s,{value:g,size:h=W,level:b=K,bgColor:x=Z,fgColor:e=J,includeMargin:t=ee,minVersion:r=te,boostLevel:o,marginSize:n,imageSettings:d}=u,p=U(u,["value","size","level","bgColor","fgColor","includeMargin","minVersion","boostLevel","marginSize","imageSettings"]),{style:m}=p,C=U(p,["style"]),v=d?.src,f=M.useRef(null),N=M.useRef(null),R=M.useCallback(P=>{f.current=P,typeof a=="function"?a(P):a&&(a.current=P)},[a]),[O,k]=M.useState(!1),{margin:z,cells:_,numCells:T,calculatedImageSettings:y}=ie({value:g,level:b,minVersion:r,boostLevel:o,includeMargin:t,marginSize:n,imageSettings:d,size:h});M.useEffect(()=>{if(f.current!=null){const P=f.current,A=P.getContext("2d");if(!A)return;let H=_;const L=N.current,$=y!=null&&L!==null&&L.complete&&L.naturalHeight!==0&&L.naturalWidth!==0;$&&y.excavation!=null&&(H=oe(_,y.excavation));const q=window.devicePixelRatio||1;P.height=P.width=h*q;const Y=h/T*q;A.scale(Y,Y),A.fillStyle=x,A.fillRect(0,0,T,T),A.fillStyle=e,ve?A.fill(new Path2D(re(H,z))):_.forEach(function(ae,le){ae.forEach(function(ce,de){ce&&A.fillRect(de+z,le+z,1,1)})}),y&&(A.globalAlpha=y.opacity),$&&A.drawImage(L,y.x+z,y.y+z,y.w,y.h)}}),M.useEffect(()=>{k(!1)},[v]);const se=D({height:h,width:h},m);let Q=null;return v!=null&&(Q=M.createElement("img",{src:v,key:v,style:{display:"none"},onLoad:()=>{k(!0)},ref:N,crossOrigin:y?.crossOrigin})),M.createElement(M.Fragment,null,M.createElement("canvas",D({style:se,height:h,width:h,ref:R,role:"img"},C)),Q)});Ne.displayName="QRCodeCanvas";var ne=M.forwardRef(function(s,a){const u=s,{value:g,size:h=W,level:b=K,bgColor:x=Z,fgColor:e=J,includeMargin:t=ee,minVersion:r=te,boostLevel:o,title:n,marginSize:d,imageSettings:c}=u,p=U(u,["value","size","level","bgColor","fgColor","includeMargin","minVersion","boostLevel","title","marginSize","imageSettings"]),{margin:m,cells:C,numCells:v,calculatedImageSettings:f}=ie({value:g,level:b,minVersion:r,boostLevel:o,includeMargin:t,marginSize:d,imageSettings:c,size:h});let N=C,R=null;c!=null&&f!=null&&(f.excavation!=null&&(N=oe(C,f.excavation)),R=M.createElement("image",{href:c.src,height:f.h,width:f.w,x:f.x+m,y:f.y+m,preserveAspectRatio:"none",opacity:f.opacity,crossOrigin:f.crossOrigin}));const O=re(N,m);return M.createElement("svg",D({height:h,width:h,viewBox:`0 0 ${v} ${v}`,ref:a,role:"img"},p),!!n&&M.createElement("title",null,n),M.createElement("path",{fill:x,d:`M0,0 h${v}v${v}H0z`,shapeRendering:"crispEdges"}),M.createElement("path",{fill:e,d:O,shapeRendering:"crispEdges"}),R)});ne.displayName="QRCodeSVG";const Me=`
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
    }

    .reporte-resultado {
        flex: 1;
        min-height: 45mm;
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
        grid-column: 2 / -1;
        align-self: start;
        white-space: pre-line;
    }

    .reporte-firmas {
        display: grid;
        grid-template-columns: auto 1fr 1fr;
        gap: 6mm;
        align-items: end;
        min-height: 32mm;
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
`,je="Prohibida la reproducción total o parcial de este documento sin el permiso por escrito de los encargados del Laboratorio. No es válido sin las firmas y sello oficial. El presente ampara sólo las muestras sometidas a los análisis mencionados.";function B(l){if(!l)return"";const[s,a,u]=String(l).slice(0,10).split("-");return s&&a&&u?`${u}/${a}/${s}`:String(l)}function Re(l){return!l.edad_unidad||["NR","NA"].includes(l.edad_unidad)?"N/R":[l.edad_valor,l.edad_unidad].filter(Boolean).join(" ")}const ye=l=>[l?.nombre,l?.apellidos].filter(Boolean).join(" ");function j({etiqueta:l,children:s}){return i.jsxs("p",{children:[i.jsxs("span",{className:"reporte-etiqueta",children:[l,":"]}),s]})}function Ae({diagnostico:l}){return l.resultado?i.jsx("div",{className:"reporte-resultado-texto",dangerouslySetInnerHTML:{__html:l.resultado}}):i.jsx("div",{className:"reporte-resultado-texto",children:(l.muestras??[]).map(s=>i.jsxs("p",{children:[s.cantidad," ",s.identificacion,": ",s.resultado,s.aretes?` (ARETES: ${s.aretes})`:""]},s.id))})}function Pe({historia:l,muestra:s,numero:a,total:u,datosGenerales:g,usuario:h,fechaImpresion:b}){const x=s.diagnostico,e=x.extras?.observaciones?.texto,t=s.servicio??{},r=[l.numero_caso,t.siglas].filter(Boolean).join("-"),n=[(x.muestras??[]).reduce((f,N)=>f+Number(N.cantidad||0),0)||s.cantidad,s.tipo_muestra?.nombre].filter(Boolean).join(" "),d=l.direccion,c=d?[`${d.calle} ${d.numero_exterior??""}`.trim(),d.colonia].filter(Boolean).join(" "):"",p=l.explotacion,m=p?[p.nombre,p.direccion,p.municipio?.nombre,p.estado?.nombre].filter(Boolean).join(", "):"",C=g,v=C?[C.direccion,C.colonia,C.municipio?.nombre,C.estado?.nombre].filter(Boolean).join(", "):"";return i.jsxs("div",{className:"reporte",children:[i.jsxs("div",{className:"reporte-encabezado",children:[i.jsx("img",{src:"/images/logo.png",alt:"Logo",className:"reporte-logo"}),i.jsxs("div",{style:{flex:1},children:[i.jsx("p",{className:"reporte-razon",children:C?.razon_social}),i.jsx("p",{className:"reporte-laboratorio",children:C?.nombre_laboratorio})]})]}),i.jsxs("div",{className:"reporte-titulo",children:[i.jsx("span",{children:"F070"}),i.jsx("span",{children:"Reporte de Resultados"}),i.jsx("span",{})]}),i.jsxs("div",{className:"reporte-caja",children:[i.jsxs("div",{className:"reporte-fila",children:[i.jsxs("p",{className:"reporte-caso",children:[i.jsx("span",{className:"reporte-etiqueta",children:"Caso:"}),r]}),i.jsxs("div",{className:"reporte-fechas",children:[i.jsx(j,{etiqueta:"Fecha Recepción",children:B(l.fecha_recepcion)}),i.jsx(j,{etiqueta:"Fecha Realización",children:B(x.fecha_realizacion)}),i.jsx(j,{etiqueta:"Fecha Emisión",children:B(x.fecha_emision)})]})]}),i.jsxs("div",{style:{marginTop:"2mm"},children:[i.jsx(j,{etiqueta:"Propietario",children:ye(l.propietario)}),i.jsx(j,{etiqueta:"Dirección",children:c}),i.jsxs("div",{className:"reporte-fila",children:[i.jsx(j,{etiqueta:"Municipio",children:d?.municipio?.nombre}),i.jsx(j,{etiqueta:"Estado",children:d?.estado?.nombre})]})]})]}),i.jsxs("div",{className:"reporte-caja",children:[i.jsxs("div",{className:"reporte-fila",children:[i.jsx(j,{etiqueta:"Especie",children:l.especie?.nombre}),i.jsx(j,{etiqueta:"Raza",children:l.raza?.nombre}),i.jsx(j,{etiqueta:"Sexo",children:l.sexo}),i.jsx(j,{etiqueta:"Edad",children:Re(l)})]}),i.jsxs("div",{className:"reporte-fila",style:{marginTop:"1mm"},children:[i.jsx(j,{etiqueta:"Análisis",children:t.descripcion}),i.jsx(j,{etiqueta:"Realizado en",children:n})]}),i.jsx("div",{style:{marginTop:"2mm"},children:i.jsx(j,{etiqueta:"Método",children:t.metodo?.nombre})})]}),(t.normas??[]).length>0&&i.jsx("div",{className:"reporte-normas",children:t.normas.map(f=>i.jsx("p",{children:f.descripcion||f.nombre},f.id))}),i.jsx(fe,{extras:x.extras}),i.jsxs("div",{className:"reporte-caja reporte-resultado",children:[i.jsx("p",{className:"reporte-etiqueta",children:"Resultado:"}),i.jsx(Ae,{diagnostico:x}),i.jsx(me,{extras:x.extras})]}),i.jsxs("div",{className:"reporte-caja reporte-firmas",children:[i.jsx("p",{className:"reporte-etiqueta",style:{alignSelf:e?"start":"center"},children:"Observaciones:"}),e&&i.jsx("p",{className:"reporte-observaciones",children:e}),i.jsxs("div",{className:"reporte-firma",style:e?{gridColumn:2}:void 0,children:[t.analista?.nombre,i.jsx("strong",{children:"Analista"})]}),i.jsxs("div",{className:"reporte-firma",children:[C?.jefe_laboratorio,i.jsx("strong",{children:"Jefe de Laboratorio"})]})]}),i.jsx("div",{className:"reporte-caja",children:i.jsx(j,{etiqueta:"Comentarios",children:s.notas})}),i.jsx("div",{className:"reporte-caja",children:i.jsxs("div",{className:"reporte-fila",children:[i.jsxs("div",{style:{flex:2},children:[i.jsx(j,{etiqueta:"Explotación",children:m}),i.jsx(j,{etiqueta:"Función Zootécnica",children:l.funcionZootecnica?.nombre})]}),i.jsx(j,{etiqueta:"Cantidad de Animales",children:l.animales_explotacion??"N/R"})]})}),i.jsxs("div",{className:"reporte-pie",children:[i.jsxs("div",{children:[i.jsx("p",{children:je}),i.jsx("p",{style:{fontWeight:"bold"},children:"El presente resultado invalida impresiones anteriores del mismo."}),v&&i.jsx("p",{style:{marginTop:"2mm"},children:v})]}),s.url_validacion&&i.jsxs("div",{className:"reporte-qr",children:[i.jsx(ne,{value:s.url_validacion,level:"M",marginSize:0}),i.jsx("span",{children:"Valide este resultado"})]}),i.jsxs("div",{className:"reporte-pie-datos",children:[i.jsxs("span",{children:["Fecha Impresión: ",b]}),i.jsx("span",{}),i.jsxs("span",{children:["Num. Impresión: ",x.impresiones]}),i.jsxs("span",{children:["Diag. ",a," de ",u]}),i.jsxs("span",{children:["Usuario: ",h]}),i.jsxs("span",{children:["Pág. ",a," de ",u]}),C?.telefono&&i.jsxs("span",{children:["Tel: ",C.telefono]}),i.jsx("span",{}),C?.email&&i.jsxs("span",{children:["E-mail: ",C.email]})]})]})]})}function Fe({historia:l,analisis:s,datosGenerales:a,usuario:u,fechaImpresion:g}){return i.jsxs(i.Fragment,{children:[i.jsx(ue,{title:`Resultados caso ${l.numero_caso}`}),i.jsx("style",{children:Me}),i.jsxs("div",{className:"no-imprimir flex items-center gap-4 p-4",children:[i.jsx(he,{href:route("historias-clinicas.show",l.id),className:"text-sm text-indigo-600 hover:text-indigo-900",children:"← Volver a la historia clínica"}),i.jsx("button",{type:"button",onClick:()=>window.print(),className:"rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-hover",children:"Imprimir"})]}),i.jsx("div",{className:"reporte-fondo",children:s.map((h,b)=>i.jsx(Pe,{historia:l,muestra:h,numero:b+1,total:s.length,datosGenerales:a,usuario:u,fechaImpresion:g},h.id))})]})}export{Fe as default};
