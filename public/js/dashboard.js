document.addEventListener("DOMContentLoaded", () => {
  const searchInput = document.getElementById("searchInput");
  const searchBtn = document.getElementById("searchBtn");
  const productContainer = document.getElementById("productContainer");
  const searchHistoryDiv = document.getElementById("searchHistory");

  let history = JSON.parse(localStorage.getItem("searchHistory")) || [];

  // 🕓 Load search history
  displayHistory();

  function displayHistory() {
    if (history.length === 0) {
      searchHistoryDiv.innerHTML = "";
      return;
    }
    searchHistoryDiv.innerHTML = `
      <strong>Recent Searches:</strong> ${history.map(item => `<span>${item}</span>`).join(", ")}
    `;
  }

  // 🔍 Search
  searchBtn.addEventListener("click", () => {
    const query = searchInput.value.trim().toLowerCase();
    if (!query) return;

    // Save history
    if (!history.includes(query)) {
      history.unshift(query);
      if (history.length > 5) history.pop();
      localStorage.setItem("searchHistory", JSON.stringify(history));
      displayHistory();
    }

    // Filter products
    const cards = document.querySelectorAll(".product-card");
    cards.forEach(card => {
      const name = card.querySelector("h3").textContent.toLowerCase();
      if (name.includes(query)) card.style.display = "block";
      else card.style.display = "none";
    });
  });
});
