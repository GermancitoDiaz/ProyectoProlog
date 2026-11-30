% Archivos del sistema y su nivel de criticidad.
archivo('readme.md', bajo).
archivo('main.py', medio).
archivo('config.env', critico).
archivo('base_datos.db', critico).

respaldo('readme.md').
respaldo('main.py').
respaldo('base_datos.db').

accion(leer).
accion(escribir).
accion(ejecutar).
accion(borrar).

permiso(agente, leer).
permiso(agente, escribir).

bloqueada_por_permiso(Accion, Archivo) :-
    archivo(Archivo, _),
    accion(Accion),
    \+ permiso(agente, Accion).

% La escritura en un archivo crítico sin respaldo implica riesgo.
riesgo_seguridad(escribir, Archivo) :-
    archivo(Archivo, critico),
    \+ respaldo(Archivo).

bloqueada(Accion, Archivo) :-
    bloqueada_por_permiso(Accion, Archivo).
bloqueada(Accion, Archivo) :-
    riesgo_seguridad(Accion, Archivo).

permitida(Accion, Archivo) :-
    archivo(Archivo, _),
    accion(Accion),
    \+ bloqueada(Accion, Archivo).

motivo(Accion, Archivo, sin_permiso) :-
    bloqueada_por_permiso(Accion, Archivo).
motivo(Accion, Archivo, archivo_critico_sin_respaldo) :-
    riesgo_seguridad(Accion, Archivo).

/** <examples>
?- bloqueada_por_permiso(Accion, 'main.py').
?- riesgo_seguridad(escribir, Archivo).
?- permitida(escribir, Archivo).
?- motivo(borrar, 'main.py', Motivo).
?- motivo(escribir, 'config.env', Motivo).
?- permitida(leer, 'config.env').
?- permitida(escribir, 'config.env').
?- permitida(escribir, 'base_datos.db').
?- permitida(ejecutar, 'main.py').
*/
