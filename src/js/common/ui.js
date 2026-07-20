//Hamburger 
 const menuBtn = document.getElementById("menu-btn");
    const mobileMenu = document.getElementById("mobile-menu");

    if (menuBtn && mobileMenu) {
        menuBtn.addEventListener("click", () => {
            mobileMenu.classList.toggle("hidden");
        });
    }
    

      if (window.ScrollReveal) {
      ScrollReveal().reveal('.reveal', {
        distance: '30px',
        origin: 'bottom',
        duration: 800,
        easing: 'ease-out',
        interval: 100,
        reset: false
      });
    }