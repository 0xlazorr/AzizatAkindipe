// Menu Lifecycle Explicit FSM
const MenuState = Object.freeze({
  CLOSED: "CLOSED",
  OPEN: "OPEN"
});

const MENU_TRANSITIONS = Object.freeze({
  [MenuState.CLOSED]: Object.freeze([MenuState.OPEN]),
  [MenuState.OPEN]: Object.freeze([MenuState.CLOSED])
});

class NavigationFSM {
  constructor() {
    this.state = MenuState.CLOSED;
  }

  canTransitionTo(nextState) {
    const allowed = MENU_TRANSITIONS[this.state];
    return Array.isArray(allowed) && allowed.includes(nextState);
  }

  transitionTo(nextState) {
    if (this.state === nextState) return false;
    if (!this.canTransitionTo(nextState)) {
      throw new Error(`Invalid menu transition: ${this.state} -> ${nextState}`);
    }
    this.state = nextState;
    return true;
  }
}

// Sticky Header Explicit FSM
const ScrollState = Object.freeze({
  TOP: "TOP",
  SCROLLED: "SCROLLED"
});

const SCROLL_TRANSITIONS = Object.freeze({
  [ScrollState.TOP]: Object.freeze([ScrollState.SCROLLED]),
  [ScrollState.SCROLLED]: Object.freeze([ScrollState.TOP])
});

class ScrollFSM {
  constructor() {
    this.state = ScrollState.TOP;
  }

  canTransitionTo(nextState) {
    const allowed = SCROLL_TRANSITIONS[this.state];
    return Array.isArray(allowed) && allowed.includes(nextState);
  }

  transitionTo(nextState) {
    if (this.state === nextState) return false;
    if (!this.canTransitionTo(nextState)) {
      throw new Error(`Invalid scroll transition: ${this.state} -> ${nextState}`);
    }
    this.state = nextState;
    return true;
  }
}

const navFSM = new NavigationFSM();
const scrollFSM = new ScrollFSM();

// Sticky Navigation Menu
const nav = document.querySelector("nav");
const scrollBtn = document.querySelector(".scroll-button a");

const syncScrollState = () => {
  const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
  const targetState = scrollTop > 20 ? ScrollState.SCROLLED : ScrollState.TOP;
  if (!scrollFSM.transitionTo(targetState)) return;

  if (targetState === ScrollState.SCROLLED) {
    if (nav) nav.classList.add("sticky");
    if (scrollBtn) scrollBtn.style.display = "block";
  } else {
    if (nav) nav.classList.remove("sticky");
    if (scrollBtn) scrollBtn.style.display = "none";
  }
};

window.addEventListener("scroll", syncScrollState, { passive: true });
syncScrollState();

// Side Navigation Menu
const body = document.body;
const navBar = document.querySelector(".navbar");
const menuBtn = document.querySelector(".menu-btn");
const cancelBtn = document.querySelector(".cancel-btn");

const openNavMenu = () => {
  if (!navFSM.transitionTo(MenuState.OPEN)) return;
  if (navBar) navBar.classList.add("active");
  if (menuBtn) {
    menuBtn.style.opacity = "0";
    menuBtn.style.pointerEvents = "none";
    menuBtn.setAttribute("aria-expanded", "true");
  }
  if (body) body.style.overflow = "hidden";
  if (scrollBtn) scrollBtn.style.pointerEvents = "none";
};

const hideNavMenu = () => {
  if (!navFSM.transitionTo(MenuState.CLOSED)) return;
  if (navBar) navBar.classList.remove("active");
  if (menuBtn) {
    menuBtn.style.opacity = "1";
    menuBtn.style.pointerEvents = "auto";
    menuBtn.setAttribute("aria-expanded", "false");
  }
  if (body) body.style.overflow = "auto";
  if (scrollBtn) scrollBtn.style.pointerEvents = "auto";
};

const handleButtonKeydown = (handler) => (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    handler();
  }
};

if (menuBtn) {
  menuBtn.addEventListener("click", openNavMenu);
  menuBtn.addEventListener("keydown", handleButtonKeydown(openNavMenu));
}

