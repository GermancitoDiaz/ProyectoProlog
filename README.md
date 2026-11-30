# Modelado lógico y funcional de un agente de IA

Proyecto de la materia **Programación Lógica y Funcional**, Instituto Tecnológico de Tepic.

Un agente de código simulado quiere leer, escribir, ejecutar o borrar archivos.
El proyecto decide si cada acción se permite o se bloquea, con dos paradigmas:

- **Lógico (Prolog):** hechos y reglas que deducen si una acción está permitida y por qué.
- **Funcional (JavaScript):** estado inmutable y funciones puras que devuelven
  `Éxito`, `Error de Permiso` o `Alerta Crítica` junto con un estado nuevo.

## Integrantes

- Diaz Briseño Germán
- Ramirez Cortéz Ricardo Said
- Llanos Perez Erick Yahir
- Robles Loera Jesús Antonio
- Camarena Martinez José Alfredo

## Estructura del repositorio

| Ruta | Contenido |
|---|---|
| `prolog/agente.pl` | Modelo lógico: hechos, reglas y consultas de ejemplo |
| `funcional/agente.js` | Modelo funcional: estado inmutable, acciones y pruebas |
| `pruebas-prolog.html` | Las 9 consultas de prueba y sus resultados esperados |
| `reporte/` | Reporte final y guía de funcionamiento del código (PDF) |

## Cómo ejecutar

### Parte lógica (Prolog)

**Opción 1, en línea:** abrir https://swish.swi-prolog.org, crear un *Program*,
pegar el contenido de `prolog/agente.pl` y escribir consultas como:

```prolog
permitida(escribir, 'config.env').        % false
motivo(escribir, 'config.env', Motivo).   % archivo_critico_sin_respaldo
permitida(escribir, Archivo).             % readme.md, main.py, base_datos.db
```

**Opción 2, local:** con [SWI-Prolog](https://www.swi-prolog.org/download/stable) instalado:

```
swipl prolog/agente.pl
```

### Parte funcional (JavaScript)

Requiere [Node.js](https://nodejs.org):

```
node funcional/agente.js
```

## Escenario

| Archivo | Criticidad | Respaldo |
|---|---|---|
| readme.md | bajo | Sí |
| main.py | medio | Sí |
| config.env | crítico | No |
| base_datos.db | crítico | Sí |

El agente solo tiene permiso de **leer** y **escribir**. Escribir en un archivo
crítico sin respaldo se bloquea por riesgo de seguridad.
