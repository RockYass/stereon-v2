// STEREON - lista de emisoras.
// Para agregar una radio nueva: copia un bloque, cambia los datos y listo.
// 'estado' = estado de Venezuela (o region); la busqueda tambien filtra por este campo.
// 'mount' es el código del stream de Zeno.fm (lo que va después de stream.zeno.fm/).
window.STEREON_STATIONS = [
  {
    "id": "gracitana",
    "mount": "lnegwl9ilbuuv",
    "name": "Gracitana",
    "freq": "94.3 FM",
    "genre": "Variedades · Tropical",
    "accent": "#9B5CF6",
    "logo": "logoG-512.png",
    "banner": "https://zeno.fm/_ipx/_/https://images.zeno.fm/AB-1K-zX0jtzFqrYOMUP9siSrwGdv75DFWPxohANE0s/rs:fill:2048:512/g:ce:0:0/aHR0cHM6Ly9wcm94eS56ZW5vLmZtL2NvbnRlbnQvc3RhdGlvbnMvYjhiMjA0MWMtYTI0Yi00ODVjLWJiOTQtNGE0Y2YzZDAyZTQwL21pY3Jvc2l0ZS9iYWNrZ3JvdW5kX2ltYWdlLz91PTE2ODE1OTUwMjcwMDA.webp",
    "estado": "Nueva Esparta",
    "place": "Isla de Margarita · Venezuela",
    "director": "",
    "alias": "",
    "intro": "Bienvenido a Gracitana 94.3 FM, tu radio en línea. Música variada y entretenimiento de calidad.",
    "body": "Nuestra programación incluye tropical, salsa, baladas, merengue y más, las 24 horas, para oyentes en todo el mundo.",
    "closing": "Gracitana 94.3 FM, tu mejor opción de radio por internet.",
    "url": "https://stream.zeno.fm/lnegwl9ilbuuv"
  },
  {
    "id": "tropical",
    "mount": "rayo3o01kxbuv",
    "name": "Tropical Stereo",
    "freq": "101.7 FM",
    "genre": "Salsa · Baladas · Tropical",
    "accent": "#00E5FF",
    "logo": "logoT-512.png",
    "banner": "https://zeno.fm/_ipx/_/https://images.zeno.fm/etUw1OfjVzT0JCbgKN5mKTrvKYQCMJPY11hbkZkUiDw/rs:fill:2048:512/g:ce:0:0/aHR0cHM6Ly9wcm94eS56ZW5vLmZtL2NvbnRlbnQvc3RhdGlvbnMvOGUxYTlmNTUtOTc4Mi00NTZkLTlmN2ItNmQxMDJlYmI0NTcyL21pY3Jvc2l0ZS9iYWNrZ3JvdW5kX2ltYWdlLz91PTE3MTEwNTI1OTIwMDA.webp",
    "estado": "Nueva Esparta",
    "place": "Isla de Margarita · Venezuela",
    "director": "Geovanni Rojas",
    "alias": "El Tigre",
    "intro": "Bienvenido a Tropical Stereo 101.7 FM, tu mejor opción de radio.",
    "body": "Desde baladas hasta salsa y boleros, música para todos los gustos, con locutores apasionados y contenido para la comunidad.",
    "closing": "Sintoniza 101.7 FM · Isla de Margarita · Venezuela",
    "url": "https://stream.zeno.fm/rayo3o01kxbuv"
  }
];

// Batacazo Hipico: edita esta lista cada jornada. Si queda vacia, la app muestra 'sin datos'.
window.STEREON_BATACAZO = {
  fecha: "",          // ej: "2026-12-06"
  hipodromo: "",      // ej: "La Rinconada"
  nota: "",           // texto libre
  carreras: []        // ej: [{ n: 1, ejemplares: ["Nombre A", "Nombre B"] }]
};

// Chat: pega aqui el enlace de embed de tu servicio de chat (https://...). Vacio = 'Proximamente'.
window.STEREON_CHAT_URL = "https://xat.com/embed/chat.php#id=220536839&gn=StereonRadioFM";
window.STEREON_CHAT_PAGE = "https://xat.com/StereonRadioFM";
