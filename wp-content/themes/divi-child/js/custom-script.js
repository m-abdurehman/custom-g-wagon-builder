document.addEventListener("DOMContentLoaded", function () {
  (() => {
    let tabHomeTitles = document.querySelectorAll(".tab-title");
    if (!tabHomeTitles) {
      return false;
    }

    let tabHomeContents = document.querySelectorAll(".tab-main-content");
    let tabHomeLink = document.querySelector(
      ".home-tabs-block .main-tabs-link"
    );
    let tabHomeSubtitle = document.querySelector(
      ".home-tabs-block .tabs-subtitle-block"
    );

    tabHomeTitles.forEach((title, i) => {
      title.addEventListener("click", () => {
        tabHomeTitles.forEach((allTitle) => {
          allTitle.classList.remove("active-tab-title");
        });
        title.classList.add("active-tab-title");
        let tabNumber = title.dataset.tab;
        tabHomeContents.forEach((content) => {
          let tabContentNum = content.dataset.tab;
          if (tabContentNum === tabNumber) {
            content.classList.add("active-tab-content");
          } else {
            content.classList.remove("active-tab-content");
          }
        });
        if (i == 0) {
          tabHomeLink.textContent = "View All For Sale";
          tabHomeSubtitle.textContent = tabHomeSubtitle.dataset.sale;
        } else if (i == 1) {
          tabHomeLink.textContent = "View All Past Builds";
          tabHomeSubtitle.textContent = tabHomeSubtitle.dataset.past;
        }
      });
    });
  })();
  // (() => {
  //  let contactForm = document.querySelector("#email_updates");
  //  if (contactForm) {
  // let contactFormHidden = document.querySelector("#Email_Opt_Out");

  // if (contactForm.checked) {
  //   contactFormHidden.checked = false;
  //  } else {
  //  contactFormHidden.checked = true;
  //  }

  // contactForm.addEventListener("change", function () {
  //  if (contactForm.checked) {
  //    contactFormHidden.checked = false;
  //   } else {
  //     contactFormHidden.checked = true;
  //   }
  //  });
  // }
  //})();

  (() => {
    let contactForm = document.querySelectorAll("#email_updates");
    if (contactForm) {
      contactForm.forEach((el) => {
        let parentBlock = el.closest("form");

        let contactFormHidden = parentBlock.querySelector("#Email_Opt_Out");

        if (el.checked) {
          contactFormHidden.checked = false;
        } else {
          contactFormHidden.checked = true;
        }

        el.addEventListener("change", function () {
          if (el.checked) {
            contactFormHidden.checked = false;
          } else {
            contactFormHidden.checked = true;
          }
        });
      });
    }
  })();

  //(() => {
  //  let contactFormBuildURl = document.querySelector(
  //    ".block-global-zoho-form #crmWebToEntityForm input[name='returnURL']"
  //  );
//
  //  if (contactFormBuildURl) {
  //    contactFormBuildURl.value = window.location.href + "/?status=success";
//
  //    let contactFormBuildURlReturn = document.querySelector(
  //      ".block-global-zoho-form #crmWebToEntityForm input[name='LEADCF45']"
  //    );
  //    contactFormBuildURlReturn.value = window.location.href;
  //  }
 // })();

  (() => {
    //         var forms = document.querySelectorAll('form[action*="crm.zoho.com"]');
    //         if (!forms) {
    //             return false
    //         }
    //         forms.forEach(function (form) {
    //             var hiddenField = document.createElement('input');
    //             hiddenField.style.display = 'none';
    //             hiddenField.name = 'LEADCF46';
    //             hiddenField.setAttribute('type', 'text');
    //             hiddenField.setAttribute('maxlength', '100');
    // 			hiddenField.setAttribute('id', 'LEADCF46');
    //             hiddenField.value = '';
    //             form.appendChild(hiddenField);
    //             form.addEventListener('submit', function (event) {
    //                 var hiddenFieldValue= form.querySelector('[name="LEADCF46"]').getAttribute("value");
    //                 var hiddenFieldContent = form.querySelector('[name="LEADCF46"]').value;
    //                 var firstName = form.querySelector('[name="First Name"]');
    //                 var lastName = form.querySelector('[name="Last Name"]');
    // 				if(firstName && lastName && firstName.value == lastName.value){
    //     				event.preventDefault();
    //                 }
    //                 if (hiddenFieldContent.length > 0 || hiddenFieldValue.length > 0) {
    //                     event.preventDefault();
    // 				}
    //             });
    //         });
  })();

  (() => {
    let readMoreBtns = document.querySelectorAll(".vert-slide-read-more");
    if (!readMoreBtns) {
      return false;
    }
    readMoreBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        let parentBlock = btn.closest(".vert-slider-content-block");

        parentBlock
          .querySelector(".vert-short-slide-text")
          .classList.toggle("show-text");
        parentBlock
          .querySelector(".vert-full-slide-text")
          .classList.toggle("show-text");

        parentBlock.classList.toggle("active-block");

        if (parentBlock.classList.contains("active-block")) {
          btn.textContent = "Read Less";
        } else {
          btn.textContent = "Read More";
        }
      });
    });

    let sliderVideos = document.querySelectorAll(
      ".vert-single-slide-block video"
    );
    sliderVideos.forEach((video) => {
      video.controls = false;
    });
  })();

  // Success Send Message

  (() => {
    let successMessageBg = document.querySelector(".new-cust-success-bg");

    if (!successMessageBg) {
      return false;
    }
    let successMessage = document.querySelector(".new-cust-success");
    let successMessageCloseBtn = document.querySelector(
      ".new-cust-success .close-thx-pop-up"
    );

    // console.log()
    setTimeout(() => {
      successMessageBg.classList.add("active-block");
    }, 500);
    setTimeout(() => {
      successMessageBg.classList.remove("active-block");
    }, 15000);

    successMessageCloseBtn.addEventListener("click", () => {
      successMessageBg.classList.remove("active-block");
    });

    document.addEventListener("click", (event) => {
      if (
        !successMessage.contains(event.target) &&
        !successMessageCloseBtn.contains(event.target)
      ) {
        successMessageBg.classList.remove("active-block");
      }
    });
  })();

  (() => {
    let page = 2;
    let isLoading = false;
    let loader = document.querySelector(".loader-build-img");

    if (!loader) {
      return false;
    }
    window.addEventListener("scroll", function () {
      let pastBuildsSection = document.querySelector(".past-builds");
      let footer = document.querySelector(".new-custom-footer-page");
      let loaderData = pastBuildsSection.dataset.loader;

      let triggerOffset =
        pastBuildsSection.offsetTop +
        pastBuildsSection.offsetHeight -
        footer.offsetHeight;

      if (window.pageYOffset >= triggerOffset - 350 && loaderData == "off") {
        pastBuildsSection.dataset.loader = "on";
        loadMorePosts(page);
        page++;
        loader.classList.add("active");
      }
    });
  })();
  (() => {
    let urlParams = decodeURIComponent(
      window.location.search.substring(1)
    ).split("&");

    if (!urlParams) {
      return false;
    }
    let headerForm = document.querySelector(".contact-form--window form");

    for (i = 0; i < urlParams.length; i++) {
      var item = urlParams[i];
      var keyValues = item.split("=");
      var key = keyValues[0];
      var value = keyValues[1];

      if (
        [
          "utm_source",
          "utm_medium",
          "utm_campaign",
          "utm_content",
          "utm_term",
        ].includes(key)
      ) {
        switch (key) {
          case "utm_source":
            // utm-sours
            let fieldSource = headerForm.querySelector(".utm-sours");
            fieldSource.value = value;
            break;
          case "utm_medium":
            // utm-medium
            let fieldMed = headerForm.querySelector(".utm-medium");
            fieldMed.value = value;
            break;
          case "utm_campaign":
            // utm-name
            let fieldCamp = headerForm.querySelector(".utm-name");
            fieldCamp.value = value;
            break;
          case "utm_content":
            // utm-content
            let fieldCont = headerForm.querySelector(".utm-content");
            fieldCont.value = value;
            break;
          case "utm_term":
            // utm-term
            let fieldTerm = headerForm.querySelector(".utm-term");
            fieldTerm.value = value;
            break;
        }
      }
    }
  })();

  (() => {
    let newCustomZohoForm = document.querySelector(".new-custom-form-zoho");

    if (!newCustomZohoForm) {
      return false;
    }

    let formBlockParent = document.querySelector(
      ".newform-contact-form--window .et_pb_code_inner"
    );

    formBlockParent.innerHTML = newCustomZohoForm.innerHTML;
  })();

  // Change position for mobile close menu
  (() => {
    let closeIcon = document.querySelector(".header-close-icon");

    if (!closeIcon) {
      return false;
    }

    let nav = setInterval(() => {
      let menuBlock = document.querySelector(".mobile_nav #mobile_menu");

      if (menuBlock) {
        clearInterval(nav);

        menuBlock.appendChild(closeIcon);

        let menuClose = document.querySelector(
          ".mobile_nav #mobile_menu .header-close-icon"
        );
        let menuCloseBtn = document.querySelector(
          ".mobile_nav .mobile_menu_bar.mobile_menu_bar_toggle"
        );
        let menuLi = document.querySelectorAll(".mobile_nav #mobile_menu li a");

        menuClose.addEventListener("click", () => {
          menuCloseBtn.click();
        });
        let menuBar = document.querySelector(".mobile_nav .mobile_menu_bar");
        let body = document.querySelector("body");

        menuBar.addEventListener("click", () => {
          if (body.classList.contains("overflow-hid")) {
            body.classList.remove("overflow-hid");
          } else {
            body.classList.add("overflow-hid");
          }
        });

        menuLi.forEach((link) => {
          link.addEventListener("click", (e) => {
            if (link.hasAttribute("href")) {
              //menuCloseBtn.click();
            }
          });
        });

        menuBlock.addEventListener("click", (event) => {
          if (event.target.matches('a[href*="#"]:not([href="#"])')) {
            body.classList.remove("overflow-hid");
            window.location = event.target.getAttribute("href");
          }
        });
      }
    }, 200);
  })();

  // Remove body class after close popup
  (() => {
    const contactPopup = document.querySelector(".contact-form--window");

    if (!contactPopup) {
      return false;
    }

    if (window.innerWidth > 550) {
      return false;
    }

    const html = document.querySelector("html");
    const body = document.querySelector("body");
    const header = document.querySelector("#main-header");

    function handleClassChange(mutationsList, observer) {
      for (let mutation of mutationsList) {
        if (
          mutation.type === "attributes" &&
          mutation.attributeName === "class"
        ) {
          const targetElement = mutation.target;
          if (targetElement.classList.contains("contact-form--window--open")) {
            //header.classList.add('z-index-zero');
            header.style.display = "none";
            lockScroll();
          } else {
            body.classList.remove("overflow-hid");
            body.classList.remove("modal-opened");
            //header.classList.remove('z-index-zero');
            header.style.display = "block";

            unlockScroll();
          }
        }
      }
    }

    const observer = new MutationObserver(handleClassChange);
    const config = { attributes: true, attributeFilter: ["class"] };
    observer.observe(contactPopup, config);
  })();
});

