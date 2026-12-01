// ===== CONFIGURACIÓN =====
// Poné acá tu número de WhatsApp con código de país, sin + ni espacios (ej: 549221XXXXXXX).
const WHATSAPP = "5492210000000";
const MENSAJE = "¡Hola Gazebos Platense! Quiero consultar por el alquiler de un gazebo 3x3.";

// Todos los botones con data-wa abren WhatsApp con el mensaje precargado
const waUrl = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(MENSAJE)}`;
document.querySelectorAll("[data-wa]").forEach((a) => {
  a.href = waUrl;
  a.target = "_blank";
  a.rel = "noopener";
});

// Menú móvil
const burger = document.getElementById("burger");
const nav = document.getElementById("nav");
const setMenu = (open) => {
  nav.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", String(open));
  burger.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  document.body.style.overflow = open ? "hidden" : "";
};
burger.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (e) => e.key === "Escape" && setMenu(false));

// Visor de fotos de la galería
const box = document.getElementById("lightbox");
const boxImg = box.querySelector("img");
document.querySelectorAll(".shot").forEach((b) =>
  b.addEventListener("click", () => {
    const img = b.querySelector("img");
    boxImg.src = b.dataset.full;
    boxImg.alt = img.alt;
    box.showModal();
  })
);
box.addEventListener("click", (e) => {
  if (e.target === box || e.target.closest(".lightbox__close")) box.close();
});

document.getElementById("year").textContent = new Date().getFullYear();
