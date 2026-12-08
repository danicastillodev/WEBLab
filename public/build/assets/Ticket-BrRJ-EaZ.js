import{r as p,j as e,H as x,L as h}from"./app-CG0_vrOW.js";import{a as g}from"./fechas-DMGWggtD.js";import{M as f,S as j}from"./SinPermisoImprimir-CUanvRR8.js";const r="75mm",o="3mm",b="6mm",k=`
    @page {
        size: ${r} auto;
        margin: 0;
    }

    .ticket {
        width: ${r};
        box-sizing: border-box;
        padding: ${o} ${o} ${o} ${b};
        font-family: Arial, Helvetica, sans-serif;
        font-size: 10pt;
        line-height: 1.25;
        color: #000;
        background: #fff;
    }

    .ticket p {
        margin: 0;
        overflow-wrap: break-word;
    }

    .ticket-negrita { font-weight: bold; }

    /* Logo del laboratorio, en escala de grises para no gastar tinta de
       color en la impresora térmica. */
    .ticket-logo {
        display: block;
        width: 18mm;
        height: auto;
        filter: grayscale(100%);
    }

    /* El encabezado del laboratorio va con los saltos de línea del formato
       F079; a 12 pt no caben en 80 mm, así que se reduce solo ese bloque. */
    .ticket-encabezado {
        text-align: left;
        font-size: 8.5pt;
    }

    /* Los separadores "======" del formato. Un borde doble ocupa siempre el
       ancho exacto del papel, sin depender del ancho de los caracteres. */
    .ticket-sep {
        border-top: 3px double #000;
        margin: 3mm 0;
    }

    .ticket-muestra { margin-top: 3mm; }

    .ticket-muestra + .ticket-muestra {
        border-top: 1px dashed #000;
        padding-top: 3mm;
    }

    /* Espacio en blanco para firmar y, debajo, la leyenda de la firma. */
    .ticket-firma {
        margin-top: 10mm;
        border-top: 1px solid #000;
        padding-top: 1mm;
    }

    /* Selector con la misma especificidad que ".ticket p" para que el
       margen no lo pise el reset de los párrafos de arriba. */
    .ticket p.ticket-aviso {
        margin-top: 8mm;
        font-weight: bold;
        text-transform: uppercase;
    }

    @media print {
        html, body {
            width: ${r};
            margin: 0;
            padding: 0;
            background: #fff;
        }

        .no-imprimir { display: none !important; }

        .ticket-hoja {
            display: block;
            background: #fff;
            padding: 0;
        }

        .ticket {
            margin: 0;
            border: 0;
            box-shadow: none;
        }
    }
`;function E({historia:a,datosGenerales:i,puedeImprimir:s=!1}){p.useEffect(()=>{s&&window.print()},[s]);const c=a.numero_caso,d=[a.propietario?.nombre,a.propietario?.apellidos].filter(Boolean).join(" "),n=a.muestras??[];return e.jsxs(e.Fragment,{children:[e.jsx(x,{title:`Ticket #${c}`}),e.jsx("style",{children:k}),e.jsxs("div",{className:"no-imprimir flex items-center gap-4 p-4",children:[e.jsx(h,{href:route("historias-clinicas.index"),className:"text-sm text-indigo-600 hover:text-indigo-900",children:"← Volver a historias clínicas"}),s?e.jsx("button",{type:"button",onClick:()=>window.print(),className:"rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-hover",children:"Imprimir"}):e.jsx("span",{className:"text-sm text-gray-500",children:f})]}),!s&&e.jsx(j,{}),e.jsx("div",{className:"ticket-hoja flex justify-center bg-gray-100 py-6",children:e.jsxs("div",{className:"ticket border border-gray-300 shadow-sm",children:[e.jsx("img",{src:"/images/logo.png",alt:"Logo",className:"ticket-logo"}),e.jsxs("div",{className:"ticket-encabezado",children:[e.jsx("p",{className:"ticket-negrita",children:"DIAGNOSTICOS Y SERVICIOS"}),e.jsx("p",{className:"ticket-negrita",children:"INTEGRALES EN SANIDAD ANIMAL, S.C."}),e.jsx("p",{children:"Laboratorio Regional de Patología de"}),e.jsx("p",{children:"El Salto, Jal."}),e.jsx("p",{children:"Calz. Solidaridad Iberoamericana #7069"}),e.jsx("p",{children:"Delegación Las Pintas, El Salto Jal."}),i?.telefono&&e.jsxs("p",{children:["Tel: ",i.telefono]}),i?.email&&e.jsx("p",{children:i.email}),e.jsx("p",{children:"Formato: F079"})]}),e.jsx("div",{className:"ticket-sep"}),e.jsx("p",{className:"ticket-negrita",children:"Detalles de Historia Clínica"}),e.jsxs("p",{children:["Caso: ",c]}),e.jsxs("p",{children:["Fecha Recepción: ",g(a.fecha_recepcion)]}),e.jsx("p",{children:"Propietario:"}),e.jsx("p",{children:d}),e.jsx("div",{className:"ticket-sep"}),e.jsx("p",{className:"ticket-negrita",children:"Detalles de muestras"}),n.length===0?e.jsx("p",{className:"ticket-muestra",children:"Sin muestras registradas."}):n.map((t,m)=>e.jsxs("div",{className:"ticket-muestra",children:[e.jsxs("p",{children:["Análisis: ",t.servicio?.descripcion]}),e.jsxs("p",{children:["Cantidad: ",t.cantidad]}),e.jsxs("p",{children:["Tipo: ",(t.tipos_muestra??[]).map(l=>`${l.pivot?.cantidad??""} ${l.nombre}`.trim()).join(", ")]}),e.jsxs("p",{children:["Especie: ",a.especie?.nombre]})]},t.id??m)),e.jsx("div",{className:"ticket-sep"}),e.jsx("div",{className:"ticket-firma",children:e.jsx("p",{children:"Firma Propietario Entrega Muestras"})}),e.jsx("div",{className:"ticket-firma",children:e.jsx("p",{children:"Firma Recepción de muestras"})}),e.jsx("div",{className:"ticket-firma",children:e.jsx("p",{children:"Firma Recibe Área Técnica"})}),e.jsx("p",{className:"ticket-aviso",children:"Sin excepción de persona para la entrega del resultado será necesario presentar este ticket."})]})})]})}export{E as default};
