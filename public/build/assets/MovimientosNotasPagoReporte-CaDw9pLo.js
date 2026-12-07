import{j as e,H as c,r as h}from"./app-C0r9YUoh.js";const x=`
    @page {
        size: letter landscape;
        margin: 8mm;
    }

    .movs-fondo {
        background: #f3f4f6;
        padding: 0 0 24px;
        min-height: 100vh;
    }

    .movs {
        width: 263mm;
        margin: 0 auto;
        padding: 8mm;
        box-sizing: border-box;
        background: #fff;
        color: #000;
        font-family: Tahoma, Verdana, Arial, Helvetica, sans-serif;
        font-size: 7pt;
        line-height: 1.25;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.15);
    }

    .movs p { margin: 0; }

    .movs table { width: 100%; border-collapse: collapse; }

    .movs-membrete {
        display: grid;
        grid-template-columns: 30mm 1fr 30mm;
        align-items: start;
    }

    .movs-logo { width: 24mm; height: auto; }

    .movs-centro { text-align: center; }

    .movs-razon {
        font-family: Arial, Helvetica, sans-serif;
        font-size: 17pt;
        font-style: italic;
    }

    .movs-laboratorio { font-weight: bold; font-size: 7pt; }

    .movs-titulo { margin-top: 4mm; font-weight: bold; font-size: 8pt; }

    .movs-fecha-impresion { text-align: right; font-size: 6.5pt; }

    .movs th {
        padding: 6mm 1mm 1mm;
        font-weight: bold;
        text-align: left;
        vertical-align: bottom;
    }

    .movs td { padding: 0.4mm 1mm; vertical-align: top; }

    .movs .num { text-align: right; white-space: nowrap; }

    .movs-nota td { border-top: 1px solid #555; }

    .movs-nota-concepto { font-weight: bold; }

    .movs-resumen {
        margin-top: 10mm;
        margin-left: auto;
        width: auto !important;
        font-size: 9pt;
        break-inside: avoid;
    }

    .movs-resumen th,
    .movs-resumen td { padding: 1mm 0 1mm 10mm; text-align: right; }

    .movs-resumen th {
        text-decoration: underline;
        font-size: 8pt;
    }

    .movs-resumen-etiqueta { font-weight: bold; font-size: 8pt; }

    .movs-saldo td { padding-top: 6mm; }

    .movs-saldo-valor {
        font-weight: bold;
        border-bottom: 3px double #000;
    }

    .movs-pie td { padding-top: 6mm; font-size: 6.5pt; }

    .movs-pie-fila { display: flex; justify-content: space-between; gap: 6mm; }

    .movs-vacio { padding: 10mm 0 !important; text-align: center; color: #555; }

    @media print {
        html, body { background: #fff; }

        .no-imprimir { display: none !important; }

        .movs-fondo { background: #fff; padding: 0; min-height: 0; }

        .movs { width: auto; padding: 0; box-shadow: none; }
    }
`,p=new Intl.NumberFormat("es-MX",{minimumFractionDigits:2,maximumFractionDigits:2}),n=s=>s==null?"":p.format(s),d=new Intl.NumberFormat("es-MX",{maximumFractionDigits:2}),l=14;function j({laboratorio:s,encabezado:t,fechaImpresion:i}){const o=[`Documentos: ${t.documentos}`,`Especies: ${t.especie}`,t.cliente&&`Cliente: ${t.cliente}`,t.concepto&&`Concepto: ${t.concepto}`].filter(Boolean).join(", ");return e.jsxs("div",{className:"movs-membrete",children:[e.jsx("img",{src:"/images/logo.png",alt:"Logo",className:"movs-logo"}),e.jsxs("div",{className:"movs-centro",children:[e.jsx("p",{className:"movs-razon",children:s?.razon_social}),e.jsx("p",{className:"movs-laboratorio",children:s?.nombre_laboratorio}),e.jsx("p",{className:"movs-titulo",children:"Reporte de movimientos de notas de pago"}),e.jsxs("p",{children:["Del ",t.desde," Al ",t.hasta]}),e.jsx("p",{children:o})]}),e.jsx("p",{className:"movs-fecha-impresion",children:i})]})}function g({laboratorio:s}){const t=s&&[s.colonia,s.municipio?.nombre,s.estado?.nombre].filter(Boolean).join(", ");return e.jsxs("div",{children:[e.jsxs("div",{className:"movs-pie-fila",children:[e.jsx("span",{children:s?.direccion}),s?.telefono&&e.jsxs("span",{children:["Tels: ",s.telefono]})]}),e.jsxs("div",{className:"movs-pie-fila",children:[e.jsx("span",{children:t}),s?.email&&e.jsxs("span",{children:["E-mail: ",s.email]})]})]})}function u({totales:s}){return e.jsxs("table",{className:"movs-resumen",children:[e.jsx("thead",{children:e.jsxs("tr",{children:[e.jsx("td",{}),e.jsx("th",{children:"CARGOS"}),e.jsx("th",{children:"ABONOS"})]})}),e.jsxs("tbody",{children:[[["SUBTOTAL:","subtotal"],["IVA:","iva"],["TOTAL:","total"]].map(([t,i])=>e.jsxs("tr",{children:[e.jsx("td",{className:"movs-resumen-etiqueta",children:t}),e.jsx("td",{children:n(s.cargos[i])}),e.jsx("td",{children:n(s.abonos[i])})]},i)),e.jsxs("tr",{className:"movs-saldo",children:[e.jsx("td",{}),e.jsx("td",{className:"movs-resumen-etiqueta",children:"SALDO:"}),e.jsx("td",{children:e.jsxs("span",{className:"movs-saldo-valor",children:["$",n(s.saldo)]})})]})]})]})}function v({m:s}){return e.jsxs(e.Fragment,{children:[e.jsxs("tr",{className:"movs-nota",children:[e.jsx("td",{children:s.documento}),e.jsx("td",{className:"num",children:d.format(s.folio)}),e.jsx("td",{style:{whiteSpace:"nowrap"},children:s.fecha}),e.jsx("td",{children:s.cliente}),e.jsx("td",{children:s.rfc}),e.jsx("td",{}),e.jsx("td",{className:"movs-nota-concepto",colSpan:3,children:s.concepto?.toUpperCase()}),e.jsx("td",{className:"num movs-nota-concepto",children:n(s.subtotal)}),e.jsx("td",{className:"num movs-nota-concepto",children:n(s.iva)}),e.jsx("td",{className:"num movs-nota-concepto",children:n(s.importe)}),e.jsx("td",{className:"num",children:n(s.cargo)}),e.jsx("td",{className:"num",children:n(s.abono)})]}),s.conceptos.map((t,i)=>e.jsxs("tr",{children:[e.jsx("td",{colSpan:5}),e.jsx("td",{children:t.cantidad===null?"":d.format(t.cantidad)}),e.jsx("td",{children:t.descripcion}),e.jsx("td",{children:t.especie}),e.jsx("td",{children:t.area}),e.jsx("td",{className:"num",children:n(t.precio_unitario)}),e.jsx("td",{className:"num",children:n(t.iva)}),e.jsx("td",{className:"num",children:n(t.importe)}),e.jsx("td",{colSpan:2})]},i))]})}function N({movimientos:s,totales:t,encabezado:i,datosGenerales:o,fechaImpresion:r}){return e.jsxs(e.Fragment,{children:[e.jsx(c,{title:"Movimientos de notas de pago"}),e.jsx("style",{children:x}),e.jsxs("div",{className:"movs-fondo",children:[e.jsxs("div",{className:"no-imprimir flex items-center gap-4 p-4",children:[e.jsx("button",{type:"button",onClick:()=>window.history.back(),className:"text-sm text-indigo-600 hover:text-indigo-900",children:"← Volver a los filtros"}),e.jsx("button",{type:"button",onClick:()=>window.print(),className:"rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-hover",children:"Imprimir"}),e.jsxs("span",{className:"text-sm text-gray-500",children:[s.length," ",s.length===1?"documento":"documentos"]})]}),e.jsx("div",{className:"movs",children:e.jsxs("table",{children:[e.jsx("colgroup",{children:[7,4.5,10,13,8,3,14,6,6.5,5.5,5,5.5,6,6].map((a,m)=>e.jsx("col",{style:{width:`${a}%`}},m))}),e.jsxs("thead",{children:[e.jsx("tr",{children:e.jsx("td",{colSpan:l,style:{padding:0},children:e.jsx(j,{laboratorio:o,encabezado:i,fechaImpresion:r})})}),e.jsxs("tr",{children:[e.jsx("th",{children:"Docto."}),e.jsx("th",{className:"num",children:"Folio"}),e.jsx("th",{children:"Fecha"}),e.jsx("th",{children:"Cliente"}),e.jsx("th",{children:"RFC"}),e.jsx("th",{children:"Cant."}),e.jsx("th",{children:"Concepto"}),e.jsx("th",{children:"Especie"}),e.jsx("th",{children:"Area"}),e.jsxs("th",{className:"num",children:["Precio",e.jsx("br",{}),"Unitario"]}),e.jsx("th",{className:"num",children:"IVA"}),e.jsx("th",{className:"num",children:"Importe"}),e.jsx("th",{className:"num",children:"Cargo"}),e.jsx("th",{className:"num",children:"Abono"})]})]}),e.jsx("tfoot",{className:"movs-pie",children:e.jsx("tr",{children:e.jsx("td",{colSpan:l,children:e.jsx(g,{laboratorio:o})})})}),e.jsxs("tbody",{children:[s.length===0&&e.jsx("tr",{children:e.jsx("td",{colSpan:l,className:"movs-vacio",children:"No hay movimientos con los filtros elegidos."})}),s.map(a=>e.jsx(h.Fragment,{children:e.jsx(v,{m:a})},a.clave)),e.jsx("tr",{children:e.jsx("td",{colSpan:l,style:{padding:0},children:e.jsx(u,{totales:t})})})]})]})})]})]})}export{N as default};
