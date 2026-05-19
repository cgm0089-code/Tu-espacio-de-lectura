// Cuando la página carga completamente, ejecutamos la función cargarInformes
document.addEventListener("DOMContentLoaded", () => {
    cargarInformes();
});

// Aquí metemos unas búsquedas en XQuery (son consultas complicadas para los archivos XML)
// No se usan realmente, solo se muestran en la página para referencia
const consultasXQuery = {
    // Consulta 1: Los libros que más veces se han prestado
    prestamosMasFrecuentes: `(: Libros más prestados :)
for $prestamo in doc("prestamos.xml")//prestamo
let $libro := $prestamo/libro
group by $id := $libro
let $veces := count($prestamo)
order by $veces descending
return <resultado><id>{$id}</id><veces>{$veces}</veces></resultado>`,

    // Consulta 2: Los libros mejor puntuados según las reseñas
    mejoresValorados: `(: Libros mejor valorados :)
for $reseña in doc("reseñas.xml")//resena
let $idLibro := $reseña/@idLibro
let $puntuaciones := doc("reseñas.xml")//resena[@idLibro = $idLibro]/puntuacion
let $media := avg($puntuaciones)
order by $media descending
return <resultado><idLibro>{$idLibro}</idLibro><media>{format-number($media, "0.0")}</media></resultado>`,

    // Consulta 3: Contar cuántos libros hay en cada categoría
    librosPorCategoria: `(: Número de libros por categoría :)
for $categoria in distinct-values(doc("libros.xml")//categoria)
let $conteo := count(doc("libros.xml")//libro[categoria = $categoria])
return <resultado><categoria>{$categoria}</categoria><conteo>{$conteo}</conteo></resultado>`,

    // Consulta 4: Los usuarios que más libros han leído
    usuariosMasLeidos: `(: Usuarios con más libros leídos :)
for $usuario in distinct-values(doc("prestamos.xml")//prestamo/usuario)
let $libros := count(doc("prestamos.xml")//prestamo[usuario = $usuario])
order by $libros descending
return <resultado><usuario>{$usuario}</usuario><conteo>{$libros}</conteo></resultado>`
};

// Función principal que trae todos los datos
// async quiere decir que puede tardar un rato (porque trae archivos del servidor)
async function cargarInformes() {
    // try = intenta hacer esto, si sale mal, haz esto otro
    try {
        // Traemos los tres archivos XML de forma simultánea (Promise.all = todos a la vez)
        // fetch = pedir un archivo
        const [librosTexto, prestamosTexto, resenasTexto] = await Promise.all([
            // Bajamos el archivo de libros y lo convertimos a texto
            fetch("libros.xml").then(res => res.text()),
            // Bajamos el archivo de préstamos y lo convertimos a texto
            fetch("prestamos.xml").then(res => res.text()),
            // Bajamos el archivo de reseñas y lo convertimos a texto
            fetch("reseñas.xml").then(res => res.text())
        ]);

        // Convertimos el texto en objetos que podemos usar (parser = convertidor)
        const parser = new DOMParser();
        // Convertimos el texto de libros en un objeto XML
        const librosDoc = parser.parseFromString(librosTexto, "application/xml");
        // Convertimos el texto de préstamos en un objeto XML
        const prestamosDoc = parser.parseFromString(prestamosTexto, "application/xml");
        // Convertimos el texto de reseñas en un objeto XML
        const resenasDoc = parser.parseFromString(resenasTexto, "application/xml");

        // Sacamos la información de los archivos XML y la guardamos en variables
        // Extraemos todos los libros en una lista
        const libros = extraerLibros(librosDoc);
        // Extraemos todos los préstamos en una lista
        const prestamos = extraerPrestamos(prestamosDoc);
        // Extraemos todas las reseñas en una lista
        const resenas = extraerResenas(resenasDoc);

        // Ahora mostramos todo en la página
        // Mostramos las consultas XQuery en un panel
        mostrarConsultasXQuery();
        // Mostramos cuáles son los 3 libros más prestados
        mostrarLibrosMasPrestados(libros, prestamos);
        // Mostramos cuáles son los 3 libros mejor valorados
        mostrarLibrosMejorValorados(libros, resenas);
        // Mostramos cuántos libros hay en cada categoría
        mostrarLibrosPorCategoria(libros);
        // Mostramos los 5 usuarios que más libros han leído
        mostrarUsuariosMasLeidos(prestamos);
        // Dibujamos dos gráficos de barras
        dibujarGraficas(libros, prestamos);
    // Si algo sale mal, ejecutamos esto
    } catch (error) {
        // Mostramos el error en la consola
        console.error("Error al cargar los informes:", error);
        // Encontramos el lugar donde mostrar mensajes de error
        const contenedor = document.getElementById("mensaje-error");
        // Si existe ese lugar, mostramos un mensaje
        if (contenedor) {
            contenedor.textContent = "No se pudieron cargar los datos de informe. Comprueba que los archivos XML estén disponibles.";
        }
    }
}

