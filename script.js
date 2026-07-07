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

function validateContact(value) {
  if (value.length > 100) return "联系方式不能超过100个字符";
  if (/^\d{7,}$/.test(value.replace(/[^0-9]/g, "")) && value.replace(/[^0-9]/g, "").length > 15) return "电话号码不能超过15位";
  if (/^\d{7,}$/.test(value.replace(/[^0-9]/g, "")) && value.replace(/[^0-9]/g, "").length < 7) return "电话号码不能少于7位";
  if (value.includes("@")) {
    if (value.length > 254) return "邮箱地址不能超过254个字符";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "邮箱格式不正确";
  }
  if (/^1\d{10}$/.test(value.replace(/\s/g, ""))) return; // valid Chinese phone
  if (/^1\d{9,14}$/.test(value.replace(/\s/g, "")) && value.replace(/\s/g, "").length !== 11) return "国内手机号应为11位";
  return null;
}

if (form) {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const note = form.querySelector(".form-note");
    const formData = new FormData(form);

    const contact = formData.get("contact") || "";
    const contactErr = validateContact(contact);
    if (contactErr) {
      if (note) { note.textContent = contactErr; note.style.color = "#ef4444"; }
      return;
    }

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