function lockScroll() {
  const scrollY = window.scrollY; // Get the current scroll position.
  document.body.style.position = "fixed";
  document.body.style.top = -scrollY + "px";
  document.body.style.width = "100%";
  document.body.style.overflow = "hidden";
}

function unlockScroll() {
  const scrollY = document.body.style.top;
  document.body.style.position = "";
  document.body.style.top = "";
  document.body.style.width = "";
  document.body.style.overflow = "";
  window.scrollTo(0, parseInt(scrollY || "0") * -1);
}

function loadMorePosts(page) {
  let loader = document.querySelector(".loader-build-img");

  let pastBuildsSection = document.querySelector(".past-builds");
  let offset = (page - 1) * 6;
  let pageId = pastBuildsSection.dataset.pageId;
  let data = new FormData();
  data.append("action", "archiveBuildsLoader");
  data.append("offset", offset);
  data.append("page-id", pageId);
  (async () => {
    let response = await fetch(custom_ajax.url, {
      method: "POST",
      body: data,
    });
    let result = await response.json();

    if (result !== null) {
      let parser = new DOMParser();
      let doc = parser.parseFromString(result.res, "text/html");
      let mainResult = doc.querySelectorAll(".new-build-block");
      if (mainResult && mainResult.length > 0) {
        mainResult.forEach((el) => {
          pastBuildsSection.appendChild(el);
        });
      }
      if (result.found) {
        pastBuildsSection.dataset.loader = "on";
      } else {
        pastBuildsSection.dataset.loader = "off";
      }
    } else {
      console.log("error");
    }
    loader.classList.remove("active");
  })();
}

