// Optional fun animation effect for the Amazon title
const amazonText = document.querySelector(".amazon");
const text = amazonText.textContent;
amazonText.textContent = "";

let i = 0;
function typeEffect() {
  if (i < text.length) {
    amazonText.textContent += text.charAt(i);
    i++;
    setTimeout(typeEffect, 150);
  }
}

window.onload = typeEffect;