if (cancelBtn) {
  cancelBtn.addEventListener("click", hideNavMenu);
  cancelBtn.addEventListener("keydown", handleButtonKeydown(hideNavMenu));
}

const navLinks = document.querySelectorAll(".menu li a");
navLinks.forEach((link) => {
  link.addEventListener("click", hideNavMenu);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && navFSM.state === MenuState.OPEN) {
    hideNavMenu();
  }
});

const navMenu = document.querySelector(".navbar .menu");
document.addEventListener("click", (event) => {
  if (navFSM.state !== MenuState.OPEN) return;
  const target = event.target;
  if (
    navMenu &&
    !navMenu.contains(target) &&
    (!menuBtn || !menuBtn.contains(target))
  ) {
    hideNavMenu();
  }
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 750 && navFSM.state === MenuState.OPEN) {
    hideNavMenu();
  }
});

const copyrightYearEl = document.getElementById("copyright-year");
if (copyrightYearEl) {
  copyrightYearEl.textContent = String(new Date().getFullYear());
}

// Contact Form Explicit FSM
const FormState = Object.freeze({
  IDLE: "IDLE",
  SUBMITTING: "SUBMITTING",
  SUCCESS: "SUCCESS",
  ERROR: "ERROR"
});

const FORM_TRANSITIONS = Object.freeze({
  [FormState.IDLE]: Object.freeze([FormState.SUBMITTING]),
  [FormState.SUBMITTING]: Object.freeze([FormState.SUCCESS, FormState.ERROR]),
  [FormState.SUCCESS]: Object.freeze([FormState.SUBMITTING, FormState.IDLE]),
  [FormState.ERROR]: Object.freeze([FormState.SUBMITTING, FormState.IDLE])
});

class ContactFormFSM {
  constructor() {
    this.state = FormState.IDLE;
  }

  canTransitionTo(nextState) {
    const allowed = FORM_TRANSITIONS[this.state];
    return Array.isArray(allowed) && allowed.includes(nextState);
  }

  transitionTo(nextState) {
    if (this.state === nextState) return false;
    if (!this.canTransitionTo(nextState)) {
      throw new Error(`Invalid form transition: ${this.state} -> ${nextState}`);
    }
    this.state = nextState;
    return true;
  }
}

const contactForm = document.getElementById("contact-form");
const contactSubmit = document.getElementById("contact-submit");
const formStatus = document.getElementById("form-status");
const contactFormFSM = new ContactFormFSM();

if (contactForm) {
  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (contactFormFSM.state === FormState.SUBMITTING) return;

    const formData = new FormData(contactForm);
    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const message = String(formData.get("message") || "").trim();

    if (!name || !email || !message) {
      if (formStatus) {
        formStatus.textContent = "Please fill in your name, email, and message.";
        formStatus.className = "form-status error";
      }
      return;
    }

    contactFormFSM.transitionTo(FormState.SUBMITTING);
    if (contactSubmit) {
      contactSubmit.disabled = true;
      contactSubmit.textContent = "Sending...";
    }
    if (formStatus) {
      formStatus.textContent = "";
      formStatus.className = "form-status";
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);

    try {
      const response = await fetch("https://formsubmit.co/ajax/akindipeazizat@gmail.com", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        signal: controller.signal,
        body: JSON.stringify({
          name,
          email,
          message,
          _subject: `New Portfolio Message from ${name}`,
          _honey: String(formData.get("_honey") || "")
        })
      });
      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      contactFormFSM.transitionTo(FormState.SUCCESS);
      contactForm.reset();
      if (formStatus) {
        formStatus.textContent = "Message sent! Azizat will get back to you soon.";
        formStatus.className = "form-status success";
      }
    } catch (_err) {
      clearTimeout(timeoutId);
      contactFormFSM.transitionTo(FormState.ERROR);
      if (formStatus) {
        formStatus.textContent = "Could not send message right now. Please try again.";
        formStatus.className = "form-status error";
      }
    } finally {
      if (contactSubmit) {
        contactSubmit.disabled = false;
        contactSubmit.textContent = "Send Message";
      }
    }
  });
}
