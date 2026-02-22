import {
    Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
    HeadingLevel, AlignmentType, BorderStyle, WidthType, ShadingType,
    TableLayoutType, ImageRun
} from "docx";
import fs from "fs";

// --- Helper: colored cell ---
function cell(text, opts = {}) {
    return new TableCell({
        width: opts.width ? { size: opts.width, type: WidthType.PERCENTAGE } : undefined,
        shading: opts.bg ? { type: ShadingType.SOLID, color: opts.bg } : undefined,
        children: [new Paragraph({
            alignment: opts.align || AlignmentType.LEFT,
            children: [new TextRun({ text, bold: opts.bold, color: opts.color || "000000", size: opts.size || 22, font: "Segoe UI" })]
        })]
    });
}

function p(text, opts = {}) {
    return new Paragraph({
        spacing: { after: opts.after ?? 120, before: opts.before ?? 0 },
        alignment: opts.align || AlignmentType.LEFT,
        children: [new TextRun({ text, bold: opts.bold, color: opts.color || "333333", size: opts.size || 24, font: "Segoe UI", italics: opts.italics })]
    });
}

function heading(text, level = HeadingLevel.HEADING_1, color = "1E3A5F") {
    return new Paragraph({
        heading: level,
        spacing: { before: 240, after: 120 },
        children: [new TextRun({ text, bold: true, color, size: level === HeadingLevel.HEADING_1 ? 36 : level === HeadingLevel.HEADING_2 ? 30 : 26, font: "Segoe UI" })]
    });
}

function bullet(text, boldPart = "") {
    const children = [];
    if (boldPart) {
        children.push(new TextRun({ text: boldPart, bold: true, color: "1E3A5F", size: 24, font: "Segoe UI" }));
        children.push(new TextRun({ text: " " + text, color: "333333", size: 24, font: "Segoe UI" }));
    } else {
        children.push(new TextRun({ text, color: "333333", size: 24, font: "Segoe UI" }));
    }
    return new Paragraph({ bullet: { level: 0 }, spacing: { after: 60 }, children });
}

function codeBlock(lines) {
    return lines.map(line => new Paragraph({
        spacing: { after: 40 },
        shading: { type: ShadingType.SOLID, color: "F0F0F0" },
        children: [new TextRun({ text: "  " + line, font: "Consolas", size: 20, color: "2D2D2D" })]
    }));
}

function diagramTable(rows) {
    return new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        layout: TableLayoutType.FIXED,
        rows: rows.map(r => new TableRow({
            children: r.map(c => cell(c.text, { bg: c.bg, color: c.color || "FFFFFF", bold: true, width: c.width, align: AlignmentType.CENTER, size: 24 }))
        }))
    });
}

