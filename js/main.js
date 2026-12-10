/* ===========================================================
   Yencee Finserv — interactions (proto 1)
   =========================================================== */
(function () {
  "use strict";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---- Year ---- */
  var yr = $("#year"); if (yr) yr.textContent = new Date().getFullYear();

  /* ---- Nav: scrolled state + mobile toggle ---- */
  var nav = $("#nav");
  var onScroll = function () {
    if (nav) nav.classList.toggle("scrolled", window.scrollY > 24);
    // scroll progress
    var h = document.documentElement;
    var sc = h.scrollTop / (h.scrollHeight - h.clientHeight || 1);
    var bar = $("#prog"); if (bar) bar.style.width = (sc * 100) + "%";
    // back to top
    var tt = $("#toTop"); if (tt) tt.classList.toggle("show", window.scrollY > 600);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var toggle = $("#navToggle");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }
  // close mobile menu on link click
  $$("#navMenu a").forEach(function (a) {
    a.addEventListener("click", function () {
      if (nav) nav.classList.remove("open");
      if (toggle) toggle.setAttribute("aria-expanded", "false");
    });
  });

  /* ---- Scroll reveal ---- */
  var revealEls = $$(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---- Count-up stats ---- */
  var counted = false;
  var runCounts = function () {
    if (counted) return; counted = true;
    $$("[data-count]").forEach(function (el) {
      var target = parseFloat(el.getAttribute("data-count"));
      var suffix = el.getAttribute("data-suffix") || "";
      var decimals = (String(target).split(".")[1] || "").length;
      if (reduceMotion) { el.textContent = target.toFixed(decimals) + suffix; return; }
      var start = 0, t0 = null, dur = 1600;
      var step = function (ts) {
        if (!t0) t0 = ts;
        var p = Math.min((ts - t0) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = (start + (target - start) * eased).toFixed(decimals) + suffix;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  };
  var statBar = $("#trustBar");
  if (statBar && "IntersectionObserver" in window) {
    var io2 = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { runCounts(); io2.disconnect(); } });
    }, { threshold: 0.4 });
    io2.observe(statBar);
  } else { runCounts(); }

  /* ---- Card tilt + glare ---- */
  if (!reduceMotion && window.matchMedia("(hover: hover)").matches) {
    $$(".tilt").forEach(function (card) {
      card.addEventListener("mousemove", function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width;
        var py = (e.clientY - r.top) / r.height;
        var rx = (py - 0.5) * -6;
        var ry = (px - 0.5) * 6;
        card.style.transform = "perspective(800px) rotateX(" + rx + "deg) rotateY(" + ry + "deg) translateY(-6px)";
        card.style.setProperty("--mx", (px * 100) + "%");
        card.style.setProperty("--my", (py * 100) + "%");
      });
      card.addEventListener("mouseleave", function () { card.style.transform = ""; });
    });
  }

  /* ---- Referral form: validation + simulated OTP ---- */
  var form = $("#referForm");
  if (form) {
    var msg = $("#formMsg");
    var btn = $("#formBtn");
    var btnText = $("#formBtnText");
    var otpStage = false;

    var showMsg = function (text, type) {
      msg.textContent = text;
      msg.className = "fm-msg show " + type;
    };
    var validEmail = function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); };
    var validPhone = function (v) { return /^[6-9]\d{9}$/.test(v.replace(/\D/g, "")); };

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = $("#f-name"), phone = $("#f-phone"), email = $("#f-email"), type = $("#f-type"), tc = $("#f-tc");
      [name, phone, email, type].forEach(function (el) { el.classList.remove("invalid"); });
      var err = null, firstBad = null;

      if (!name.value.trim()) { err = "Please enter your name."; firstBad = name; }
      else if (!validPhone(phone.value)) { err = "Enter a valid 10-digit mobile number."; firstBad = phone; }
      else if (!validEmail(email.value)) { err = "Enter a valid email address."; firstBad = email; }
      else if (!type.value) { err = "Please select a partner type."; firstBad = type; }
      else if (!tc.checked) { err = "Please accept the Terms & Conditions."; firstBad = null; }

      if (err) {
        if (firstBad) { firstBad.classList.add("invalid"); firstBad.focus(); }
        showMsg(err, "err");
        return;
      }

      if (!otpStage) {
        // Simulate sending OTP
        btn.disabled = true;
        btnText.textContent = "Sending OTP…";
        setTimeout(function () {
          otpStage = true;
          btn.disabled = false;
          btnText.textContent = "Submit Application";
          showMsg("Demo: OTP sent to " + phone.value.replace(/\D/g, "") + ". (This is a prototype — click again to submit.)", "ok");
        }, 1100);
      } else {
        btn.disabled = true;
        btnText.textContent = "Submitting…";
        setTimeout(function () {
          showMsg("Thank you, " + name.value.trim().split(" ")[0] + "! Your partner application has been received. Our team will reach out shortly.", "ok");
          form.reset();
          otpStage = false;
          btn.disabled = false;
          btnText.textContent = "Send OTP";
        }, 1100);
      }
    });

    // live-clear invalid state
    $$("#referForm input, #referForm select").forEach(function (el) {
      el.addEventListener("input", function () { el.classList.remove("invalid"); });
    });
  }

  /* ---- Theme toggle (light / dark) with circular reveal ---- */
  var themeBtn = $("#themeToggle");
  if (themeBtn) {
    var root = document.documentElement;
    var syncPressed = function () {
      themeBtn.setAttribute("aria-pressed", root.getAttribute("data-theme") === "light" ? "true" : "false");
    };
    syncPressed();
    var applyTheme = function () {
      var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("yf-theme", next); } catch (e) {}
      syncPressed();
    };
    themeBtn.addEventListener("click", function (e) {
      var r = themeBtn.getBoundingClientRect();
      root.style.setProperty("--vt-x", (e.clientX || r.left + r.width / 2) + "px");
      root.style.setProperty("--vt-y", (e.clientY || r.top + r.height / 2) + "px");
      if (!reduceMotion && document.startViewTransition) {
        document.startViewTransition(applyTheme);
      } else if (!reduceMotion) {
        root.classList.add("theming");
        applyTheme();
        setTimeout(function () { root.classList.remove("theming"); }, 650);
      } else {
        applyTheme();
      }
    });
  }

  /* ---- Mouse parallax (uses `translate` so it composes with keyframes) ---- */
  if (!reduceMotion && window.matchMedia("(hover: hover)").matches) {
    var blobs = $$(".blob");
    var heroCard = $(".hero-card");
    var ftags = $$(".float-tag");
    var px = 0, py = 0, tx = 0, ty = 0, raf = null;
    var render = function () {
      tx += (px - tx) * 0.08; ty += (py - ty) * 0.08;
      blobs.forEach(function (b, i) {
        var d = (i + 1) * 8;
        b.style.translate = (tx * d) + "px " + (ty * d) + "px";
      });
      if (heroCard) heroCard.style.translate = (tx * -18) + "px " + (ty * -18) + "px";
      ftags.forEach(function (f, i) {
        var d = i === 0 ? -26 : 22;
        f.style.translate = (tx * d) + "px " + (ty * d) + "px";
      });
      if (Math.abs(px - tx) > 0.001 || Math.abs(py - ty) > 0.001) { raf = requestAnimationFrame(render); }
      else { raf = null; }
    };
    window.addEventListener("mousemove", function (e) {
      px = (e.clientX / window.innerWidth) - 0.5;
      py = (e.clientY / window.innerHeight) - 0.5;
      if (!raf) raf = requestAnimationFrame(render);
    }, { passive: true });
  }

  /* ---- Button ripple ---- */
  if (!reduceMotion) {
    $$(".btn, .theme-toggle").forEach(function (b) {
      b.addEventListener("pointerdown", function (e) {
        var r = b.getBoundingClientRect();
        var size = Math.max(r.width, r.height) * 2;
        var span = document.createElement("span");
        span.className = "ripple";
        span.style.width = span.style.height = size + "px";
        span.style.left = (e.clientX - r.left) + "px";
        span.style.top = (e.clientY - r.top) + "px";
        b.appendChild(span);
        setTimeout(function () { span.remove(); }, 680);
      });
    });
  }

  /* ---- Back to top ---- */
  var toTop = $("#toTop");
  if (toTop) toTop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  });
})();
