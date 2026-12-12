const screens = [...document.querySelectorAll("main section")];
const code = document.getElementById("code");
const error = document.getElementById("error");

function show(id) {
  for (const screen of screens) screen.hidden = screen.id !== id;
  document.querySelector("#" + id + " h1").focus();
}

function clearCode() {
  code.value = "";
  error.hidden = true;
  code.removeAttribute("aria-invalid");
}

document.getElementById("continue").addEventListener("click", () => show("authenticator"));
document.getElementById("back").addEventListener("click", () => {
  clearCode();
  show("password");
});
document.getElementById("restart").addEventListener("click", () => show("password"));
document.getElementById("verify").addEventListener("submit", (event) => {
  event.preventDefault();
  if (code.value.trim() === "246810") {
    clearCode();
    show("success");
    return;
  }
  error.textContent = "That code didn’t match. Try the demo code shown above.";
  error.hidden = false;
  code.setAttribute("aria-invalid", "true");
  code.focus();
});