function separator() {
    return new Paragraph({
        spacing: { before: 200, after: 200 },
        border: { bottom: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" } },
        children: []
    });
}

// =====================================================
// DOCUMENT
// =====================================================
const doc = new Document({
    styles: {
        default: {
            document: { run: { font: "Segoe UI", size: 24 } }
        }
    },
    numbering: {
        config: [{
            reference: "bullet-list",
            levels: [{ level: 0, format: "bullet", text: "\u2022", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }]
        }]
    },
    sections: [{
        properties: {},
        children: [
            // --- PORTADA ---
            new Paragraph({ spacing: { before: 600 }, children: [] }),
            new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 80 },
                children: [new TextRun({ text: "Lab Microservicios", bold: true, color: "1E3A5F", size: 56, font: "Segoe UI" })]
            }),
            new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 40 },
                children: [new TextRun({ text: "Bitacora de Aprendizaje", color: "3B82F6", size: 36, font: "Segoe UI" })]
            }),
            new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 200 },
                children: [new TextRun({ text: "Arquitectura de Microservicios con .NET 8", color: "666666", size: 26, font: "Segoe UI", italics: true })]
            }),

            separator(),

            // --- INFO DE SESION ---
            heading("Sesion #1 - 19 de Febrero 2026"),
            new Table({
                width: { size: 100, type: WidthType.PERCENTAGE },
                rows: [
                    new TableRow({ children: [
                        cell("Fecha:", { bold: true, bg: "E8F0FE", width: 25 }),
                        cell("19 de Febrero 2026", { width: 75 })
                    ]}),
                    new TableRow({ children: [
                        cell("Temas:", { bold: true, bg: "E8F0FE" }),
                        cell("API Gateway, YARP, Clusters, Rutas, Transforms")
                    ]}),
                    new TableRow({ children: [
                        cell("Roadmap:", { bold: true, bg: "E8F0FE" }),
                        cell("Paso 1: API Gateway con YARP (completado)")
                    ]}),
                    new TableRow({ children: [
                        cell("Pendiente:", { bold: true, bg: "FFF3E0" }),
                        cell("Profundizar en Versionamiento de API (ver en proxima sesion)")
                    ]}),
                ]
            }),

            separator(),

            // ===================================================
            // TEMA 1: QUE ES UN API GATEWAY
            // ===================================================
            heading("1. Que es un API Gateway?"),

            p("Imagina que tienes un edificio con muchas oficinas adentro (microservicios). " +
              "El API Gateway es el GUARDIA DE SEGURIDAD en la entrada del edificio. " +
              "Tu (el cliente/browser) llegas a la puerta principal y le dices al guardia " +
              "\"necesito ir a la oficina de Catalogo\". El guardia sabe donde queda cada oficina " +
              "y te redirige. Tu nunca necesitas saber los numeros de oficina internos."),

            p("En terminos tecnicos:", { bold: true, color: "1E3A5F", before: 120 }),
            bullet("Es un UNICO punto de entrada para todos tus microservicios", "Punto unico:"),
            bullet("Tu browser solo conoce el puerto 5000 (el Gateway). No sabe que existen otros puertos.", "El cliente es ignorante:"),
            bullet("El Gateway recibe la peticion, analiza la URL, y decide a cual microservicio enviarla.", "Redireccion inteligente:"),

            separator(),

            // --- DIAGRAMA VISUAL ---
            heading("2. Como se ve la arquitectura?", HeadingLevel.HEADING_2),

            p("Este es nuestro laboratorio actual. Todo el trafico pasa por el Gateway:", { before: 60 }),

            new Paragraph({ spacing: { before: 120, after: 40 }, children: [] }),

            // Architecture diagram as table
            diagramTable([
                [
                    { text: "TU BROWSER", bg: "7C3AED", width: 20 },
                    { text: "  -->  ", bg: "FFFFFF", color: "333333", width: 8 },
                    { text: "API GATEWAY (YARP)\nlocalhost:5000", bg: "2563EB", width: 30 },
                    { text: "  -->  ", bg: "FFFFFF", color: "333333", width: 8 },
                    { text: "Catalogo.Api :5010\nPedidos.Api :5020", bg: "059669", width: 34 }
                ]
            ]),

            p(""),
            p("Lo importante: tu browser SOLO habla con el puerto 5000. Nunca con el 5010 ni el 5020 directamente.", { bold: true, color: "DC2626" }),

            separator(),

            // ===================================================
            // TEMA 2: QUE ES YARP
            // ===================================================
            heading("3. Que es YARP?"),

            p("YARP = \"Yet Another Reverse Proxy\" (Otro Proxy Reverso Mas). " +
              "Es una LIBRERIA (paquete NuGet) creada por Microsoft."),

            p("Para que lo entiendas con una analogia:", { bold: true, color: "1E3A5F", before: 120 }),
            bullet("es el AUTO, el motor que sabe manejar y redirigir trafico de red", "YARP"),
            bullet("es el GPS, las instrucciones que le dices al auto (\"si la ruta es catalogo, ve al puerto 5010\")", "appsettings.json"),

            p("Sin YARP instalado, el JSON del appsettings no haria NADA. YARP es quien lee esa configuracion y ejecuta las redirecciones.", { italics: true, color: "666666", before: 80 }),

            p("Se carga en el Program.cs del Gateway asi:", { before: 120 }),
            ...codeBlock([
                'builder.Services.AddReverseProxy()                              // agrega YARP',
                '    .LoadFromConfig(builder.Configuration.GetSection("ReverseProxy")); // lee la config',
            ]),

            separator(),

            // ===================================================
            // TEMA 3: EL APPSETTINGS DEL GATEWAY
            // ===================================================
            heading("4. El appsettings.json del Gateway (la configuracion de YARP)"),

            p("Este archivo tiene DOS secciones principales que trabajan juntas:"),

            heading("4.1 Routes (Las reglas de redireccion)", HeadingLevel.HEADING_3),
            p("Cada ruta define: \"Si la URL se parece a ESTO, mandala a ESTE cluster\""),

            ...codeBlock([
                '"catalogo-route-base": {',
                '    "ClusterId": "catalogo-cluster",',
                '    "Match": {',
                '        "Path": "/api/catalogo/{version}/productos"',
                '    },',
                '    "Transforms": [',
                '        { "PathPattern": "/api/{version}/productos" }',
                '    ]',
                '}'
            ]),

            p(""),
            p("Desglose de cada parte:", { bold: true, color: "1E3A5F" }),
            bullet("Es la URL que tu browser envia. YARP compara esta regla contra la peticion que llega.", "Match.Path:"),
            bullet("Si la URL coincide con el Match, YARP busca este cluster para saber A DONDE enviar.", "ClusterId:"),
            bullet("REESCRIBE la URL antes de enviarla. Le quita el '/catalogo/' porque el microservicio no sabe que existe un gateway.", "Transforms:"),

            p(""),
            p("IMPORTANTE: Solo puede haber UN Path por ruta. Si necesitas otro patron, creas otra ruta apuntando al mismo ClusterId.", { bold: true, color: "DC2626" }),

            heading("4.2 Clusters (Los destinos reales)", HeadingLevel.HEADING_3),
            p("Cada cluster define: \"Este es el servidor real al que hay que enviar la peticion\""),

            ...codeBlock([
                '"catalogo-cluster": {',
                '    "Destinations": {',
                '        "catalogo-api-1": {',
                '            "Address": "http://localhost:5010"',
                '        }',
                '    }',
                '}'
            ]),

            p(""),
            bullet("es el microservicio real, la \"oficina\" a la que el guardia te redirige.", "Address"),

            separator(),

            // ===================================================
            // TEMA 4: EL FLUJO COMPLETO PASO A PASO
            // ===================================================
            heading("5. El flujo completo: que pasa cuando hago click en 'Enviar'?"),

            p("Vamos a seguir la peticion GET /api/catalogo/v1/productos paso a paso, " +
              "exactamente como lo viste en el dashboard:"),

            p(""),

            // Step-by-step table
            new Table({
                width: { size: 100, type: WidthType.PERCENTAGE },
                rows: [
                    new TableRow({ children: [
                        cell("Paso", { bold: true, bg: "1E3A5F", color: "FFFFFF", width: 8 }),
                        cell("Que pasa", { bold: true, bg: "1E3A5F", color: "FFFFFF", width: 35 }),
                        cell("En tu vocabulario", { bold: true, bg: "1E3A5F", color: "FFFFFF", width: 57 }),
                    ]}),
                    new TableRow({ children: [
                        cell("1", { bg: "E8F0FE", bold: true }),
                        cell("Browser envia GET localhost:5000/api/catalogo/v1/productos"),
                        cell("Tu le dices al guardia (Gateway): 'Necesito los productos de catalogo'"),
                    ]}),
                    new TableRow({ children: [
                        cell("2", { bg: "F3E8FF", bold: true }),
                        cell("Gateway busca en Match.Path una ruta que coincida"),
                        cell("El guardia revisa su libreta (appsettings.json) para ver donde queda 'catalogo'"),
                    ]}),
                    new TableRow({ children: [
                        cell("3", { bg: "FFF3E0", bold: true }),
                        cell("Encuentra catalogo-route-base, toma el ClusterId: catalogo-cluster"),
                        cell("Encuentra que catalogo esta en la oficina 'catalogo-cluster'"),
                    ]}),
                    new TableRow({ children: [
                        cell("4", { bg: "FFF3E0", bold: true }),
                        cell("Busca catalogo-cluster en Clusters -> Address: localhost:5010"),
                        cell("Mira el directorio: catalogo-cluster queda en el piso 5010"),
                    ]}),
                    new TableRow({ children: [
                        cell("5", { bg: "E8F5E9", bold: true }),
                        cell("Aplica Transform: quita '/catalogo/' de la URL"),
                        cell("Le quita '/catalogo/' porque la oficina no sabe que hay un guardia afuera, solo entiende '/productos'"),
                    ]}),
                    new TableRow({ children: [
                        cell("6", { bg: "E8F5E9", bold: true }),
                        cell("Reenvia: GET localhost:5010/api/v1/productos"),
                        cell("El guardia envia tu pedido a la oficina correcta con la direccion que ella entiende"),
                    ]}),
                    new TableRow({ children: [
                        cell("7", { bg: "E3F2FD", bold: true }),
                        cell("Catalogo.Api procesa, busca en ConcurrentDictionary, devuelve JSON"),
                        cell("La oficina de catalogo busca los productos y te da la lista"),
                    ]}),
                    new TableRow({ children: [
                        cell("8", { bg: "E3F2FD", bold: true }),
                        cell("Gateway devuelve la respuesta a tu browser"),
                        cell("El guardia te entrega la respuesta. Tu nunca supiste que hablaste con el piso 5010"),
                    ]}),
                ]
            }),

            separator(),

            // ===================================================
            // TEMA 5: EL REMAINDER
            // ===================================================
            heading("6. Que es {**remainder}?"),

            p("Es un CATCH-ALL (atrapa-todo). Captura todo lo que venga despues en la URL."),

            p("Ejemplo:", { bold: true, color: "1E3A5F", before: 80 }),
            ...codeBlock([
                'Ruta: /api/catalogo/{version}/productos/{**remainder}',
                '',
                '/api/catalogo/v1/productos/1           -> remainder = "1"',
                '/api/catalogo/v1/productos/1/detalles   -> remainder = "1/detalles"',
                '/api/catalogo/v1/productos/99/stock     -> remainder = "99/stock"',
            ]),

            p(""),
            p("Por eso existen DOS rutas para catalogo:", { bold: true }),
            bullet("SIN remainder -> para listar todos los productos (/productos)", "catalogo-route-base:"),
            bullet("CON remainder -> para cualquier cosa despues de productos (/productos/1, /productos/1/algo)", "catalogo-route:"),

            separator(),

            // ===================================================
            // TEMA 6: MATCH TIENE MAS CRITERIOS
            // ===================================================
            heading("7. Match no es solo Path"),

            p("Dentro de Match puedes agregar MAS filtros ademas del Path. Todos deben cumplirse (es un AND):"),

            ...codeBlock([
                '"Match": {',
                '    "Path": "/api/catalogo/{version}/productos",',
                '    "Hosts": ["example.com"],        // solo desde este dominio',
                '    "Methods": ["GET", "POST"],       // solo estos metodos HTTP',
                '    "Headers": [{ ... }],             // solo si tiene ciertos headers',
                '    "QueryParameters": [{ ... }]      // solo si tiene ciertos parametros',
                '}'
            ]),

            p(""),
            p("En nuestro lab solo usamos Path porque estamos en localhost. Pero en produccion podrias filtrar por dominio, metodo, headers, etc.", { italics: true, color: "666666" }),

            separator(),

            // ===================================================
            // RESUMEN
            // ===================================================
            heading("8. Resumen de lo aprendido hoy"),

            new Table({
                width: { size: 100, type: WidthType.PERCENTAGE },
                rows: [
                    new TableRow({ children: [
                        cell("Concepto", { bold: true, bg: "1E3A5F", color: "FFFFFF", width: 25 }),
                        cell("Que es en mis palabras", { bold: true, bg: "1E3A5F", color: "FFFFFF", width: 75 }),
                    ]}),
                    new TableRow({ children: [
                        cell("API Gateway", { bold: true, bg: "E8F0FE" }),
                        cell("El guardia de seguridad del edificio. Un unico punto de entrada (puerto 5000) que redirige al microservicio correcto."),
                    ]}),
                    new TableRow({ children: [
                        cell("YARP", { bold: true, bg: "E8F0FE" }),
                        cell("La libreria/paquete de Microsoft que HACE la redireccion. Es el motor. El appsettings.json es solo su configuracion."),
                    ]}),
                    new TableRow({ children: [
                        cell("Match.Path", { bold: true, bg: "E8F0FE" }),
                        cell("La regla que YARP usa para decidir si una URL coincide. Si coincide, toma el ClusterId."),
                    ]}),
                    new TableRow({ children: [
                        cell("ClusterId", { bold: true, bg: "E8F0FE" }),
                        cell("El indice/nombre que conecta una ruta con un cluster. Es como decir 'esta peticion va a la oficina X'."),
                    ]}),
                    new TableRow({ children: [
                        cell("Cluster", { bold: true, bg: "E8F0FE" }),
                        cell("El destino real. Tiene el Address (la direccion del microservicio, ej: localhost:5010)."),
                    ]}),
                    new TableRow({ children: [
                        cell("Transform", { bold: true, bg: "E8F0FE" }),
                        cell("Reescribe la URL antes de enviarla. Le quita '/catalogo/' porque el microservicio no sabe que hay un gateway."),
                    ]}),
                    new TableRow({ children: [
                        cell("{**remainder}", { bold: true, bg: "E8F0FE" }),
                        cell("Catch-all que captura todo lo que viene despues en la URL (ej: /1, /1/detalles)."),
                    ]}),
                ]
            }),

            separator(),

            // ===================================================
            // PROXIMA SESION
            // ===================================================
            heading("9. Para la proxima sesion"),

            bullet("Profundizar en Versionamiento de API (v1, v2, como Asp.Versioning decide a cual controlador enviar)", "Pendiente:"),
            bullet("Swagger multi-version (el dropdown que configuramos hoy)", "Repasar:"),
            bullet("Resiliencia con Polly (retry, circuit breaker, timeout)", "Siguiente en el roadmap:"),

            p(""),
            p("Roadmap completo:", { bold: true, color: "1E3A5F", before: 120 }),
            bullet("API Gateway con YARP", "1. [COMPLETADO]"),
            bullet("Versionamiento de API por URL (visto parcialmente, profundizar)", "2. [EN PROGRESO]"),
            bullet("Observabilidad basica (OpenTelemetry consola)", "3. [COMPLETADO]"),
            bullet("Comunicacion HTTP entre microservicios", "4. [COMPLETADO]"),
            bullet("Resiliencia (Polly: retry, circuit breaker, timeout)", "5. [PENDIENTE - SIGUIENTE]"),
            bullet("Rate Limiting en el Gateway", "6. [PENDIENTE]"),
            bullet("Autenticacion centralizada JWT", "7. [PENDIENTE]"),
        ]
    }]
});

const buffer = await Packer.toBuffer(doc);
const outputPath = "C:/Users/esteban.huenteleo/Desktop/Lab-Microservicios/docs/estudios/2026-02-19_Sesion01_API-Gateway-YARP.docx";
fs.writeFileSync(outputPath, buffer);
console.log("Documento creado: " + outputPath);
