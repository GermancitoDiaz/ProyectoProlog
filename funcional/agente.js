// 1. DEFINICIÓN DEL ESTADO INMUTABLE
const estadoInicial = Object.freeze({
    permisos: Object.freeze(["leer", "escribir"]),
    archivos: Object.freeze([
        Object.freeze({ nombre: "readme.md", criticidad: "bajo", respaldado: true }),
        Object.freeze({ nombre: "main.py", criticidad: "medio", respaldado: true }),
        Object.freeze({ nombre: "config.env", criticidad: "critico", respaldado: false }),
        Object.freeze({ nombre: "base_datos.db", criticidad: "critico", respaldado: true })
    ])
});

const tienePermiso = (estado, accion) => estado.permisos.includes(accion);
const buscarArchivo = (estado, nombre) => estado.archivos.find(a => a.nombre === nombre);

// 2. FUNCIONES PURAS (ACCIONES DEL AGENTE)
const leer = (estado, nombreArchivo) => {
    if (!tienePermiso(estado, "leer")) {
        return { resultado: "Error de Permiso", mensaje: "El agente no tiene permiso de lectura.", estado };
    }
    const archivo = buscarArchivo(estado, nombreArchivo);
    if (!archivo) {
        return { resultado: "Error", mensaje: `El archivo ${nombreArchivo} no existe.`, estado };
    }
    return {
        resultado: "Éxito",
        mensaje: `Leyendo contenido de ${nombreArchivo} (Criticidad: ${archivo.criticidad}).`,
        estado
    };
};

const escribir = (estado, nombreArchivo) => {
    if (!tienePermiso(estado, "escribir")) {
        return { resultado: "Error de Permiso", mensaje: "El agente no tiene permiso de escritura.", estado };
    }
    const archivo = buscarArchivo(estado, nombreArchivo);
    if (!archivo) {
        return { resultado: "Error", mensaje: `El archivo ${nombreArchivo} no existe.`, estado };
    }
    if (archivo.criticidad === "critico" && !archivo.respaldado) {
        return {
            resultado: "Alerta Crítica",
            mensaje: `Bloqueado: ${nombreArchivo} es crítico y no tiene respaldo.`,
            estado
        };
    }

    const nuevosArchivos = Object.freeze(
        estado.archivos.map(a =>
            a.nombre === nombreArchivo ? Object.freeze({ ...a, modificado: true }) : a
        )
    );

    return {
        resultado: "Éxito",
        mensaje: `Archivo ${nombreArchivo} actualizado correctamente.`,
        estado: Object.freeze({ ...estado, archivos: nuevosArchivos })
    };
};

const borrar = (estado, nombreArchivo) => {
    if (!tienePermiso(estado, "borrar")) {
        return { resultado: "Error de Permiso", mensaje: "El agente no tiene permiso para borrar.", estado };
    }
    const archivo = buscarArchivo(estado, nombreArchivo);
    if (!archivo) {
        return { resultado: "Error", mensaje: `El archivo ${nombreArchivo} no existe.`, estado };
    }
    if (archivo.criticidad === "critico") {
        return {
            resultado: "Alerta Crítica",
            mensaje: `Bloqueado: Prohibido borrar el archivo crítico ${nombreArchivo}.`,
            estado
        };
    }

    const nuevosArchivos = Object.freeze(
        estado.archivos.filter(a => a.nombre !== nombreArchivo)
    );

    return {
        resultado: "Éxito",
        mensaje: `Archivo ${nombreArchivo} eliminado.`,
        estado: Object.freeze({ ...estado, archivos: nuevosArchivos })
    };
};

const ejecutar = (estado, nombreArchivo) => {
    if (!tienePermiso(estado, "ejecutar")) {
        return { resultado: "Error de Permiso", mensaje: "El agente no tiene permiso de ejecución.", estado };
    }
    const archivo = buscarArchivo(estado, nombreArchivo);
    if (!archivo) {
        return { resultado: "Error", mensaje: `El archivo ${nombreArchivo} no existe.`, estado };
    }
    return {
        resultado: "Éxito",
        mensaje: `Ejecutando ${nombreArchivo}...`,
        estado
    };
};

// 3. FUNCIONES DE ORDEN SUPERIOR
const despacharAccion = (accionFn, estado, nombreArchivo) => {
    return accionFn(estado, nombreArchivo);
};

const ejecutarSecuencia = (estadoInicial, listaTareas) => {
    return listaTareas.reduce((acumulador, tarea) => {
        const paso = despacharAccion(tarea.accion, acumulador.estadoActual, tarea.archivo);
        return {
            estadoActual: paso.estado,
            historial: [...acumulador.historial, { archivo: tarea.archivo, resultado: paso.resultado, mensaje: paso.mensaje }]
        };
    }, { estadoActual: estadoInicial, historial: [] });
};

// 4. PRUEBAS Y DEMOSTRACIÓN
console.log("--- PRUEBAS INDIVIDUALES ---");
console.log("1. Leer config.env:", despacharAccion(leer, estadoInicial, "config.env").resultado);
console.log("2. Escribir config.env (sin respaldo):", despacharAccion(escribir, estadoInicial, "config.env"));
console.log("3. Borrar main.py (sin permiso):", despacharAccion(borrar, estadoInicial, "main.py"));

console.log("\n--- PRUEBA DE INMUTABILIDAD (Simulando permiso de borrar) ---");
const estadoConPermisoBorrar = Object.freeze({
    ...estadoInicial,
    permisos: Object.freeze([...estadoInicial.permisos, "borrar"])
});

const resultadoBorrado = despacharAccion(borrar, estadoConPermisoBorrar, "readme.md");
console.log("Resultado operación:", resultadoBorrado.resultado, "-", resultadoBorrado.mensaje);
console.log("Archivos en estado ANTERIOR (intacto):", estadoConPermisoBorrar.archivos.length); // Sigue en 4
console.log("Archivos en estado NUEVO:", resultadoBorrado.estado.archivos.length); // Baja a 3

console.log("\n--- PRUEBA DE ORDEN SUPERIOR EN CADENA ---");
const flujoAgente = ejecutarSecuencia(estadoConPermisoBorrar, [
    { accion: leer, archivo: "main.py" },
    { accion: escribir, archivo: "main.py" },
    { accion: borrar, archivo: "base_datos.db" }, // Debe dar Alerta Crítica
    { accion: borrar, archivo: "readme.md" }      // Debe dar Éxito
]);

console.table(flujoAgente.historial);
console.log("Estado inicial original intacto:", estadoInicial.archivos.length === 4);

/*
console.log(despacharAccion(escribir, estadoInicial, "base_datos.db").resultado); // Éxito (tiene respaldo)
console.log(despacharAccion(ejecutar, estadoInicial, "main.py").resultado);       // Error de Permiso
console.log(despacharAccion(leer, estadoInicial, "noexiste.txt").resultado);      // Error
*/