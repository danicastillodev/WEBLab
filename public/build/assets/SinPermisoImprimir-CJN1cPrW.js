import{j as i}from"./app-fCV2RUYs.js";const s=`
    .sin-permiso-imprimir-aviso { display: none; }

    @media print {
        body * { visibility: hidden !important; }
        .sin-permiso-imprimir-aviso,
        .sin-permiso-imprimir-aviso * { visibility: visible !important; }
        .sin-permiso-imprimir-aviso {
            display: block !important;
            position: fixed;
            inset: 0;
            padding: 2cm;
            font: 14pt sans-serif;
        }
    }
`,m="No tienes permiso para imprimir.";function o(){return i.jsxs(i.Fragment,{children:[i.jsx("style",{children:s}),i.jsx("div",{className:"sin-permiso-imprimir-aviso",children:"No tienes permiso para imprimir este documento. Solicítalo a un administrador."})]})}export{m as M,o as S};