$ = jQuery;
$(document).ready(function () {
  let sliderBlock = document.querySelector(".horizontal-slider-section");
  let lastStatus = 0;
  if (sliderBlock) {
    let titles = [];
    let sliderTitles = document.querySelectorAll(".js-vert-slide-title");
    sliderTitles.forEach((title) => {
      titles.push(title.textContent);
    });
    let teamSlider;
    console.log(titles);

    let vertSlider = new Swiper(
      ".horizontal-slider-section .swiper:not(.team-slider)",
      {
        direction: "vertical",
        mousewheel: true,
        slidesPerView: 1,
        allowTouchMove: true,
        scrollbar: {
          el: ".swiper-scrollbar",
          hide: false,
          draggable: true,
        },
        breakpoints: {
          // when window width is >= 640px
          1200: {
            allowTouchMove: false,
          },
        },
        pagination: {
          el: ".swiper-pagination-car",
          clickable: true,
          renderBullet: function (index, className) {
            return (
              '<div class="' +
              className +
              '"><span class="vert-slider-num-pagination">' +
              (index + 1) +
              "</span><span class='vert-slider-title-pagination'>" +
              titles[index] +
              "</span></div>"
            );
          },
        },
        on: {
          init: function () {
            let firstSlideVideo = this.slides[0].querySelector("video");
            if (firstSlideVideo) {
              firstSlideVideo.play().catch(function (error) {});
            }
          },
          slideChange: function () {
            let allVideos = this.$el[0].querySelectorAll("video");
            allVideos.forEach((video) => {
              video.pause();
              video.currentTime = 0;
            });

            let currentSlideIndex = this.activeIndex;
            let activeSlide = this.slides[currentSlideIndex];

            let videoOnSlide = activeSlide.querySelector("video");
            if (videoOnSlide) {
              videoOnSlide.play().catch(function (error) {});
            }
          },
          slideChangeTransitionEnd: function () {
            // check, if active slide has a class of 'vert-slide--team'
            if (
              this.slides[this.realIndex].classList.contains("vert-slide--team")
            ) {
              teamSlider =
                this.slides[this.realIndex].querySelector(".team-slider");

              setTimeout(() => {
                if (teamSlider && !teamSlider.swiper.autoplay.running) {
                  teamSlider.swiper.autoplay.start();
                }
              });
            } else {
              if (teamSlider && teamSlider.swiper.autoplay.running) {
                teamSlider.swiper.autoplay.stop();
              }
            }
          },
        },
      }
    );
    let nextSlideButton = document.querySelector(".jor-bottom-arrow");
    if (nextSlideButton) {
      nextSlideButton.addEventListener("click", function () {
        vertSlider.slideNext();
      });
    }

    if ($(window).width() < 960) {
      let vertFullSlideText = document.querySelector(".vert-full-slide-text");
      if (vertFullSlideText) {
        vertSlider.$el.on("touchstart", function (event) {
          let touchInsideVertFullSlideText = event.target.closest(
            ".vert-full-slide-text"
          );

          if (touchInsideVertFullSlideText) {
            vertSlider.allowTouchMove = false;
          } else {
            // В противном случае разрешаем скролл
            vertSlider.allowTouchMove = true;
          }
        });
      }
    } else {
      if (
        vertSlider.$el.closest(".horizontal-slider-section--vertical").length
      ) {
        vertSlider.$el
          .find(".vert-slider-content-block")
          .on("mouseleave", function (event) {
            let touchInsideVertFullSlideText = event.target.closest(
              ".vert-slider-content-block.active-block"
            );

            if (
              touchInsideVertFullSlideText &&
              touchInsideVertFullSlideText.scrollHeight >
                touchInsideVertFullSlideText.clientHeight
            ) {
              vertSlider.mousewheel.enable();
            }
          })
          .on("mouseover", function (event) {
            let touchInsideVertFullSlideText = event.target.closest(
              ".vert-slider-content-block.active-block"
            );

            if (
              touchInsideVertFullSlideText &&
              touchInsideVertFullSlideText.scrollHeight >
                touchInsideVertFullSlideText.clientHeight
            ) {
              vertSlider.mousewheel.disable();
            } else {
              vertSlider.mousewheel.enable();
            }
          });

        vertSlider.$el
          .find(".vert-slider-content-block")
          .on("click", ".vert-slide-read-more", function (event) {
            let touchInsideVertFullSlideText = event.target.closest(
              ".vert-slider-content-block.active-block"
            );

            if (
              touchInsideVertFullSlideText &&
              touchInsideVertFullSlideText.scrollHeight >
                touchInsideVertFullSlideText.clientHeight
            ) {
              vertSlider.mousewheel.disable();
            } else {
              vertSlider.mousewheel.enable();
            }
          });
      }
    }

    const teamSliderElem = document.querySelector(".team-slider");
    let sliderTimeoutAutoplay;

    if (teamSliderElem) {
      const teamSlider = new Swiper(teamSliderElem, {
        direction: "horizontal",
        slidesPerView: "auto",
        spaceBetween: 30,
        freeMode: true,
        speed: 2000,
        loop: true,
        lazy: true,
        momentum: false,
        autoplay: {
          delay: 0,
          pauseOnMouseEnter: false,
          disableOnInteraction: false,
        },
        on: {
          init: function () {
            this.autoplay.stop();
          },
          tap: function () {
            this.autoplay.stop();
            clearTimeout(sliderTimeoutAutoplay);
          },
          touchStart: function () {
            this.autoplay.stop();
            clearTimeout(sliderTimeoutAutoplay);
          },
          touchMove: function () {
            this.autoplay.stop();
            clearTimeout(sliderTimeoutAutoplay);
          },
          touchEnd: function () {
            this.autoplay.stop();

            sliderTimeoutAutoplay = setTimeout(() => {
              this.autoplay.start();
            }, 15000);
          },
        },
      });
    }
  }

  var windowWidth = $(window).width();
  if (windowWidth < 990) {
    $(".tab-main-content").addClass("swiper");
    let sliderBlockFeatured = new Swiper(
      ".tab-main-content.featured-cars.swiper",
      {
        slidesPerView: 1,
        spaceBetween: 16,
        pagination: {
          clickable: true,
          el: ".swiper-pagination-1",
        },
        loop: false,
        breakpoints: {
          680: {
            slidesPerView: 2,
            spaceBetween: 16,
          },
          990: {
            slidesPerView: 2,
            spaceBetween: 20,
          },
        },
      }
    );
    let sliderBlockSale = new Swiper(".tab-main-content.sale-cars.swiper", {
      slidesPerView: 1,
      spaceBetween: 16,
      pagination: {
        clickable: true,
        el: ".swiper-pagination-0",
      },
      loop: false,
      breakpoints: {
        680: {
          slidesPerView: 2,
          spaceBetween: 16,
        },
        990: {
          slidesPerView: 2,
          spaceBetween: 20,
        },
      },
    });
  }

  document
    .getElementById("scrollButton")
    .addEventListener("click", function () {
      let section2 = document.getElementById("section2");
      let offset = section2.getBoundingClientRect().top;
      window.scrollBy({
        top: offset - 64,
        behavior: "smooth",
      });
    });
});


