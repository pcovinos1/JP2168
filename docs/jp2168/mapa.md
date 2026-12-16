# Javier Prado Oeste 2168 · San Isidro, Lima

[Morada](https://morada.pe/proyectos/javier-prado-oeste-2168/) enlaza la dirección [Av. Javier Prado Oeste 2168](https://maps.app.goo.gl/Q2yaczHTvwXwSxN96). Se usó el destino de ese enlace (−12.0947917, −77.0534749). La posición del proyecto se cuenta aparte de los 35 lugares.

## Qué se conservó

El [inventario previo](original.json) incluye identificadores, nombres, numeración, categorías, porcentajes, visibilidad, referencias viales e imágenes de la publicación local. El [plano WebP](../../public/content/location/mapa.webp) de 1993 × 2130 sigue en la galería. El código previo y el contenido maestro son recuperables desde la revisión Git indicada en el inventario. La galería del entorno y la foto de fachada son recursos del proyecto. El plano carecía de fotos individuales, descripciones, distancias y tiempos por lugar. No se calculan recorridos.

La comparación de Salaverry, Javier Prado Oeste, Real Plaza y el parque Alfonso Ugarte indica norte arriba, sin rotación significativa. Hay distorsión de escala y separaciones editoriales, especialmente en los bancos. Se conservan los porcentajes originales y se usan coordenadas independientes. Los puntos personalizados antiguos se aproximan por la escala del plano desde el proyecto y quedan pendientes. Se preservan las coordenadas geográficas ya editadas. Las líneas y agrupaciones solo afectan la presentación.

## Edición y publicación

1. Abrir **Administrador → Ubicación → Cerca de tu morada**. Seleccionar el proyecto o un lugar. El selector identifica las ubicaciones pendientes.
2. Arrastrar el marcador, usar **Posicionar en el mapa** o editar las coordenadas en grados decimales y salir del campo. Cuando se desplaza un punto, registrar su fuente y marcar la verificación tras confirmar la sede.
3. La categoría se puede escribir o elegir entre las existentes. **Renombrar categoría** cambia todos sus lugares. Subir y bajar conservan el número. Para añadir una foto, cargarla en la ficha. Para la fachada, usar la galería de Inicio.
4. Ajustar la vista y usar **Usar encuadre y zoom actuales** o **Encuadre automático**. Revisar **Previsualizar** y pulsar **Guardar cambios** para escribir en IndexedDB.
5. Usar **Configuración** para exportar o importar ZIP y guardar los cambios después de la importación. Para publicar manualmente, preparar versión, guardar y descargar el JSON para GitHub. La aplicación incluye los vectores en el build. No hay que subirlos a otro proveedor.
6. Ejecutar `npm run build:pages` y `npm run preview`. Abrir la ruta /JP2168/ con conexión y esperar la caché completa antes de desconectar. El botón Cómo llegar abre indicaciones externas y requiere conexión. Las sedes pendientes usan texto y distrito.

## Cartografía y licencias

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Base derivada bajo [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/), disponible en [san-isidro.json](../../src/data/san-isidro.json). Extracto vectorial de [BBBike Lima](https://download.bbbike.org/osm/bbbike/Lima/) de diciembre de 2026. Para regenerar los vectores, instalar osmium para Python y ejecutar `python3 scripts/extract-map.py Lima.osm.pbf`. Los campos son clase, nombre y pares longitud/latitud en unidades de 0,00001° respecto de −77 y −12. Cobertura de navegación de −12.113 a −12.075 y de −77.073 a −77.034. No hay descargas de mosaicos. Leaflet 1.9.4 usa licencia BSD de dos cláusulas. Costo adicional de mapas y licencias de S/ 0.

## Verificación por sede

Se contrastaron los nombres con los elementos locales de OSM y los localizadores disponibles. Una ubicación verificada identifica el edificio, recinto o punto de la sede, sin garantizar la puerta de acceso ni la vigencia comercial. La posición de Paprika corresponde al hotel indicado por el restaurante. Las 12 pendientes usan referencias del plano y, donde existen, fuentes de contexto que no confirman el punto exacto. Los bancos 6 a 9 requieren validar su local dentro o cerca de Real Plaza. En el registro editable se conserva la fuente individual.

| N.º | Lugar | Categoría | Coordenadas | Estado | Referencia |
|---|---|---|---|---|---|
| 1 | ISIL San Isidro | Educación | -12.093805, -77.0531389 | Verificada | [OSM](https://www.openstreetmap.org/way/421696051) |
| 2 | Universidad Señor de Sipán | Educación | -12.09192, -77.05235 | Aproximada | [Fuente 1](https://www.uss.edu.pe/noticia/la-universidad-senor-de-sipan-inauguro-su-filial-en-lima-dando-los) · [Fuente 2](https://campus.uss.edu.pe/SeussFile/FileInfSeuss/Manualesdeusuario/_10000000582024_12_15_26.pdf#page=17) |
| 3 | Universidad Cayetano Heredia | Educación | -12.0912151, -77.0518903 | Verificada | [OSM](https://www.openstreetmap.org/way/436248578) |
| 4 | Escuela de Postgrado UTP | Educación | -12.0906634, -77.0516888 | Verificada | [OSM](https://www.openstreetmap.org/way/421697851) |
| 5 | Toulouse Lautrec | Educación | -12.0938945, -77.0583895 | Verificada | [OSM](https://www.openstreetmap.org/way/585676948) |
| 6 | Scotiabank | Bancos | -12.09055, -77.05259 | Aproximada | [Fuente 1](https://www.realplaza.com/salaverry/tiendas) |
| 7 | Interbank | Bancos | -12.09025, -77.05238 | Aproximada | [Fuente 1](https://www.realplaza.com/salaverry/tiendas) |
| 8 | BCP | Bancos | -12.08999, -77.05226 | Aproximada | [Fuente 1](https://www.realplaza.com/salaverry/tiendas) |
| 9 | BBVA | Bancos | -12.08977, -77.05214 | Aproximada | [Fuente 1](https://www.realplaza.com/salaverry/tiendas) |
| 10 | Banco de la Nación | Bancos | -12.0877526, -77.0541912 | Verificada | [OSM](https://www.openstreetmap.org/node/4584743696) |
| 11 | Parque Alfonso Ugarte | Parques | -12.095204, -77.048918 | Verificada | [OSM](https://www.openstreetmap.org/way/129197965) |
| 12 | Parque Residencial San Felipe | Parques | -12.08955, -77.05634 | Aproximada | [OSM](https://www.openstreetmap.org/way/723001504) |
| 13 | Parque José de Acosta | Parques | -12.0986229, -77.0583713 | Verificada | [OSM](https://www.openstreetmap.org/way/129197992) |
| 14 | Clínica Sanna El Golf | Salud | -12.0983391, -77.0517571 | Verificada | [OSM](https://www.openstreetmap.org/way/129197997) |
| 15 | Fiorini | Gastronomía | -12.0960248, -77.0532969 | Verificada | [OSM](https://www.openstreetmap.org/way/499205789) |
| 16 | La P’tite France | Gastronomía | -12.09579, -77.05264 | Aproximada | [Fuente 1](https://www.viajaraperu.com/local/la-ptite-france-san-isidro/) |
| 17 | Modonese Gourmet | Gastronomía | -12.09602, -77.05205 | Aproximada | [Fuente 1](https://zafira.pe/proyecto/nativa/) |
| 18 | Sofá Café | Gastronomía | -12.0934773, -77.0575491 | Verificada | [Fuente 1](https://www.sofacafeperu.com/ubicaciones) |
| 19 | Vista Corona Lima | Gastronomía | -12.0941735, -77.0574178 | Verificada | [OSM](https://www.openstreetmap.org/node/6174772451) |
| 20 | San Antonio | Gastronomía | -12.094868, -77.0584799 | Verificada | [OSM](https://www.openstreetmap.org/way/436938152) |
| 21 | Paprika Restaurante | Gastronomía | -12.097335, -77.055871 | Verificada | [Fuente 1](https://www.costadelsolperu.com/restaurantes/lima-city/) · [OSM](https://www.openstreetmap.org/way/436468359) |
| 22 | 4D | Gastronomía | -12.0982713, -77.0556428 | Verificada | [OSM](https://www.openstreetmap.org/node/1423838112) |
| 23 | La Baguette | Gastronomía | -12.0982578, -77.0562587 | Verificada | [OSM](https://www.openstreetmap.org/way/436409747) |
| 24 | Il Pastificio Classic | Gastronomía | -12.09706, -77.05709 | Aproximada | [Fuente 1](https://www.waze.com/es/live-map/directions/pe/provincia-de-lima/san-isidro/il-pastificio-clasico?to=place.ChIJqSf1aa3JBZERybugL51wpWI) |
| 25 | D’Sala Café | Gastronomía | -12.09691, -77.05788 | Aproximada | Plano p. 7 |
| 26 | Perroquet | Gastronomía | -12.0979784, -77.0484788 | Verificada | [OSM](https://www.openstreetmap.org/node/3246793795) |
| 27 | La Bonbonniere | Gastronomía | -12.0900415, -77.050367 | Verificada | [OSM](https://www.openstreetmap.org/node/9525006517) |
| 28 | Shimaya Ramen | Gastronomía | -12.08793, -77.05394 | Aproximada | [Fuente 1](https://www.rappi.com.pe/restaurantes/1382-shimaya-ramen) |
| 29 | Real Plaza Salaverry | Tiendas | -12.0900211, -77.0524924 | Verificada | [OSM](https://www.openstreetmap.org/way/289666052) |
| 30 | Metro | Tiendas | -12.0891493, -77.0580051 | Verificada | [OSM](https://www.openstreetmap.org/way/129898310) |
| 31 | Vivanda | Tiendas | -12.093163, -77.0579115 | Verificada | [OSM](https://www.openstreetmap.org/way/436313864) |
| 32 | Bivo Sano | Tiendas | -12.09401, -77.05746 | Aproximada | [Fuente 1](https://www.cylex.com.pe/magdalena-del-mar/tienda%2Bde%2Bcomestibles.html) |
| 33 | Smart Fit | Gimnasios | -12.0934655288, -77.0576708288 | Verificada | [Fuente 1](https://www.smartfit.com.pe/gimnasios/paseo-fibra-magdalena) |
| 34 | Aarmy Gym | Gimnasios | -12.0921595, -77.0549269 | Verificada | [Fuente 1](https://aarmygym.com/sedes/magdalena/) |
| 35 | Boost Studio | Gimnasios | -12.094079, -77.0574095 | Verificada | [OSM](https://www.openstreetmap.org/node/12945225364) |

## Archivos y comprobaciones

| Área | Archivos |
|---|---|
| Dependencias y entrada | `package.json`, `package-lock.json`, `index.html` |
| Presentación y editor | `src/App.tsx`, `src/components/Neighborhood.tsx`, `NeighborhoodMap.tsx`, `CityMap.tsx`, `AdminLocation.tsx`, `streets.ts`, `src/styles/neighborhood.css` |
| Datos locales y migración | `src/data/neighborhood.ts`, `src/data/places.json`, `src/data/san-isidro.json`, `src/types/project.ts` |
| Guardado e intercambio | `src/services/db.ts`, `src/services/files.ts` |
| Extracción y pruebas | `scripts/extract-map.py`, `scripts/check-neighborhood.mjs` |
| Licencias y documentación | `public/licenses/mapa.txt`, `public/licenses/leaflet.txt`, `README.md`, `docs/jp2168/` |

La compilación `npm run build:pages` y los controles `node scripts/check-neighborhood.mjs` y `node scripts/check-project-isolation.mjs` pasan. El control de catálogo `node scripts/check-plan-catalog.mjs` detecta diferencias existentes en ocho tipologías entre el maestro y `src/data/jp2168Plans.json`. Se mantuvieron ambos archivos originales.

Pruebas en Chrome con perfil temporal, interacción táctil emulada y capturas en [escritorio](escritorio.png), [tablet vertical](tablet.png), [tablet horizontal](ipad.png), [celular](celular.png), [celular horizontal](horizontal.png) y [ficha](ficha.png). Se comprobaron filtros, selección bidireccional, navegación, agrupación, destinos, creación, edición, arrastre, borrado, guardado, recarga, JSON, exportación e importación ZIP y recarga sin red después del precache. En la prueba sin conexión puede fallar la consulta de actualizaciones del manifiesto. La cartografía se sirve desde caché.
