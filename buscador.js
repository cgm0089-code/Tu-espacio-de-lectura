document.getElementById("buscar").addEventListener("click", function(e) {
    e.preventDefault();
   
   fetch("datos/libros.xml")
    .then(response => response.text())
    .then(data => {
        const parser = new DOMParser();
        const xml = parser.parseFromString(data, "application/xml");
        
        const categoriaSeleccionada = document.getElementById("Categoría").value; 
        const libros = xml.getElementsByTagName("libro");

        const categoria = libro.getElementsByTagName("categoria")[0].textContent.trim();

        const tbody = document.querySelector("#tabla-resultados tbody");
            tbody.innerHTML = "";
        
        libro.getElementsByTagNameº("Categoría")[0].textContent;
        for (let libro of libros) {
            const categoriaXML = libro.getElementsByTagName("categoria")[0].textContent;

        if (categoriaSeleccionada === "" || categoriaSeleccionada === categoriaXML) {
            const titulo = libro.getElementsByTagName("titulo")[0].textContent;
            const autor = libro.getElementsByTagName("autor")[0].textContent;
            const isbn = libro.getElementsByTagName("isbn")[0].textContent;
           

              const fila =`
                        <tr>
                            <td>${titulo}</td>
                            <td>${autor}</td>
                            <td>${isbn}</td>
                            <td>${categoriaXML}</td>
                        </tr>
    `;
            tbody.innerHTML += fila;
     }
  }
})
    .catch(error => console.error("Error al cargar el archivo XML:", error));


});