// Función para sacar todos los libros del XML y guardarlos en una lista
function extraerLibros(librosDoc) {
    // Sacamos todos los elementos <libro> del XML
    const libroNodos = Array.from(librosDoc.getElementsByTagName("libro"));
    // Para cada libro, creamos un objeto con su información
    return libroNodos.map((libro, index) => ({
        id: String(index + 1), // Le damos un ID basado en su posición
        titulo: getTexto(libro, "titulo"), // Sacamos el título
        autor: getTexto(libro, "autor"), // Sacamos el autor
        categoria: getTexto(libro, "categoria") // Sacamos la categoría
    }));
}

// Función para sacar todos los préstamos del XML
function extraerPrestamos(prestamosDoc) {
    // Sacamos todos los elementos <prestamo> del XML
    return Array.from(prestamosDoc.getElementsByTagName("prestamo")).map(prestamo => ({
        // El usuario que hizo el préstamo
        idUsuario: getTexto(prestamo, "usuario"),
        // El ID del libro que se prestó
        idLibro: getTexto(prestamo, "libro"),
        // El estado del préstamo (si está devuelto o no)
        estado: getTexto(prestamo, "estado")
    }));
}

// Función para sacar todas las reseñas del XML
function extraerResenas(resenasDoc) {
    // Sacamos todos los elementos <resena> del XML
    return Array.from(resenasDoc.getElementsByTagName("resena")).map(resena => ({
        // El ID del libro que reseñan
        idLibro: resena.getAttribute("idLibro") || "",
        // La puntuación que le dieron (convertida a número)
        puntuacion: parseFloat(getTexto(resena, "puntuacion")) || 0
    }));
}

// Función auxiliar para sacar el texto de un elemento
function getTexto(elemento, etiqueta) {
    // Buscamos la etiqueta dentro del elemento
    const nodo = elemento.getElementsByTagName(etiqueta)[0];
    // Si existe, devolvemos su contenido (sin espacios al inicio o final)
    // Si no existe, devolvemos un texto vacío
    return nodo ? nodo.textContent.trim() : "";
}

// Función para mostrar todas las consultas XQuery en la página
function mostrarConsultasXQuery() {
    // Encontramos el lugar donde meter las consultas
    const contenedor = document.getElementById("consultas-xquery");
    // Si no existe ese lugar, salimos
    if (!contenedor) return;
    // Limpiamos lo que haya dentro
    contenedor.innerHTML = "";

    // Para cada consulta que metimos antes
    for (const [titulo, consulta] of Object.entries(consultasXQuery)) {
        // Creamos un cuadro para la consulta
        const panel = document.createElement("div");
        panel.className = "consulta-panel";

        // Creamos un título para la consulta
        const heading = document.createElement("h3");
        heading.textContent = obtenerTituloConsulta(titulo);
        panel.appendChild(heading);

        // Creamos un bloque de código para mostrar la consulta
        const pre = document.createElement("pre");
        pre.textContent = consulta;
        panel.appendChild(pre);

        // Añadimos todo al contenedor
        contenedor.appendChild(panel);
    }
}

// Función para convertir la clave de la consulta en un título bonito
function obtenerTituloConsulta(clave) {
    // Dependiendo de qué consulta sea, devolvemos un título diferente
    switch (clave) {
        case "prestamosMasFrecuentes":
            return "Libros más prestados";
        case "mejoresValorados":
            return "Libros mejor valorados";
        case "librosPorCategoria":
            return "Libros por categoría";
        case "usuariosMasLeidos":
            return "Usuarios con más libros leídos";
        default:
            return "Consulta";
    }
}

