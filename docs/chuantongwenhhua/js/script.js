/*
 * 蜀韵华章 · 巴蜀文化数字博物馆
 * 全站公共交互：导航/页脚注入、滚动动效、轮播、长卷、地图、筛选与弹窗、
 * 图片灯箱、体验选择器、知识问答、预约校验、页面过渡
 * 依赖：无。所有模块均先检测节点存在再初始化。
 */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------
   * 1. 公共导航
   * ------------------------------------------------------------------ */
  var NAV_ITEMS = [
    { href: "index.html", label: "首页", index: "01" },
    { href: "culture.html", label: "非遗文化", index: "02" },
    { href: "art.html", label: "传统艺术", index: "03" },
    { href: "customs.html", label: "民俗文化", index: "04" },
    { href: "experience.html", label: "文化体验", index: "05" }
  ];

  function renderHeader() {
    var mount = document.querySelector("[data-site-header]");
    if (!mount) return;

    var links = NAV_ITEMS.map(function (item) {
      return '<a class="site-nav__link" href="' + item.href + '">' +
        '<span class="site-nav__index" aria-hidden="true">' + item.index + "</span>" +
        item.label + "</a>";
    }).join("");

    mount.innerHTML =
      '<a class="skip-link" href="#main-content">跳转到主要内容</a>' +
      '<header class="site-header" data-header>' +
        '<div class="site-header__inner">' +
          '<a class="site-brand" href="index.html" aria-label="蜀韵华章 首页">' +
            '<span class="site-brand__seal" aria-hidden="true">蜀</span>' +
            '<span class="site-brand__text">' +
              '<span class="site-brand__title">蜀韵华章</span>' +
              '<span class="site-brand__subtitle">千年蜀韵 · 匠心传承</span>' +
            "</span>" +
          "</a>" +
          '<button class="menu-toggle" type="button" data-menu-toggle aria-expanded="false" aria-controls="site-navigation" aria-label="打开导航菜单">' +
            '<span class="menu-toggle__icon" aria-hidden="true"></span>' +
          "</button>" +
          '<nav class="site-nav" id="site-navigation" data-site-nav aria-label="主导航">' + links + "</nav>" +
        "</div>" +
      "</header>" +
      '<div class="scroll-progress" data-scroll-progress aria-hidden="true"></div>';
  }

  function renderFooter() {
    var mount = document.querySelector("[data-site-footer]");
    if (!mount) return;

    var links = NAV_ITEMS.map(function (item) {
      return '<a href="' + item.href + '">' + item.label + "</a>";
    }).join("");

    mount.innerHTML =
      '<footer class="site-footer">' +
        '<div class="container">' +
          '<div class="site-footer__main">' +
            '<section aria-labelledby="footer-brand">' +
              '<h2 class="site-footer__brand" id="footer-brand">蜀韵华章</h2>' +
              '<p class="site-footer__note">以文字、影像与数字典藏记录巴蜀非遗之美，让千年蜀韵在数字展厅中继续生长。</p>' +
            "</section>" +
            '<section aria-labelledby="footer-nav">' +
              '<h2 class="site-footer__heading" id="footer-nav">展厅导览</h2>' +
              '<nav class="site-footer__links" aria-label="页脚导航">' + links + "</nav>" +
            "</section>" +
            '<section aria-labelledby="footer-about">' +
              '<h2 class="site-footer__heading" id="footer-about">关于本馆</h2>' +
              '<p class="site-footer__text">巴蜀文化数字博物馆，聚焦非物质文化遗产、传统艺术、民俗生活与沉浸式文化体验。</p>' +
            "</section>" +
            '<section aria-labelledby="footer-credit">' +
              '<h2 class="site-footer__heading" id="footer-credit">制作信息</h2>' +
              '<p class="site-footer__text">计科18班 sh</p>' +
            "</section>" +
            '<section aria-labelledby="footer-contact">' +
              '<h2 class="site-footer__heading" id="footer-contact">参观信息</h2>' +
              '<p class="site-footer__text">开放时间：长期在线<br>讲解语言：中文 / English<br>联系邮箱：待填写</p>' +
            "</section>" +
          "</div>" +
          '<div class="site-footer__bottom">' +
            "<p>Copyright © <span data-current-year></span> 蜀韵华章 · 巴蜀文化数字博物馆</p>" +
            '<span class="site-footer__mark">BA SHU DIGITAL MUSEUM</span>' +
          "</div>" +
        "</div>" +
      "</footer>";
  }

  /* ------------------------------------------------------------------
   * 2. 导航状态与移动端菜单
   * ------------------------------------------------------------------ */
  function initMenu() {
    var toggle = document.querySelector("[data-menu-toggle]");
    var nav = document.querySelector("[data-site-nav]");
    if (!toggle || !nav) return;

    function setMenu(open) {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "关闭导航菜单" : "打开导航菜单");
      nav.classList.toggle("is-open", open);
      document.body.classList.toggle("is-menu-open", open);
    }

    toggle.addEventListener("click", function () {
      setMenu(toggle.getAttribute("aria-expanded") !== "true");
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setMenu(false);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") setMenu(false);
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 860) setMenu(false);
    });
  }

  function markCurrentPage() {
    var current = window.location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll("[data-site-nav] a[href]").forEach(function (link) {
      var target = link.getAttribute("href").split("/").pop().split("#")[0];
      if (target === current) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  /* ------------------------------------------------------------------
   * 3. 滚动状态：导航变色 + 阅读进度
   * ------------------------------------------------------------------ */
  function initScrollState() {
    var header = document.querySelector("[data-header]");
    var progress = document.querySelector("[data-scroll-progress]");
    var ticking = false;

    function update() {
      var y = window.scrollY || window.pageYOffset;
      var height = document.documentElement.scrollHeight - window.innerHeight;

      if (header) header.classList.toggle("is-scrolled", y > 40);

      if (progress) {
        var ratio = height > 0 ? Math.min(1, Math.max(0, y / height)) : 0;
        progress.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
      }

      ticking = false;
    }

    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }, { passive: true });

    update();
  }

  /* ------------------------------------------------------------------
   * 4. 锚点平滑滚动（带固定导航偏移）
   * ------------------------------------------------------------------ */
  function initAnchors() {
    document.addEventListener("click", function (event) {
      var link = event.target.closest('a[href^="#"]');
      if (!link) return;

      var raw = link.getAttribute("href").slice(1);
      if (!raw) return;

      var id = raw;
      try { id = decodeURIComponent(raw); } catch (err) { return; }

      var target = document.getElementById(id);
      if (!target) return;

      event.preventDefault();
      var offset = window.innerWidth > 860 ? 84 : 64;
      var top = target.getBoundingClientRect().top + window.scrollY - offset;

      window.scrollTo({ top: top, behavior: reduceMotion ? "auto" : "smooth" });
      target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    });

    // 直接带 #锚点 打开页面：先取消浏览器默认定位，待布局稳定后按导航高度重新对齐
    var initialHash = window.location.hash;
    if (!initialHash) return;

    var hashId = initialHash.slice(1);
    try { hashId = decodeURIComponent(hashId); } catch (err) { hashId = ""; }
    if (!hashId || !document.getElementById(hashId)) return;

    try {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    } catch (err) { /* file:// 下忽略 */ }

    function alignInitialHash() {
      var target = document.getElementById(hashId);
      if (!target) return;
      var header = document.querySelector(".site-header");
      var offset = (header ? header.offsetHeight : 64) + 14;
      var top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top: Math.max(top, 0), behavior: "auto" });
    }

    alignInitialHash();
    window.addEventListener("load", function () { window.setTimeout(alignInitialHash, 120); });
    window.setTimeout(alignInitialHash, 420);
    window.setTimeout(alignInitialHash, 1000);
    try {
      window.history.replaceState(null, "", initialHash);
    } catch (err) { /* ignore */ }
  }

  /* ------------------------------------------------------------------
   * 5. 返回顶部
   * ------------------------------------------------------------------ */
  function initBackToTop() {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "back-to-top";
    btn.setAttribute("aria-label", "返回页面顶部");
    btn.innerHTML = '<span aria-hidden="true">↑</span>';
    document.body.appendChild(btn);

    function update() {
      btn.classList.toggle("is-visible", window.scrollY > 560);
    }

    window.addEventListener("scroll", update, { passive: true });
    update();

    btn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  /* ------------------------------------------------------------------
   * 6. 滚动渐显
   * ------------------------------------------------------------------ */
  function initReveal() {
    var items = document.querySelectorAll("[data-reveal]");
    if (!items.length) return;

    if (reduceMotion || !("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("is-revealed"); });
      return;
    }

    items.forEach(function (el) {
      if (el.dataset.revealDelay) {
        el.style.setProperty("--reveal-delay", el.dataset.revealDelay + "ms");
      }
    });

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var siblings = el.parentElement ? Array.prototype.filter.call(
          el.parentElement.children,
          function (child) { return child.hasAttribute("data-reveal"); }
        ) : [];
        var order = siblings.indexOf(el);
        if (order > 0 && order < 6 && !el.dataset.revealDelay) {
          el.style.setProperty("--reveal-delay", String(order * 90) + "ms");
        }
        el.classList.add("is-revealed");
        observer.unobserve(el);
      });
    }, { rootMargin: "0px 0px -8%", threshold: 0.06 });

    items.forEach(function (el) { observer.observe(el); });
  }

  /* ------------------------------------------------------------------
   * 7. 标题分段出现
   * ------------------------------------------------------------------ */
  function initSplitTitles() {
    var titles = document.querySelectorAll("[data-split]");
    if (!titles.length) return;

    titles.forEach(function (title) {
      var order = 0;

      function wrap(node, parent) {
        if (node.nodeType === Node.TEXT_NODE) {
          var text = node.textContent;
          var frag = document.createDocumentFragment();
          Array.prototype.forEach.call(text, function (char) {
            if (char === " " || char === "\n") {
              frag.appendChild(document.createTextNode(char));
              return;
            }
            var seg = document.createElement("span");
            seg.className = "split-seg";
            seg.textContent = char;
            seg.style.setProperty("--seg-delay", String(order * 62) + "ms");
            order += 1;
            frag.appendChild(seg);
          });
          parent.replaceChild(frag, node);
          return;
        }

        if (node.nodeType === Node.ELEMENT_NODE && node.tagName !== "BR") {
          Array.prototype.slice.call(node.childNodes).forEach(function (child) {
            wrap(child, node);
          });
        }
      }

      Array.prototype.slice.call(title.childNodes).forEach(function (child) {
        wrap(child, title);
      });

      if (reduceMotion) {
        title.classList.add("is-in");
        return;
      }

      if ("IntersectionObserver" in window) {
        var io = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          });
        }, { threshold: 0.2 });
        io.observe(title);
      } else {
        title.classList.add("is-in");
      }
    });
  }

  /* ------------------------------------------------------------------
   * 8. 首页主视觉轮播
   * ------------------------------------------------------------------ */
  function initHeroCarousel() {
    var root = document.querySelector("[data-carousel]");
    if (!root) return;

    var slides = Array.prototype.slice.call(root.querySelectorAll("[data-slide]"));
    if (!slides.length) return;

    var dots = Array.prototype.slice.call(root.querySelectorAll("[data-carousel-dot]"));
    var caption = root.querySelector("[data-carousel-caption]");
    var counter = root.querySelector("[data-carousel-current]");
    var prev = root.querySelector("[data-carousel-prev]");
    var next = root.querySelector("[data-carousel-next]");
    var index = Math.max(0, slides.findIndex(function (s) { return s.classList.contains("is-active"); }));
    var timer = null;
    var DURATION = 6800;

    function show(target) {
      index = (target + slides.length) % slides.length;

      slides.forEach(function (slide, i) {
        var active = i === index;
        slide.classList.toggle("is-active", active);
        slide.setAttribute("aria-hidden", String(!active));
        if (active) {
          slide.removeAttribute("inert");
        } else {
          slide.setAttribute("inert", "");
        }
      });

      dots.forEach(function (dot, i) {
        var active = i === index;
        dot.classList.toggle("is-active", active);
        dot.setAttribute("aria-pressed", String(active));
      });

      if (caption) caption.textContent = slides[index].dataset.caption || "";
      if (counter) counter.textContent = String(index + 1).padStart(2, "0");
    }

    function stop() {
      window.clearInterval(timer);
      timer = null;
    }

    function start() {
      stop();
      if (reduceMotion || slides.length < 2 || document.hidden) return;
      timer = window.setInterval(function () { show(index + 1); }, DURATION);
    }

    prev && prev.addEventListener("click", function () { show(index - 1); start(); });
    next && next.addEventListener("click", function () { show(index + 1); start(); });

    dots.forEach(function (dot, i) {
      dot.addEventListener("click", function () { show(i); start(); });
    });

    root.addEventListener("pointerenter", stop);
    root.addEventListener("pointerleave", start);
    root.addEventListener("focusin", stop);
    root.addEventListener("focusout", function (event) {
      if (!root.contains(event.relatedTarget)) start();
    });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop(); else start();
    });

    root.addEventListener("keydown", function (event) {
      if (event.key === "ArrowLeft") { event.preventDefault(); show(index - 1); }
      if (event.key === "ArrowRight") { event.preventDefault(); show(index + 1); }
    });

    show(index);
    start();
  }

  /* ------------------------------------------------------------------
   * 9. 历史长卷：拖拽 + 按钮 + 进度
   * ------------------------------------------------------------------ */
  function initSaga() {
    var root = document.querySelector("[data-saga]");
    if (!root) return;

    var track = root.querySelector("[data-saga-track]");
    var bar = root.querySelector("[data-saga-bar]");
    var prev = root.querySelector("[data-saga-prev]");
    var next = root.querySelector("[data-saga-next]");
    if (!track) return;

    var isDown = false;
    var startX = 0;
    var startScroll = 0;

    function step() {
      var card = track.querySelector(".saga__panel");
      return card ? card.getBoundingClientRect().width + 20 : 320;
    }

    prev && prev.addEventListener("click", function () {
      track.scrollBy({ left: -step() * 1.5, behavior: reduceMotion ? "auto" : "smooth" });
    });

    next && next.addEventListener("click", function () {
      track.scrollBy({ left: step() * 1.5, behavior: reduceMotion ? "auto" : "smooth" });
    });

    track.addEventListener("pointerdown", function (event) {
      if (event.pointerType === "touch") return;
      isDown = true;
      startX = event.clientX;
      startScroll = track.scrollLeft;
      track.classList.add("is-dragging");
    });

    window.addEventListener("pointermove", function (event) {
      if (!isDown) return;
      var delta = event.clientX - startX;
      if (Math.abs(delta) > 4) event.preventDefault();
      track.scrollLeft = startScroll - delta;
    });

    window.addEventListener("pointerup", function () {
      isDown = false;
      track.classList.remove("is-dragging");
    });

    track.addEventListener("dragstart", function (event) { event.preventDefault(); });

    function update() {
      var max = track.scrollWidth - track.clientWidth;
      var ratio = max > 0 ? track.scrollLeft / max : 0;
      if (bar) {
        bar.style.width = "18%";
        bar.style.transform = "translateX(" + (ratio * (100 / 0.18 - 100)).toFixed(2) + "%)";
      }
      if (prev) prev.disabled = track.scrollLeft < 8;
      if (next) next.disabled = max - track.scrollLeft < 8;
    }

    track.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  /* ------------------------------------------------------------------
   * 10. 巴蜀文化地图
   * ------------------------------------------------------------------ */
  function initMap() {
    var root = document.querySelector("[data-map]");
    if (!root) return;

    var pins = Array.prototype.slice.call(root.querySelectorAll("[data-map-pin]"));
    var nameEl = root.querySelector("[data-map-name]");
    var subEl = root.querySelector("[data-map-sub]");
    var textEl = root.querySelector("[data-map-text]");
    var tagsEl = root.querySelector("[data-map-tags]");
    var indexEl = root.querySelector("[data-map-index]");

    function select(pin) {
      pins.forEach(function (item) {
        item.classList.toggle("is-active", item === pin);
        item.setAttribute("aria-pressed", String(item === pin));
      });

      if (nameEl) nameEl.textContent = pin.dataset.name || "";
      if (subEl) subEl.textContent = pin.dataset.sub || "";
      if (textEl) textEl.textContent = pin.dataset.text || "";
      if (indexEl) indexEl.textContent = pin.dataset.index || "";

      if (tagsEl) {
        var tags = (pin.dataset.tags || "").split("|").filter(Boolean);
        tagsEl.innerHTML = tags.map(function (tag) {
          return "<span>" + tag + "</span>";
        }).join("");
      }
    }

    pins.forEach(function (pin) {
      pin.addEventListener("click", function () { select(pin); });
    });

    if (pins.length) select(pins[0]);
  }

  /* ------------------------------------------------------------------
   * 11. 图片灯箱
   * ------------------------------------------------------------------ */
  function initLightbox() {
    var triggers = Array.prototype.slice.call(document.querySelectorAll("[data-lightbox]"));
    if (!triggers.length) return;

    var box = document.createElement("div");
    box.className = "lightbox";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", "图片放大浏览");
    box.innerHTML =
      '<button class="lightbox__close" type="button" aria-label="关闭图片浏览">✕</button>' +
      '<button class="lightbox__nav lightbox__nav--prev" type="button" aria-label="上一张">‹</button>' +
      '<button class="lightbox__nav lightbox__nav--next" type="button" aria-label="下一张">›</button>' +
      '<figure class="lightbox__figure">' +
        '<img class="lightbox__image" alt="">' +
        '<figcaption class="lightbox__caption"></figcaption>' +
      "</figure>";
    document.body.appendChild(box);

    var image = box.querySelector(".lightbox__image");
    var caption = box.querySelector(".lightbox__caption");
    var current = 0;
    var lastFocus = null;

    function data(index) {
      var el = triggers[(index + triggers.length) % triggers.length];
      var img = el.querySelector("img");
      return {
        src: el.dataset.full || (img ? img.currentSrc || img.src : ""),
        alt: img ? img.alt : "",
        title: el.dataset.title || (img ? img.alt : ""),
        note: el.dataset.caption || ""
      };
    }

    function render(index) {
      current = (index + triggers.length) % triggers.length;
      var item = data(current);
      image.src = item.src;
      image.alt = item.alt;
      caption.innerHTML = "<strong>" + item.title + "</strong>" + item.note;
    }

    function open(index) {
      lastFocus = document.activeElement;
      render(index);
      box.classList.add("is-open");
      document.body.style.overflow = "hidden";
      box.querySelector(".lightbox__close").focus();
    }

    function close() {
      box.classList.remove("is-open");
      document.body.style.overflow = "";
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    triggers.forEach(function (el, i) {
      el.addEventListener("click", function () { open(i); });
    });

    box.querySelector(".lightbox__close").addEventListener("click", close);
    box.querySelector(".lightbox__nav--prev").addEventListener("click", function () { render(current - 1); });
    box.querySelector(".lightbox__nav--next").addEventListener("click", function () { render(current + 1); });

    box.addEventListener("click", function (event) {
      if (event.target === box) close();
    });

    document.addEventListener("keydown", function (event) {
      if (!box.classList.contains("is-open")) return;
      if (event.key === "Escape") close();
      if (event.key === "ArrowLeft") render(current - 1);
      if (event.key === "ArrowRight") render(current + 1);
    });
  }

  /* ------------------------------------------------------------------
   * 12. 传统艺术：筛选 + 详情弹窗
   * ------------------------------------------------------------------ */
  function initArtGallery() {
    var wall = document.querySelector("[data-art-wall]");
    if (!wall) return;

    var works = Array.prototype.slice.call(wall.querySelectorAll("[data-work]"));
    var filters = Array.prototype.slice.call(document.querySelectorAll("[data-filter]"));

    filters.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var cat = btn.dataset.filter;
        filters.forEach(function (item) {
          item.classList.toggle("is-active", item === btn);
        });
        works.forEach(function (work) {
          var match = cat === "all" || work.dataset.cat === cat;
          work.classList.toggle("is-hidden", !match);
        });
      });
    });

    var modal = document.querySelector("[data-art-modal]");
    if (!modal) return;

    var modalImage = modal.querySelector("[data-modal-image]");
    var modalIndex = modal.querySelector("[data-modal-index]");
    var modalTitle = modal.querySelector("[data-modal-title]");
    var modalTag = modal.querySelector("[data-modal-tag]");
    var modalText = modal.querySelector("[data-modal-text]");
    var modalMeta = modal.querySelector("[data-modal-meta]");
    var modalLink = modal.querySelector("[data-modal-link]");
    var lastFocus = null;
    var visible = [];

    function open(work) {
      if (!work) return;
      visible = works.filter(function (item) { return !item.classList.contains("is-hidden"); });

      modalImage.src = work.dataset.image || "";
      modalImage.alt = work.dataset.title || "";
      modalIndex.textContent = work.dataset.index || "";
      modalTitle.textContent = work.dataset.title || "";
      modalTag.textContent = work.dataset.tag || "";
      modalText.textContent = work.dataset.text || "";
      if (modalLink) modalLink.href = work.dataset.link || "culture.html";

      if (modalMeta) {
        modalMeta.innerHTML =
          "<div><dt>文化背景</dt><dd>" + (work.dataset.origin || "") + "</dd></div>" +
          "<div><dt>艺术特色</dt><dd>" + (work.dataset.feature || "") + "</dd></div>";
      }

      modal.classList.add("is-open");
      document.body.style.overflow = "hidden";
      lastFocus = work;
      var closeBtn = modal.querySelector("[data-modal-close]");
      if (closeBtn) closeBtn.focus();
    }

    function close() {
      modal.classList.remove("is-open");
      document.body.style.overflow = "";
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    function move(step) {
      if (!visible.length) return;
      var currentId = modal.dataset.current;
      var base = visible.findIndex(function (item) { return item.dataset.work === currentId; });
      var nextIndex = (base + step + visible.length) % visible.length;
      modal.dataset.current = visible[nextIndex].dataset.work;
      open(visible[nextIndex]);
    }

    works.forEach(function (work) {
      work.addEventListener("click", function () {
        modal.dataset.current = work.dataset.work;
        open(work);
      });
    });

    document.querySelectorAll("[data-art-index]").forEach(function (row) {
      row.addEventListener("click", function () {
        var id = row.dataset.artIndex;
        var target = works.find(function (item) { return item.dataset.work === id; });
        if (!target) return;
        modal.dataset.current = id;
        open(target);
      });
    });

    var closeBtn = modal.querySelector("[data-modal-close]");
    closeBtn && closeBtn.addEventListener("click", close);

    var prevBtn = modal.querySelector("[data-modal-prev]");
    var nextBtn = modal.querySelector("[data-modal-next]");
    prevBtn && prevBtn.addEventListener("click", function () { move(-1); });
    nextBtn && nextBtn.addEventListener("click", function () { move(1); });

    modal.addEventListener("click", function (event) {
      if (event.target === modal) close();
    });

    document.addEventListener("keydown", function (event) {
      if (!modal.classList.contains("is-open")) return;
      if (event.key === "Escape") close();
      if (event.key === "ArrowLeft") move(-1);
      if (event.key === "ArrowRight") move(1);
    });
  }

  /* ------------------------------------------------------------------
   * 13. 文化体验选择器
   * ------------------------------------------------------------------ */
  function initExperiencePicker() {
    var root = document.querySelector("[data-exp-picker]");
    if (!root) return;

    var items = Array.prototype.slice.call(root.querySelectorAll("[data-exp-item]"));
    var images = Array.prototype.slice.call(root.querySelectorAll("[data-exp-image]"));
    var tag = root.querySelector("[data-exp-tag]");
    var title = root.querySelector("[data-exp-title]");
    var text = root.querySelector("[data-exp-text]");
    var facts = root.querySelector("[data-exp-facts]");

    function select(item) {
      var key = item.dataset.expItem;
      items.forEach(function (el) {
        el.classList.toggle("is-active", el === item);
        el.setAttribute("aria-pressed", String(el === item));
      });
      images.forEach(function (img) {
        img.classList.toggle("is-active", img.dataset.expImage === key);
      });
      if (tag) tag.textContent = item.dataset.tag || "";
      if (title) title.textContent = item.dataset.title || "";
      if (text) text.textContent = item.dataset.text || "";
      if (facts) {
        facts.innerHTML =
          "<span>时长 <b>" + (item.dataset.duration || "") + "</b></span>" +
          "<span>参考费用 <b>" + (item.dataset.price || "") + "</b></span>" +
          "<span>难度 <b>" + (item.dataset.level || "") + "</b></span>";
      }
    }

    items.forEach(function (item) {
      item.addEventListener("click", function () { select(item); });
    });

    var initial = items.find(function (el) { return el.classList.contains("is-active"); }) || items[0];
    if (initial) select(initial);
  }

  /* ------------------------------------------------------------------
   * 14. 文化知识问答
   * ------------------------------------------------------------------ */
  function initQuiz() {
    var form = document.querySelector("[data-quiz]");
    if (!form) return;

    var questions = Array.prototype.slice.call(form.querySelectorAll("[data-quiz-q]"));
    // 得分面板位于表单外侧的 .exp-quiz__aside 中，需从整页查找
    var scoreEl = document.querySelector("[data-quiz-score]");
    var resultEl = form.querySelector("[data-quiz-result]");
    var resetBtn = form.querySelector("[data-quiz-reset]");
    var total = questions.length;
    var answered = 0;
    var correct = 0;

    questions.forEach(function (q) {
      var options = Array.prototype.slice.call(q.querySelectorAll("[data-opt]"));
      var feedback = q.querySelector(".quiz-q__feedback");
      var answer = q.dataset.answer;

      options.forEach(function (opt) {
        opt.addEventListener("click", function () {
          if (q.dataset.done === "true") return;
          q.dataset.done = "true";
          answered += 1;

          var picked = opt.dataset.opt;
          var isRight = picked === answer;

          options.forEach(function (item) {
            if (item.dataset.opt === answer) item.classList.add("is-correct");
          });

          if (isRight) {
            correct += 1;
            if (feedback) {
              feedback.textContent = "回答正确：" + (q.dataset.note || "");
              feedback.className = "quiz-q__feedback is-correct";
            }
          } else {
            opt.classList.add("is-wrong");
            if (feedback) {
              feedback.textContent = "再想想。正确答案是 " + answer.toUpperCase() + "：" + (q.dataset.note || "");
              feedback.className = "quiz-q__feedback is-wrong";
            }
          }

          if (scoreEl) scoreEl.textContent = correct + " / " + total;

          if (answered === total) {
            var level = correct >= total - 1 ? "巴蜀通" : correct >= Math.ceil(total / 2) ? "入门观众" : "初次到访";
            if (resultEl) resultEl.textContent = "答对 " + correct + " 题，授予称号：" + level;
          }
        });
      });
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        answered = 0;
        correct = 0;
        if (scoreEl) scoreEl.textContent = "0 / " + total;
        if (resultEl) resultEl.textContent = "";
        questions.forEach(function (q) {
          q.dataset.done = "false";
          q.querySelectorAll("[data-opt]").forEach(function (opt) {
            opt.classList.remove("is-correct", "is-wrong");
          });
          var feedback = q.querySelector(".quiz-q__feedback");
          if (feedback) {
            feedback.textContent = "";
            feedback.className = "quiz-q__feedback";
          }
        });
      });
    }

    if (scoreEl) scoreEl.textContent = "0 / " + total;
  }

  /* ------------------------------------------------------------------
   * 15. 地域文化标签页
   * ------------------------------------------------------------------ */
  function initRegionTabs() {
    var tabs = Array.prototype.slice.call(document.querySelectorAll("[data-region-tab]"));
    if (!tabs.length) return;

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        var key = tab.dataset.regionTab;
        tabs.forEach(function (item) {
          var active = item === tab;
          item.classList.toggle("is-active", active);
          item.setAttribute("aria-selected", String(active));
        });
        document.querySelectorAll("[data-region-panel]").forEach(function (panel) {
          panel.hidden = panel.dataset.regionPanel !== key;
        });
      });
    });
  }

  /* ------------------------------------------------------------------
   * 16. 预约表单校验
   * ------------------------------------------------------------------ */
  function initBooking() {
    var form = document.querySelector("[data-booking-form]");
    if (!form) return;

    var phone = form.querySelector('[name="phone"]');
    var guests = form.querySelector('[name="participants"]');
    var status = form.querySelector("[data-booking-status]");

    function setMessage(message, type) {
      if (!status) return;
      status.textContent = message;
      status.classList.toggle("is-success", type === "success");
      status.classList.toggle("is-error", type === "error");
      status.setAttribute("role", type === "error" ? "alert" : "status");
    }

    phone && phone.addEventListener("input", function () { phone.setCustomValidity(""); });
    guests && guests.addEventListener("input", function () { guests.setCustomValidity(""); });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      setMessage("", "");

      if (phone) {
        var validPhone = /^1[3-9]\d{9}$/.test(phone.value.trim());
        phone.setCustomValidity(validPhone ? "" : "请输入有效的11位中国大陆手机号。");
      }

      if (guests) {
        var count = Number(guests.value);
        guests.setCustomValidity(Number.isInteger(count) && count >= 1 ? "" : "参与人数必须为不小于1的整数。");
      }

      if (!form.reportValidity()) {
        setMessage("请检查必填项目、手机号格式与参与人数。", "error");
        return;
      }

      setMessage("信息校验通过。当前为静态演示页面，预约信息不会发送或保存到后台。", "success");
    });
  }

  /* ------------------------------------------------------------------
   * 17. 轻量视差
   * ------------------------------------------------------------------ */
  function initParallax() {
    var items = Array.prototype.slice.call(document.querySelectorAll("[data-parallax]"));
    if (!items.length || reduceMotion) return;

    var ticking = false;

    function update() {
      var vh = window.innerHeight;
      if (window.innerWidth < 900) {
        items.forEach(function (el) { el.style.transform = ""; });
        ticking = false;
        return;
      }
      items.forEach(function (el) {
        var speed = parseFloat(el.dataset.parallax) || 0.08;
        var rect = el.getBoundingClientRect();
        if (rect.bottom < -200 || rect.top > vh + 200) return;
        var offset = (rect.top + rect.height / 2 - vh / 2) * speed;
        el.style.transform = "translate3d(0," + offset.toFixed(2) + "px,0)";
      });
      ticking = false;
    }

    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }, { passive: true });

    window.addEventListener("resize", update);
    update();
  }

  /* ------------------------------------------------------------------
   * 18. 页面过渡
   * ------------------------------------------------------------------ */
  function initPageTransition() {
    if (reduceMotion) return;

    var veil = document.createElement("div");
    veil.className = "page-veil";
    veil.setAttribute("aria-hidden", "true");
    veil.innerHTML = '<div class="page-veil__panel"></div><div class="page-veil__panel"></div>';
    document.body.appendChild(veil);

    document.addEventListener("click", function (event) {
      var link = event.target.closest("a[href]");
      if (!link) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
      if (link.target === "_blank" || link.hasAttribute("download")) return;
      if (link.getAttribute("href").charAt(0) === "#") return;

      var url = new URL(link.href, window.location.href);
      if (url.protocol !== window.location.protocol || url.host !== window.location.host) return;
      if (url.pathname === window.location.pathname && !url.search) return;

      event.preventDefault();
      veil.classList.add("is-active");
      window.setTimeout(function () {
        window.location.href = url.href;
      }, 320);
    });
  }

  /* ------------------------------------------------------------------
   * 19. 网站演示影像
   * 约定路径：media/site-demo.mp4（已放入 3 分 08 秒演示短片：旁白 + 全程字幕，含选题、版式、
   * 页面结构、技术点与成果展示）。文件就绪时
   * 自动显示播放按钮并在原位播放；若文件缺失则回退为静态海报占位，不显示失效控件。
   * ------------------------------------------------------------------ */
  function initDemoVideo() {
    var screen = document.querySelector("[data-demo-screen]");
    if (!screen) return;

    var video = screen.querySelector("[data-demo-video]");
    var playBtn = screen.querySelector("[data-demo-play]");
    var standby = screen.querySelector("[data-demo-standby]");
    var status = document.querySelector("[data-demo-status]");
    var src = screen.getAttribute("data-demo-src");
    if (!video || !playBtn || !standby || !src) return;

    function setStatus(text, ready) {
      if (!status) return;
      status.textContent = text;
      status.classList.toggle("is-ready", !!ready);
    }

    function formatTime(seconds) {
      if (!isFinite(seconds) || seconds <= 0) return "";
      var m = Math.floor(seconds / 60);
      var s = Math.round(seconds % 60);
      if (s === 60) { m += 1; s = 0; }
      return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
    }

    function markReady() {
      standby.hidden = true;
      playBtn.hidden = false;
      var duration = formatTime(video.duration);
      setStatus(duration ? "演示视频已就绪 · " + duration : "演示视频已就绪", true);
    }

    function markStandby() {
      standby.hidden = false;
      playBtn.hidden = true;
      video.hidden = true;
      setStatus("预留位 · 待放入视频", false);
    }

    video.addEventListener("loadedmetadata", markReady);
    video.addEventListener("error", markStandby);
    video.addEventListener("ended", function () {
      playBtn.hidden = false;
      setStatus("放映结束 · 可重新播放", true);
    });

    playBtn.addEventListener("click", function () {
      video.hidden = false;
      video.setAttribute("tabindex", "0");
      playBtn.hidden = true;
      setStatus("正在放映 · 网站演示影像", true);
      var started = video.play();
      if (started && typeof started.catch === "function") {
        started.catch(function () {
          playBtn.hidden = false;
          setStatus("点击播放网站演示影像", true);
        });
      }
    });

    // 探测视频是否已放入：缺失时仅触发 error 事件，保留预留位状态，不影响页面其余功能
    video.src = src;
    video.load();
  }

  /* ------------------------------------------------------------------
   * 20. 年份与启动
   * ------------------------------------------------------------------ */
  function initYear() {
    var year = String(new Date().getFullYear());
    document.querySelectorAll("[data-current-year]").forEach(function (el) {
      el.textContent = year;
    });
  }

  function boot() {
    renderHeader();
    renderFooter();
    initMenu();
    markCurrentPage();
    initScrollState();
    initAnchors();
    initBackToTop();
    initReveal();
    initSplitTitles();
    initHeroCarousel();
    initSaga();
    initMap();
    initLightbox();
    initArtGallery();
    initExperiencePicker();
    initQuiz();
    initRegionTabs();
    initBooking();
    initParallax();
    initPageTransition();
    initDemoVideo();
    initYear();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
