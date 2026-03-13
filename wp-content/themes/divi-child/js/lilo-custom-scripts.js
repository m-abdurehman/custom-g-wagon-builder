document.addEventListener("DOMContentLoaded", function () {
  function allCarsSwitcher() {
    const switchAvailable = document.getElementById("available_switch");
    const switchPast = document.getElementById("past_switch");
    const bodyAvailable = document.getElementById("cars__available");
    const bodyPast = document.getElementById("cars__past");

    bodyAvailable.classList.remove("disable");
    bodyPast.classList.add("disable");

    console.log("1");

    if (switchAvailable && switchPast) {
      switchAvailable.addEventListener("click", () => {
        bodyAvailable.classList.remove("disable");
        bodyPast.classList.add("disable");
      });

      switchPast.addEventListener("click", () => {
        bodyPast.classList.remove("disable");
        bodyAvailable.classList.add("disable");
      });
    }
  }

  allCarsSwitcher();
});
