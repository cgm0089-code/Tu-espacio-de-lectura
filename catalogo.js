let todosLosLibros = [], librosFiltrados = [];
const POR_PAGINA = 4;
let paginaActual = 1;

// En este apartado vamosa a cargar el XML al iniciar
window.addEventListener("DOMContentLoaded", () => {
  fetch("libros.xml")
    .then(r => r.text())
    .then(txt => {
      const xml = new DOMParser().parseFromString(txt, "text/xml");
      todosLosLibros = Array.from(xml.querySelectorAll("libro")).map(n => ({
        id:          n.getAttribute("id"),
        titulo:      n.querySelector("titulo")?.textContent || "",
        autor:       n.querySelector("autor")?.textContent || "",
        editorial:   n.querySelector("editorial")?.textContent || "",
        anio:        n.querySelector("anio")?.textContent || "",
        categoria:   n.querySelector("categoria")?.textContent || "",
        isbn:        n.querySelector("isbn")?.textContent || "",
        descripcion: n.querySelector("descripcion")?.textContent || "",
        portada:     n.querySelector("portada")?.textContent || "Libro.jpg",
      }));
      librosFiltrados = [...todosLosLibros];
      rellenarFiltros();
      renderizar(1);
    });
});

// Después vamos a rellenar los <select> con valores únicos
function rellenarFiltros() {
  const campos = ["categoria","autor","editorial","anio"];
  campos.forEach(c => {
    const sel = document.getElementById("filtro_" + c);
    [...new Set(todosLosLibros.map(l => l[c]))].sort().forEach(v => {
      sel.innerHTML += `<option value="${v}">${v}</option>`;
    });
  });
}

//En este apartado, filtra y vuelve a la página 1
function aplicarFiltros() {
  const [cat, aut, edit, anio] = ["categoria","autor","editorial","anio"]
    .map(c => document.getElementById("filtro_" + c).value);
  librosFiltrados = todosLosLibros.filter(l =>
    (!cat  || l.categoria === cat)  &&
    (!aut  || l.autor === aut)      &&
    (!edit || l.editorial === edit) &&
    (!anio || l.anio === anio)
  );
  renderizar(1);
}

function limpiarFiltros() {
  document.querySelectorAll("#filtros select").forEach(s => s.value = "");
  librosFiltrados = [...todosLosLibros];
  renderizar(1);
}

// Muestra los libros de la página actual en la pantalla
function renderizar(pagina) {
  paginaActual = pagina;
  const slice = librosFiltrados.slice((pagina-1)*POR_PAGINA, pagina*POR_PAGINA);
  const c = document.getElementById("listadoLibros");

  c.innerHTML = slice.length ? slice.map(l => `
    <div class="card-libro">
      <img src="${l.portada}" alt="${l.titulo}" onerror="this.src='Libro.jpg'">
      <h3>${l.titulo}</h3>
      <p>${l.autor} · <em>${l.categoria}</em> · ${l.anio}</p>
      <button onclick="verDetalle('${l.id}')">Ver ficha</button>
      <button onclick="eliminar('${l.id}')">🗑 Eliminar</button>
    </div>`).join("") : "<p>No se encontraron libros.</p>";

  //Creo los botones de las páginas y desactivo el de
  // la página en la que estoy.
  const total = Math.ceil(librosFiltrados.length / POR_PAGINA);
  document.getElementById("paginacion").innerHTML = Array.from({length: total},
    (_,i) => `<button onclick="renderizar(${i+1})" ${i+1===pagina?"disabled":""}>${i+1}</button>`
  ).join("");
}

// Modal con ficha detallada
function verDetalle(id) {
  const l = todosLosLibros.find(l => l.id === id);
  document.getElementById("modalInfo").innerHTML = `
    <img src="${l.portada}" onerror="this.src='Libro.jpg'">
    <h2>${l.titulo}</h2>
    <p><b>Autor:</b> ${l.autor}</p>
    <p><b>Editorial:</b> ${l.editorial} · <b>Año:</b> ${l.anio}</p>
    <p><b>Categoría:</b> ${l.categoria}</p>
    <p><b>ISBN:</b> ${l.isbn}</p>
    <p>${l.descripcion}</p>
  `;
  document.getElementById("modal").style.display = "flex";
}
function cerrarModal() { document.getElementById("modal").style.display = "none"; }

//En esta apartado, es para añadir libro
function agregarLibro() {
  const campos = ["titulo","autor","editorial","anio","categoria","isbn","descripcion"];
  const vals = Object.fromEntries(campos.map(c => [c, document.getElementById("nuevo_"+c).value.trim()]));
  if (!vals.titulo || !vals.autor) return alert("Título y autor son obligatorios.");

  vals.id = String(Math.max(...todosLosLibros.map(l => +l.id)) + 1);
  vals.portada = "Libro.jpg";
  todosLosLibros.push(vals);
  librosFiltrados = [...todosLosLibros];
  campos.forEach(c => document.getElementById("nuevo_"+c).value = "");
  document.getElementById("formularioAnadir").style.display = "none";
  renderizar(1);
}

// Y en este útlimo apartado, para eliminar libro
function eliminar(id) {
  if (!confirm("¿Eliminar este libro?")) return;
  todosLosLibros  = todosLosLibros.filter(l => l.id !== id);
  librosFiltrados = librosFiltrados.filter(l => l.id !== id);
  renderizar(paginaActual);
}