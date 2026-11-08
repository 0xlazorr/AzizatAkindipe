// Menu Lifecycle Explicit FSM
const MenuState = Object.freeze({
  CLOSED: 'CLOSED',
  OPEN: 'OPEN'
});

class NavigationFSM {
  constructor() {
    this.state = MenuState.CLOSED;
  }

  transitionTo(nextState) {
    if (this.state === nextState) return;
    this.state = nextState;
  }
}

const navFSM = new NavigationFSM();

// Sticky Navigation Menu
const nav = document.querySelector("nav");
const scrollBtn = document.querySelector(".scroll-button a");

window.onscroll = function () {
  if (document.documentElement.scrollTop > 20) {
    if (nav) nav.classList.add("sticky");
    if (scrollBtn) scrollBtn.style.display = "block";
  } else {
    if (nav) nav.classList.remove("sticky");
    if (scrollBtn) scrollBtn.style.display = "none";
  }
};

// Side Navigation Menu
const body = document.querySelector("body");
const navBar = document.querySelector(".navbar");
const menuBtn = document.querySelector(".menu-btn");
const cancelBtn = document.querySelector(".cancel-btn");

const openNavMenu = () => {
  navFSM.transitionTo(MenuState.OPEN);
  if (navBar) navBar.classList.add("active");
  if (menuBtn) {
    menuBtn.style.opacity = "0";
    menuBtn.style.pointerEvents = "none";
  }
  if (body) body.style.overflow = "hidden";
  if (scrollBtn) scrollBtn.style.pointerEvents = "none";
};

const hideNavMenu = () => {
  navFSM.transitionTo(MenuState.CLOSED);
  if (navBar) navBar.classList.remove("active");
  if (menuBtn) {
    menuBtn.style.opacity = "1";
    menuBtn.style.pointerEvents = "auto";
  }
  if (body) body.style.overflow = "auto";
  if (scrollBtn) scrollBtn.style.pointerEvents = "auto";
};

if (menuBtn) menuBtn.onclick = openNavMenu;
if (cancelBtn) cancelBtn.onclick = hideNavMenu;

const navLinks = document.querySelectorAll(".menu li a");
navLinks.forEach((link) => {
  link.addEventListener("click", hideNavMenu);
});