// Función para mostrar los 3 libros más prestados
function mostrarLibrosMasPrestados(libros, prestamos) {
    // Contamos cuántas veces aparece cada libro en los préstamos
    const contador = prestamos.reduce((mapa, prestamo) => {
        // Si no existe el libro, lo sumamos por primera vez (1)
        // Si ya existe, sumamos 1 más
        mapa[prestamo.idLibro] = (mapa[prestamo.idLibro] || 0) + 1;
        return mapa;
    }, {});

    // Convertimos el objeto a una lista y hacemos cosas con ella
    const lista = Object.entries(contador)
        // Creamos un objeto para cada libro con su ID, veces que se prestó, y su título
        .map(([id, veces]) => ({
            id,
            veces,
            titulo: obtenerTituloLibro(libros, id)
        }))
        // Ordenamos por veces que se prestó (de más a menos)
        .sort((a, b) => b.veces - a.veces || a.titulo.localeCompare(b.titulo))
        // Nos quedamos solo con los 3 primeros
        .slice(0, 3);

    // Mostramos la lista con un formato especial
    renderLista("libros-mas-prestados", lista, "veces", "prestamos");
}

// Función para mostrar los 3 libros mejor valorados
function mostrarLibrosMejorValorados(libros, resenas) {
    // Contamos la suma total y la cantidad de puntuaciones para cada libro
    const valores = resenas.reduce((mapa, resena) => {
        // Si es la primera reseña del libro, inicializamos
        if (!mapa[resena.idLibro]) {
            mapa[resena.idLibro] = { total: 0, cantidad: 0 };
        }
        // Sumamos la puntuación y contamos cuántas hay
        mapa[resena.idLibro].total += resena.puntuacion;
        mapa[resena.idLibro].cantidad += 1;
        return mapa;
    }, {});

    // Convertimos a lista y calculamos la media
    const lista = Object.entries(valores)
        .map(([id, datos]) => ({
            id,
            // Media = total dividido por cantidad de reseñas
            media: datos.total / datos.cantidad,
            titulo: obtenerTituloLibro(libros, id)
        }))
        // Ordenamos por media de puntuación (de más a menos)
        .sort((a, b) => b.media - a.media || a.titulo.localeCompare(b.titulo))
        // Nos quedamos con los 3 primeros
        .slice(0, 3);

    // Encontramos el lugar donde mostrar los libros
    const contenedor = document.getElementById("libros-mejor-valorados");
    if (!contenedor) return;
    // Limpiamos lo que haya dentro
    contenedor.innerHTML = "";

    // Para cada libro, creamos una tarjeta
    lista.forEach(item => {
        const card = document.createElement("div");
        card.className = "resultado-item";
        // Mostramos el título y la puntuación media
        card.innerHTML = `<strong>${item.titulo}</strong> <span>${item.media.toFixed(1)} / 10</span>`;
        contenedor.appendChild(card);
    });

    // Si no hay reseñas, mostramos un mensaje
    if (lista.length === 0) {
        contenedor.textContent = "No hay reseñas disponibles.";
    }
}

// Función para mostrar cuántos libros hay en cada categoría
function mostrarLibrosPorCategoria(libros) {
    // Contamos cuántos libros hay en cada categoría
    const contador = libros.reduce((mapa, libro) => {
        // Si no existe la categoría, la creamos (0 libros)
        // Si existe, sumamos 1
        mapa[libro.categoria] = (mapa[libro.categoria] || 0) + 1;
        return mapa;
    }, {});

    // Convertimos a lista
    const lista = Object.entries(contador)
        // Creamos un objeto con categoría y cantidad
        .map(([categoria, cantidad]) => ({ categoria, cantidad }))
        // Ordenamos por cantidad (de más a menos)
        .sort((a, b) => b.cantidad - a.cantidad || a.categoria.localeCompare(b.categoria));

    // Mostramos la lista con un formato especial
    renderLista("libros-por-categoria", lista, "cantidad", "libros");
}

// Función para mostrar los 5 usuarios que más libros han leído
function mostrarUsuariosMasLeidos(prestamos) {
    // Contamos cuántos libros ha leído cada usuario
    const contador = prestamos.reduce((mapa, prestamo) => {
        // Si no existe el usuario, lo creamos (0 libros)
        // Si existe, sumamos 1
        mapa[prestamo.idUsuario] = (mapa[prestamo.idUsuario] || 0) + 1;
        return mapa;
    }, {});

    // Convertimos a lista
    const lista = Object.entries(contador)
        // Creamos un objeto con usuario y cantidad
        .map(([usuario, cantidad]) => ({ usuario, cantidad }))
        // Ordenamos por cantidad de libros leídos (de más a menos)
        .sort((a, b) => b.cantidad - a.cantidad || a.usuario.localeCompare(b.usuario))
        // Nos quedamos solo con los 5 primeros
        .slice(0, 5);

    // Mostramos la lista con un formato especial
    renderLista("usuarios-mas-leidos", lista, "cantidad", "libros leídos");
}