(() => {
  // =========================
  // Config
  // =========================
  const jsonUrl = custom_ajax.theme_url + '/js/country-codes.json';

  // runtime map: dial -> national length
  let NATIONAL_LEN = Object.create(null);
  let NATIONAL_LEN_READY = false;

  // =========================
  // Helpers
  // =========================
  const digitsOnly = (v) => (v || '').replace(/\D+/g, '');

  // "+1-809" / "+44-1534" / "+358-18" => "1" / "44" / "358"
  function normalizeDialFromPhoneValue(phoneVal) {
    const s = String(phoneVal || '').trim();
    // take part after "+" until first non-digit (or "-")
    const m = s.match(/^\+(\d+)/);
    return m ? m[1] : '';
  }

  async function loadNationalLengths() {
    if (!jsonUrl) return;

    try {
      const res = await fetch(jsonUrl, { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const arr = await res.json();
      const map = Object.create(null);

      if (Array.isArray(arr)) {
        arr.forEach((item) => {
          const len = Number(item?.phoneLength);
          const phones = item?.phone;

          if (!Number.isFinite(len) || len <= 0) return;
          if (!Array.isArray(phones) || !phones.length) return;

          phones.forEach((p) => {
            const dial = normalizeDialFromPhoneValue(p);
            if (!dial) return;

           
            if (!map[dial] || map[dial] < len) {
              map[dial] = len;
            }
          });
        });
      }

      NATIONAL_LEN = map;
      NATIONAL_LEN_READY = true;

      initAll(true);
    } catch (e) {
      NATIONAL_LEN_READY = false;
    }
  }

  // Parse "+<dial> " prefix from HubSpot-controlled input value
  function parsePrefixAndDial(value) {
    const v = value || '';
    const m = v.match(/^\s*\+(\d+)\s*/); // "+380 " / "+1 "
    if (!m) return { dial: '', prefixText: '', restText: v };
    return { dial: m[1], prefixText: m[0], restText: v.slice(m[0].length) };
  }

  function maxNationalLen(dial) {
    return NATIONAL_LEN[dial] ?? 15;
  }

  // Mask only national digits (everything after +dial prefix)
  function maskNational(dial, n) {
    if (!n) return '';

    // UA: XXX XXX XXX
    if (dial === '380') {
      const d = n.slice(0, 9);
      if (d.length <= 3) return d;
      if (d.length <= 6) return `${d.slice(0, 3)} ${d.slice(3, 6)}`;
      return `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6, 9)}`;
    }

    // US/CA: (XXX) XXX-XXXX
    if (dial === '1') {
      const d = n.slice(0, 10);
      if (d.length <= 3) return d;
      if (d.length <= 6) return `(${d.slice(0, 3)}) ${d.slice(3, 6)}`;
      return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6, 10)}`;
    }

    // default grouping by 3
    return n.slice(0, 15).replace(/(\d{3})(?=\d)/g, '$1 ').trim();
  }

  // --- Caret helpers (keep cursor position when mask rewrites value) ---
  function getDigitsIndexFromCaret(str, caretPos) {
    const left = (str || '').slice(0, Math.max(0, caretPos || 0));
    return (left.match(/\d/g) || []).length;
  }

  function getCaretFromDigitsIndex(str, digitsIndex) {
    if (!digitsIndex) return 0;
    let count = 0;
    for (let i = 0; i < str.length; i++) {
      if (/\d/.test(str[i])) count++;
      if (count >= digitsIndex) return i + 1;
    }
    return str.length;
  }

  function setCaret(inp, pos) {
    try {
      inp.setSelectionRange(pos, pos);
    } catch (_) {}
  }

  // =========================
  // Main
  // =========================
  function attachToForm(formEl) {
    if (!formEl) return;

    // HubSpot forms
    const phoneInp = formEl.querySelector('input[id^="phone-"]');
    if (!phoneInp) return;

    // Ensure this is the intl-phone field group
    if (!phoneInp.closest('.hs-fieldtype-intl-phone')) return;

    // allow re-init force (after JSON loaded)
    const already = formEl.dataset.hsPhoneMaskAttached === '1';
    if (already) {
      const forceApply = formEl._hsPhoneApplyAfterHS;
      if (typeof forceApply === 'function') forceApply();
      return;
    }

    formEl.dataset.hsPhoneMaskAttached = '1';

    const getHidden = () => formEl.querySelector('input[name="phone"][type="hidden"]');
    const phoneExt = formEl.querySelector('select[id^="phone_ext-"]');

    const apply = () => {
      const parsed = parsePrefixAndDial(phoneInp.value);

      // HubSpot hasn't inserted "+dial" yet
      if (!parsed.dial || !parsed.prefixText) return;

      const maxLen = maxNationalLen(parsed.dial);

      // Save caret relative to digit count
      const caretPos = phoneInp.selectionStart ?? phoneInp.value.length;
      const digitsIndex = getDigitsIndexFromCaret(phoneInp.value, caretPos);

      // National digits = digits after prefix
      const national = digitsOnly(parsed.restText).slice(0, maxLen);

      // Visible formatted value (prefix from HubSpot + our national mask)
      const nextVisible = parsed.prefixText + maskNational(parsed.dial, national);

      if (phoneInp.value !== nextVisible) {
        phoneInp.value = nextVisible;

        // Restore caret based on digits index in the NEW string
        const nextCaret = getCaretFromDigitsIndex(phoneInp.value, digitsIndex);
        setCaret(phoneInp, nextCaret);
      }

      // Hidden phone must be +<dial><digits> (no spaces/brackets)
      const hidden = getHidden();
      if (hidden) hidden.value = `+${parsed.dial}${national}`;
    };

    // HubSpot may update value after input -> run again at end of tick
    const applyAfterHS = () => {
      apply();
      setTimeout(apply, 0);
    };

    formEl._hsPhoneApplyAfterHS = applyAfterHS;

    // ✅ Block inserting new digits when max length is reached
    phoneInp.addEventListener(
        'beforeinput',
        (e) => {
          const t = e.inputType || '';
          if (t.startsWith('delete')) return;

          const data = e.data ?? '';
          if (!/^\d+$/.test(data)) return;

          const parsed = parsePrefixAndDial(phoneInp.value);
          if (!parsed.dial || !parsed.prefixText) return;

          const maxLen = maxNationalLen(parsed.dial);

          const currentNationalLen = digitsOnly(parsed.restText).length;

          // allow replacement when user selects part of value
          const s = phoneInp.selectionStart ?? 0;
          const ePos = phoneInp.selectionEnd ?? 0;
          const hasSelection = ePos > s;
          if (hasSelection) return;

          if (currentNationalLen >= maxLen) {
            e.preventDefault();
          }
        },
        true
    );

    // Live mask while typing
    phoneInp.addEventListener('input', applyAfterHS, true);
    phoneInp.addEventListener('paste', () => setTimeout(applyAfterHS, 0), true);
    phoneInp.addEventListener('focus', () => setTimeout(applyAfterHS, 0), true);
    if (phoneExt) phoneExt.addEventListener('change', applyAfterHS, true);

    // Final guarantee before submit
    formEl.addEventListener(
        'submit',
        () => {
          const parsed = parsePrefixAndDial(phoneInp.value);
          if (!parsed.dial) return;

          const maxLen = maxNationalLen(parsed.dial);
          const national = digitsOnly(parsed.restText).slice(0, maxLen);

          const hidden = getHidden();
          if (hidden) hidden.value = `+${parsed.dial}${national}`;
        },
        true
    );

    // init
    applyAfterHS();
  }

  function initAll(force = false) {
    document.querySelectorAll('form.hs-form').forEach((form) => {
      attachToForm(form);
    });
  }

  // Observe dynamic insertion (popups, modals)
  const obs = new MutationObserver(() => initAll(false));
  obs.observe(document.documentElement, { childList: true, subtree: true });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => initAll(false));
  } else {
    initAll(false);
  }

  // Load JSON (dial -> phoneLength) and re-apply masks when ready
  loadNationalLengths();
})();