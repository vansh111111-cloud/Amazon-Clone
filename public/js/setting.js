document.addEventListener("DOMContentLoaded", () => {
  const roleSetting = document.getElementById("roleSetting");

  // Redirect to role update page when clicked
  roleSetting.addEventListener("click", () => {
    window.location.href = "/role"; // ✅ change URL later if needed
  });

  // Example click handlers for others (optional)
  document.querySelectorAll(".setting-item").forEach(item => {
    item.addEventListener("click", () => {
      console.log("Clicked:", item.innerText.trim());
    });
  });
});
