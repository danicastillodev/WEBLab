import{r as c,j as t,H as f,L as b}from"./app-DN7N2Xm-.js";const j=e=>`
    @page {
        size: letter ${e?"landscape":"portrait"};
        margin: 10mm 10mm 14mm;

        @bottom-right {
            content: "Página " counter(page) " de " counter(pages);
            font: 7pt Arial, Helvetica, sans-serif;
        }
    }

    .lista-fondo {
        background: #f3f4f6;
        padding-bottom: 24px;
        min-height: 100vh;
    }

    .lista {
        width: ${e?279.4:215.9}mm;
        margin: 0 auto;
        padding: 10mm;
        box-sizing: border-box;
        background: #fff;
        color: #000;
        font-family: Arial, Helvetica, sans-serif;
        font-size: 8.5pt;
        line-height: 1.3;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.15);
    }

    .lista p { margin: 0; }

    .lista table { width: 100%; border-collapse: collapse; }

    .lista-membrete {
        display: grid;
        grid-template-columns: 32mm 1fr 32mm;
        align-items: start;
        padding-bottom: 4mm;
        font-weight: normal;
    }

    .lista-logo { width: 18mm; height: auto; }

    .lista-centro { text-align: center; }

    .lista-razon { font-size: 13pt; font-style: italic; }

    .lista-titulo { margin-top: 2mm; font-size: 11pt; font-weight: bold; }

    .lista-datos { text-align: right; font-size: 7pt; }

    .lista th {
        padding: 1.2mm 1.5mm;
        border-bottom: 1.5px solid #000;
        font-weight: bold;
        text-align: left;
        vertical-align: bottom;
    }

    .lista tbody td {
        padding: 1mm 1.5mm;
        border-bottom: 1px solid #ccc;
        vertical-align: top;
        overflow-wrap: break-word;
    }

    .lista tbody tr { break-inside: avoid; }

    .lista .lista-vacio { padding: 10mm 0; text-align: center; color: #555; }

    @media print {
        html, body { background: #fff; }

        .no-imprimir { display: none !important; }

        .lista-fondo { background: #fff; padding: 0; min-height: 0; }

        .lista { width: auto; padding: 0; box-shadow: none; }
    }
`;function v({titulo:e,columnas:r,filas:s,filtros:l,horizontal:g,volver:p,datosGenerales:o,fechaImpresion:h}){const d=c.useRef(null),m=`${s.length} ${s.length===1?"registro":"registros"}`;return c.useEffect(()=>{let i=!0;const a=()=>i&&window.print();return d.current.decode().then(a,a),()=>{i=!1}},[]),t.jsxs(t.Fragment,{children:[t.jsx(f,{title:`${e} - Lista`}),t.jsx("style",{children:j(g)}),t.jsxs("div",{className:"lista-fondo",children:[t.jsxs("div",{className:"no-imprimir flex items-center gap-4 p-4",children:[t.jsx(b,{href:p,className:"text-sm text-indigo-600 hover:text-indigo-900",children:"← Volver al listado"}),t.jsx("button",{type:"button",onClick:()=>window.print(),className:"rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-hover",children:"Imprimir"}),t.jsx("span",{className:"text-sm text-gray-500",children:m})]}),t.jsx("div",{className:"lista",children:t.jsxs("table",{children:[t.jsxs("thead",{children:[t.jsx("tr",{children:t.jsx("td",{colSpan:r.length,children:t.jsxs("div",{className:"lista-membrete",children:[t.jsx("img",{ref:d,src:"/images/logo.png",alt:"Logo",className:"lista-logo"}),t.jsxs("div",{className:"lista-centro",children:[t.jsx("p",{className:"lista-razon",children:o?.razon_social}),t.jsx("p",{children:o?.nombre_laboratorio}),t.jsx("p",{className:"lista-titulo",children:e}),l.length>0&&t.jsx("p",{children:l.join(" · ")})]}),t.jsxs("div",{className:"lista-datos",children:[t.jsx("p",{children:h}),t.jsx("p",{children:m})]})]})})}),t.jsx("tr",{children:r.map(i=>t.jsx("th",{children:i},i))})]}),t.jsxs("tbody",{children:[s.length===0&&t.jsx("tr",{children:t.jsx("td",{colSpan:r.length,className:"lista-vacio",children:"No hay registros para imprimir."})}),s.map((i,a)=>t.jsx("tr",{children:i.map((n,x)=>t.jsx("td",{children:n===null||n===""?"—":n},x))},a))]})]})})]})]})}export{v as default};