// Función auxiliar para sacar el título de un libro por su ID
function obtenerTituloLibro(libros, id) {
    // Buscamos el libro con ese ID
    const libro = libros.find(lib => lib.id === id);
    // Si lo encontramos, devolvemos su título
    // Si no, devolvemos un texto genérico
    return libro ? libro.titulo : `Libro ${id}`;
}

// Función para mostrar una lista de resultados en formato de tarjetas
function renderLista(contenedorId, items, valorClave, leyenda) {
    // Encontramos el contenedor donde meter la lista
    const contenedor = document.getElementById(contenedorId);
    if (!contenedor) return;
    // Limpiamos lo que haya dentro
    contenedor.innerHTML = "";

    // Si no hay elementos, mostramos un mensaje
    if (items.length === 0) {
        contenedor.textContent = "No hay resultados disponibles.";
        return;
    }

    // Para cada elemento, creamos una tarjeta
    items.forEach(item => {
        const card = document.createElement("div");
        card.className = "resultado-item";
        // Sacamos el valor (cantidad, veces, etc)
        const valor = item[valorClave];
        // Sacamos el texto (título, categoría, usuario, etc)
        const texto = item.titulo || item.categoria || item.usuario || item.id;
        // Metemos el texto y el valor en la tarjeta
        card.innerHTML = `<strong>${texto}</strong><span>${valor} ${leyenda}</span>`;
        contenedor.appendChild(card);
    });
}

// Función para dibujar los gráficos de barras
function dibujarGraficas(libros, prestamos) {
    // Contamos cuántos libros hay en cada categoría
    const categoriaContador = libros.reduce((mapa, libro) => {
        mapa[libro.categoria] = (mapa[libro.categoria] || 0) + 1;
        return mapa;
    }, {});

    // Contamos cuántas veces se ha prestado cada libro
    const prestamosContador = prestamos.reduce((mapa, prestamo) => {
        mapa[prestamo.idLibro] = (mapa[prestamo.idLibro] || 0) + 1;
        return mapa;
    }, {});

    // Dibujamos el primer gráfico con categorías
    renderBarChart("grafico-categorias", Object.entries(categoriaContador).map(([categoria, cantidad]) => ({
        label: categoria,
        value: cantidad
    })), "Libros por categoría");

    // Dibujamos el segundo gráfico con libros más prestados
    renderBarChart("grafico-prestamos", Object.entries(prestamosContador).map(([libro, veces]) => ({
        label: obtenerTituloLibro(libros, libro),
        value: veces
    })).sort((a, b) => b.value - a.value).slice(0, 5), "Libros más prestados");
}

// Función para dibujar un gráfico de barras
function renderBarChart(contenedorId, datos, titulo) {
    // Encontramos el contenedor donde meter el gráfico
    const contenedor = document.getElementById(contenedorId);
    if (!contenedor) return;
    // Limpiamos lo que haya dentro
    contenedor.innerHTML = "";

    // Encontramos el valor más alto para saber el ancho de las barras
    const maxValue = datos.reduce((max, item) => Math.max(max, item.value), 0);
    
    // Creamos el título del gráfico
    const tituloElemento = document.createElement("h3");
    tituloElemento.textContent = titulo;
    contenedor.appendChild(tituloElemento);

    // Para cada dato, creamos una barra
    datos.forEach(item => {
        // Creamos una fila para la barra
        const fila = document.createElement("div");
        fila.className = "barra-fila";

        // Creamos la etiqueta (el texto)
        const etiqueta = document.createElement("span");
        etiqueta.className = "barra-etiqueta";
        etiqueta.textContent = item.label;

        // Creamos el contenedor de la barra
        const barra = document.createElement("div");
        barra.className = "barra-base";
        
        // Creamos el indicador (la parte coloreada)
        const indicador = document.createElement("div");
        indicador.className = "barra-indicador";
        // El ancho depende del valor (porcentaje respecto al máximo)
        indicador.style.width = `${maxValue ? (item.value / maxValue) * 100 : 0}%`;
        // Mostramos el número en la barra
        indicador.textContent = item.value;

        // Metemos el indicador dentro de la barra
        barra.appendChild(indicador);
        // Metemos la etiqueta y la barra en la fila
        fila.appendChild(etiqueta);
        fila.appendChild(barra);
        // Metemos la fila en el contenedor
        contenedor.appendChild(fila);
    });
}
