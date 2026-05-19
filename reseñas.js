// Primero de todo, vamos a colocar las variables globales
let xmlReseñas; // Esta es una variable que se guardará el XML cargado.
let xslReseñas; //Eta es una variable que se guardará la plantilla XSLT.

//En segundo lugar, vamos a cargar el archivo XML y el XSLT cuando la web/página se abra.
doccument.addEventListener("DOMContentLoaded",() => {
    cargarXMLyXSL();
    document.getElementById("Reseñas").addEventListener("submit", añadirReseña);
});

