"use strict";
const modal = document.getElementById("preview-dialog");
const title = document.getElementById("dialog-title");
const price = document.getElementById("dialog-price");
const image = document.getElementById("dialog-image");
document.querySelectorAll(".card").forEach(card => card.addEventListener("click", () => {
  title.textContent = card.querySelector(".card-title").textContent;
  price.textContent = card.querySelector(".card-price").textContent;
  image.src = card.querySelector("img").src;
  image.alt = title.textContent;
  image.hidden = false;
  modal.showModal();
}));
document.querySelector("[data-bag]").addEventListener("click", () => {
  title.textContent = "Cart"; price.textContent = ""; image.hidden = true;
  modal.showModal();
});
const menu = document.querySelector(".mobile-menu");
menu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => { menu.open = false; }));
document.querySelector(".dialog-close").addEventListener("click", () => modal.close());
