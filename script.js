const toggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".main-nav");
const form = document.querySelector("#leadForm");
const brand = document.querySelector(".brand");
const API_BASE = window.API_BASE || 'http://8.152.223.119:3001';

if (brand instanceof HTMLAnchorElement) {
  const siteRoot = new URL(".", brand.href);
  const mobileBar = document.createElement("nav");
  mobileBar.className = "mobile-actionbar";
  mobileBar.setAttribute("aria-label", "手机快捷操作");
  mobileBar.innerHTML = `
    <a href="${new URL("join/", siteRoot)}">入库</a>
    <a href="${new URL("studio/", siteRoot)}">工场</a>
    <a href="${new URL("capital/", siteRoot)}">资本</a>
  `;
  document.body.append(mobileBar);
}

if (nav) {
  const currentPath = window.location.pathname.replace(/\/index\.html$/, "/");
  const navLinks = nav.querySelectorAll("a[href]");

  navLinks.forEach((link) => {
    const href = link.getAttribute("href") || "";
    if (href.startsWith("http")) {
      return;
    }

    const target = new URL(href, window.location.href).pathname.replace(/\/index\.html$/, "/");
    const isHome = target.endsWith("/site/") || target.endsWith("/site/index.html");

    if ((isHome && currentPath.endsWith("/site/")) || (!isHome && currentPath.startsWith(target))) {
      link.setAttribute("aria-current", "page");
    }
  });
}

if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });

  nav.addEventListener("click", (event) => {
    if (event.target instanceof HTMLAnchorElement) {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    }
  });
}

if (form) {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const note = form.querySelector(".form-note");
    const formData = new FormData(form);

    try {
      const resp = await fetch(API_BASE + "/api/apply", {
        method: "POST",
        body: formData
      });
      const result = await resp.json();

      if (note) {
        note.textContent = result.success ? result.message : result.error;
        note.style.color = result.success ? "var(--teal)" : "#ef4444";
      }
      if (result.success) {
        setTimeout(() => { window.location.href = "../index.html"; }, 1500);
      }
    } catch (err) {
      if (note) {
        note.textContent = "服务暂不可用，请稍后重试";
        note.style.color = "#ef4444";
      }
    }
  });
}
