
var mainBuilderSliderThumb;
var mainBuilderSlider;

var allAnglesSet
var allDetailsSet
var allCacheImages
var showGeneratedImage = true;
var currentSlide = 0;

var mainSliderNode = false;
var mainSliderNodeSlides = false;
var activeSlide = 0;
var arrowPrev = false;
var arrowNext = false;

var autoplayInterval = false;

var stepFlag = false;
var transmissionTypeGlob = false;
let transmissionDet = document.querySelectorAll('.detail-item-block[data-detail-category="Transmission"]')
transmissionDet.forEach((det)=>{
    if (det.classList.contains('active')){
        let nameElDet = det.dataset.detailName;
        const selected = nameElDet.trim().toLowerCase();
        transmissionTypeGlob = selected.includes('manual') ? 'manual' : 'auto';
    }
});
function detectMobileSwipesOnSlider() {
    const swipeElement = document.querySelector('.builder-slider-block .main-slider'); // Change to your div's ID
    let startX = 0, startY = 0, distX = 0, distY = 0;
    const threshold = 50; // Minimum distance in pixels to count as a swipe
    const restraint = 200; // Max vertical movement allowed
    const allowedTime = 900; // Max time for swipe in ms
    let startTime = 0;

    swipeElement.addEventListener("touchstart", function (e) {
        let touch = e.changedTouches[0];
        startX = touch.pageX;
        startY = touch.pageY;
        startTime = new Date().getTime();
    }, { passive: true });

    swipeElement.addEventListener("touchend", function (e) {
        let touch = e.changedTouches[0];
        distX = touch.pageX - startX;
        distY = touch.pageY - startY;
        let elapsedTime = new Date().getTime() - startTime;

        if (elapsedTime <= allowedTime) { // Check swipe duration
            if (Math.abs(distX) >= threshold && Math.abs(distY) <= restraint) { // Check swipe distance
                if (distX > 0) {
                    arrowPrev.click();
                    // Call your function for right swipe
                } else {
                    arrowNext.click();
                    // Call your function for left swipe
                }
            }
        }
    }, { passive: true });
}
function startAutoPlay() {
    autoplayInterval = setInterval(() => {
        let nextSlide = activeSlide == mainSliderNodeSlides.length-1 ? 0 : activeSlide+1;
        slideToSlider(nextSlide);
    }, 10000);
}

function stopAutoPlay() {
    clearInterval(autoplayInterval);
}

function sliderArrowsInit() {
    arrowPrev = document.querySelector('.swiper-button-prev');
    arrowNext = document.querySelector('.swiper-button-next');
    arrowPrev.addEventListener('click', e => {
        e.preventDefault();
        if(activeSlide >= 1) {
            slideToSlider(activeSlide-1);
        }else {
            slideToSlider(mainSliderNodeSlides.length-1);
        }
    });
    arrowNext.addEventListener('click', e => {
        e.preventDefault();
        if(activeSlide < mainSliderNodeSlides.length-1) {
            slideToSlider(activeSlide+1);
        }else {
            slideToSlider(0);
        }
    });
}

function getThumbSlideIndexByRealIndex(realIndex) {
    if (!window.mainBuilderSliderThumb) return realIndex;
    const sw = window.mainBuilderSliderThumb;
    // ищем ближайший клон с нужным realIndex
    for (let i = 0; i < sw.slides.length; i++) {
        const s = sw.slides[i];
        const r = Number(s.getAttribute('data-swiper-slide-index'));
        if (r === realIndex) return i;
    }
    // fallback: если почему-то не нашли — по прямому индексу
    return realIndex;
}

// твой код — слегка дополнили синхронизацией превью
function slideToSlider(index) {
    if (index !== activeSlide) {
        if (index >= 0 && index <= mainSliderNodeSlides.length - 1) {
            // выключаем прошлый, включаем текущий
            mainSliderNodeSlides[activeSlide].style.display = 'none';
            activeSlide = index;
            mainSliderNodeSlides[index].style.display = 'flex';

            // синхронизируем превью: крутим к ближайшему клону с тем же realIndex
            // if (window.mainBuilderSliderThumb) {
            //     const targetThumbIdx = getThumbSlideIndexByRealIndex(activeSlide);
            //     // 0ms – мгновенно, чтобы не спорило с твоими анимациями
            //     window.mainBuilderSliderThumb.slideTo(targetThumbIdx, 0, false);
            // }
        }
    }
}
const initSliders = () => {
    if (document.querySelector('.builder-slider-block .thumb-slides')) {
        const REAL_SLIDES_COUNT = 10;
        const THUMB_SEL = '.builder-slider-block .thumb-slides';
        if (!document.querySelector(THUMB_SEL)) return;

        // Экземпляр доступен глобально при необходимости
        window.mainBuilderSliderThumb = window.mainBuilderSliderThumb || null;

        // ——— Утилиты для "неснимаемого" автоплея ———
        const scheduleStart = (sw, repeats = 6, delay = 0) => {
            // Несколько запусков подряд, чтобы перебить любое внутреннее "стоп"
            const kick = () => {
                if (!sw || sw.destroyed) return;
                if (sw.autoplay && !sw.autoplay.running) sw.autoplay.start();
            };
            // мгновенно + несколько раз с небольшим интервалом
            for (let i = 0; i < repeats; i++) {
                setTimeout(kick, delay + i * 120);
                requestAnimationFrame(kick);
            }
        };

        function initThumbs() {
            if (window.mainBuilderSliderThumb?.destroy) {
                window.mainBuilderSliderThumb.destroy(true, true);
                window.mainBuilderSliderThumb = null;
            }

            const sw = window.mainBuilderSliderThumb = new Swiper(THUMB_SEL, {
                // Базовые
                slidesPerView: 7,
                spaceBetween: 0,
                loop: true,
                loopedSlides: REAL_SLIDES_COUNT,
                loopAdditionalSlides: REAL_SLIDES_COUNT * 2, // сглаживает стык
                normalizeSlideIndex: true,

                // Непрерывная «маркиза»
                speed: 5000,
                autoplay: {
                    delay: 0,                    // вместо 0 — стабильнее
                    disableOnInteraction: false, // не стопать
                    pauseOnMouseEnter: false,
                    stopOnLastSlide: false,
                    waitForTransition: false
                },

                // Запрет перетягивания, но клики оставить
                allowTouchMove: false,
                simulateTouch: false,
                grabCursor: false,
                freeMode: false,
                resistanceRatio: 0,
                followFinger: false,

                // Разрешаем клики даже во время анимации
                preventClicks: false,
                preventClicksPropagation: false,

                slideToClickedSlide: false, // клики обрабатываем сами

                on: {
                    init(sw) {
                        if (sw.autoplay && !sw.autoplay.running) sw.autoplay.start();

                        // Нативный клик по миниатюре → переключаем главный слайдер
                        const root = sw.el;
                        root.addEventListener('click', (e) => {
                            const slideEl = e.target.closest('.swiper-slide');
                            if (!slideEl || !root.contains(slideEl)) return;

                            const realIndex = Number(slideEl.getAttribute('data-swiper-slide-index'));
                            if (!Number.isFinite(realIndex)) return;

                            if (typeof window.slideToSlider === 'function') {
                                window.slideToSlider(realIndex);
                            }
                        }, { passive: true });
                    },
                    resize(sw) {
                        sw.updateSize();
                        sw.updateSlides();
                        sw.update();
                    }
                }
            });

            // Если вкладка вернулась — убедимся, что autoplay запущен
            document.addEventListener('visibilitychange', () => {
                if (document.visibilityState === 'visible' && sw?.autoplay && !sw.autoplay.running) {
                    sw.autoplay.start();
                }
            }, { passive: true });
        }

        initThumbs();
        // Полный ре-инит на ресайз, чтобы не залипало
        window.addEventListener('resize', initThumbs);
    }

    sliderArrowsInit();
    mainSliderNode = document.querySelector('.builder-slider-block .main-slider');
    mainSliderNodeSlides = Array.from(mainSliderNode.querySelectorAll('.swiper-slide'));
    activeSlide = 0;
    mainSliderNodeSlides.map((el, index) => {
        el.style.transition = 'all .3s';
        if(index == 0) {
            el.style.display = 'flex';
        } else {
            el.style.display = 'none';
        }
    });
    detectMobileSwipesOnSlider();
    // arrowPrev.style.opacity = activeSlide == 0 ? '0.5' : '1';
    // arrowPrev.style.cursor = activeSlide == 0 ? 'default' : 'pointer';

    document.querySelectorAll(".builder-slider-block .thumb-slides .swiper-slide").forEach((thumb, index) => {
        thumb.addEventListener("click", function () {
            slideToSlider(index);
        });
    });

    allAnglesSet = JSON.parse(allAnglesSetData)
    allDetailsSet = JSON.parse(allDetailsSetData)
}



document.onreadystatechange = () => {
    if (document.readyState === "complete") {
        allCacheImages = JSON.parse(allCacheImagesData)
        setTimeout(() => {
        }, 8000);
    }
};

async function preloadImages(images, batchSize = 10) {
    for (let i = 0; i < images.length; i += batchSize) {
        const batch = images.slice(i, i + batchSize)

        await Promise.all(batch.map(url => {
            return new Promise((resolve, reject) => {
                const img = new Image()
                img.onload = resolve
                img.onerror = reject
                img.src = url
            })
        }))
    }
}

// init lazy-load images
document.addEventListener('DOMContentLoaded', e => {

    initSliders();
    setTimeout(() => {
        const lazyImages = document.querySelectorAll('img[src-lazy]');
        // Extract the src-lazy values into an array
        const srcLazyArray = Array.from(lazyImages).map(img => img.getAttribute('src-lazy'));
        // Create a unique array using a Set
        const uniqueSrcLazyArray = [...new Set(srcLazyArray)];

        let imagesLeft = uniqueSrcLazyArray.length;

        //showGeneratedImage
        uniqueSrcLazyArray.forEach(img => {
            if (img && 1 == 1) {
                // Create a new Image object
                const tempImg = new Image();

                // Set the source of the temp image
                tempImg.src = img;

                // When the temp image is loaded
                tempImg.onload = () => {

                    Array.from(document.querySelectorAll('img[src-lazy="'+img+'"]')).map(imgEl => {
                        imgEl.setAttribute('src', img);
                        imgEl.removeAttribute('src-lazy');
                        imagesLeft--;
                    });
                };

                // Optional: Handle the error case
                tempImg.onerror = () => {
                    console.error(`Failed to load image: ${wrongSrc}`);
                };
            }
        });
    }, 200);

    let loadedSlides = 0;
    let preloadedInterval = setInterval(() => {
        mainSliderNodeSlides.map(slide => {
            if(!slide.hasAttribute('loaded') && !slide.querySelector('.pre-installed-detail:not(.loaded)')) {

                slide.setAttribute('loaded', true);
                loadedSlides++;
                Array.from(slide.querySelectorAll('.pre-installed-detail')).map(detail => {
                    detail.style.transition = 'none';
                    detail.style.opacity = 1;
                    detail.classList.remove('pre-installed-detail');
                });
                Array.from(slide.querySelectorAll('.generated_img')).map(gen_img => {
                    gen_img.style.opacity = 0;
                    // gen_img.remove();
                });
            }
        });
        if(loadedSlides == mainSliderNodeSlides.length) {
            clearInterval(preloadedInterval);
            showGeneratedImage = false;
        }
    }, 100);
});

$(document).ready(function () {
    let builderPage = document.querySelector('.builder--main-container');
    if(!builderPage){
        return false;
    }

    // (()=>{
    //     let data = new FormData();
    //
    //     data.append('action', "getInteriorDetails");
    //
    //     (async () => {
    //         try {
    //             const response = await fetch(custom_ajax.url, {
    //                 method: 'POST',
    //                 body: data
    //             });
    //
    //             if (!response.ok) {
    //                 throw new Error(`Network Error: ${response.status}`);
    //             }
    //
    //             const result = await response.json();
    //
    //             if (result && result.allAnglesSet) {
    //                 Object.assign(allAnglesSet, result.allAnglesSet);
    //                 console.log('Detailes "Interior" added.');
    //             } else {
    //                 console.error('Get empty response');
    //             }
    //         } catch (error) {
    //             console.error('AJAX error "Interior":', error);
    //         }
    //     })();
    // })();


    // active default layers
    (()=>{
        const builderCheckItems = document.querySelectorAll('.scrollable-block .category-details .detail-item-block');
        if (!builderCheckItems){
            return false;
        }
        const mainSliderImages = document.querySelectorAll('.builder-slider-block .main-slider .swiper-slide');
        const thumbSliderImages = document.querySelectorAll('.builder-slider-block .thumb-slides .swiper-slide');

        const generatedImage = document.querySelectorAll('.generated_img');
        setBodyColor();


        builderCheckItems.forEach( (detail)=>{
            let angle1 = detail.dataset.angle1;
            let angle2 = detail.dataset.angle2;
            let angle3 = detail.dataset.angle3;
            let angle4 = detail.dataset.angle4;
            let angle5 = detail.dataset.angle5;
            let angle6 = detail.dataset.angle6;
            let angle7 = detail.dataset.angle7;
            let angle8 = detail.dataset.angle8;
            let angle9 = detail.dataset.angle9;
            let angle10 = detail.dataset.angle10;


            let zindex1 = detail.dataset.zindex1;
            let zindex2 = detail.dataset.zindex2;
            let zindex3 = detail.dataset.zindex3;
            let zindex4 = detail.dataset.zindex4;
            let zindex5 = detail.dataset.zindex5;
            let zindex6 = detail.dataset.zindex6;
            let zindex7 = detail.dataset.zindex7;
            let zindex8 = detail.dataset.zindex8;
            let zindex9 = detail.dataset.zindex9;
            let zindex10 = detail.dataset.zindex10;
            let positionArray = {
                'angle1': angle1,
                'angle2': angle2,
                'angle3': angle3,
                'angle4': angle4,
                'angle5': angle5,
                'angle6': angle6,
                'angle7': angle7,
                'angle8': angle8,
                'angle9': angle9,
                'angle10': angle10,
            }

            let zIndexArray = {
                'angle1': zindex1,
                'angle2': zindex2,
                'angle3': zindex3,
                'angle4': zindex4,
                'angle5': zindex5,
                'angle6': zindex6,
                'angle7': zindex7,
                'angle8': zindex8,
                'angle9': zindex9,
                'angle10': zindex10,
            }
            let angles_order = [1,7,6,5,4,3,2,8,9,10];
            if(detail.getAttribute('data-parent-category') == 'Exterior Color') {
                let scrollAngle = detail.getAttribute('data-scroll');
                let dataDetailId = detail.getAttribute('data-detail-id');
                const img = document.createElement('img');
                let srcAll = detail.getAttribute('data-angle' + angles_order[scrollAngle-1]);
                let src = srcAll.split(',,')[0];

                img.src = src;
                img.style.display = 'none';
                img.setAttribute('data-exterior-preview', 'true');
                img.setAttribute('data-detail-id', dataDetailId);
                img.style.opacity = 1;
                img.style.zIndex = detail.getAttribute('data-zindex' + angles_order[scrollAngle-1]);
                const targetSlide = document.querySelectorAll('.builder-slider-block .main-slider .swiper-slide')[scrollAngle-1];
                if(targetSlide.querySelector('img[src="' + src + '"], img[src-lazy="' + src + '"]')) {
                    targetSlide.querySelector('img[src="' + src + '"], img[src-lazy="' + src + '"]').classList.add('default-exterior-color');//();
                }
                targetSlide.appendChild(img);

            }

            detail.addEventListener('click', (event)=>{
                const categoryTrans = detail.dataset.detailCategory;

                const scrollSlide = detail.dataset.scroll;
                const disableScroll = detail.dataset.scrollDisable;
                let angles = {};

                const interchangeblesIDs = detail.dataset.interchangebleDetails;

                if (notEmpty(detail, event) == 'miss' || (interchangeblesIDs && detail.classList.contains('select-user') && event.isTrusted) || (detail.classList.contains('set-color') && detail.classList.contains('jerry-can-detail') && detail.classList.contains('select-user')) ){
                    return false
                }

                if(detail.hasAttribute('data-generated-angle1') && !detail.classList.contains('active') && showGeneratedImage)  {
                    for (let i = 1; i <= 10; i++) {
                        if(detail.getAttribute('data-generated-angle' + i)) {
                            angles[i] = detail.getAttribute('data-generated-angle' + i);
                        }
                    }
                    for (let i = 1; i <= 10; i++) {
                        Array.from(document.querySelectorAll('.swiper-slide.angle' + i + '-image .generated_img')).map((item) => {
                            item.setAttribute('src', angles[i]);
                        });
                    }
                }

                if(detail.classList.contains('default-body-color')){
                    let detailSlug = detail.dataset.defaultColor;
                    let parentBlock = detail.closest('.category-details')
                    let originDetail = parentBlock.querySelector('.detail-item-block[data-default-origin="' + detailSlug + '"]');
                    detail.classList.toggle('select-user');
                    if (!detail.classList.contains('active')){
                        originDetail.click();
                        detail.classList.toggle('active');
                        return false;
                    }else {
                        detail.classList.toggle('active');
                        originDetail.click();
                    }
                    return false;
                }
                if(detail.getAttribute('data-default-origin') == 'plate-cover' || detail.classList.contains('jerry-can-detail') || detail.classList.contains('jerry-black')) {
                } else {
                    interchangebleDetails(detail);
                }

                if (event.isTrusted){
                    toggleTransmissionStitchingByDetail(detail);
                    disableTransmissionByEngine(detail)

                }


                let currentPriceElement = document.querySelector('.builder-right-block .builder-current-price span>span');
                let currentPrice = parseFloat(currentPriceElement.innerHTML.replace(/,/g, '').replace('.', '.'));
                let detailPrice = parseFloat(detail.dataset.price);
                let totalPrice = 0;

                const detailName = detail.querySelector('.name').innerHTML;
                const categoryName = detail.dataset.detailCategory;
                const detailId = detail.dataset.detailId;
                const multiDetail = detail.dataset.multipost;

                let parentBlockWheel ='' ;
                let activeWheel ='' ;
                parentBlockWheel= detail.closest('.wheel-type-colors')
                if (parentBlockWheel){
                    activeWheel = parentBlockWheel.querySelector('.detail-item-block.active')
                }

                let parentBlockSelectCheck = detail.closest('.single-selection-block');

                if (!detail.classList.contains('active')){

                    if (parentBlockSelectCheck || interchangeblesIDs || parentBlockWheel){
                        createImage( detail.getAttribute('data-parent-category') == 'Exterior Color', detail, detailId,mainSliderImages, thumbSliderImages, multiDetail, categoryName, detailName, positionArray, parentBlockSelectCheck,interchangeblesIDs, parentBlockWheel)
                    }else {
                        createImage( detail.getAttribute('data-parent-category') == 'Exterior Color', detail, detailId,mainSliderImages, thumbSliderImages, multiDetail, categoryName, detailName, positionArray)
                    }

                    totalPrice = currentPrice + detailPrice;
                }else {
                    const parentTitle = detail.closest('.category-acc-content').querySelector('.category-acc-title').textContent.trim();
                    if (!parentBlockSelectCheck && !interchangeblesIDs && !parentBlockWheel || ifParent(parentTitle) || ifTitle(detail)){
                        if(detail.getAttribute('data-default-origin') == 'plate-cover' || detail.classList.contains('jerry-can-detail') || detail.classList.contains('jerry-black') || detail.getAttribute('data-parent-category') == "Roof Options") {

                        } else {
                            removeImage(detail, mainSliderImages, thumbSliderImages)
                        }
                    }
                    totalPrice = currentPrice - detailPrice;
                }


                let allPrice = document.querySelectorAll('.builder-current-price span>span');
                allPrice.forEach((el)=>{
                    el.innerHTML = totalPrice.toLocaleString('en-US', { minimumFractionDigits: 0 });
                });

                if (activeWheel){
                    activeWheel.click();
                }
                if (!detail.classList.contains('active')) {
                    disableOtherDetails(detail);
                }
                const parentBlock = detail.closest('.category-accordion');

                let defaultColor = detail.dataset.defaultOrigin;
                if (defaultColor){
                    let defaultDetail = parentBlock.querySelector('.detail-item-block.active.default-body-color[data-default-origin="' + defaultColor + '"]');

                    if (defaultDetail){
                        defaultDetail.click();
                    }
                }
                if (detail.classList.contains('active')) {
                    detail.classList.remove('select-user');
                } else {
                    if (!detail.classList.contains('default-det')) {
                        detail.classList.add('select-user');
                    } else {
                        detail.classList.remove('select-user');
                    }
                }
                if (detail.classList.contains('default-det')){
                    detail.classList.remove('default-det')
                }

                ABSUnselect(detail, event);
                if (!checkMultiCategory(detail, event)){
                    detail.classList.toggle('active');
                }

                if (event.isTrusted){
                    setBodyColor(detail);

                }

                const nextBtn = document.querySelector('.builder-btn-block .next-btn');
                let allDetails = parentBlock.querySelectorAll('.detail-item-block.active');
                if (allDetails.length > 0){
                    nextBtn.classList.remove('dis');
                }else {
                    if (!parentBlock.classList.contains('not-required')){
                        nextBtn.classList.add('dis');

                    }
                }

                if (event.isTrusted && !disableScroll){
                    slideToSlider(scrollSlide-1);
                }
            });

        });


        let images = Array.from(document.querySelectorAll('.thumb-slider-main img[data-detail-id]'));
        const ids = [...new Set(images.map(img => img.getAttribute('data-detail-id')))];
        ids.map(id => {
            document.body.style.setProperty('--exterior-color-opacity-' + id, 0);
        });
        // generate CSS
        const cssRules = ids.map(id => `img[data-detail-id="${id}"] { opacity: var(--exterior-color-opacity-${id}, 0) !important; }`).join("\n");

        // adding <style>
        const styleTag = document.createElement("style");
        styleTag.type = "text/css";
        styleTag.textContent = cssRules;

        // default active btn
        let accordionItems = document.querySelectorAll('.builder-right-block .category-accordion.active');

        if (accordionItems){

            accordionItems.forEach((acc)=>{
                let activeElement = acc.querySelector('.select-user');
                let defaultDetail = acc.querySelector('.default-det');

                if (activeElement || defaultDetail) {
                    const nextBtn = document.querySelector('.builder-btn-block .next-btn');
                    nextBtn.classList.remove('dis');
                }
            });
        }
    })();

    // change background
    (()=>{
        const builderChangeBg = document.querySelector('.builder-slider-block .change-bg img');
        if (!builderChangeBg){
            return false;
        }
        const mainSliderImages = document.querySelectorAll('.builder-slider-block .main-slider .swiper-slide');
        const thumbSliderImages = document.querySelectorAll('.builder-slider-block .thumb-slides .swiper-slide');
        const builderChangeBgBtn = document.querySelector('.builder-slider-block .change-bg');



        let angle1 = builderChangeBg.dataset.angle1;
        let angle2 = builderChangeBg.dataset.angle2;
        let angle3 = builderChangeBg.dataset.angle3;
        let angle4 = builderChangeBg.dataset.angle4;
        let angle5 = builderChangeBg.dataset.angle5;
        let angle6 = builderChangeBg.dataset.angle6;
        let angle7 = builderChangeBg.dataset.angle7;
        let angle8 = builderChangeBg.dataset.angle8;
        let angle9 = builderChangeBg.dataset.angle9;
        let angle10 = builderChangeBg.dataset.angle10;


        let positionArray = {
            'angle1': angle1,
            'angle2': angle2,
            'angle3': angle3,
            'angle4': angle4,
            'angle5': angle5,
            'angle6': angle6,
            'angle7': angle7,
            'angle8': angle8,
            'angle9': angle9,
            'angle10': angle10,
        }



        builderChangeBgBtn.addEventListener('click', ()=>{
            if (!builderChangeBgBtn.classList.contains('active')){
                createLayersImage(positionArray, mainSliderImages, thumbSliderImages)
            }else {
                removeImage(positionArray, mainSliderImages, thumbSliderImages)
            }
            builderChangeBgBtn.classList.toggle('active');

        });


    })();


    // Builder Details Accordions
    let accordionItems = document.querySelectorAll('.builder-right-block .category-accordion');

    accordionItems.forEach(item => {
        let title = item.querySelector('.category-acc-title');
        let content = item.querySelector('.category-acc-content');

        title.addEventListener('click', () => {
            item.classList.toggle('active');
            if (item.classList.contains('active')) {
                content.style.display = 'block';
            } else {
                content.style.display = 'none';
            }
        });
    });

    // Click Top Category

    (()=>{
        const topCategories = document.querySelectorAll('.builder-top-block .cat-list span');

        if (!topCategories){
            return false;
        }
        const categoryBlocks = document.querySelectorAll('.category-accordion');


        topCategories.forEach((cat)=>{
            cat.addEventListener('click', ()=>{
                const categoryText = cat.textContent.trim();

                let targetBlock ;
                categoryBlocks.forEach((block) => {
                    if (block.dataset.cat === categoryText) {
                        targetBlock = block;
                        block.classList.add('active');
                    } else {
                        block.classList.remove('active');
                    }
                });
                const nextBtn = document.querySelector('.next-btn');

                const activeBlock = document.querySelector('.builder-right-block .option-menu .category-accordion.active');
                const nextBlock = activeBlock.nextElementSibling;
                const catList = nextBtn.dataset.categoryList;
                let list = catList.split(',')

                if (list.includes(categoryText)) {

                    let imageBlocks = targetBlock.querySelectorAll('.detail-item-block');

                    const pageId = nextBtn.dataset.pageId;

                    let result = allDetailsSet[categoryText]

                    if (result && result.res) {
                        Object.keys(result.res).forEach((key) => {
                            const imageHtml = result.res[key]; // HTML-код изображения

                            imageBlocks.forEach((block) => {
                                const detailId = block.dataset.detailId;

                                const detailNameBlock = block.querySelector('.detail-content .name');
                                const name = detailNameBlock.textContent.trim();
                                const imagePlace = block.querySelector('.detail-image')

                                if (name && name+'_'+detailId === key && imageHtml && imagePlace) {
                                    imagePlace.innerHTML = imageHtml;
                                }
                            });
                        });

                        list = list.filter(categ => categ != categoryText.trim());
                        nextBtn.dataset.categoryList = list.join(',');
                    }
                }


                topCategories.forEach((allCat)=> {
                    allCat.classList.remove('active')
                });
                cat.classList.add('active')

                const submitBtn = document.querySelector('.submit-btn');
                const prevBtn = document.querySelector('.prev-btn');

                if (targetBlock && targetBlock.nextElementSibling && targetBlock.nextElementSibling.classList.contains('category-accordion')) {
                    nextBtn.style.display = 'block';
                    submitBtn.style.display = 'none';
                } else {
                    nextBtn.style.display = 'none';
                    submitBtn.style.display = 'block';
                }

                if (targetBlock && targetBlock.previousElementSibling !== null) {
                    prevBtn.classList.remove('dis');
                } else {
                    prevBtn.classList.add('dis');
                }

            })
        })

    })();

    // Mobile Top Category

    (()=>{
        const categoryTopMobile = document.querySelector('.top-list-btn');

        if (!categoryTopMobile){
            return false
        }
        const categoryTopPopUp = document.querySelector('.mob-top-list');
        const html = document.querySelector('html');
        const closePopup = document.querySelector('.close-top-cat');
        categoryTopMobile.addEventListener('click',()=>{
            categoryTopPopUp.classList.add('visible-popup')
            html.classList.add('load-popup')
        });
        closePopup.addEventListener('click',()=>{

            categoryTopPopUp.classList.remove('visible-popup')
            html.classList.remove('load-popup')

        });

    })();

    // Click Top Category on Mobile

    (()=>{
        const topCategoriesMob = document.querySelectorAll('.mob-top-list .top-cat-list span');

        if (!topCategoriesMob){
            return false;
        }
        const categoryBlocks = document.querySelectorAll('.category-accordion');
        const categoryTopPopUp = document.querySelector('.mob-top-list');
        const html = document.querySelector('html');

        topCategoriesMob.forEach((cat)=>{
            cat.addEventListener('click', ()=>{

                let targetBlock ;
                const categoryText = cat.textContent.trim();
                categoryBlocks.forEach((block) => {
                    if (block.dataset.cat === categoryText) {
                        targetBlock = block;
                        block.classList.add('active');
                    } else {
                        block.classList.remove('active');
                    }
                });

                const scrollSlide = cat.dataset.scroll;
                slideToSlider(scrollSlide-1);
                topCategoriesMob.forEach((allCat)=> {
                    allCat.classList.remove('active')
                });
                cat.classList.add('active')

                categoryTopPopUp.classList.remove('visible-popup');
                html.classList.remove('load-popup');


                const nextBtn = document.querySelector('.next-btn');
                const submitBtn = document.querySelector('.submit-btn');
                const prevBtn = document.querySelector('.prev-btn');


                if (targetBlock && targetBlock.nextElementSibling && targetBlock.nextElementSibling.classList.contains('category-accordion')) {
                    nextBtn.style.display = 'block';
                    submitBtn.style.display = 'none';
                } else {
                    nextBtn.style.display = 'none';
                    submitBtn.style.display = 'block';
                }

                if (targetBlock && targetBlock.previousElementSibling && targetBlock.previousElementSibling.classList.contains('category-accordion')) {
                    prevBtn.classList.remove('dis');
                } else {
                    prevBtn.classList.add('dis');
                }
            })
        })

    })();

    // Click Buttons
    (() => {
        const btns = document.querySelectorAll('.builder-btn-block button');
        if (!btns) {
            return false;
        }
        const nextBtns = document.querySelector('.builder-btn-block .next-btn');
        const topCategories = document.querySelectorAll('.builder-top-block .cat-list span');
        const btnBlock = document.querySelector('.builder-btn-block');


        btns.forEach((btn) => {
            btn.addEventListener('click', () => {
                const currentBlock = document.querySelector('.category-accordion.active');
                if (!currentBlock) return;
                const nextBtn = document.querySelector('.next-btn');

                if (btn.classList.contains('prev-btn') || btn.classList.contains('next-btn')) {
                    const allBlocks = document.querySelectorAll('.builder-right-block .option-menu .category-accordion');
                    const activeBlock = document.querySelector('.builder-right-block .option-menu .category-accordion.active');
                    const nextBlock = btn.classList.contains('next-btn') ? activeBlock.nextElementSibling : activeBlock.previousElementSibling;
                    const nextCategoryTitle = nextBlock.dataset.cat;
                    const catList = nextBtn.dataset.categoryList;
                    let list = catList.split(',')
                    if (list.includes(nextCategoryTitle)) {

                        let imageBlocks = nextBlock.querySelectorAll('.detail-item-block');
                        const pageId = nextBtn.dataset.pageId;

                        let result = allDetailsSet[nextCategoryTitle.trim()]

                        if (result && result.res) {
                            Object.keys(result.res).forEach((key) => {
                                const imageHtml = result.res[key];

                                imageBlocks.forEach((block) => {
                                    const detailId = block.dataset.detailId;
                                    const detailNameBlock = block.querySelector('.detail-content .name');
                                    const name = detailNameBlock.textContent.trim();
                                    const imagePlace = block.querySelector('.detail-image')

                                    if (name && name+'_'+detailId === key && imageHtml && imagePlace) {
                                        imagePlace.innerHTML = imageHtml;
                                    }
                                });
                            });
                            list = list.filter(cat => cat != nextCategoryTitle.trim());
                            nextBtn.dataset.categoryList = list.join(',');
                        }
                    }
                }

                let targetBlock;
                if (btn.classList.contains('prev-btn')) {
                    targetBlock = currentBlock.previousElementSibling;
                    while (targetBlock && !targetBlock.classList.contains('category-accordion')) {
                        targetBlock = targetBlock.previousElementSibling;
                    }

                    let allDetails = targetBlock.querySelectorAll('.detail-item-block.select-user');
                    let allDetailsDefault = targetBlock.querySelectorAll('.detail-item-block.default-det');

                    if (allDetails.length > 0 || allDetailsDefault.length > 0){
                        nextBtns.classList.remove('dis');
                    }else {
                        nextBtns.classList.add('dis');
                    }
                } else if (btn.classList.contains('next-btn')) {
                    targetBlock = currentBlock.nextElementSibling;
                    while (targetBlock && !targetBlock.classList.contains('category-accordion')) {
                        targetBlock = targetBlock.nextElementSibling;
                    }

                    let allDetails = targetBlock.querySelectorAll('.detail-item-block.select-user');
                    let allDetailsDefault = targetBlock.querySelectorAll('.detail-item-block.default-det');

                    if (allDetails.length > 0 || allDetailsDefault.length > 0){
                        btn.classList.remove('dis');
                    }else {
                        btn.classList.add('dis');
                    }

                }
                if (targetBlock) {
                    currentBlock.classList.remove('active');
                    targetBlock.classList.add('active');
                }
                const submitBtn = document.querySelector('.submit-btn');
                const prevBtn = document.querySelector('.prev-btn');

                if (targetBlock && targetBlock.nextElementSibling && targetBlock.nextElementSibling.classList.contains('category-accordion')) {
                    nextBtn.style.display = 'block';
                    submitBtn.style.display = 'none';
                    btnBlock.classList.remove('last-page')

                } else {
                    nextBtn.style.display = 'none';
                    submitBtn.style.display = 'block';
                    btnBlock.classList.add('last-page')
                }

                if (targetBlock && targetBlock.previousElementSibling && targetBlock.previousElementSibling.classList.contains('category-accordion')) {
                    prevBtn.classList.remove('dis');
                } else if(!btn.classList.contains('submit-btn')){
                    prevBtn.classList.add('dis');
                }


                if (targetBlock && targetBlock.classList.contains('not-required')){
                    nextBtn.classList.remove('dis');
                    prevBtn.classList.remove('dis');

                }

                let accTitle = currentBlock.querySelector('.category-acc-title')
                if (accTitle.textContent.trim() == 'Roof Options'){
                    disableRoof();
                }


                if (targetBlock){
                    let curTitle = targetBlock.querySelector('.category-acc-title')
                    topCategories.forEach((cat)=>{

                        if (cat.textContent.trim() == curTitle.textContent.trim()){
                            cat.classList.add('active');
                        }else {
                            cat.classList.remove('active')

                        }
                    });
                }

            });
        });
    })();

    // Click submit Button
    (()=>{
        const submitBtn = document.querySelector('.submit-btn');
        if(!submitBtn){
            return false;
        }


        const submitBlock = document.querySelector('.summery-block');
        const optionsBlock = submitBlock.querySelector('.options-block .content-block');
        const allPrice = document.querySelector('.all-price>span>span');
        const currentPrice = document.querySelector('.builder-current-price>span>span');
        const main = document.documentElement;
        submitBtn.addEventListener('click', ()=>{
            window.scrollTo(0,0);

            // if (window.innerWidth > 1300) {
            //     main.style.overflow = "auto";
            // }
            setDataInForm(currentPrice.innerHTML);
            allPrice.innerHTML = currentPrice.innerHTML
            const data = summaryData();
            buildHtmlFromData(data, optionsBlock);
            submitBlock.classList.add('display-block');
            copySlider(true);
        });
    })();

    // Close Summary Block
    (()=>{
        let checkBtn = setInterval(()=>{
            const closeBtn = document.querySelector('.edit-build-button');
            const closeBtn2 = document.querySelector('.return-after-submit .back');
            const main = document.documentElement;
            const bottomAnchor = document.getElementById("slider-anchor");

            if (closeBtn) {
                clearInterval(checkBtn);

                const submitBlock = document.querySelector('.summery-block');
                const optionsBlock = submitBlock.querySelector('.options-block .content-block');

                closeBtn.addEventListener('click', ()=>{
                    if (window.innerWidth <= 560) {
                        bottomAnchor.scrollIntoView();
                    }
                    if (window.innerWidth > 1300) {
                        bottomAnchor.scrollIntoView();
                        main.style.overflow = "hidden";
                    }
                    optionsBlock.innerHTML = '';
                    submitBlock.classList.remove('display-block');
                    copySlider(false);
                });

                closeBtn2.addEventListener('click', ()=>{
                    if (window.innerWidth <= 560) {
                        window.scrollTo(0, 0);
                    }
                    if (window.innerWidth > 1300) {
                        window.scrollTo(0, 0);
                        main.style.overflow = "hidden";
                    }
                    optionsBlock.innerHTML = '';
                    submitBlock.classList.remove('display-block');
                    copySlider(false);
                });
            }
        }, 1000)
    })();

    // Select Wheel Type
    (()=>{
        const wheelTypes = document.querySelectorAll('.wheel-type-details .detail-wheel-item-block');

        if (!wheelTypes){
            return false;
        }
        const wheelTypeBlocks = document.querySelectorAll('.wheel-type-block');
        wheelTypes.forEach((type)=>{
            let typeIndex = type.dataset.wheelType;
            type.addEventListener('click', ()=>{

                const scrollSlide = type.dataset.scroll;
                const disableScroll = type.dataset.scrollDisable;

                if (!disableScroll){
                    slideToSlider(scrollSlide-1);
                }

                wheelTypes.forEach((typ)=>{
                    typ.classList.remove('active')
                    typ.classList.remove('select-user')
                });
                wheelTypeBlocks.forEach((block)=>{
                    let blockIndex = block.dataset.wheelType;

                    if (typeIndex == blockIndex){
                        block.classList.add('active')
                        block.classList.add('select-user')
                        const detailWheels = block.querySelector('.detail-item-block');
                        detailWheels.setAttribute('wheel-type-changed', true);
                        detailWheels.click();
                    }else {
                        block.classList.remove('active')
                        block.classList.remove('select-user')

                        const detailWheels = block.querySelector('.detail-item-block.active');
                    }
                });

                type.classList.add('active')
                type.classList.add('select-user')
            });
        });
    })();

    (() => {
        if (window.innerWidth <= 560) {
            const header = document.querySelector('#main-header');
            const html = document.querySelector('html');
            const body = document.querySelector('body');
            const topBlock = document.querySelector('.mobile-top-block');
            const firstCategoryAccordion = document.querySelector('.category-accordion');
            const builderContainer = document.querySelector('.builder-main-content');
            const h1Tag = document.querySelector('h1');
            const desc = document.querySelector('.page-desc');


            if (!header || !topBlock || !firstCategoryAccordion || !builderContainer) {
                return false;
            }
            window.scrollTo(0,0);

            const detailsBlocks = document.querySelectorAll('.btn-blocks');
            const slider = document.querySelector('.builder-left-block');
            const windowHeight = window.innerHeight;
            const sliderHeight = slider.offsetHeight;
            const remainingHeight = windowHeight - sliderHeight - 80;


            detailsBlocks.forEach((block, index) => {
                block.style.height = `${remainingHeight}px`;
                block.style.maxHeight = `${remainingHeight}px`;
                // }
            });
            const updateVisibility = () => {
                const bottomAnchor = document.getElementById("slider-anchor");

                if (firstCategoryAccordion.classList.contains('active')) {
                    // header.style.display = '';
                    // topBlock.style.display = '';
                    // h1Tag.style.display = '';
                    // desc.style.display = '';
                    // builderContainer.style.paddingTop = '20px'
                    body.classList.remove('next-step-body');

                    if (bottomAnchor) {
                        bottomAnchor.scrollIntoView();
                    }

                    stepFlag = false;

                } else {
                    // header.style.display = 'none';
                    // topBlock.style.display = 'none';
                    // h1Tag.style.display = 'none';
                    // desc.style.display = 'none';
                    // builderContainer.style.paddingTop = '0'

                    if (bottomAnchor) {
                        bottomAnchor.scrollIntoView();
                    }
                    body.classList.add('next-step-body');
                    stepFlag = true;
                }
            };
            updateVisibility();
            const observer = new MutationObserver(updateVisibility);
            observer.observe(firstCategoryAccordion, { attributes: true, attributeFilter: ['class'] });
        }
    })();

    (()=>{
        if (window.innerWidth > 1200) {

            setTimeout(() => {
                let children = document.querySelectorAll(".summary-inner-block > div");
                let maxHeight = 0;

                children.forEach(child => {
                    let height = child.offsetHeight;
                    if (height > maxHeight) {
                        maxHeight = height;
                    }
                });

                children[0].style.height = maxHeight + "px";
            }, 1000);
        }
    })();

    (()=>{


        let clickBlock = document.querySelectorAll(".tones-section .switch-tones-label[data-tool-tip]");


        if (!clickBlock){
            return false;
        }
        clickBlock.forEach((block)=>{

            const html = block.querySelector('.tool-tip-p');

            if (window.innerWidth < 560) {


                tippy(block, {
                    placement: 'top',
                    theme: 'custom-white',
                    arrow: true,
                    allowHTML: true,
                    content: html.innerHTML,
                    appendTo: block,
                    // trigger: 'click',
                    trigger: 'manual',

                });

                block.addEventListener('click', (e) => {

                    if (!block._tippy) return;

                    if (block._tippy.state.isShown) {
                        block._tippy.hide();
                    } else {
                        block._tippy.show();
                    }
                });

            }else {
                tippy(block, {
                    placement: 'top',
                    allowHTML: true,
                    content: html.innerHTML,
                    theme: 'custom-white',
                    arrow: true,
                    appendTo: block,
                });

            }

        });
    })();


    (()=>{


        let clickBlock = document.querySelectorAll(".detail-item-block .detail-inner-block[data-tool-tip]");


        if (!clickBlock){
            return false;
        }
        clickBlock.forEach((block)=>{

            const html = block.querySelector('.tool-tip-p');

            if (window.innerWidth < 560) {


                tippy(block, {
                    placement: 'top',
                    theme: 'custom-white',
                    arrow: true,
                    allowHTML: true,
                    content: html.innerHTML,
                    appendTo: block,
                    trigger: 'click',

                });
            }else {
                tippy(block, {
                    placement: 'right',
                    allowHTML: true,
                    content: html.innerHTML,
                    theme: 'custom-white',
                    arrow: true,
                    appendTo: block,
                });
            }

        });
    })();

    (()=>{

        if (window.innerWidth <= 560) {

            let scrollY = 0;

            document.addEventListener("focusin", () => {
                scrollY = window.scrollY;
            });

            document.addEventListener("focusout", () => {
                window.scrollTo(0, scrollY);

            });

        }

    })();

    (() => {
        if (window.innerWidth > 1300) {
            let scrolling = false;
            const main = document.documentElement;
            main.style.overflow = "hidden";
            window.scrollTo(0, 0);

            const topAnchor = document.querySelector("html");
            const bottomAnchor = document.querySelector("#to-fixed");
            const offset = 73;

            function smoothScroll(target, adjust = 0) {
                scrolling = true;
                window.scrollTo({
                    top: target.offsetTop - adjust, // Вычитаем отступ перед блоком
                    behavior: "smooth"
                });
                setTimeout(() => scrolling = false, 800);
            }

            window.addEventListener("wheel", function (event) {
                if (scrolling) return;
                if (event.target.closest(".btn-blocks") || event.target.closest(".summery-block")) return;

                if (event.deltaY > 0 && bottomAnchor) {
                    smoothScroll(bottomAnchor, offset); // Передаем offset
                } else if (event.deltaY < 0 && topAnchor) {
                    smoothScroll(topAnchor);
                }

                event.preventDefault();
            }, { passive: false });
        }
    })();

    (()=>{
        if (window.location.hash === "#to-fixed") {
            history.scrollRestoration = "manual";
        }
    })();

    (()=>{

        let tonesSections = document.querySelectorAll('.tones-section');

        if (tonesSections.length <= 0){
            return false
        }
        const mainSliderImages = document.querySelectorAll('.builder-slider-block .main-slider .swiper-slide');


        tonesSections.forEach((section)=>{
            let toneFields = section.querySelectorAll('.interior-color-tone');
            let toneOne = section.querySelector('.tone1');
            let toneTwo = section.querySelector('.tone2');
            let allColors = section.querySelectorAll('.category-details-tones .detail-item-block');

            allColors.forEach((color)=>{

                color.addEventListener('click', (event)=> {

                    let toneDisable = section.dataset.toneSwitch;
                    const scrollSlide = color.dataset.scroll;
                    const disableScroll = color.dataset.scrollDisable;
                    let activeToneNumber;
                    let firstEmptyTone = section.querySelector('.empty-tone');
                    let type = color.querySelector('.detail-image');
                    let activeTone = section.querySelector('.active-tone');
                    let colorCode = '';
                    let name = color.querySelector('.name').textContent;
                    let colorId = color.dataset.detailId;

                    let colorName = color.dataset.detailName
                    let slug = colorName
                        .toLowerCase()
                        .replace(/\s+/g, '-')
                        .replace(/[^a-z0-9\-]/g, '')
                        .replace(/\-+/g, '-')
                        .replace(/^\-+|\-+$/g, '');

                    let src = '';
                    if (type) {

                        let image = type.querySelector('img');
                        src = image.src;

                    } else {
                        let colorItem = color.querySelector('.detail-bg');
                        colorCode = colorItem.dataset.color;
                    }
                    if (toneDisable == 'true'){



                        if (firstEmptyTone && !activeTone) {
                            activeToneNumber = firstEmptyTone.dataset.tone;
                            color.classList.add('select-tone')
                            firstEmptyTone.classList.remove('empty-tone')
                            toneConnectClick(section, color, firstEmptyTone)
                            toneStitchingConnectClick(section, color, firstEmptyTone)
                            // createImageTones( color, colorId,mainSliderImages, activeToneNumber)

                            if (type) {
                                let imgBlockOne = firstEmptyTone.querySelector('.detail-image img');
                                imgBlockOne.src = src;

                            } else {
                                let bgBlockOne = firstEmptyTone.querySelector('.detail-bg')
                                bgBlockOne.style.background = colorCode;
                            }
                            let oldColorId = firstEmptyTone.dataset.colorId
                            if (oldColorId) {
                                let oldColor = section.querySelector('.detail-item-block[data-detail-id="' + oldColorId + '"]')
                                oldColor.classList.remove('select-tone')
                                createImageTones(color, colorId, mainSliderImages, activeToneNumber, oldColor)

                                // removeImageTones(oldColor, mainSliderImages, activeToneNumber)
                            } else {
                                createImageTones(color, colorId, mainSliderImages, activeToneNumber)

                            }
                            firstEmptyTone.querySelector('.name').textContent = name
                            firstEmptyTone.classList.remove('display-name')
                            firstEmptyTone.dataset.colorId = colorId
                            firstEmptyTone.classList.remove('active-tone');

                        }

                        if (activeTone) {
                            activeToneNumber = activeTone.dataset.tone;

                            // color.classList.add('select-tone')
                            color.classList.add('select-tone', `select-tone-${activeToneNumber}`);
                            if (activeTone) {
                                activeTone.classList.remove('empty-tone')
                            }

                            if (event.isTrusted){
                                toneStitchingConnectClick(section, color, activeTone)
                                toneConnectClick(section, color, activeTone)
                                
                                // Обновляем jump seats ТОЛЬКО для Interior Color, а НЕ для Stitching Color
                                const sectionTitle = section.querySelector('.child-cat-name span');
                                const isInteriorColor = sectionTitle && sectionTitle.textContent === 'Interior Color';
                                const jumpSeat = document.querySelector('.jump-seat');
                                if (isInteriorColor && jumpSeat && jumpSeat.classList.contains('active-seat')) {
                                    clickJumpSeatsTone(activeToneNumber, name, null, false); // false = не скрывать (dualTone включен)
                                }
                            }


                            if (type) {
                                let imgBlockOne = activeTone.querySelector('.detail-image img');
                                imgBlockOne.src = src;

                            } else {
                                let bgBlockTwo = activeTone.querySelector('.detail-bg')
                                bgBlockTwo.style.background = colorCode;
                            }
                            let oldColorId = activeTone.dataset.colorId

                            if (oldColorId) {
                                let oldColor = section.querySelector('.detail-item-block[data-detail-id="' + oldColorId + '"]')
                                oldColor.classList.remove('select-tone', `select-tone-${activeToneNumber}`);

                                createImageTones(color, colorId, mainSliderImages, activeToneNumber, oldColor)

                            } else {
                                createImageTones(color, colorId, mainSliderImages, activeToneNumber)

                            }

                            // removeGeneratedImages(slug)


                            activeTone.querySelector('.name').textContent = name
                            activeTone.classList.remove('display-name')
                            activeTone.dataset.colorId = colorId
                            activeTone.classList.remove('active-tone');

                        }

                        if (event.isTrusted && !disableScroll) {
                            slideToSlider(scrollSlide - 1);
                        }
                    }else {
                        let sectionTitle = section.querySelector('.child-cat-name span');


                        activeToneNumber = toneOne.dataset.tone;

                        allColors.forEach((colorOld)=> {
                            colorOld.classList.remove('select-tone')
                            colorOld.classList.remove('select-tone', `select-tone-1`);
                            colorOld.classList.remove('select-tone', `select-tone-2`);
                        });
                        color.classList.add('select-tone')
                        color.classList.add('select-tone', `select-tone-1`);
                        color.classList.add('select-tone', `select-tone-2`);



                        if (toneOne) {
                            toneOne.classList.remove('empty-tone')
                        }


                        let stitchingBlock = document.querySelector('.tones-section[data-category-name-tone="Stitching Color"]');
                        let stitchingBlockDetail = stitchingBlock.querySelector('.category-details-tones');

                        if (!stitchingBlockDetail.classList.contains('disable-stitching')){
                            removeGeneratedImagesStitching()
                        }else{
                            insertGeneratedImages(slug);

                        }

                        oneToneColor(name);
                        toneStitchingConnectInteriorDualTone(color)
                        // oneToneStitchingConnect(name);
                        oneTranssmision(name);
                        // jumpSeatsChange('all', name);
                        // ✅ Передаем opacity = false, чтобы jump seats НЕ скрывались при изменении Interior Color
                        clickJumpSeatsTone('all', name, null, true);

                        tireCover(name);

                        toneOne.querySelector('.name').textContent = name
                        toneOne.classList.remove('display-name')
                        // toneOne.dataset.colorId = colorId
                        toneOne.classList.remove('active-tone');

                        toneTwo.querySelector('.name').textContent = name
                        toneTwo.classList.remove('display-name')
                        // toneOne.dataset.colorId = colorId
                        toneTwo.classList.remove('active-tone');

                        if (event.isTrusted && !disableScroll) {
                            slideToSlider(scrollSlide - 1);
                        }
                    }
                });
            });

            toneFields.forEach((tone)=>{

                tone.addEventListener('click', ()=>{
                    toneFields.forEach((allTone)=>{
                        allTone.classList.remove('active-tone');
                    });
                    tone.classList.add('active-tone');
                });
            });
        });
    })();

    (() => {
        const jumpSeat = document.querySelector('.jump-seat');
        if (!jumpSeat) return;

        const mainSliderImages = document.querySelectorAll('.builder-slider-block .main-slider .swiper-slide');
        const sliderRoot = document.querySelector('.builder-slider-block'); // для класса loading
        const sliderImgsRoot = document.querySelector('.builder-slider-block .main-slider'); // где реально img

        const interiorSection = document.querySelector('.tones-section[data-category-name-tone="Interior Color"]')


        if (!sliderRoot || !sliderImgsRoot) return;

        const jumpSeatsSection = document.querySelector('.tones-section[data-category-name-tone="Rear Inward Seats Colors"]');
        const tone1Main = jumpSeatsSection?.querySelector('.main-tones-block .detail-item-block.tone1');
        const tone2Main = jumpSeatsSection?.querySelector('.main-tones-block .detail-item-block.tone2');

        const tone1 = document.querySelector('.tones-section[data-category-name-tone="Interior Color"] .detail-item-block.tone1 .name');
        const tone2 = document.querySelector('.tones-section[data-category-name-tone="Interior Color"] .detail-item-block.tone2 .name');
        const tone1Stitching = document.querySelector('.tones-section[data-category-name-tone="Stitching Color"] .detail-item-block.tone1 .name');
        const stitchingSwitcher = document.querySelector('.tones-section[data-category-name-tone="Stitching Color"] .main-tones-block');

        // ✅ ФИКС: Debounce функция для защиты от множественных быстрых кликов
        const debounce = (func, wait) => {
            let timeout;
            return function executedFunction(...args) {
                const later = () => {
                    clearTimeout(timeout);
                    func(...args);
                };
                clearTimeout(timeout);
                timeout = setTimeout(later, wait);
            };
        };

        const handleJumpSeatsClick = async () => {
            const interiorDataSwitch = interiorSection.dataset.toneSwitch;
            const stitchingBlock = document.querySelector('.tones-section[data-category-name-tone="Stitching Color"]');
            const stitchingBlockDetail = stitchingBlock?.querySelector('.category-details-tones');
            const isCustomStitchingEnabled = stitchingBlockDetail && !stitchingBlockDetail.classList.contains('disable-stitching');
            const isDualToneEnabled = interiorDataSwitch == 'true';
            
            if (interiorDataSwitch == 'false') {

                if (!isDualToneEnabled && !isCustomStitchingEnabled) {
                    slideToSlider(9);
                    
                    // ✅ Вариант 4: Комбинированный подход - задержка + проверка готовности
                    await new Promise(async resolve => {
                        // Сначала ждем минимальную задержку для начала анимации
                        await new Promise(r => setTimeout(r, 100));
                        
                        // Затем ждем отрисовки
                        requestAnimationFrame(() => {
                            requestAnimationFrame(async () => {
                                // Проверяем готовность картинок на слайде 9
                                const slide9 = document.querySelector('.builder-slider-block .main-slider .swiper-slide.angle9-image');
                                if (slide9) {
                                    const imgs = slide9.querySelectorAll('img.gen-img[data-gen-type="main"]:not(.disable-gen-img)');
                                    const visibleImgs = Array.from(imgs).filter(img => 
                                        !img.classList.contains('opacity-img')
                                    );
                                    
                                    if (visibleImgs.length > 0) {
                                        // Ждем готовности видимых картинок
                                        const allReady = visibleImgs.every(img => img.complete && img.naturalWidth > 0);
                                        if (allReady) {
                                            resolve();
                                            return;
                                        }
                                    }
                                }
                                
                                // Если не готово, ждем еще немного
                                setTimeout(resolve, 200);
                            });
                        });
                    });
                }else{
                    slideToSlider(9);
                }
                if (!jumpSeat.classList.contains('active-seat')) {
                    jumpSeat.classList.add('active-seat');

                    let activeStitchingTone = '';
                    if (stitchingSwitcher?.classList.contains('disable-stitching')) {
                        activeStitchingTone = (tone1?.textContent || '').trim();
                    } else {
                        activeStitchingTone = (tone1Stitching?.textContent || '').trim();
                    }

                    // 4) находим детали
                    const seatDetailTone1 = document.querySelector(
                        '.detail-item-block[data-detail-category="Jump Seats"][data-detail-name="' + ((tone1?.textContent || '').trim()) + '"]'
                    );

                    const seatDetailTone2 = document.querySelector(
                        '.detail-item-block[data-detail-category="Jump Seats"][data-detail-name="' + ((tone2?.textContent || '').trim()) + '"]'
                    );

                    const seatStitchingDetail = document.querySelector(
                        '.detail-item-block[data-detail-category="Jump Seats Stitching"][data-detail-name="' + activeStitchingTone + '"]'
                    );

                    // Проверяем состояние Custom Stitching И dualTone
                    const stitchingBlock = document.querySelector('.tones-section[data-category-name-tone="Stitching Color"]');
                    const stitchingBlockDetail = stitchingBlock?.querySelector('.category-details-tones');
                    const isCustomStitchingEnabled = stitchingBlockDetail && !stitchingBlockDetail.classList.contains('disable-stitching');
                    const isDualToneEnabled = interiorDataSwitch == 'true';
                    


                    // 5) запускаем загрузку сидений через createImageTones
                    // Скрываем jump seats ТОЛЬКО если Custom Stitching выключен
                    // Если Custom Stitching включен → jump seats сразу видны (независимо от dualTone)
                    const jumpSeatsOpacity = !isCustomStitchingEnabled;

                    if (seatDetailTone1) {
                        const colorId = seatDetailTone1.dataset.detailId;
                        jumpSeat.dataset.tone1 = colorId;

                        createImageTones(
                            seatDetailTone1,
                            colorId,
                            mainSliderImages,
                            1,
                            null,
                            jumpSeatsOpacity, // передаем параметр opacity
                            'jump' // всегда передаем тип 'jump' для jump seats
                        );

                        tone1Main.dataset.colorId = colorId;
                        tone1Main.querySelector('.name').textContent = (tone1?.textContent || '').trim();
                        tone1Main.classList.add('active');
                    }

                    if (seatDetailTone2) {
                        const colorId = seatDetailTone2.dataset.detailId;
                        jumpSeat.dataset.tone2 = colorId;

                        createImageTones(
                            seatDetailTone2,
                            colorId,
                            mainSliderImages,
                            2,
                            null,
                            jumpSeatsOpacity, // передаем параметр opacity
                            'jump' // всегда передаем тип 'jump' для jump seats
                        );

                        tone2Main.dataset.colorId = colorId;
                        tone2Main.querySelector('.name').textContent = (tone2?.textContent || '').trim();
                        tone2Main.classList.add('active');
                    }

                    // 6) создаем строчки jump seats напрямую через createImageTones с правильными параметрами
                    if (seatStitchingDetail) {
                        // Сначала удаляем класс 'active' у ВСЕХ Jump Seats Stitching
                        document.querySelectorAll('.detail-item-block[data-detail-category="Jump Seats Stitching"]').forEach(el => {
                            el.classList.remove('active');
                        });
                        
                        const isStitchingActive = seatStitchingDetail.classList.contains('active');
                        if (isStitchingActive) {
                            removeImage(seatStitchingDetail, mainSliderImages, []);
                        }
                        // Создаем строчки напрямую, а не через click(), чтобы контролировать классы
                        const stitchingColorId = seatStitchingDetail.dataset.detailId;
                        if (stitchingColorId) {
                            // Строчки создаем скрытыми если Custom Stitching выключен
                            const stitchingOpacity = !isCustomStitchingEnabled;
                            createImageTones(
                                seatStitchingDetail,
                                stitchingColorId,
                                mainSliderImages,
                                1, // tone 1
                                null,
                                stitchingOpacity, // скрываем если Custom Stitching выключен
                                'jump' // тип 'jump' для управления видимостью
                            );
                            seatStitchingDetail.classList.add('active');
                        }
                    }

                                        
                    // ✅ Dual tone OFF (мы уже в interiorDataSwitch == 'false') + Custom Stitching OFF
                    // Не создаём jump слои через createImageTones — только переключаем gen-img
                    if (!isCustomStitchingEnabled) {

                        // (опционально) обновляем UI в секции jump seats
                        if (tone1Main && tone1) {
                            tone1Main.querySelector('.name').textContent = (tone1.textContent || '').trim();
                            tone1Main.classList.add('active');
                        }
                        if (tone2Main && tone2) {
                            tone2Main.querySelector('.name').textContent = (tone2.textContent || '').trim();
                            tone2Main.classList.add('active');
                        }

                        const toneOne = interiorSection.querySelector('.category-details-tones .select-tone-1');
                        const colorName = toneOne?.dataset?.detailName || '';

                        const ok = await toggleJumpSeatsGenImagesSafe(true);
                        if (!ok && colorName) insertGeneratedImages(colorName);

                        return; // ❗ КРИТИЧНО
                    }

                    // Если Custom Stitching включен И dualTone включен – jump seats уже видны, подгружаем фон без jump seats
                    if (isCustomStitchingEnabled && isDualToneEnabled) {
                        // jump seats уже видны (созданы без opacity-img)
                        // ✅ Убираем opacity у jump seats и строчек с небольшой задержкой (картинки добавляются через setTimeout)
                        setTimeout(() => {
                            removeOpacity('jump');
                        }, 100);
                        
                        // ✅ ФИКС: Скрываем старые изображения ДО загрузки новых
                        const oldMainImgs = document.querySelectorAll('.builder-slider-block .main-slider img.gen-img[data-gen-type="main"], .builder-slider-block .main-slider img.gen-img[data-gen-type="nostitch"]');
                        oldMainImgs.forEach(img => img.classList.add('opacity-img'));
                        
                        // ✅ СНАЧАЛА удаляем старую сгенерированную картинку
                        removeGeneratedImages();
                        
                        const interiorSectionStitching = document.querySelector('.tones-section[data-category-name-tone="Interior Color"]')
                        if (interiorSectionStitching) {
                            let toneOne = interiorSectionStitching.querySelector('.category-details-tones .select-tone-1')
                            let colorName = toneOne.dataset.detailName
                            insertGeneratedImagesStitching(colorName);
                        }
                    } else if (isCustomStitchingEnabled && !isDualToneEnabled) {
                        // Custom Stitching включен, но dualTone выключен - jump seats уже видны (созданы без opacity-img)
                        // ✅ Убираем opacity у jump seats и строчек с небольшой задержкой (картинки добавляются через setTimeout)
                        setTimeout(() => {
                            removeOpacity('jump');
                        }, 100);
                        
                        // ✅ ФИКС: Скрываем старые изображения ДО загрузки новых
                        const oldMainImgs = document.querySelectorAll('.builder-slider-block .main-slider img.gen-img[data-gen-type="main"], .builder-slider-block .main-slider img.gen-img[data-gen-type="nostitch"]');
                        oldMainImgs.forEach(img => img.classList.add('opacity-img'));
                        
                        // ✅ СНАЧАЛА удаляем ВСЕ старые сгенерированные картинки (и manual-img, и nostitch-img)
                        removeGeneratedImages();
                        
                        // Подгружаем фон без jump seats
                        const interiorSectionStitching = document.querySelector('.tones-section[data-category-name-tone="Interior Color"]')
                        if (interiorSectionStitching) {
                            let toneOne = interiorSectionStitching.querySelector('.category-details-tones .select-tone-1')
                            let colorName = toneOne.dataset.detailName
                            insertGeneratedImagesStitching(colorName);
                        }
                    } else {
                        // Custom Stitching выключен - используем обычные сгенерированные изображения без jump seats
                        
                        if (interiorSection) {
                            const toneOne = interiorSection.querySelector('.category-details-tones .select-tone-1');
                            const colorName = toneOne?.dataset?.detailName || '';
                          
                            // ❌ НЕ добавляем opacity-img и не пересоздаем картинки
                            // const oldMainImgs = ... (убрать)
                          
                            const ok = await toggleJumpSeatsGenImagesSafe(true);
                          
                            if (!ok && colorName) {
                              // fallback: если batch ещё не создан или jump-картинок нет
                              insertGeneratedImages(colorName);
                            }
                          }
                    }

                }else {
                    // Выключение jump seats
                    jumpSeat.classList.remove('active-seat');

                    let stitchingBlock = document.querySelector('.tones-section[data-category-name-tone="Stitching Color"]');
                    let stitchingBlockDetail = stitchingBlock.querySelector('.category-details-tones');

                    // ===== 1) СНАЧАЛА показываем base gen-img (без jump seats) =====
                    let colorName = '';
                    if (interiorSection) {
                    const toneOne = interiorSection.querySelector('.category-details-tones .select-tone-1');
                    colorName = toneOne?.dataset?.detailName || '';
                    }

                    const ok = await toggleJumpSeatsGenImagesSafe(false);

                    // fallback: если по какой-то причине batch ещё не создан
                    if (!ok && colorName) {
                    insertGeneratedImages(colorName);
                    }

                    // ===== 2) Потом даём 2 кадра и ТОЛЬКО ПОТОМ удаляем jump seats слои =====
                    requestAnimationFrame(() => {
                    requestAnimationFrame(() => {

                        // Удаляем через removeImageTones (если есть данные)
                        const removeTone1 = tone1Main.dataset.colorId
                        ? document.querySelector('.detail-item-block[data-detail-id="' + tone1Main.dataset.colorId + '"]')
                        : null;

                        const removeTone2 = tone2Main.dataset.colorId
                        ? document.querySelector('.detail-item-block[data-detail-id="' + tone2Main.dataset.colorId + '"]')
                        : null;

                        if (removeTone1) {
                        removeImageTones(removeTone1, mainSliderImages, 1);
                        } else {
                        mainSliderImages.forEach((slide) => {
                            slide.querySelectorAll('img[data-detail-category="Jump Seats"][data-image-tone="1"]').forEach(img => img.remove());
                        });
                        }

                        if (removeTone2) {
                        removeImageTones(removeTone2, mainSliderImages, 2);
                        } else {
                        mainSliderImages.forEach((slide) => {
                            slide.querySelectorAll('img[data-detail-category="Jump Seats"][data-image-tone="2"]').forEach(img => img.remove());
                        });
                        }

                        // Удаляем ВСЕ строчки Jump Seats Stitching
                        document.querySelectorAll('.detail-item-block[data-detail-category="Jump Seats Stitching"]').forEach(el => {
                        el.classList.remove('active');
                        });

                        mainSliderImages.forEach(slide => {
                        slide.querySelectorAll('img.str-img.jump-img, img.added_detail[data-detail-category="Jump Seats Stitching"]').forEach(img => {
                            img.remove();
                        });
                        });

                        // Очищаем данные UI
                        tone1Main.dataset.colorId = '';
                        tone2Main.dataset.colorId = '';
                        tone1Main.querySelector('.name').textContent = '';
                        tone2Main.querySelector('.name').textContent = '';
                        tone1Main.classList.remove('active');
                        tone2Main.classList.remove('active');

                    });
                    });

                }
            }else {
                // dualTone включен
                    slideToSlider(9);
                    if (!jumpSeatsSection || !tone1Main || !tone2Main) return;

                    // ===== ENABLE =====
                    if (!jumpSeat.classList.contains('active-seat')) {
                        jumpSeat.classList.add('active-seat');

                        // 1) блокируем показ в слайдере
                        sliderRoot.classList.add('jump-seats-loading');

                        // 2) вычисляем нужный stitching tone
                        let activeStitchingTone = '';
                        if (stitchingSwitcher?.classList.contains('disable-stitching')) {
                            activeStitchingTone = (tone1?.textContent || '').trim();
                        } else {
                            activeStitchingTone = (tone1Stitching?.textContent || '').trim();
                        }

                        // 3) находим детали
                        const seatDetailTone1 = document.querySelector(
                            '.detail-item-block[data-detail-category="Jump Seats"][data-detail-name="' + ((tone1?.textContent || '').trim()) + '"]'
                        );

                        const seatDetailTone2 = document.querySelector(
                            '.detail-item-block[data-detail-category="Jump Seats"][data-detail-name="' + ((tone2?.textContent || '').trim()) + '"]'
                        );

                        const seatStitchingDetail = document.querySelector(
                            '.detail-item-block[data-detail-category="Jump Seats Stitching"][data-detail-name="' + activeStitchingTone + '"]'
                        );

                        // Проверяем состояние Custom Stitching
                        const stitchingBlock = document.querySelector('.tones-section[data-category-name-tone="Stitching Color"]');
                        const stitchingBlockDetail = stitchingBlock?.querySelector('.category-details-tones');
                        const isCustomStitchingEnabled = stitchingBlockDetail && !stitchingBlockDetail.classList.contains('disable-stitching');
                        
                        // Скрываем jump seats ТОЛЬКО если Custom Stitching выключен
           const jumpSeatsOpacity = !isDualToneEnabled && !isCustomStitchingEnabled;


                        // 4) запускаем загрузку сидений через createImageTones с правильными параметрами
                        if (seatDetailTone1) {
                            const colorId = seatDetailTone1.dataset.detailId;
                            jumpSeat.dataset.tone1 = colorId;

                            createImageTones(
                                seatDetailTone1, 
                                colorId, 
                                mainSliderImages, 
                                1,
                                null,
                                jumpSeatsOpacity,
                                'jump'
                            );

                            tone1Main.dataset.colorId = colorId;
                            tone1Main.querySelector('.name').textContent = (tone1?.textContent || '').trim();
                            tone1Main.classList.add('active');
                        }

                        if (seatDetailTone2) {
                            const colorId = seatDetailTone2.dataset.detailId;
                            jumpSeat.dataset.tone2 = colorId;

                            createImageTones(
                                seatDetailTone2, 
                                colorId, 
                                mainSliderImages, 
                                2,
                                null,
                                jumpSeatsOpacity,
                                'jump'
                            );

                            tone2Main.dataset.colorId = colorId;
                            tone2Main.querySelector('.name').textContent = (tone2?.textContent || '').trim();
                            tone2Main.classList.add('active');
                        }

                        // 5) создаем строчки jump seats напрямую через createImageTones
                        if (seatStitchingDetail) {
                            // Сначала удаляем класс 'active' у ВСЕХ Jump Seats Stitching
                            document.querySelectorAll('.detail-item-block[data-detail-category="Jump Seats Stitching"]').forEach(el => {
                                el.classList.remove('active');
                            });
                            
                            const isStitchingActive = seatStitchingDetail.classList.contains('active');
                            if (isStitchingActive) {
                                removeImage(seatStitchingDetail, mainSliderImages, []);
                            }
                            const stitchingColorId = seatStitchingDetail.dataset.detailId;
                            if (stitchingColorId) {
                                // Строчки скрываем если Custom Stitching выключен
                                const stitchingOpacity = !isCustomStitchingEnabled;
                                createImageTones(
                                    seatStitchingDetail,
                                    stitchingColorId,
                                    mainSliderImages,
                                    1,
                                    null,
                                    stitchingOpacity,
                                    'jump'
                                );
                                seatStitchingDetail.classList.add('active');
                            }
                        }

                        // 6) картинки созданы синхронно, показываем сразу
                        sliderRoot.classList.remove('jump-seats-loading');
                        
                        // ✅ Если Custom Stitching включен – показываем строчки jump seats с небольшой задержкой
                        // if (isCustomStitchingEnabled) {
                            setTimeout(() => {
                                removeOpacity('jump');
                            }, 100);
                        // }

                        // ===== DISABLE =====

                    } else {
                        // Выключение jump seats (dualTone включен)
                        jumpSeat.classList.remove('active-seat');

                        // Удаляем через removeImageTones (если есть данные)
                        const removeTone1 = document.querySelector('.detail-item-block[data-detail-id="' + tone1Main.dataset.colorId + '"]');
                        const removeTone2 = document.querySelector('.detail-item-block[data-detail-id="' + tone2Main.dataset.colorId + '"]');

                        if (removeTone1) {
                        removeImageTones(removeTone1, mainSliderImages, 1);
                        } else {
                            // Fallback: если данных нет, удаляем напрямую по селектору
                            mainSliderImages.forEach((slide) => {
                                const jumpSeatsTone1 = slide.querySelectorAll('img[data-detail-category="Jump Seats"][data-image-tone="1"]');
                                jumpSeatsTone1.forEach(img => img.remove());
                            });
                        }
                        
                        if (removeTone2) {
                            removeImageTones(removeTone2, mainSliderImages, 2);
                        } else {
                            // Fallback: если данных нет, удаляем напрямую по селектору
                            mainSliderImages.forEach((slide) => {
                                const jumpSeatsTone2 = slide.querySelectorAll('img[data-detail-category="Jump Seats"][data-image-tone="2"]');
                                jumpSeatsTone2.forEach(img => img.remove());
                            });
                        }

                        // Удаляем ВСЕ строчки Jump Seats Stitching
                        // Сначала удаляем класс 'active' у всех деталей Jump Seats Stitching
                        document.querySelectorAll('.detail-item-block[data-detail-category="Jump Seats Stitching"]').forEach(el => {
                            el.classList.remove('active');
                        });
                        
                        // Удаляем ВСЕ строчки Jump Seats Stitching напрямую из слайдера
                        mainSliderImages.forEach(slide => {
                            slide.querySelectorAll('img.str-img.jump-img, img.added_detail[data-detail-category="Jump Seats Stitching"]').forEach(img => {
                                img.remove();
                            });
                        });

                        // Очищаем данные
                        tone1Main.dataset.colorId = '';
                        tone2Main.dataset.colorId = '';
                        tone1Main.querySelector('.name').textContent = '';
                        tone2Main.querySelector('.name').textContent = '';
                        tone1Main.classList.remove('active');
                        tone2Main.classList.remove('active');

                        // ✅ ФИКС: Скрываем сгенерированные картинки (dual tone включен - не должны отображаться)
                        const genImgs = document.querySelectorAll('.builder-slider-block .main-slider img.gen-img[data-gen-type="main"], .builder-slider-block .main-slider img.gen-img[data-gen-type="nostitch"]');
                        genImgs.forEach(img => img.classList.add('opacity-img'));

                        // Добавляем задержку и повторное удаление jump seats на случай, если они были добавлены асинхронно
                        setTimeout(() => {
                            // Повторно удаляем jump seats на случай, если они были добавлены асинхронно через createImageTones
                            mainSliderImages.forEach((slide) => {
                                const jumpSeatsTone1 = slide.querySelectorAll('img[data-detail-category="Jump Seats"][data-image-tone="1"]');
                                jumpSeatsTone1.forEach(img => img.remove());
                                const jumpSeatsTone2 = slide.querySelectorAll('img[data-detail-category="Jump Seats"][data-image-tone="2"]');
                                jumpSeatsTone2.forEach(img => img.remove());
                                
                                // Также удаляем строчки Jump Seats Stitching
                                slide.querySelectorAll('img.str-img.jump-img, img.added_detail[data-detail-category="Jump Seats Stitching"]').forEach(img => {
                                    img.remove();
                                });
                            });
                            
                            // ✅ Повторно скрываем сгенерированные картинки (на случай, если они были добавлены асинхронно)
                            const genImgsDelayed = document.querySelectorAll('.builder-slider-block .main-slider img.gen-img[data-gen-type="main"], .builder-slider-block .main-slider img.gen-img[data-gen-type="nostitch"]');
                            genImgsDelayed.forEach(img => img.classList.add('opacity-img'));
                        }, 500);
                }
            }
        };

        // ✅ Применяем debounce с задержкой 400ms для защиты от множественных быстрых кликов
        jumpSeat.addEventListener('click', debounce(handleJumpSeatsClick, 400));
    })();
    (()=>{
        const switchToness = document.querySelectorAll('.switch-tones');
        if (!switchToness){
            return false;
        }
        switchToness.forEach((el)=>{
            el.addEventListener('click', ()=>{

                let parentBlock = el.closest('.tones-section');
                let tonesBlock = parentBlock.querySelector('.main-tones-block');
                tonesBlock.classList.toggle('disable-tones')
                if (tonesBlock.classList.contains('disable-tones')){
                    // dualTone ВЫКЛЮЧАЕТСЯ
                    parentBlock.dataset.toneSwitch = 'false';
                    oneToneInterior();

                    const jumpSeat = document.querySelector('.jump-seat');
                    const isJumpSeatsActive = jumpSeat && jumpSeat.classList.contains('active-seat');

                    const interiorSection = document.querySelector('.tones-section[data-category-name-tone="Interior Color"]')
                    let toneOne = interiorSection.querySelector('.category-details-tones .select-tone-1')
                    let colorName = toneOne.dataset.detailName;
                    let slug = colorName
                        .toLowerCase()
                        .replace(/\s+/g, '-')
                        .replace(/[^a-z0-9\-]/g, '')
                        .replace(/\-+/g, '-')
                        .replace(/^\-+|\-+$/g, '');
                    insertGeneratedImages(slug);

                    // ✅ ФИКС: Сохраняем старые значения ДО обновления, чтобы удалить тон 2 jump seats
                    let savedOldColorId1 = null;
                    let savedOldColorId2 = null;
                    
                    if (isJumpSeatsActive) {
                        const jumpSeatsSection = document.querySelector('.tones-section[data-category-name-tone="Rear Inward Seats Colors"]');
                        const tone1Main = jumpSeatsSection?.querySelector('.main-tones-block .detail-item-block.tone1');
                        const tone2Main = jumpSeatsSection?.querySelector('.main-tones-block .detail-item-block.tone2');
                        
                        // Сохраняем старые значения перед обновлением
                        savedOldColorId1 = tone1Main?.dataset.colorId || null;
                        savedOldColorId2 = tone2Main?.dataset.colorId || null;
                        
                        // Скрываем jump seats СРАЗУ (без задержки) если Custom Stitching включен
                        const stitchingBlock = document.querySelector('.tones-section[data-category-name-tone="Stitching Color"]');
                        const stitchingBlockDetail = stitchingBlock?.querySelector('.category-details-tones');
                        const isCustomStitchingEnabled = stitchingBlockDetail && !stitchingBlockDetail.classList.contains('disable-stitching');
                        
                        if (isCustomStitchingEnabled) {
                            // Custom Stitching включен - скрываем jump seats
                            const jumpSeatsImages = document.querySelectorAll('.builder-slider-block .main-slider img.jump-img');
                            jumpSeatsImages.forEach(img => {
                                img.classList.add('opacity-img');
                            });
                        }
                        // Если Custom Stitching выключен - jump seats уже скрыты в сгенерированных изображениях
                    }
                    setOneColorJumpSeats(colorName);
                    // ✅ Передаем сохраненные старые значения для правильного удаления
                    displayJumpSeats(colorName, true, savedOldColorId1, savedOldColorId2)

                }else {
                    // dualTone ВКЛЮЧАЕТСЯ
                    parentBlock.dataset.toneSwitch = 'true';
                    removeGeneratedImages();
                    removeOpacity(); // убираем opacity у всех картинок, включая jump seats

                    const jumpSeat = document.querySelector('.jump-seat');
                    const isJumpSeatsActive = jumpSeat && jumpSeat.classList.contains('active-seat');
                    
                    if (isJumpSeatsActive) {
                        // Jump seats уже показаны через removeOpacity() выше
                        // НЕ вызываем displayJumpSeats - просто показываем существующие картинки
                    }
                }
            })
        });
    })();
    (()=>{
        const customStitchingTons = document.querySelectorAll('.custom-stitch');
        if (!customStitchingTons){
            return false;
        }
        customStitchingTons.forEach((el)=>{
            el.addEventListener('click', ()=>{
                let parentBlock = el.closest('.tones-section');
                let tonesBlock = parentBlock.querySelector('.main-tones-block');
                let detailToneBlocks = parentBlock.querySelector('.category-details-tones');
                tonesBlock.classList.toggle('disable-stitching')
                detailToneBlocks.classList.toggle('disable-stitching')
                if (tonesBlock.classList.contains('disable-stitching')){
                    // Custom Stitching ВЫКЛЮЧАЕТСЯ
                    
                    // ✅ ФИКС: Сразу скрываем все stitching изображения ДО вызова insertGeneratedImages()
                    const strImgs = document.querySelectorAll('.builder-slider-block .main-slider img.str-img');
                    strImgs.forEach(img => img.classList.add('opacity-img'));
                    
                    oneToneStitching();

                    const interiorSection = document.querySelector('.tones-section[data-category-name-tone="Interior Color"]')
                    const interiorDataSwitch = interiorSection.dataset.toneSwitch;
                    const jumpSeat = document.querySelector('.jump-seat');
                    const isJumpSeatsActive = jumpSeat && jumpSeat.classList.contains('active-seat');

                    if (interiorDataSwitch == 'false') {
                        if (interiorSection && isJumpSeatsActive) {
                            // ✅ СНАЧАЛА загружаем сгенерированную картинку (С jump seats)
                            let toneOne = interiorSection.querySelector('.category-details-tones .select-tone-1')
                            let colorName = toneOne.dataset.detailName
                            
                            insertGeneratedImages(colorName, null, null, () => {                              
                                 // ✅ ПОТОМ скрываем слои jump seats (когда картинка загружена)
                                const jumpSeatsImages = document.querySelectorAll('.builder-slider-block .main-slider img.jump-img');
                                jumpSeatsImages.forEach(img => {
                                    img.classList.add('opacity-img');
                                });
                                requestAnimationFrame(() => {
                                    requestAnimationFrame(() => {
                                        const tone1 = interiorSection.querySelector('.category-details-tones .detail-item-block.select-tone-1');
                                        const stitchingColor = document.querySelector('.tones-section[data-category-name-tone="Stitching Color"]');
                                        if (stitchingColor && tone1) {
                                            let name = tone1.querySelector('.name').textContent;
                            
                                            const tone1St = stitchingColor.querySelector('.main-tones-block .detail-item-block.tone1');
                                            const tone2St = stitchingColor.querySelector('.main-tones-block .detail-item-block.tone2');
                            
                                            const detailSt = stitchingColor.querySelector('.category-details-tones .detail-item-block[data-detail-name="' + name + '"]')
                            
                                            clickInteriorTone(tone1St, detailSt, stitchingColor, 'str');
                                            clickInteriorTone(tone2St, detailSt, stitchingColor, 'str');
                                        }
                                    });
                                });        
                            });
                        } else if (interiorSection && !isJumpSeatsActive) {
                            // Если jump seats не активны - просто загружаем картинку
                            let toneOne = interiorSection.querySelector('.category-details-tones .select-tone-1')
                            let colorName = toneOne.dataset.detailName
                            insertGeneratedImages(colorName);
                        }
                    

                        const tone1 = interiorSection.querySelector('.category-details-tones .detail-item-block.select-tone-1');
                        const stitchingColor = document.querySelector('.tones-section[data-category-name-tone="Stitching Color"]');
                        if (stitchingColor && tone1) {
                            let name = tone1.querySelector('.name').textContent;

                            const tone1St = stitchingColor.querySelector('.main-tones-block .detail-item-block.tone1');
                            const tone2St = stitchingColor.querySelector('.main-tones-block .detail-item-block.tone2');

                            const detailSt = stitchingColor.querySelector('.category-details-tones .detail-item-block[data-detail-name="' + name + '"]')

                            // clickInteriorTone(tone1St, detailSt, stitchingColor, 'str');
                            // clickInteriorTone(tone2St, detailSt, stitchingColor, 'str');
                            
                            // Обновляем Jump Seats Stitching на цвет Interior Color тона 1
                            if (isJumpSeatsActive) {
                                const mainSliderImages = document.querySelectorAll('.builder-slider-block .main-slider .swiper-slide');
                                
                                // Удаляем ВСЕ активные элементы Jump Seats Stitching
                                document.querySelectorAll('.detail-item-block.active[data-detail-category="Jump Seats Stitching"]').forEach(activeEl => {
                                    activeEl.classList.remove('active');
                                });
                                
                                // Удаляем ВСЕ строчки Jump Seats Stitching напрямую из слайдера
                                mainSliderImages.forEach(slide => {
                                    // Ищем все картинки Jump Seats Stitching (у них есть класс str-img и jump-img одновременно)
                                    slide.querySelectorAll('img.str-img.jump-img, img.added_detail[data-detail-category="Jump Seats Stitching"]').forEach(img => {
                                        img.remove();
                                    });
                                });
                                
                                // Добавляем новые строчки Jump Seats Stitching с цветом из Interior Color тона 1
                                let seatStitchingDetail = document.querySelector('.detail-item-block[data-detail-category="Jump Seats Stitching"][data-detail-name="' + name + '"]');
                                if (seatStitchingDetail) {
                                    let colorId = seatStitchingDetail.dataset.detailId;
                                    if (colorId) {
                                        createImageTones(
                                            seatStitchingDetail,
                                            colorId,
                                            mainSliderImages,
                                            1,
                                            null,
                                            true, // opacity=true (скрыть, так как Custom Stitching выключен)
                                            'jump'
                                        );
                                        seatStitchingDetail.classList.add('active');
                                    }
                                }
                            }
                        }

                        removeTransmissionImage();

                        // if (isJumpSeatsActive) {
                        //     // Скрываем jump seats и их строки СРАЗУ (без задержки)
                        //     const jumpSeatsImages = document.querySelectorAll('.builder-slider-block .main-slider img.jump-img');
                        //     jumpSeatsImages.forEach(img => {
                        //         img.classList.add('opacity-img');
                        //     });
                        // }
                    } else {
                        // interiorDataSwitch == 'true' - Dual Tone ВКЛЮЧЕН
                        // При выключении Custom Stitching нужно обновить строчки jump seats на цвет Interior Color тона 1
                        if (isJumpSeatsActive) {
                            const mainSliderImages = document.querySelectorAll('.builder-slider-block .main-slider .swiper-slide');
                            const tone1 = interiorSection.querySelector('.category-details-tones .detail-item-block.select-tone-1');
                            
                            if (tone1) {
                                let name = tone1.querySelector('.name').textContent;
                                
                                // Удаляем ВСЕ активные элементы Jump Seats Stitching
                                document.querySelectorAll('.detail-item-block.active[data-detail-category="Jump Seats Stitching"]').forEach(activeEl => {
                                    activeEl.classList.remove('active');
                                });
                                
                                // Удаляем ВСЕ строчки Jump Seats Stitching напрямую из слайдера
                                mainSliderImages.forEach(slide => {
                                    slide.querySelectorAll('img.str-img.jump-img, img.added_detail[data-detail-category="Jump Seats Stitching"]').forEach(img => {
                                        img.remove();
                                    });
                                });
                                
                                // Добавляем новые строчки Jump Seats Stitching с цветом из Interior Color тона 1
                                let seatStitchingDetail = document.querySelector('.detail-item-block[data-detail-category="Jump Seats Stitching"][data-detail-name="' + name + '"]');
                                if (seatStitchingDetail) {
                                    let colorId = seatStitchingDetail.dataset.detailId;
                                    if (colorId) {
                                        createImageTones(
                                            seatStitchingDetail,
                                            colorId,
                                            mainSliderImages,
                                            1,
                                            null,
                                            false, // opacity=false (показать, так как Dual Tone включен и jump seats видны)
                                            'jump'
                                        );
                                        seatStitchingDetail.classList.add('active');
                                    }
                                }
                            }
                        }
                    }

                }else{
                    // Custom Stitching ВКЛЮЧАЕТСЯ
                    const jumpSeat = document.querySelector('.jump-seat');
                    const isJumpSeatsActive = jumpSeat && jumpSeat.classList.contains('active-seat');
                    const interiorSection = document.querySelector('.tones-section[data-category-name-tone="Interior Color"]')
                    const isDualToneEnabled = interiorSection?.dataset.toneSwitch == 'true';
                    
                    if (isJumpSeatsActive) {
                        removeOpacity('jump'); // показываем jump seats СРАЗУ
                    }
                    
                    // ✅ СНАЧАЛА скрываем строчки, чтобы не было наложения со старыми изображениями
                    const strImgs = document.querySelectorAll('.builder-slider-block .main-slider img.str-img');
                    strImgs.forEach(img => img.classList.add('opacity-img'));
                    
                    if (isJumpSeatsActive && !isDualToneEnabled) {
                        // Если jump seats активны И dualTone выключен - заменяем базовую картинку и показываем слои
                        let toneOne = interiorSection.querySelector('.category-details-tones .select-tone-1')
                        let colorName = toneOne.dataset.detailName
                        
                        // Заменяем базовую картинку на without-stitching
                        // И ПОСЛЕ завершения показываем jump seats
                        insertGeneratedImagesStitching(colorName, () => {
                            // Callback вызывается после полной загрузки и отрисовки
                            // Используем requestAnimationFrame для гарантии, что старые картинки уже не видны
                           
                                    removeOpacity('str');  // показываем строчки обычных сидений ПОСЛЕ того, как старые картинки удалены и отрисованы
                            
                        });
                    } else {
                        // Если jump seats не активны ИЛИ dualTone включен - обновляем изображения
                        removeGeneratedImagesStitching(() => {
                            // ✅ Callback вызывается после загрузки новых изображений
                            requestAnimationFrame(() => {
                                requestAnimationFrame(() => {
                                    removeOpacity('str'); // показываем строчки после отрисовки новых изображений
                                });
                            });
                        });
                        
                        if (isJumpSeatsActive && isDualToneEnabled) {
                            // Если dualTone включен - jump seats уже видны, ничего не делаем
                        }
                    }
                }
            })
        });
    })();

});

function getActiveBatchGenImgs(slide) {
    const batchId = window.__genImgBatchId;
    return batchId
      ? slide.querySelectorAll(`img.gen-img[data-gen-type="main"][data-batch="${batchId}"]`)
      : slide.querySelectorAll(`img.gen-img[data-gen-type="main"]`);
  }
  
  function isReadyToPaint(img) {
    return !!(img && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0);
  }
  
  function ensureDecoded(img) {
    if (!img) return Promise.reject();
    // decode() есть не везде, но в современных браузерах обычно есть
    if (typeof img.decode === 'function') {
      return img.decode().catch(() => {}); // decode может падать — не критично
    }
    return Promise.resolve();
  }
  
  // showJump = true  -> показываем jump-seat-img
  // showJump = false -> показываем base (без jump-seat-img)
  function toggleJumpSeatsGenImagesSafe(showJump) {
    const slides = document.querySelectorAll('.builder-slider-block .main-slider .swiper-slide');
    if (!slides.length) return Promise.resolve(false);
  
    const activeType = (window.transmissionTypeGlob === 'manual') ? 'manual' : 'auto';
  
    // Собираем пары (current -> target) по каждому слайду
    const pairs = [];
  
    slides.forEach(slide => {
      const imgs = Array.from(getActiveBatchGenImgs(slide));
  
      const isTypeOk = (img) =>
        (activeType === 'manual' && img.classList.contains('manual-img')) ||
        (activeType === 'auto' && img.classList.contains('auto-img'));
  
      const isJump = (img) => img.classList.contains('jump-seat-img');
  
      const candidates = imgs.filter(isTypeOk);
      if (!candidates.length) return;
  
      // target = что хотим показать
      const target = candidates.find(img => showJump ? isJump(img) : !isJump(img));
      // current = что сейчас показывается (не disable)
      const current = candidates.find(img => !img.classList.contains('disable-gen-img'));
  
      if (!target) return;
  
      pairs.push({ slide, current, target, candidates });
    });
  
    if (!pairs.length) return Promise.resolve(false);
  
    // Ждём готовность всех target (load + decode), НЕ трогая current
    const waits = pairs.map(({ target }) => {
      if (isReadyToPaint(target)) return ensureDecoded(target);
  
      return new Promise(resolve => {
        const done = () => {
          target.removeEventListener('load', done);
          target.removeEventListener('error', done);
          ensureDecoded(target).finally(resolve);
        };
        target.addEventListener('load', done, { once: true });
        target.addEventListener('error', done, { once: true });
      });
    });
  
    return Promise.all(waits).then(() => {
      // Теперь переключаем “одним кадром”
      pairs.forEach(({ candidates, target }) => {
        candidates.forEach(img => {
          const shouldShow = (img === target);
          if (shouldShow) {
            img.classList.remove('disable-gen-img');
            img.classList.remove('opacity-img');
          } else {
            img.classList.add('disable-gen-img');
          }
        });
      });
  
      return true;
    });
  }
  
  

function setOneColorJumpSeats(colorName) {
    const jumpSeat = document.querySelector('.jump-seat');
    if (!jumpSeat) {
        return false;
    }


    const jumpSeatsSection = document.querySelector('.tones-section[data-category-name-tone="Rear Inward Seats Colors"]');
    const tone1Main = jumpSeatsSection?.querySelector('.main-tones-block .detail-item-block.tone1');
    const tone2Main = jumpSeatsSection?.querySelector('.main-tones-block .detail-item-block.tone2');
    
    if (!jumpSeatsSection || !tone1Main || !tone2Main ) return;

    const seatTone1Name = colorName;
    const seatTone2Name = colorName;
   
    const seatDetailTone1 = document.querySelector(
        `.detail-item-block[data-detail-category="Jump Seats"][data-detail-name="${seatTone1Name}"]`
    );
    const seatDetailTone2 = document.querySelector(
        `.detail-item-block[data-detail-category="Jump Seats"][data-detail-name="${seatTone2Name}"]`
    );

    if (seatDetailTone1) {
        const colorId = seatDetailTone1.dataset.detailId;
        tone1Main.dataset.colorId = colorId;
        const nameEl = tone1Main.querySelector('.name');
        if (nameEl) nameEl.textContent = seatTone1Name;
        tone1Main.classList.add('active');

    }
    
    if (seatDetailTone2) {
        const colorId = seatDetailTone2.dataset.detailId;
        tone2Main.dataset.colorId = colorId;
        const nameEl = tone2Main.querySelector('.name');
        if (nameEl) nameEl.textContent = seatTone2Name;
        tone2Main.classList.add('active');
    }
}

function displayJumpSeats(colorName, remove = null, savedOldColorId1 = null, savedOldColorId2 = null) {
    const jumpSeat = document.querySelector('.jump-seat');
    if (!jumpSeat) {
        return false;
    }

    // Работает только если jump seats включены
    if (!jumpSeat.classList.contains('active-seat')) {
        return false;
    }

    const mainSliderImages = document.querySelectorAll('.builder-slider-block .main-slider .swiper-slide');

    const jumpSeatsSection = document.querySelector('.tones-section[data-category-name-tone="Rear Inward Seats Colors"]');
    const tone1Main = jumpSeatsSection?.querySelector('.main-tones-block .detail-item-block.tone1');
    const tone2Main = jumpSeatsSection?.querySelector('.main-tones-block .detail-item-block.tone2');

    const stitchingSection = document.querySelector('.tones-section[data-category-name-tone="Stitching Color"]');
    const tone1StitchingNameEl = stitchingSection?.querySelector('.detail-item-block.tone1 .name');
    const stitchingSwitcher = stitchingSection?.querySelector('.main-tones-block');

    if (!jumpSeatsSection || !tone1Main || !tone2Main || !mainSliderImages.length) return;

    const getText = (el) => (el?.textContent || '').trim();

    // Названия (по твоей текущей логике)
    const seatTone1Name = colorName;
    const seatTone2Name = colorName;

    // Проверка: строчка отключена?
    const isStitchingDisabled = stitchingSwitcher?.classList.contains('disable-stitching');

    // Активный тон строчки (нужен только если строчка НЕ отключена)
    const activeStitchingTone = isStitchingDisabled
        ? ''
        : getText(tone1StitchingNameEl);

    // Деталь Jump Seats (tone1)
    const seatDetailTone1 = document.querySelector(
        `.detail-item-block[data-detail-category="Jump Seats"][data-detail-name="${seatTone1Name}"]`
    );

    // Деталь Jump Seats (tone2)
    const seatDetailTone2 = document.querySelector(
        `.detail-item-block[data-detail-category="Jump Seats"][data-detail-name="${seatTone2Name}"]`
    );

    // Деталь Jump Seats Stitching — ищем только если строчка включена
    const seatStitchingDetail = !isStitchingDisabled && activeStitchingTone
        ? document.querySelector(
            `.detail-item-block[data-detail-category="Jump Seats Stitching"][data-detail-name="${activeStitchingTone}"]`
        )
        : null;

    if (remove) {
        // Очистка старых картинок для смены цвета
        // ✅ ФИКС: Используем сохраненные старые значения, если они переданы, иначе читаем из dataset
        const oldColorId1 = savedOldColorId1 !== null ? savedOldColorId1 : tone1Main.dataset.colorId;
        if (oldColorId1) {
            const oldColor = jumpSeatsSection.querySelector('.detail-item-block[data-detail-id="' + oldColorId1 + '"]');
            if (oldColor) {
                removeImageTones(oldColor, mainSliderImages, 1);
            }
        }

        const oldColorId2 = savedOldColorId2 !== null ? savedOldColorId2 : tone2Main.dataset.colorId;
        if (oldColorId2) {
            const oldColor = jumpSeatsSection.querySelector('.detail-item-block[data-detail-id="' + oldColorId2 + '"]');
            if (oldColor) {
                removeImageTones(oldColor, mainSliderImages, 2);
            }
        }
        
        // Удаляем строчки
        const activeStitchingSeats = document.querySelector('.detail-item-block.active[data-detail-category="Jump Seats Stitching"]');
        if (activeStitchingSeats) {
            removeImage(activeStitchingSeats, mainSliderImages, []);
        }
        
        // СОЗДАЕМ НОВЫЕ КАРТИНКИ с правильными параметрами
        const interiorSection = document.querySelector('.tones-section[data-category-name-tone="Interior Color"]');
        const isCustomStitchingEnabled = !isStitchingDisabled;
        const isDualToneEnabled = interiorSection?.dataset.toneSwitch == 'true';
        // ✅ Скрываем jump seats только если Custom Stitching ВЫКЛЮЧЕН
        const shouldHideJumpSeats = !isCustomStitchingEnabled;
        
        if (seatDetailTone1) {
            const colorId = seatDetailTone1.dataset.detailId;
            createImageTones(seatDetailTone1, colorId, mainSliderImages, 1, null, shouldHideJumpSeats, 'jump');
            tone1Main.dataset.colorId = colorId;
            const nameEl = tone1Main.querySelector('.name');
            if (nameEl) nameEl.textContent = seatTone1Name;
            tone1Main.classList.add('active');
        }
        
        if (seatDetailTone2) {
            const colorId = seatDetailTone2.dataset.detailId;
            createImageTones(seatDetailTone2, colorId, mainSliderImages, 2, null, shouldHideJumpSeats, 'jump');
            tone2Main.dataset.colorId = colorId;
            const nameEl = tone2Main.querySelector('.name');
            if (nameEl) nameEl.textContent = seatTone2Name;
            tone2Main.classList.add('active');
        }
        
        // Создаем строчки
        if (seatStitchingDetail) {
            // Сначала удаляем класс 'active' у ВСЕХ Jump Seats Stitching
            document.querySelectorAll('.detail-item-block[data-detail-category="Jump Seats Stitching"]').forEach(el => {
                el.classList.remove('active');
            });
            
            const stitchingColorId = seatStitchingDetail.dataset.detailId;
            if (stitchingColorId) {
                createImageTones(
                    seatStitchingDetail,
                    stitchingColorId,
                    mainSliderImages,
                    1,
                    null,
                    shouldHideJumpSeats,
                    'jump'
                );
                seatStitchingDetail.classList.add('active');
            }
        }
        
        // ✅ Если Custom Stitching включен – показываем jump seats и строчки с небольшой задержкой
        if (!isStitchingDisabled) {
            setTimeout(() => {
                removeOpacity('jump');
            }, 100);
        }
    }else {
        // НОВАЯ ЛОГИКА:
        // Картинки jump seats уже созданы (через createImageTones в обработчике клика),
        // здесь только управляем видимостью через opacity.

        // Если Custom Stitching включен — убираем opacity у jump seats с небольшой задержкой
        if (!isStitchingDisabled) {
            setTimeout(() => {
                removeOpacity('jump'); // удаляет класс opacity-img у .jump-img
            }, 100);
        }

        // Обновляем подписи/состояние в UI
        if (seatDetailTone1) {
            const colorId = seatDetailTone1.dataset.detailId;
            if (colorId) {
                tone1Main.dataset.colorId = colorId;
                const nameEl = tone1Main.querySelector('.name');
                if (nameEl) nameEl.textContent = seatTone1Name;
                tone1Main.classList.add('active');
            }
        }

        if (seatDetailTone2) {
            const colorId = seatDetailTone2.dataset.detailId;
            if (colorId) {
                tone2Main.dataset.colorId = colorId;
                const nameEl = tone2Main.querySelector('.name');
                if (nameEl) nameEl.textContent = seatTone2Name;
                tone2Main.classList.add('active');
            }
        }

        // Строчки jump seats уже созданы при включении jump seats, просто показываем их если Custom Stitching включен
        // Не создаем новые строчки через click() - они уже есть, просто скрыты
    }
}

function snapshotImageSrc(container) {
    return new Set(
        [...container.querySelectorAll('img')]
            .map(img => (img.currentSrc || img.src || '').trim())
            .filter(Boolean)
    );
}

function waitForNewImages(container, beforeSet) {
    const newImgs = [...container.querySelectorAll('img')].filter(img => {
        const s = (img.currentSrc || img.src || '').trim();
        return s && !beforeSet.has(s);
    });

    if (!newImgs.length) return Promise.resolve();

    return Promise.all(
        newImgs.map(img => {
            // decode — лучший вариант, если поддерживается
            if (img.decode) return img.decode().catch(() => {});
            // fallback
            if (img.complete && img.naturalWidth > 0) return Promise.resolve();
            return new Promise(res => { img.onload = img.onerror = res; });
        })
    );
}

function withTimeout(promise, ms = 8000) {
    return Promise.race([
        promise,
        new Promise(res => setTimeout(res, ms))
    ]);
}

function clickJumpSeatsTone(currentTone, name, typeEl = null, opacity = true) {
    let jumpSeat = document.querySelector('.jump-seat')
    if (!jumpSeat) {
        return false;
    }

    if (jumpSeat.classList.contains('active-seat')) {
        if (currentTone) {
            const jumpSeatsSection = document.querySelector('.tones-section[data-category-name-tone="Rear Inward Seats Colors"]')
            let stitchingSwitcher = document.querySelector('.tones-section[data-category-name-tone="Stitching Color"] .main-tones-block');

            const tone1 = jumpSeatsSection.querySelector('.main-tones-block .detail-item-block.tone1');
            const tone2 = jumpSeatsSection.querySelector('.main-tones-block .detail-item-block.tone2');
            const detail = jumpSeatsSection.querySelector('.category-details-tones .detail-item-block[data-detail-name="' + name + '"]')
            let activeTone;
            const mainSliderImages = document.querySelectorAll('.builder-slider-block .main-slider .swiper-slide');

            if (currentTone == 'all'){
                // Проверяем состояние перед созданием скрытых картинок
                const interiorSection = document.querySelector('.tones-section[data-category-name-tone="Interior Color"]');
                const isCustomStitchingEnabled = stitchingSwitcher && !stitchingSwitcher.classList.contains('disable-stitching');
                const isDualToneEnabled = interiorSection?.dataset.toneSwitch == 'true';
                
                // ✅ Используем переданный параметр opacity, если он false - НЕ скрываем
                // Если opacity === false (вызов из Interior Color), то shouldHideJumpSeats = false
                // Иначе скрываем только если Custom Stitching выключен
                const shouldHideJumpSeats = (opacity === false) ? false : !isCustomStitchingEnabled;
                
                if (stitchingSwitcher.classList.contains('disable-stitching')) {
                    // Сначала удаляем класс 'active' у ВСЕХ Jump Seats Stitching
                    document.querySelectorAll('.detail-item-block[data-detail-category="Jump Seats Stitching"]').forEach(el => {
                        el.classList.remove('active');
                    });
                    
                    let seatStitchingDetail = document.querySelector('.detail-item-block[data-detail-category="Jump Seats Stitching"][data-detail-name="' + name + '"]');
                    if (seatStitchingDetail) {
                        removeImage(seatStitchingDetail, mainSliderImages, []);

                        // Создаем строчки напрямую, не через click()
                        const stitchingColorId = seatStitchingDetail.dataset.detailId;
                        if (stitchingColorId) {
                            createImageTones(
                                seatStitchingDetail,
                                stitchingColorId,
                                mainSliderImages,
                                1, // tone 1
                                null,
                                true, // opacity=true (скрыть, Custom Stitching выключен)
                                'jump' // тип 'jump'
                            );
                            seatStitchingDetail.classList.add('active');
                        }
                    }
                }

                let activeToneNumber;

                let colorCode = '';
                let colorId = detail.dataset.detailId;

                let colorName = detail.dataset.detailName
                let slug = colorName
                    .toLowerCase()
                    .replace(/\s+/g, '-')
                    .replace(/[^a-z0-9\-]/g, '')
                    .replace(/\-+/g, '-')
                    .replace(/^\-+|\-+$/g, '');


                // color.classList.add('select-tone')
                detail.classList.add('select-tone', `select-tone-1`);
                detail.classList.add(`select-tone-2`);


                let oldColorId1 = tone1.dataset.colorId

                if (oldColorId1) {
                    let oldColor = jumpSeatsSection.querySelector('.detail-item-block[data-detail-id="' + oldColorId1 + '"]')
                    if (oldColorId1 !== colorId) {
                        oldColor.classList.remove('select-tone', `select-tone-1`);
                    }

                    // Используем правильную логику скрытия
                    if (shouldHideJumpSeats) {
                        createImageTones(detail, colorId, mainSliderImages, 1, oldColor, true, 'jump')
                    } else {
                        createImageTones(detail, colorId, mainSliderImages, 1, oldColor, false, 'jump')
                    }
                } else {
                    if (shouldHideJumpSeats) {
                    createImageTones(detail, colorId, mainSliderImages, 1, null, true, 'jump')
                    } else {
                        createImageTones(detail, colorId, mainSliderImages, 1, null, false, 'jump')
                    }
                }

                tone1.querySelector('.name').textContent = name
                tone1.classList.remove('display-name')
                tone1.dataset.colorId = colorId
                tone1.classList.remove('active-tone');
                
                // Показываем jump seats только если они не должны быть скрыты (с задержкой для синхронизации)
                if (!shouldHideJumpSeats) {
                    setTimeout(() => {
                        removeOpacity('jump');
                    }, 100);
                }

                let oldColorId2 = tone2.dataset.colorId

                if (oldColorId2) {
                    let oldColor = jumpSeatsSection.querySelector('.detail-item-block[data-detail-id="' + oldColorId2 + '"]')
                    if (oldColorId1 !== colorId) {
                        oldColor.classList.remove('select-tone', `select-tone-2`);
                    }

                    // Используем правильную логику скрытия
                    if (shouldHideJumpSeats) {
                        createImageTones(detail, colorId, mainSliderImages, 2, oldColor, true, 'jump')
                    } else {
                        createImageTones(detail, colorId, mainSliderImages, 2, oldColor, false, 'jump')
                    }
                } else {
                    if (shouldHideJumpSeats) {
                    createImageTones(detail, colorId, mainSliderImages, 2, null, true, 'jump')
                    } else {
                        createImageTones(detail, colorId, mainSliderImages, 2, null, false, 'jump')
                    }
                }

                tone2.querySelector('.name').textContent = name
                tone2.classList.remove('display-name')
                tone2.dataset.colorId = colorId
                tone2.classList.remove('active-tone');

                // Показываем jump seats только если они не должны быть скрыты (с задержкой для синхронизации)
                if (!shouldHideJumpSeats) {
                    setTimeout(() => {
                        removeOpacity('jump');
                    }, 100);
                }
            } else {

                if (currentTone == 1) {
                    activeTone = tone1;

                    if (stitchingSwitcher.classList.contains('disable-stitching')) {
                        let seatStitchingDetail = document.querySelector('.detail-item-block[data-detail-category="Jump Seats Stitching"][data-detail-name="' + name + '"]');
                        if (seatStitchingDetail) {
                            removeImage(seatStitchingDetail, mainSliderImages, []);
                            seatStitchingDetail.click();
                        }
                    }
                } else if (currentTone == 2) {
                    activeTone = tone2;
                }

                let activeToneNumber;

                let colorCode = '';
                let colorId = detail.dataset.detailId;

                let colorName = detail.dataset.detailName
                let slug = colorName
                    .toLowerCase()
                    .replace(/\s+/g, '-')
                    .replace(/[^a-z0-9\-]/g, '')
                    .replace(/\-+/g, '-')
                    .replace(/^\-+|\-+$/g, '');

                activeToneNumber = activeTone.dataset.tone;

                // color.classList.add('select-tone')
                detail.classList.add('select-tone', `select-tone-${activeToneNumber}`);
                if (activeTone) {
                    activeTone.classList.remove('empty-tone')
                }


                // Проверяем состояние перед созданием скрытых картинок
                const interiorSection = document.querySelector('.tones-section[data-category-name-tone="Interior Color"]');
                const isCustomStitchingEnabled = stitchingSwitcher && !stitchingSwitcher.classList.contains('disable-stitching');
                const isDualToneEnabled = interiorSection?.dataset.toneSwitch == 'true';
                
                // ✅ Используем переданный параметр opacity, если он false - НЕ скрываем
                // Если opacity === false (вызов из Interior Color), то shouldHideJumpSeats = false
                // Иначе скрываем только если Custom Stitching выключен
                const shouldHideJumpSeats = (opacity === false) ? false : !isCustomStitchingEnabled;

                let oldColorId = activeTone.dataset.colorId

                if (oldColorId) {
                    let oldColor = jumpSeatsSection.querySelector('.detail-item-block[data-detail-id="' + oldColorId + '"]')
                    if (oldColorId !== colorId) {
                        oldColor.classList.remove('select-tone', `select-tone-${activeToneNumber}`);
                    }

                    // Используем правильную логику скрытия
                    if (shouldHideJumpSeats) {
                        createImageTones(detail, colorId, mainSliderImages, activeToneNumber, oldColor, true, 'jump')
                    } else {
                        createImageTones(detail, colorId, mainSliderImages, activeToneNumber, oldColor, false, 'jump')
                    }
                } else {
                    if (shouldHideJumpSeats) {
                    createImageTones(detail, colorId, mainSliderImages, activeToneNumber, null, true, 'jump')
                    } else {
                        createImageTones(detail, colorId, mainSliderImages, activeToneNumber, null, false, 'jump')
                    }
                }

                activeTone.querySelector('.name').textContent = name
                activeTone.classList.remove('display-name')
                activeTone.dataset.colorId = colorId
                activeTone.classList.remove('active-tone');
                
                // ✅ Если Custom Stitching включен – показываем jump seats с небольшой задержкой (картинки добавляются через setTimeout)
                if (isCustomStitchingEnabled) {
                    setTimeout(() => {
                        removeOpacity('jump');
                    }, 100);
                }

                // Показываем jump seats только если они не должны быть скрыты (с задержкой для синхронизации)
                if (!shouldHideJumpSeats) {
                    setTimeout(() => {
                        removeOpacity('jump');
                    }, 100);
                }

            }
        }

    }
}


function disableTransmissionByEngine(detail){
    let categoryDetail = detail.dataset.detailCategory;
    if ('Engine' !== categoryDetail){
        return false;
    }

    let autoTransmissionDetail = document.querySelector('.detail-item-block[data-detail-name="Automatic Transmission"]');
    let manualTransmissionDetail = document.querySelector('.detail-item-block[data-detail-name="Manual Transmission"]');

    let detailName = detail.dataset.detailName;
    if ('LS3 V8' == detailName){
        if (!autoTransmissionDetail.classList.contains('active')) {
            autoTransmissionDetail.click();
            toggleTransmissionStitchingByDetail(autoTransmissionDetail)
        }
        manualTransmissionDetail.style.display = 'none'

    }else{
        if (!manualTransmissionDetail.classList.contains('active')) {
            manualTransmissionDetail.click();
            toggleTransmissionStitchingByDetail(manualTransmissionDetail)
        }
        manualTransmissionDetail.style.display = 'block'
    }

    //LS3 V8
}

function removeTransmissionImage(){
    const autoBlockItem = document.querySelector('.category-details [data-detail-category="Automatic Transmission Stitching"]');
    const manualBlockItem = document.querySelector('.category-details [data-detail-category="Manual Transmission Stitching"]');

    if (autoBlockItem || manualBlockItem){
        const mainSliderImages = document.querySelectorAll('.builder-slider-block .main-slider .swiper-slide');


        const autoDetails = document.querySelectorAll('.detail-item-block[data-detail-category="Automatic Transmission Stitching"]');
        autoDetails.forEach((detail)=>{
            if (detail.classList.contains('active')){
                // detail.click();
                removeImage(detail,mainSliderImages, []);
            }
            // detail.classList.remove('active')
        });
        const manualDetails = document.querySelectorAll('.detail-item-block[data-detail-category="Manual Transmission Stitching"]');
        manualDetails.forEach((detail)=>{
            if (detail.classList.contains('active')){
                // detail.click();
                removeImage(detail,mainSliderImages, []);
            }
            // detail.classList.remove('active')
        });








    }

    // if
}
function removeOpacity(type = null, custStitch = null) {
    // const mainSliderImages = document.querySelectorAll('.builder-slider-block .main-slider .swiper-slide');
    // if (!mainSliderImages){
    //     return false;
    // }
    let opacityImg = [];
    if (!type){
        opacityImg = document.querySelectorAll('.builder-slider-block .main-slider .opacity-img');
    }else if(type == 'str'){
        opacityImg = document.querySelectorAll('.builder-slider-block .main-slider .opacity-img.str-img');
    }else if(type == 'interior'){
        opacityImg = document.querySelectorAll('.builder-slider-block .main-slider .opacity-img.interior-img');
    }else if (type == 'jump'){
        opacityImg = document.querySelectorAll('.builder-slider-block .main-slider .opacity-img.jump-img');

    }
    if (opacityImg){

        // ✅ ФИКС: Очищаем предыдущий таймер при каждом новом вызове
        if (window.opacityTimer) {
            clearTimeout(window.opacityTimer);
            window.opacityTimer = null;
        }

        if (custStitch) {
            window.opacityTimer = setTimeout(() => {
                opacityImg.forEach((img)=>{
                    img.classList.remove('opacity-img')
                });
                window.opacityTimer = null;
            }, 1000);
        }else {
            opacityImg.forEach((img)=>{
                img.classList.remove('opacity-img')
            });
        }

    }

}
function oneToneColor(name){
    const interiorColor = document.querySelector('.tones-section[data-category-name-tone="Interior Color"]');
    if (!interiorColor){
        return false;
    }

    const tone1 = interiorColor.querySelector('.main-tones-block .detail-item-block.tone1');
    const tone2 = interiorColor.querySelector('.main-tones-block .detail-item-block.tone2');

    const detail = interiorColor.querySelector('.category-details-tones .detail-item-block[data-detail-name="' + name + '"]')

    // tone1.click();
    // detail.click();
    clickInteriorTone(tone1, detail, interiorColor, 'interior');
    clickInteriorTone(tone2, detail, interiorColor, 'interior');

    const stitchingColor = document.querySelector('.tones-section[data-category-name-tone="Stitching Color"]');
    let stitchingBlockDetail = stitchingColor.querySelector('.category-details-tones');

    if (stitchingColor && stitchingBlockDetail.classList.contains('disable-stitching')){
        const tone1St = stitchingColor.querySelector('.main-tones-block .detail-item-block.tone1');
        const tone2St = stitchingColor.querySelector('.main-tones-block .detail-item-block.tone2');

        const detailSt = stitchingColor.querySelector('.category-details-tones .detail-item-block[data-detail-name="' + name + '"]')

        // tone1.click();
        // detail.click();
        clickInteriorTone(tone1St, detailSt, stitchingColor, 'str');
        clickInteriorTone(tone2St, detailSt, stitchingColor, 'str');



    }

}

function toneStitchingConnectInteriorDualTone(tone){
    const mainSliderImages = document.querySelectorAll('.builder-slider-block .main-slider .swiper-slide');


    let interiorName = tone.querySelector('.name').textContent;
    let colorId = tone.dataset.detailId;
    let colorItemBg = tone.querySelector('.detail-bg');
    if (colorItemBg){
        let colorCode = colorItemBg.dataset.color;

    }


    const autoBlockItem = document.querySelector('.category-details [data-detail-category="Automatic Transmission Stitching"]');
    const manualBlockItem = document.querySelector('.category-details [data-detail-category="Manual Transmission Stitching"]');

    if (!autoBlockItem || !manualBlockItem) return;

    const autoDetails = document.querySelectorAll('.detail-item-block[data-detail-category="Automatic Transmission Stitching"]');
    autoDetails.forEach((detail)=>{
        if (detail.classList.contains('active')){
            removeImage(detail,mainSliderImages, []);
            detail.classList.remove('active')

            // detail.click();
        }           // detail.classList.remove('active')
    });
    const manualDetails = document.querySelectorAll('.detail-item-block[data-detail-category="Manual Transmission Stitching"]');
    manualDetails.forEach((detail)=>{
        if (detail.classList.contains('active')){
            removeImage(detail,mainSliderImages, []);
            // detail.click();
            detail.classList.remove('active')

        }
    });


    const autoBlock = autoBlockItem.closest('.category-details');
    const manualBlock = manualBlockItem.closest('.category-details');

    let visibleStitchingBlock = null;

    if (transmissionTypeGlob == 'auto') {
        visibleStitchingBlock = autoBlock;
    } else if (transmissionTypeGlob == 'manual') {
        visibleStitchingBlock = manualBlock;
    }

    if (!visibleStitchingBlock) return;


    let stitchingDetail = visibleStitchingBlock.querySelector('.detail-item-block[data-detail-name="' + interiorName + '"]');
    if (stitchingDetail){
        stitchingDetail.click();
        // setTimeout(() => {
        //     const transmissionImgs = document.querySelectorAll('.builder-slider-block .main-slider img.added_detail[data-detail-category="Automatic Transmission Stitching"], .builder-slider-block .main-slider img.added_detail[data-detail-category="Manual Transmission Stitching"]');
        //     console.log(transmissionImgs);
        //     transmissionImgs.forEach(img => img.classList.add('opacity-img'));
        //     transmissionImgs.forEach(img => img.classList.add('str-img'));

            
        // }, 500);
       
    }

    // let jumpSeat = document.querySelector('.jump-seat')
    //
    // if(jumpSeat && jumpSeat.classList.contains('active-seat')) {
    //     let seatStitchingDetail = document.querySelector('.detail-item-block[data-detail-category="Jump Seats Stitching"][data-detail-name="' + interiorName + '"]');
    //     if (seatStitchingDetail) {
    //         let colorId = seatStitchingDetail.dataset.detailId;
    //         // jumpSeat.dataset.tone1 = colorId;
    //         seatStitchingDetail.click();
    //         // createImageTones(seatStitchingDetail, colorId, mainSliderImages, 1)
    //     }
    // }



}

function clickInteriorTone(activeTone, color, section, typeEl = null, opacity = true){
    if (activeTone) {
        const mainSliderImages = document.querySelectorAll('.builder-slider-block .main-slider .swiper-slide');

        let activeToneNumber;
        let type = color.querySelector('.detail-image');
        let colorCode = '';
        let name = color.querySelector('.name').textContent;
        let colorId = color.dataset.detailId;

        let colorName = color.dataset.detailName
        let slug = colorName
            .toLowerCase()
            .replace(/\s+/g, '-')
            .replace(/[^a-z0-9\-]/g, '')
            .replace(/\-+/g, '-')
            .replace(/^\-+|\-+$/g, '');

        let src = '';
        if (type) {

            let image = type.querySelector('img');
            src = image.src;

        } else {
            let colorItem = color.querySelector('.detail-bg');
            colorCode = colorItem.dataset.color;
        }

        activeToneNumber = activeTone.dataset.tone;

        // color.classList.add('select-tone')
        color.classList.add('select-tone', `select-tone-${activeToneNumber}`);
        if (activeTone) {
            activeTone.classList.remove('empty-tone')
        }


        if (type) {
            let imgBlockOne = activeTone.querySelector('.detail-image img');
            imgBlockOne.src = src;

        } else {
            let bgBlockTwo = activeTone.querySelector('.detail-bg')
            bgBlockTwo.style.background = colorCode;
        }
        let oldColorId = activeTone.dataset.colorId

        if (oldColorId) {
            let oldColor = section.querySelector('.detail-item-block[data-detail-id="' + oldColorId + '"]')
            // oldColor.classList.remove('select-tone');
            if (oldColorId !== colorId){
                oldColor.classList.remove('select-tone', `select-tone-${activeToneNumber}`);
            }

            if (opacity){
                createImageTones(color, colorId, mainSliderImages, activeToneNumber, oldColor, true, typeEl)

            }else {
                createImageTones(color, colorId, mainSliderImages, activeToneNumber, oldColor, false, typeEl)

            }

            // removeImageTones(oldColor, mainSliderImages, activeToneNumber)
        } else {
            createImageTones(color, colorId, mainSliderImages, activeToneNumber, true, typeEl)

        }

        // removeGeneratedImages(slug)


        activeTone.querySelector('.name').textContent = name
        activeTone.classList.remove('display-name')
        activeTone.dataset.colorId = colorId
        activeTone.classList.remove('active-tone');

    }

}

function oneTranssmision(name, click = false){


    const autoBlockItem = document.querySelector('.category-details [data-detail-category="Automatic Transmission Stitching"]');
    const manualBlockItem = document.querySelector('.category-details [data-detail-category="Manual Transmission Stitching"]');

    if (autoBlockItem || manualBlockItem){
        const mainSliderImages = document.querySelectorAll('.builder-slider-block .main-slider .swiper-slide');


        const autoDetails = document.querySelectorAll('.detail-item-block[data-detail-category="Automatic Transmission Stitching"]');
        autoDetails.forEach((detail)=>{
            if (detail.classList.contains('active')){
                // detail.click();
                removeImage(detail,mainSliderImages, []);
                detail.classList.remove('active')
            }
            // detail.classList.remove('active')
        });
        const manualDetails = document.querySelectorAll('.detail-item-block[data-detail-category="Manual Transmission Stitching"]');
        manualDetails.forEach((detail)=>{
            if (detail.classList.contains('active')){
                // detail.click();
                removeImage(detail,mainSliderImages, []);
                detail.classList.remove('active')
            }
            // detail.classList.remove('active')
        });




        const autoBlock = autoBlockItem.closest('.category-details');
        const manualBlock = manualBlockItem.closest('.category-details');

        let visibleStitchingBlock = null;

        if (transmissionTypeGlob == 'auto') {
            visibleStitchingBlock = autoBlock;
        } else if (transmissionTypeGlob == 'manual') {
            visibleStitchingBlock = manualBlock;
        }
        // if (autoBlock.classList.contains('checked-block')) {
        //     visibleStitchingBlock = autoBlock;
        // } else if (manualBlock.classList.contains('checked-block')) {
        //     visibleStitchingBlock = manualBlock;
        // }

        if (!visibleStitchingBlock) return;


        let stitchingDetail = visibleStitchingBlock.querySelector('.detail-item-block[data-detail-name="' + name + '"]');
        if (stitchingDetail) {
            if(click){
                stitchingDetail.click();
            }else {
                stitchingDetail.classList.add('active');
            }
            // stitchingDetail.click();
        }

    }
}
function oneToneStitchingDisconnect(colorName){
    const interiorSection = document.querySelector('.tones-section[data-category-name-tone="Stitching Color"]')
    if (!interiorSection){
        return false;
    }

    let toneOne = interiorSection.querySelector('.main-tones-block .tone1')
    let toneOneName = interiorSection.querySelector('.main-tones-block .tone1 .detail-content .name')
    let toneTwo = interiorSection.querySelector('.main-tones-block .tone2')
    let toneTwoName = interiorSection.querySelector('.main-tones-block .tone2 .detail-content .name')

    const colorIdOne = toneOne.dataset.colorId;
    const colorIdTwo = toneTwo.dataset.colorId;

    const toneColorOne = interiorSection.querySelector('.category-details-tones .detail-item-block[data-detail-id="' + colorIdOne + '"]')
    const toneColorTwo = interiorSection.querySelector('.category-details-tones .detail-item-block[data-detail-id="' + colorIdTwo + '"]')

    if (!toneColorOne.classList.contains('select-tone-1')){
        let oldTone1 = interiorSection.querySelector('.category-details-tones .detail-item-block.select-tone-1');
        oldTone1.classList.remove('select-tone-1');
        toneColorOne.classList.add('select-tone-1');
        toneColorOne.classList.add('select-tone');
        toneOneName.innerText = toneColorOne.querySelector('.detail-content .name').innerText.trim()
    }

    if (!toneColorTwo.classList.contains('select-tone-2')){
        let oldTone2 = interiorSection.querySelector('.category-details-tones .detail-item-block.select-tone-2');
        oldTone2.classList.remove('select-tone-2');
        toneColorTwo.classList.add('select-tone-2');
        toneColorTwo .classList.add('select-tone');
        toneTwoName.innerText = toneColorTwo.querySelector('.detail-content .name').innerText.trim()
    }


    let type1 = toneColorOne.querySelector('.detail-image');
    let type2 = toneColorTwo.querySelector('.detail-image');

    let src = '';
    let src1 = '';
    let src2 = '';
    let colorCode = '';
    if (type1) {

        let image1 = type1.querySelector('img');
        let image2 = type2.querySelector('img');
        src1 = image1.src;
        src2 = image2.src;

    } else {
        let colorItem = toneColorOne.querySelector('.detail-bg');
        colorCode = colorItem.dataset.color;
    }
    let toneFields = interiorSection.querySelectorAll('.interior-color-tone');

    toneFields.forEach((stitchingTone, index )=>{
        if (index == '0'){
            src=src1;
        }else if (index == '1'){
            src = src2;
        }

        let toneName = stitchingTone.querySelector('.name');
        toneName.innerHTML = name.trim()
        let imgBlock = stitchingTone.querySelector('.detail-image');
        let bgBlockTwo = stitchingTone.querySelector('.detail-bg')

        if (type1) {
            let imgBlockOne = stitchingTone.querySelector('.detail-image img');
            imgBlockOne.src = src;
            imgBlock.style.display = 'block'
            bgBlockTwo.style.background = '';


        } else {
            bgBlockTwo.style.background = colorCode;
            imgBlock.style.display = 'none'
        }
    });
}
function oneToneStitchingConnect(colorName){
    const stitchingToneSection = document.querySelector('.tones-section[data-category-name-tone="Stitching Color"]');
    if (!stitchingToneSection) {
        return false;
    }

    let stitchingBlockDetail = stitchingToneSection.querySelector('.category-details-tones');

    if (!stitchingBlockDetail.classList.contains('disable-stitching')) {

    }

    let oldTone1 = stitchingToneSection.querySelector('.detail-item-block.select-tone-1');
    let oldTone2 = stitchingToneSection.querySelector('.detail-item-block.select-tone-2');
    oldTone1.classList.remove('select-tone-1')
    oldTone2.classList.remove('select-tone-2')


    let currentColor = stitchingToneSection.querySelector('.detail-item-block[data-detail-name="' + colorName + '"]');
    currentColor.classList.add('select-tone-1')
    currentColor.classList.add('select-tone-2')
    let name = currentColor.querySelector('.name').textContent;

    let type = currentColor.querySelector('.detail-image');

    let src = '';
    let colorCode = '';
    if (type) {

        let image = type.querySelector('img');
        src = image.src;

    } else {
        let colorItem = currentColor.querySelector('.detail-bg');
        colorCode = colorItem.dataset.color;
    }
    let toneFields = stitchingToneSection.querySelectorAll('.interior-color-tone');

    toneFields.forEach((stitchingTone)=>{

        let toneName = stitchingTone.querySelector('.name');
        toneName.innerHTML = name.trim()
        let imgBlock = stitchingTone.querySelector('.detail-image');
        let bgBlockTwo = stitchingTone.querySelector('.detail-bg')

        if (type) {
            let imgBlockOne = stitchingTone.querySelector('.detail-image img');
            imgBlockOne.src = src;
            imgBlock.style.display = 'block'
            bgBlockTwo.style.background = '';


        } else {
            bgBlockTwo.style.background = colorCode;
            imgBlock.style.display = 'none'
        }
    });



}

function nextPaint(frames = 2) {
    return new Promise((resolve) => {
        const step = (n) => requestAnimationFrame(() => (n <= 1 ? resolve() : step(n - 1)));
        step(frames);
    });
}

function waitImgReady(img) {
    if (!img) return Promise.resolve();

    // 이미 загружено
    if (img.complete && img.naturalWidth > 0) return Promise.resolve();

    // decode() лучше всего убирает “вспышки”
    if (img.decode) {
        return img.decode().catch(() => {
            return new Promise((res) => img.addEventListener('load', res, { once: true }));
        });
    }

    return new Promise((res) => img.addEventListener('load', res, { once: true }));
}

function waitAllImgsReady(imgs) {
    return Promise.all([...imgs].map(waitImgReady));
}


function removeGeneratedImagesStitching(onComplete = null){
    const mainSliderImages = document.querySelector('.builder-slider-block .main-slider');
    // const genImages = mainSliderImages.querySelectorAll('img.gen-img');
    // genImages.forEach((img)=>{
    //     img.remove();
    // });

    const interiorSection = document.querySelector('.tones-section[data-category-name-tone="Interior Color"]')
    if (!interiorSection){
        if (onComplete) onComplete();
        return false;
    }
    const stitchingSection = document.querySelector('.tones-section[data-category-name-tone="Stitching Color"]')
    let stitchingToneOne = stitchingSection.querySelector('.category-details-tones .select-tone-1')
    let stitchingToneOneBlock = stitchingSection.querySelector('.tone-blocks .tone2')
    toneStitchingConnectClick(stitchingSection,stitchingToneOne, stitchingToneOneBlock)

    let toneOne = interiorSection.querySelector('.category-details-tones .select-tone-1')
    let colorName = toneOne.dataset.detailName

    const safeComplete = async () => {
        try {
            // ВАЖНО:
            // Лучше всего ждать “сгенерированную базу”.
            // Если в insertGeneratedImagesStitching ты можешь ставить класс gen-img на базовые картинки — это идеально.
            // Если нет — ждём просто все <img> в слайдере (чуть тяжелее, но стабильно).
            const genImgs = mainSlider.querySelectorAll('img.gen-img');
            const targetImgs = genImgs.length ? genImgs : mainSlider.querySelectorAll('img');

            await waitAllImgsReady(targetImgs);
            await nextPaint(2);
        } catch(e) {
            // если что-то пошло не так — не блокируем UI
        }

        if (typeof onComplete === 'function') onComplete();
    };
    // ✅ Передаем callback в insertGeneratedImagesStitching
    insertGeneratedImagesStitching(colorName, safeComplete);

}

function removeGeneratedImages(){
    // Сбрасываем глобальные переменные генерации, чтобы остановить асинхронные операции
    window.__genImgBatchId = null;
    window.__genImgBatchIdNoStitch = null;
    window.__activeGenMode = null;
    
    // Очищаем таймеры
    if (window.genImgTimer) {
        clearTimeout(window.genImgTimer);
        window.genImgTimer = null;
    }
    if (window.genImgTimerNoStitch) {
        clearTimeout(window.genImgTimerNoStitch);
        window.genImgTimerNoStitch = null;
    }
    
    const mainSliderImages = document.querySelector('.builder-slider-block .main-slider');
    const genImages = mainSliderImages.querySelectorAll('img.gen-img');
    genImages.forEach((img)=>{
        img.remove();
    });


    const interiorSection = document.querySelector('.tones-section[data-category-name-tone="Interior Color"]')
    if (!interiorSection){
        return false;
    }

    let toneOne = interiorSection.querySelector('.main-tones-block .tone1')
    let toneOneName = interiorSection.querySelector('.main-tones-block .tone1 .detail-content .name')
    let toneTwo = interiorSection.querySelector('.main-tones-block .tone2')
    let toneTwoName = interiorSection.querySelector('.main-tones-block .tone2 .detail-content .name')

    const colorIdOne = toneOne.dataset.colorId;
    const colorIdTwo = toneTwo.dataset.colorId;

    const toneColorOne = interiorSection.querySelector('.category-details-tones .detail-item-block[data-detail-id="' + colorIdOne + '"]')
    const toneColorTwo = interiorSection.querySelector('.category-details-tones .detail-item-block[data-detail-id="' + colorIdTwo + '"]')

    if (!toneColorOne.classList.contains('select-tone-1')){
        let oldTone1 = interiorSection.querySelector('.category-details-tones .detail-item-block.select-tone-1');
        oldTone1.classList.remove('select-tone-1');
        toneColorOne.classList.add('select-tone-1');
        toneColorOne.classList.add('select-tone');
        toneOneName.innerText = toneColorOne.querySelector('.detail-content .name').innerText.trim()
    }

    if (!toneColorTwo.classList.contains('select-tone-2')){
        let oldTone2 = interiorSection.querySelector('.category-details-tones .detail-item-block.select-tone-2');
        oldTone2.classList.remove('select-tone-2');
        toneColorTwo.classList.add('select-tone-2');
        toneColorTwo .classList.add('select-tone');
        toneTwoName.innerText = toneColorTwo.querySelector('.detail-content .name').innerText.trim()

    }
    // oneToneStitchingDisconnect();

}


/**
 * ============================================================
 *  NOSTITCH (without-stitching)
 * ============================================================
 */
function insertGeneratedImagesStitching(slug, onComplete = null) {
    slug = (slug || '').toLowerCase().replace(/\s+/g, '-');

    const slides = document.querySelectorAll('.builder-slider-block .main-slider .swiper-slide');
    if (!slides || !slides.length) {
        if (onComplete) onComplete();
        return false;
    }

    const interiorColorSection = document.querySelector('.tones-section[data-category-name-tone="Interior Color"]');
    if (!interiorColorSection) {
        if (onComplete) onComplete();
        return false;
    }

    const interiorSwitch = interiorColorSection.dataset.toneSwitch;
    if (interiorSwitch == 'true') {
        if (onComplete) onComplete();
        return false;
    }

    const batchId = String(Date.now()) + '_' + Math.random().toString(16).slice(2);
    window.__genImgBatchIdNoStitch = batchId;
    window.__activeGenMode = 'nostitch';

    const jumpSeatsSwitch = document.querySelector('.jump-seat-div .jump-seat');

    let basePath = '';
    // if (jumpSeatsSwitch && jumpSeatsSwitch.classList.contains('active-seat')) {
    //     basePath = `/wp-content/themes/divi-child/interior_colors/${slug}/jump-seats/without-stitching/`;
    //     // basePath = `/wp-content/themes/divi-child/interior_colors_new_1/${slug}/jump-seats/without-stitching/`;
    // } else {
        basePath = `/wp-content/themes/divi-child/interior_colors/${slug}/without-stitching/`;
        // basePath = `/wp-content/themes/divi-child/interior_colors_new_1/${slug}/without-stitching/`;
    // }

    const angleZindex = { 1:27,2:15,3:19,4:11,5:10,6:8,7:15,8:3,9:3,10:3 };

    // помечаем старые nostitch как prev
    slides.forEach(slide => {
        slide.querySelectorAll('img.gen-img[data-gen-type="nostitch"]').forEach(img => img.classList.add('gen-prev'));
    });

    let pending = 0;
    let finalized = false;

    const forceHideStitchingNow = () => {
        // В момент переключения на without-stitching СКРЫВАЕМ строчки,
        // чтобы не было наложения на "без строчки".
        const strImgs = document.querySelectorAll('.builder-slider-block .main-slider img.str-img');
        strImgs.forEach(img => img.classList.add('opacity-img')); // ✅ ДОБАВЛЯЕМ, а не удаляем!

        // НО jump seats и их строчки НЕ трогаем - они управляются отдельно через removeOpacity('jump')

        // Если где-то есть таймер, который через 2s снимает opacity-img — гасим его.
        if (window.opacityTimer) {
            clearTimeout(window.opacityTimer);
            window.opacityTimer = null;
        }
    };

    const finalize = () => {
        if (finalized) return;
        finalized = true;

        if (window.__genImgBatchIdNoStitch !== batchId) return;
        if (window.__activeGenMode !== 'nostitch') return;

        // 1) показать новые nostitch
        slides.forEach(slide => {
            slide.querySelectorAll(`img.gen-img[data-gen-type="nostitch"][data-batch="${batchId}"]`).forEach(newImg => {
                newImg.classList.remove('is-loading');
                newImg.classList.add('is-ready');
                newImg.classList.remove('new');
                newImg.classList.add('old');
            });
        });

        // 2) Ждем 2 фрейма для отрисовки новых nostitch
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                // Guard: проверяем, что новые nostitch действительно загружены
                let hasAnyNew = false;
                let allNewReady = true;
                
                for (const slide of slides) {
                    const newNostitch = slide.querySelectorAll(`img.gen-img[data-gen-type="nostitch"][data-batch="${batchId}"]`);
                    if (newNostitch.length > 0) {
                        hasAnyNew = true;
                        // Проверяем, что все новые картинки имеют класс is-ready
                        newNostitch.forEach(img => {
                            if (!img.classList.contains('is-ready')) {
                                allNewReady = false;
                            }
                        });
                    }
                }
                
                // Если новых нет или они не готовы - не удаляем старое (избегаем пустоты)
                if (!hasAnyNew || !allNewReady) return;

                // 3) Скрыть строчку
                const stitchingSection = document.querySelector('.tones-section[data-category-name-tone="Stitching Color"]');
                const stitchingBlockDetail = stitchingSection?.querySelector('.category-details-tones');
                const isCustomStitchingEnabled = stitchingBlockDetail && !stitchingBlockDetail.classList.contains('disable-stitching');
                
                if (!isCustomStitchingEnabled) {
                    // ✅ Скрываем строчки только если Custom Stitching ВЫКЛЮЧЕН
                    forceHideStitchingNow();
                }
                // 4) Еще один фрейм для гарантии отрисовки
                requestAnimationFrame(() => {
                    // 5) ТЕПЕРЬ безопасно удалить старые картинки
                slides.forEach(slide => {
                        // Удаляем все main картинки
                    slide.querySelectorAll(`img.gen-img[data-gen-type="main"]`).forEach(img => img.remove());
                        
                        // Удаляем старые nostitch с другими batch ID
                        slide.querySelectorAll(`img.gen-img[data-gen-type="nostitch"]`).forEach(img => {
                            if (img.dataset.batch !== batchId) {
                                img.remove();
                            }
                        });
                        
                        // Удаляем legacy картинки
                    slide.querySelectorAll(`img.gen-img:not([data-gen-type])`).forEach(img => img.remove());
                });

                    // 6) Вызываем callback после завершения всех операций
                    if (onComplete && typeof onComplete === 'function') {
                        onComplete();
                    }
                });
            });
        });
    };

    const trackLoad = (img) => {
        pending++;

        const done = () => {
            pending--;
            if (window.__genImgBatchIdNoStitch !== batchId) return;
            if (pending <= 0) finalize();
        };

        img.addEventListener('load', done, { once: true });
        img.addEventListener('error', done, { once: true });

        if (img.complete) setTimeout(done, 0);
    };

    // вставляем новые nostitch (main пока не удаляем)
    slides.forEach(slide => {
        const match = slide.className.match(/angle(\d+)-image/);
        if (!match) return;

        const angleNumber = parseInt(match[1], 10);
        const imgPath = `${basePath}angle-${angleNumber}.webp`;

        const img = document.createElement('img');
        img.src = imgPath;

        img.classList.add('visible', 'lazy-background', 'loaded', 'gen-img', 'new', 'is-loading');
        img.dataset.angle = String(angleNumber);
        img.dataset.genType = 'nostitch';
        img.dataset.batch = batchId;

        img.decoding = 'async';
        img.loading = 'eager';

        if (angleZindex[angleNumber]) {
            img.dataset.zindex = String(angleZindex[angleNumber]);
            img.style.zIndex = angleZindex[angleNumber];
        }

        trackLoad(img);
        slide.appendChild(img);
    });

    if (pending <= 0) finalize();

    // fallback: если что-то не отстреляло — не удаляем main раньше времени
    clearTimeout(window.genImgTimerNoStitch);
    window.genImgTimerNoStitch = setTimeout(() => {
        if (window.__genImgBatchIdNoStitch !== batchId) return;

        // если ещё есть pending — не трогаем main, чтобы не было пустоты
        if (pending > 0) return;

        finalize();
    }, 2500);
}



/**
 * ============================================================
 *  MAIN (with stitching / transmission / jump)
 * ============================================================
 */
function insertGeneratedImages(slug, transmissionType = null, jumpSeats = null, onComplete = null) {
    slug = (slug || '').toLowerCase().replace(/\s+/g, '-');

    const slides = document.querySelectorAll('.builder-slider-block .main-slider .swiper-slide');
    if (!slides || !slides.length) {
        return false;
    }

    const batchId = String(Date.now()) + '_' + Math.random().toString(16).slice(2);
    window.__genImgBatchId = batchId;
    window.__activeGenMode = 'main';

    const jumpSeatsSwitch = document.querySelector('.jump-seat-div .jump-seat');
    const jumpActive = !!(jumpSeatsSwitch && jumpSeatsSwitch.classList.contains('active-seat'));

    const transmissionTypeManual = document.querySelector(
        '.category-accordion[data-cat="Drivetrain"] .detail-item-block.active[data-detail-name="Manual Transmission"]'
    );
    const transmissionTypeAuto = document.querySelector(
        '.category-accordion[data-cat="Drivetrain"] .detail-item-block.active[data-detail-name="Automatic Transmission"]'
    );

    const isManualActive =
        (transmissionType && transmissionType === 'manual') || (!transmissionType && transmissionTypeManual);
    const isAutoActive =
        (transmissionType && transmissionType === 'auto') || (!transmissionType && transmissionTypeAuto);

    const basePathManual = `/wp-content/themes/divi-child/interior_colors/${slug}/manual/`;
    // const basePathManual = `/wp-content/themes/divi-child/interior_colors_new_1/${slug}/manual/`;
    const basePathAuto = `/wp-content/themes/divi-child/interior_colors/${slug}/automatic/`;
    // const basePathAuto = `/wp-content/themes/divi-child/interior_colors_new_1/${slug}/automatic/`;
    const basePathManualJump = `/wp-content/themes/divi-child/interior_colors/${slug}/jump-seats/manual/`;
    // const basePathManualJump = `/wp-content/themes/divi-child/interior_colors_new_1/${slug}/jump-seats/manual/`;
    const basePathAutoJump = `/wp-content/themes/divi-child/interior_colors/${slug}/jump-seats/automatic/`;
    // const basePathAutoJump = `/wp-content/themes/divi-child/interior_colors_new_1/${slug}/jump-seats/automatic/`;

    const angleZindex = { 1:27,2:15,3:19,4:11,5:10,6:8,7:15,8:4,9:5,10:5 };

    const shouldDisable = (type, variant) => {
        if (jumpActive && variant === 'base') return true;
        if (!jumpActive && variant === 'jump') return true;
        if (isManualActive && type === 'auto') return true;
        if (isAutoActive && type === 'manual') return true;
        return false;
    };

    // mark prev only for main
    slides.forEach(slide => {
        slide.querySelectorAll('img.gen-img[data-gen-type="main"]').forEach(img => img.classList.add('gen-prev'));
    });

    let pending = 0;
    let loaded = 0;
    let errored = 0;
    let finalized = false;
    let finalizeReason = '';

    const finalize = (reason) => {
        if (finalized) return;
        finalized = true;
        finalizeReason = reason || 'unknown';
        if (window.__genImgBatchId !== batchId) {
            return;
        }
        if (window.__activeGenMode !== 'main') {
            return;
        }

        // A) новые main -> old
        slides.forEach(slide => {
            slide.querySelectorAll(`img.gen-img[data-gen-type="main"][data-batch="${batchId}"]`).forEach(newImg => {
                newImg.classList.remove('new');
                newImg.classList.add('old');
            });
        });

        // B) Ждем 2 фрейма для отрисовки новых main
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                // Guard: проверяем, что новые main действительно есть и готовы
                let hasAnyNew = false;
                let allNewReady = true;
                
                for (const slide of slides) {
                    const newMain = slide.querySelectorAll(`img.gen-img[data-gen-type="main"][data-batch="${batchId}"]`);
                    if (newMain.length > 0) {
                        hasAnyNew = true;
                        // Проверяем, что все новые main отрисованы
                        newMain.forEach(img => {
                            if (img.classList.contains('new') || !img.complete) {
                                allNewReady = false;
                            }
                        });
                    }
                }
                
                // Если новых нет или они не готовы - не удаляем старое
                if (!hasAnyNew || !allNewReady) return;

                // C) Еще один фрейм для гарантии отрисовки
                requestAnimationFrame(() => {
                    // D) ТЕПЕРЬ безопасно удалить старые картинки
                    // Удаляем nostitch (переключаемся на режим со строчкой)
                slides.forEach(slide => {
                    slide.querySelectorAll(`img.gen-img[data-gen-type="nostitch"]`).forEach(img => img.remove());
                });

                    // Удаляем старые main с другими batch ID
                slides.forEach(slide => {
                        slide.querySelectorAll(`img.gen-img[data-gen-type="main"]`).forEach(img => {
                            if (img.dataset.batch !== batchId) {
                                img.remove();
                            }
                        });
                        // Удаляем legacy картинки
                    slide.querySelectorAll(`img.gen-img:not([data-gen-type])`).forEach(img => img.remove());

                    if (onComplete && typeof onComplete === 'function') {
                        onComplete();
                    }
                });
                });
            });
        });
    };

    const onOneDone = (type) => {
        pending--;
        if (type === 'load' || type === 'complete') loaded++;
        if (type === 'error') errored++;

        if (window.__genImgBatchId !== batchId) return;
        if (pending <= 0) finalize('all-loaded');
    };

    const appendBatch = (path, baseClasses, type, variant) => {
        slides.forEach(slide => {
            const match = slide.className.match(/angle(\d+)-image/);
            if (!match) return;

            const angleNumber = parseInt(match[1], 10);
            const imgPath = `${path}angle-${angleNumber}.webp`;

            const img = document.createElement('img');
            
            // ✅ Увеличиваем pending ДО установки обработчиков
            pending++;
            
            // ✅ Устанавливаем обработчики ДО установки src (чтобы не пропустить событие)
            img.onload = () => {
                onOneDone('load');
            };
            img.onerror = () => {
                onOneDone('error');
            };
            
            // Теперь устанавливаем src
            img.src = imgPath;

            img.classList.add('visible', 'lazy-background', 'loaded', 'gen-img', 'new', ...baseClasses);
            img.dataset.angle = String(angleNumber);
            img.dataset.genType = 'main';
            img.dataset.batch = batchId;

            img.decoding = 'async';
            img.loading = 'eager';

            if (shouldDisable(type, variant)) img.classList.add('disable-gen-img');

            if (angleZindex[angleNumber]) {
                img.dataset.zindex = String(angleZindex[angleNumber]);
                img.style.zIndex = angleZindex[angleNumber];
            }

            // ✅ Проверяем, не загружена ли картинка уже (из кеша браузера)
            // Это нужно делать ПОСЛЕ установки src
            if (img.complete && img.naturalHeight !== 0) {
                // Картинка уже загружена из кеша - вызываем сразу
                // Используем setTimeout чтобы не вызывать синхронно (может быть проблема с порядком)
                setTimeout(() => {
                    onOneDone('complete');
                }, 0);
            }

            slide.appendChild(img);
        });
    };

    appendBatch(basePathManual, ['manual-img'], 'manual', 'base');
    appendBatch(basePathAuto, ['auto-img'], 'auto', 'base');
    appendBatch(basePathManualJump, ['manual-img', 'jump-seat-img'], 'manual', 'jump');
    appendBatch(basePathAutoJump, ['auto-img', 'jump-seat-img'], 'auto', 'jump');



    if (pending <= 0) finalize('no-pending');

    // SAFE fallback: если pending > 0 — НЕ удаляем nostitch, чтобы не было blank
    clearTimeout(window.genImgTimerMain);
    window.genImgTimerMain = setTimeout(() => {
        if (window.__genImgBatchId !== batchId) return;

        if (pending > 0) {
            return;
        }

        finalize('fallback');
    }, 2500);
}



function activeToneJumpSeats(tone, interiorName){
    let jumpSeat = document.querySelector('.jump-seat')
    if (!jumpSeat){
        return false;
    }
    const mainSliderImages = document.querySelectorAll('.builder-slider-block .main-slider .swiper-slide');
    if(jumpSeat.classList.contains('active-seat')) {
        let jumpSeatDetail = document.querySelector('.detail-item-block[data-detail-category="Jump Seats"][data-detail-name="' + interiorName + '"]');
        let stitchingSwitcher = document.querySelector('.tones-section[data-category-name-tone="Stitching Color"] .main-tones-block');
        let colorId = jumpSeatDetail.dataset.detailId;


        if (tone == '1') {
            let removeTone1 = document.querySelector('.detail-item-block[data-detail-id="' + jumpSeat.dataset.tone1 + '"]');
            removeImageTones(removeTone1, mainSliderImages, 1)
            createImageTones(jumpSeatDetail, colorId, mainSliderImages, 1)
            jumpSeat.dataset.tone1 = colorId;
            if (stitchingSwitcher.classList.contains('disable-stitching')) {
                let seatStitchingDetail = document.querySelector('.detail-item-block[data-detail-category="Jump Seats Stitching"][data-detail-name="' + interiorName + '"]');
                if (seatStitchingDetail) {
                    let colorId = seatStitchingDetail.dataset.detailId;
                    seatStitchingDetail.click();
                }
            }


        } else if (tone == '2') {
            let removeTone2 = document.querySelector('.detail-item-block[data-detail-id="' + jumpSeat.dataset.tone2 + '"]');
            createImageTones(jumpSeatDetail, colorId, mainSliderImages, 2)

            removeImageTones(removeTone2, mainSliderImages, 2)
            jumpSeat.dataset.tone2 = colorId;

        }
    }
}
function jumpSeatsChange(tone, interiorName){
    let jumpSeat = document.querySelector('.jump-seat')
    if (!jumpSeat){
        return false;
    }
    const mainSliderImages = document.querySelectorAll('.builder-slider-block .main-slider .swiper-slide');

    if(jumpSeat.classList.contains('active-seat')){
        let jumpSeatDetail = document.querySelector('.detail-item-block[data-detail-category="Jump Seats"][data-detail-name="' + interiorName + '"]');
        let stitchingSwitcher = document.querySelector('.tones-section[data-category-name-tone="Stitching Color"] .main-tones-block');
        const interiorSection = document.querySelector('.tones-section[data-category-name-tone="Interior Color"]');
        const isCustomStitchingEnabled = !stitchingSwitcher.classList.contains('disable-stitching');
        const isDualToneEnabled = interiorSection?.dataset.toneSwitch == 'true';
        // ✅ Скрываем jump seats только если Custom Stitching ВЫКЛЮЧЕН
        const shouldHideJumpSeats = !isCustomStitchingEnabled;

        let colorId = jumpSeatDetail.dataset.detailId;
        if (tone == 'all'){
            // Удаляем старые
            let removeTone1 = document.querySelector('.detail-item-block[data-detail-id="' + jumpSeat.dataset.tone1 + '"]');
            let removeTone2 = document.querySelector('.detail-item-block[data-detail-id="' + jumpSeat.dataset.tone2 + '"]');
            if (removeTone1) removeImageTones(removeTone1, mainSliderImages, 1);
            if (removeTone2) removeImageTones(removeTone2, mainSliderImages, 2);
            
            // Создаем новые с правильными параметрами
            createImageTones(jumpSeatDetail, colorId, mainSliderImages, 1, null, shouldHideJumpSeats, 'jump');
            createImageTones(jumpSeatDetail, colorId, mainSliderImages, 2, null, shouldHideJumpSeats, 'jump');
            
            jumpSeat.dataset.tone1 = colorId;
            jumpSeat.dataset.tone2 = colorId;
            
            // Обновляем строчки
            // Сначала удаляем класс 'active' у ВСЕХ Jump Seats Stitching
            document.querySelectorAll('.detail-item-block[data-detail-category="Jump Seats Stitching"]').forEach(el => {
                el.classList.remove('active');
            });
            
                let seatStitchingDetail = document.querySelector('.detail-item-block[data-detail-category="Jump Seats Stitching"][data-detail-name="' + interiorName + '"]');
                if (seatStitchingDetail) {
                removeImage(seatStitchingDetail, mainSliderImages, []);
                const stitchingColorId = seatStitchingDetail.dataset.detailId;
                if (stitchingColorId) {
                    createImageTones(
                        seatStitchingDetail,
                        stitchingColorId,
                        mainSliderImages,
                        1,
                        null,
                        shouldHideJumpSeats, // скрываем если нужно
                        'jump'
                    );
                    seatStitchingDetail.classList.add('active');
                }
            }
        }else if (tone == 'stitching'){
            // Обновляем только строчки
            // Сначала удаляем класс 'active' у ВСЕХ Jump Seats Stitching
            document.querySelectorAll('.detail-item-block[data-detail-category="Jump Seats Stitching"]').forEach(el => {
                el.classList.remove('active');
            });
            
                let seatStitchingDetail = document.querySelector('.detail-item-block[data-detail-category="Jump Seats Stitching"][data-detail-name="' + interiorName + '"]');
                if (seatStitchingDetail) {
                removeImage(seatStitchingDetail, mainSliderImages, []);
                const stitchingColorId = seatStitchingDetail.dataset.detailId;
                if (stitchingColorId) {
                    createImageTones(
                        seatStitchingDetail,
                        stitchingColorId,
                        mainSliderImages,
                        1,
                        null,
                        shouldHideJumpSeats,
                        'jump'
                    );
                    seatStitchingDetail.classList.add('active');
                }
            }
        } else {
            // Обновляем только один тон
            let removeTone = document.querySelector('.detail-item-block[data-detail-id="' + (tone == '1' ? jumpSeat.dataset.tone1 : jumpSeat.dataset.tone2) + '"]');
            if (removeTone) removeImageTones(removeTone, mainSliderImages, tone);
            
            createImageTones(jumpSeatDetail, colorId, mainSliderImages, tone, null, shouldHideJumpSeats, 'jump');
            
            if (tone == '1') {
                jumpSeat.dataset.tone1 = colorId;
                // Обновляем строчки
                // Сначала удаляем класс 'active' у ВСЕХ Jump Seats Stitching
                document.querySelectorAll('.detail-item-block[data-detail-category="Jump Seats Stitching"]').forEach(el => {
                    el.classList.remove('active');
                });

                    let seatStitchingDetail = document.querySelector('.detail-item-block[data-detail-category="Jump Seats Stitching"][data-detail-name="' + interiorName + '"]');
                    if (seatStitchingDetail) {
                    removeImage(seatStitchingDetail, mainSliderImages, []);
                    const stitchingColorId = seatStitchingDetail.dataset.detailId;
                    if (stitchingColorId) {
                        createImageTones(
                            seatStitchingDetail,
                            stitchingColorId,
                            mainSliderImages,
                            1,
                            null,
                            shouldHideJumpSeats,
                            'jump'
                        );
                        seatStitchingDetail.classList.add('active');
                    }
                }
            } else if (tone == '2') {
                jumpSeat.dataset.tone2 = colorId;
            }
        }

    }
}
function tireCover(interiorName){
    let tireCoverDetail = document.querySelector('.detail-item-block[data-detail-category="Tire Cover"][data-detail-name="' + interiorName + '"]');
    if (!tireCoverDetail){
        return false;
    }

    tireCoverDetail.click();
}


function toneConnectClick(section, tone, emptyTone, allStitching, oldColorName = null){
    const mainSliderImages = document.querySelectorAll('.builder-slider-block .main-slider .swiper-slide');

    let activeTones = emptyTone
    let sectionTitle = section.querySelector('.child-cat-name span');

    if (sectionTitle.textContent !== 'Interior Color'){
        return false;
    }

    let interiorName = tone.querySelector('.name').textContent;
    let colorId = tone.dataset.detailId;
    let colorItemBg = tone.querySelector('.detail-bg');
    if (colorItemBg){
        let colorCode = colorItemBg.dataset.color;

    }

    let selectTone = activeTones.classList.contains('tone1') ? '1' : '2';

    // ✅ Передаем opacity = false, чтобы jump seats НЕ скрывались при переключении тонов Interior Color
    clickJumpSeatsTone(selectTone, interiorName, null, false);
    // jumpSeatsChange(selectTone, interiorName);
    if (allStitching == 'all'){
        let stitchingColorSection = document.querySelector('.tones-section[data-category-name-tone="Stitching Color"]');
        if (stitchingColorSection){
            let toneFields = stitchingColorSection.querySelectorAll('.interior-color-tone');

            let stitchingDetail = stitchingColorSection.querySelector('.detail-item-block[data-detail-name="' + interiorName + '"]');

            let stitchingName = stitchingDetail.querySelector('.name').textContent;
            let stitchingColorId = stitchingDetail.dataset.detailId;
            let type = stitchingDetail.querySelector('.detail-image');

            let src = '';
            let colorCode = '';
            if (type) {

                let image = type.querySelector('img');
                src = image.src;

            } else {
                let colorItem = stitchingDetail.querySelector('.detail-bg');
                colorCode = colorItem.dataset.color;
            }


            toneFields.forEach((stitchingTone)=>{
                stitchingTone.click();
                stitchingDetail.click();


                let imgBlock = activeTones.querySelector('.detail-image');
                let bgBlockTwo = activeTones.querySelector('.detail-bg')

                if (type) {
                    let imgBlockOne = activeTones.querySelector('.detail-image img');
                    imgBlockOne.src = src;
                    imgBlock.style.display = 'block'
                    bgBlockTwo.style.background = '';


                } else {
                    bgBlockTwo.style.background = colorCode;
                    imgBlock.style.display = 'none'
                }
            });

        }




    }else if(activeTones.classList.contains('tone1')){
        tireCover(interiorName)
        // return false;
        let stitchingColorSection = document.querySelector('.tones-section[data-category-name-tone="Stitching Color"]');
        let stitchingColorDetails = stitchingColorSection.querySelector('.category-details-tones');


        if (stitchingColorSection && stitchingColorDetails.classList.contains('disable-stitching')){

            let stitchingDetailTone2 = stitchingColorSection.querySelector('.detail-item-block[data-detail-name="' + interiorName + '"]');


            let type = stitchingDetailTone2.querySelector('.detail-image');

            let src = '';
            let colorCode = '';
            if (type) {

                let image = type.querySelector('img');
                src = image.src;

            } else {
                let colorItem = stitchingDetailTone2.querySelector('.detail-bg');
                colorCode = colorItem.dataset.color;
            }

            let toneFields = stitchingColorSection.querySelectorAll('.interior-color-tone');

            let stitchingDetail = stitchingColorSection.querySelector('.detail-item-block[data-detail-name="' + interiorName + '"]');
            toneFields.forEach((stitchingTone)=> {
                stitchingTone.click();
                stitchingDetail.click();

                let imgBlock = stitchingTone.querySelector('.detail-image');
                let bgBlockTwo = stitchingTone.querySelector('.detail-bg')

                if (type) {
                    let imgBlockOne = stitchingTone.querySelector('.detail-image img');
                    imgBlockOne.src = src;
                    imgBlock.style.display = 'block'
                    bgBlockTwo.style.background = '';


                } else {
                    bgBlockTwo.style.background = colorCode;
                    imgBlock.style.display = 'none'
                }
            });



            const autoBlockItem = document.querySelector('.category-details [data-detail-category="Automatic Transmission Stitching"]');
            const manualBlockItem = document.querySelector('.category-details [data-detail-category="Manual Transmission Stitching"]');

            if (autoBlockItem || manualBlockItem){
                const mainSliderImages = document.querySelectorAll('.builder-slider-block .main-slider .swiper-slide');


                const autoDetails = document.querySelectorAll('.detail-item-block[data-detail-category="Automatic Transmission Stitching"]');
                autoDetails.forEach((detail)=>{
                    if (detail.classList.contains('active')){
                        // detail.click();
                        removeImage(detail,mainSliderImages, []);
                        detail.classList.remove('active')
                    }

                    // detail.classList.remove('active')
                });
                const manualDetails = document.querySelectorAll('.detail-item-block[data-detail-category="Manual Transmission Stitching"]');
                manualDetails.forEach((detail)=>{
                    if (detail.classList.contains('active')){
                        removeImage(detail,mainSliderImages, []);
                        detail.classList.remove('active')
                        // detail.click();
                    }
                    // detail.classList.remove('active')
                });

                const autoBlock = autoBlockItem.closest('.category-details');
                const manualBlock = manualBlockItem.closest('.category-details');

                let visibleStitchingBlock = null;

                if (transmissionTypeGlob == 'auto') {
                    visibleStitchingBlock = autoBlock;
                } else if (transmissionTypeGlob == 'manual') {
                    visibleStitchingBlock = manualBlock;
                }


                if (!visibleStitchingBlock) return;


                let stitchingDetail = visibleStitchingBlock.querySelector('.detail-item-block[data-detail-name="' + interiorName + '"]');
                if (stitchingDetail) {
                    stitchingDetail.click();

                }
            }

        }


    }

}
function toneStitchingConnectClick(section, tone, emptyTone, allStitching = null, oldColorName = null){
    const mainSliderImages = document.querySelectorAll('.builder-slider-block .main-slider .swiper-slide');

    let activeTones = emptyTone
    let sectionTitle = section.querySelector('.child-cat-name span');

    if (sectionTitle.textContent !== 'Stitching Color'){
        return false;
    }
    
    // ✅ ФИКС: Если Custom Stitching выключен - не выполняем автоматический клик
    // const stitchingBlockDetail = section.querySelector('.category-details-tones');
    // if (stitchingBlockDetail && stitchingBlockDetail.classList.contains('disable-stitching')) {
    //     return false;
    // }

    let interiorName = tone.querySelector('.name').textContent;
    let colorId = tone.dataset.detailId;
    let colorItemBg = tone.querySelector('.detail-bg');
    if (colorItemBg){
        let colorCode = colorItemBg.dataset.color;

    }

    let selectTone = activeTones.classList.contains('tone1') ? '1' : '2';


    if (selectTone === '2'){
        const mainSliderImages = document.querySelectorAll('.builder-slider-block .main-slider .swiper-slide');

        const autoBlockItem = document.querySelector('.category-details [data-detail-category="Automatic Transmission Stitching"]');
        const manualBlockItem = document.querySelector('.category-details [data-detail-category="Manual Transmission Stitching"]');

        if (!autoBlockItem || !manualBlockItem) return;

        const autoDetails = document.querySelectorAll('.detail-item-block[data-detail-category="Automatic Transmission Stitching"]');
        autoDetails.forEach((detail)=>{
            if (detail.classList.contains('active')){
                removeImage(detail,mainSliderImages, []);
                detail.classList.remove('active')

                // detail.click();
            }           // detail.classList.remove('active')
        });
        const manualDetails = document.querySelectorAll('.detail-item-block[data-detail-category="Manual Transmission Stitching"]');
        manualDetails.forEach((detail)=>{
            if (detail.classList.contains('active')){
                removeImage(detail,mainSliderImages, []);
                // detail.click();
                detail.classList.remove('active')

            }
        });


        const autoBlock = autoBlockItem.closest('.category-details');
        const manualBlock = manualBlockItem.closest('.category-details');

        let visibleStitchingBlock = null;

        if (transmissionTypeGlob == 'auto') {
            visibleStitchingBlock = autoBlock;
        } else if (transmissionTypeGlob == 'manual') {
            visibleStitchingBlock = manualBlock;
        }

        if (!visibleStitchingBlock) return;


        let stitchingDetail = visibleStitchingBlock.querySelector('.detail-item-block[data-detail-name="' + interiorName + '"]');
        if (stitchingDetail){
            // stitchingDetail.classList.add('active');
            stitchingDetail.click();

        }

    }
    if (selectTone === '1') {
        let jumpSeat = document.querySelector('.jump-seat')

        if(jumpSeat && jumpSeat.classList.contains('active-seat')) {
            // Удаляем ВСЕ активные элементы Jump Seats Stitching
            document.querySelectorAll('.detail-item-block.active[data-detail-category="Jump Seats Stitching"]').forEach(activeEl => {
                activeEl.classList.remove('active');
            });
            
            // Удаляем ВСЕ строчки Jump Seats Stitching напрямую из слайдера
            mainSliderImages.forEach(slide => {
                // Ищем все картинки Jump Seats Stitching (у них есть класс str-img и jump-img одновременно)
                slide.querySelectorAll('img.str-img.jump-img, img.added_detail[data-detail-category="Jump Seats Stitching"]').forEach(img => {
                    img.remove();
                });
            });
            
            // Теперь добавляем новые строчки
            let seatStitchingDetail = document.querySelector('.detail-item-block[data-detail-category="Jump Seats Stitching"][data-detail-name="' + interiorName + '"]');
            if (seatStitchingDetail) {
                let colorId = seatStitchingDetail.dataset.detailId;
                if (colorId) {
                    createImageTones(
                        seatStitchingDetail,
                        colorId,
                        mainSliderImages,
                        1,
                        null,
                        false, // opacity=false (показать, Custom Stitching включен)
                        'jump'
                    );
                    seatStitchingDetail.classList.add('active');
                }
            }
        }

    }
}

function oneToneInterior() {
    const interiorToneSection = document.querySelector('.tones-section[data-category-name-tone="Interior Color"]');
    if (!interiorToneSection) {
        return false;
    }
    const detailTone1 = interiorToneSection.querySelector('.category-details-tones .select-tone-1');
    const mainSliderImages = document.querySelectorAll('.builder-slider-block .main-slider .swiper-slide');


    if (detailTone1.classList.contains('select-tone-2')){
        return false
    }

    let toneField2 = interiorToneSection.querySelector('.tone-blocks .tone2');
    let toneField1 = interiorToneSection.querySelector('.tone-blocks .tone1');

    let colorId = detailTone1.dataset.detailId
    const detailTone2 = interiorToneSection.querySelector('.category-details-tones .select-tone-2');

    detailTone2.classList.remove('select-tone', `select-tone-2`);
    detailTone1.classList.add('select-tone', `select-tone-2`);

    createImageTones(detailTone1, colorId, mainSliderImages, 2, detailTone2)

    let imgBlock = toneField2.querySelector('.detail-image');
    let bgBlockTwo = toneField2.querySelector('.detail-bg')
    let type = detailTone1.querySelector('.detail-image');

    toneField2.dataset.colorId = colorId;
    toneField2.querySelector('.detail-content .name').innerHTML = toneField1.querySelector('.detail-content .name').innerHTML;
    let src = '';
    let colorCode = '';
    if (type) {

        let image = type.querySelector('img');
        src = image.src;

    } else {
        let colorItem = detailTone1.querySelector('.detail-bg');
        colorCode = colorItem.dataset.color;
    }

    if (type) {
        let imgBlockOne = toneField2.querySelector('.detail-image img');
        imgBlockOne.src = src;
        imgBlock.style.display = 'block'
        bgBlockTwo.style.background = '';


    } else {
        bgBlockTwo.style.background = colorCode;
        imgBlock.style.display = 'none'
    }



}
function oneToneStitching() {
    const stitchingColor = document.querySelector('.tones-section[data-category-name-tone="Stitching Color"]');
    if (!stitchingColor) {
        return false;
    }

    const interiorSection = document.querySelector('.tones-section[data-category-name-tone="Interior Color"]')
    let toneOne = interiorSection.querySelector('.category-details-tones .select-tone-1')
    let colorName = toneOne.dataset.detailName;

    let stitchingBlockDetail = stitchingColor.querySelector('.category-details-tones');


    const stitchingSection = document.querySelector('.tones-section[data-category-name-tone="Stitching Color"]')
    let stitchingToneOne = stitchingSection.querySelector('.category-details-tones .detail-item-block[data-detail-name="' + colorName + '"]')
    let stitchingToneOneBlock = stitchingSection.querySelector('.tone-blocks .tone2')
    toneStitchingConnectClick(stitchingSection,stitchingToneOne, stitchingToneOneBlock)

    // oneTranssmision(colorName)
    if (stitchingColor && stitchingBlockDetail.classList.contains('disable-stitching')){
        const isDualToneEnabled = interiorSection?.dataset.toneSwitch == 'true';
    
        // ✅ Если Custom Stitching выключен И Dual Tone выключен → opacity=true (скрыть, строчки в сгенерированной картинке)
        // ✅ Если Custom Stitching выключен И Dual Tone включен → opacity=false (показать, строчки отдельными слоями)
        const shouldHideStitching = !isDualToneEnabled;
        
        const tone1St = stitchingColor.querySelector('.main-tones-block .detail-item-block.tone1');
        const tone2St = stitchingColor.querySelector('.main-tones-block .detail-item-block.tone2');

        const detailSt = stitchingColor.querySelector('.category-details-tones .detail-item-block[data-detail-name="' + colorName + '"]')

        // tone1.click();
        // detail.click();
        clickInteriorTone(tone1St, detailSt, stitchingColor, 'str', shouldHideStitching);
        clickInteriorTone(tone2St, detailSt, stitchingColor, 'str', shouldHideStitching);

    }




}

function manageJerryCan(currentEl = false, detailId, angle) {
    let detail = document.querySelector('.detail-item-block[data-detail-id="' + detailId + '"]');
    let plateCover = document.querySelector('.detail-item-block[data-default-origin="plate-cover"]');
    let blackJerry = document.querySelector('.detail-item-block.jerry-black');
    let colorJerryCan = document.querySelector('.detail-item-block.jerry-can-detail.set-color');
    let currentDetailActive = false;

    if(detail.getAttribute('data-default-origin') == 'plate-cover') {
        currentDetailActive = 'plate-cover';
    }
    if(detail.classList.contains('jerry-black')) {
        currentDetailActive = 'jerry-black';
    }
    if(detail.classList.contains('jerry-can-detail')) {
        currentDetailActive = 'jerry-can-detail';
        activeDetails.jerryCanInserted = true;
    } else {
        delete activeDetails['jerry-can-color'];
        activeDetails.jerryCanInserted = false;
    }

    let multiDetail = Array.from(document.querySelectorAll('.swiper-slide.' + angle +'-image img[data-jerry-can-id]:not([data-jerry-can-id="'+detailId+'"])'));
    if(!currentDetailActive != 'jerry-can-detail') {

        multiDetail.map(img => {
            setTimeout(() => {
                img.remove();
            }, 200);
        });
    }
    if(currentDetailActive == 'jerry-black') {

        if(colorJerryCan) {
            colorJerryCan.classList.remove('active');
            colorJerryCan.classList.remove('select-user');
            removeImageSingle(false, colorJerryCan.getAttribute('data-detail-id'), angle);
        }

        if(plateCover) {
            plateCover.classList.remove('active');
            plateCover.classList.remove('select-user');
            plateCover.classList.remove('default-det');
            removeImageSingle(false, plateCover.getAttribute('data-detail-id'), angle);
        }
    }

    if(currentDetailActive == 'jerry-can-detail') {

        if(currentEl && currentEl.hasAttribute('data-jerry-can-color')) {
            let count = 0;
            let interval = setInterval(() => {
                if(count >= 60) {
                    clearInterval(interval);
                }
                count++;
                let multidetail = currentEl && currentEl.parentNode ? currentEl.parentNode.querySelector('.jerry-multidetail.loaded[data-jerry-can-id="' + currentEl.getAttribute('data-jerry-can-id') + '"]') : false;
                if(multidetail) {
                    currentEl.style.opacity = 1;
                    multidetail.style.opacity = 1;
                    if(blackJerry) {
                        blackJerry.classList.remove('active');
                        blackJerry.classList.remove('select-user');
                    }
                    if(plateCover) {
                        plateCover.classList.remove('active');
                        plateCover.classList.remove('select-user');
                        plateCover.classList.remove('default-det');
                        removeImageSingle(false, plateCover.getAttribute('data-detail-id'), angle);
                    }

                    activeDetails['jerry-can-color'] = detail.dataset.connectBody;
                    activeDetails['jerry-can-color-' + angle] = detail.dataset.connectBody;
                    clearInterval(interval);
                } else {
                }
            }, 100);
        }
    }

    if(currentDetailActive == 'plate-cover') {
        if(blackJerry) {
            blackJerry.classList.remove('active');
            blackJerry.classList.remove('select-user');
            removeImageSingle(false, blackJerry.getAttribute('data-detail-id'), angle);
        }

        if(colorJerryCan) {
            colorJerryCan.classList.remove('active');
            colorJerryCan.classList.remove('select-user');
            removeImageSingle(false, colorJerryCan.getAttribute('data-detail-id'), angle);
        }
    }
    return;

}

function createLayersImage(urls, mainSlides, thumbSlides, zindex = null, detailName = null, categoryName = null){

    for (var key in urls) {
        let url = urls[key];
        let subUrls = url.split(',')
        if (subUrls.length > 1){
            let subZindex = zindex[key].split(',')
            for (let subKey in subUrls){
                let ur = subUrls[subKey]
                if (ur == '' || ur == '-'){
                    continue;
                }
                let parts = ur.split('/');
                let fileNameWithExtension = parts[parts.length - 1];
                let fileNameParts = fileNameWithExtension.split('.');
                let nameFile = fileNameParts[0];
                if (document.querySelector('.main-slider img[data-name="' + nameFile + '"]')){
                    return false;
                }
                var img = document.createElement('img');
                var imgThumb = document.createElement('img');
                img.src = ur;

                imgThumb.src = ur;
                img.setAttribute('data-name', nameFile);
                if (detailName) {
                    img.setAttribute('data-detail-name', detailName);
                }
                if (categoryName){
                    img.setAttribute('data-detail-category', categoryName);

                }
                if (subZindex[subKey] && subZindex[subKey] != '-'){
                    img.style.zIndex = subZindex[subKey];
                    imgThumb.style.zIndex = subZindex[subKey];
                }else {
                    img.style.zIndex = -1;
                    imgThumb.style.zIndex = -1;
                }
                imgThumb.setAttribute('data-name', nameFile);
                if (detailName) {
                    imgThumb.setAttribute('data-detail-name', detailName);
                }
                if (categoryName){
                    imgThumb.setAttribute('data-detail-category', categoryName);
                }

                mainSlides.forEach((mainSlide)=>{

                    if (mainSlide.classList.contains(key+'-image')){
                        mainSlide.appendChild(img);
                    }
                });
            }
        }else if (subUrls.length == 1){

            if (url == '' || url == '-'){
                continue;
            }
            let parts = url.split('/');
            let fileNameWithExtension = parts[parts.length - 1];
            let fileNameParts = fileNameWithExtension.split('.');
            let nameFile = fileNameParts[0];

            if (document.querySelector('.main-slider img[data-name="' + nameFile + '"]')){
                return false;
            }

            var img = document.createElement('img');
            var imgThumb = document.createElement('img');
            img.src = url;
            imgThumb.src = url;

            img.setAttribute('data-name', nameFile);
            if (detailName) {
                img.setAttribute('data-detail-name', detailName);
            }
            if (categoryName){
                img.setAttribute('data-detail-category', categoryName);

            }
            if (zindex){
                img.style.zIndex = zindex[key];
                imgThumb.style.zIndex = zindex[key];
            }else {
                img.style.zIndex = -1;
                imgThumb.style.zIndex = -1;
            }

            imgThumb.setAttribute('data-name', nameFile);
            if (detailName) {
                imgThumb.setAttribute('data-detail-name', detailName);
            }
            if (categoryName){
                imgThumb.setAttribute('data-detail-category', categoryName);
            }

            mainSlides.forEach((mainSlide)=>{

                if (mainSlide.classList.contains(key+'-image')){
                    mainSlide.appendChild(img);
                }
            });
        }

    }
    const sliderImages = document.querySelectorAll('.builder-slider-block img:not(.visible)');

    sliderImages.forEach((img)=>{
        setTimeout(() => {
            img.classList.add('visible');
        }, 100);
    });
}
var firstPreview = true;
function removePreviewSingle(currentEl, key) {
    currentEl.classList.add('loaded');
    // alert('onload');
    let currentElId = currentEl.getAttribute('data-detail-id');

    if(activeDetails.jerryCanInserted) {
    }

    if (activeDetails.jerryCanInserted && activeDetails['jerry-can-color-' + key] != currentElId){
        let i = 0;
        let interval = setInterval(() => {
            i++
            if(currentEl && activeDetails.exteriorColor == currentElId && activeDetails['jerry-can-color-' + key] == currentElId) {
                Array.from(document.querySelectorAll('img.preview_active_color:not([data-detail-id="' + currentElId + '"])')).map(item => {
                    item.classList.remove('preview_active_color');
                    currentEl.style.opacity = 1;
                    item.style.opacity = 0;
                    item.style.display = 'none';
                });
                currentEl.style.opacity = 1;
                if(firstPreview) {
                    currentEl.parentNode.querySelector('img.default-exterior-color').remove();
                    firstPreview = false;
                }
            }

            if(i >= 40) {
                clearInterval(interval);
            }
        }, 50);
    } else {
        if(activeDetails.exteriorColor == currentElId) {
            Array.from(document.querySelectorAll('img.preview_active_color:not([data-detail-id="' + currentElId + '"])')).map(item => {
                item.classList.remove('preview_active_color');
                currentEl.style.opacity = 1;
                item.style.opacity = 0;
                item.style.display = 'none';
            });
            currentEl.style.opacity = 1;
            if(firstPreview) {
                currentEl.parentNode.querySelector('img.default-exterior-color').remove();
                firstPreview = false;
            }
        }
    }

    // }
}

function removeShadow(loadedShadow, detailSelector, removeAngle = 'angle1') {
    let details = false;
    loadedShadow.classList.add('loaded');
}

function removeOldShadows(currentRoof) {
    let roofId = currentRoof.getAttribute('roof-id');
    let shadowSelector = '[under-shadow-image]:not([under-shadow-image="' + roofId +'"]), [shadow-image]:not([shadow-image="' + roofId +'"])';
    if(currentRoof) {
        details = Array.from(currentRoof.parentNode.querySelectorAll(shadowSelector));
        details.map(detail => {
            detail.remove();
        })

        let currentShadows = Array.from(currentRoof.parentNode.querySelectorAll('[under-shadow-image="' + roofId + '"], [shadow-image="' + roofId + '"]'));
        currentShadows.map(shadow => {
            shadow.style.opacity = 1;
        })
    }
}

function removeOldRoof(currentRoof, prevActiveRoof = false) {
    let roofLoaded = false;
    let roofId = currentRoof.getAttribute('roof-id');
    let oldRoofDetails = '[roof-id]:not([roof-id="' + roofId +'"]), [roof-id]:not([roof-id="' + roofId +'"])';
    if(currentRoof) {
        if(prevActiveRoof) {
            let oldRoof = document.querySelector('.detail-item-block[data-detail-id="' + prevActiveRoof + '"]');
            if(oldRoof) {
                oldRoof.classList.remove('select-user');
            }
        }
        let interval = setInterval(() => {
            i++;
            if(i >= 20) {
                roofLoaded = true;
            }
            if(currentRoof && !roofLoaded) {
                if(Array.from(currentRoof.parentNode.querySelectorAll('[under-shadow-image="' + roofId + '"]:not(.loaded), [shadow-image="' + roofId + '"]:not(.loaded)')).length == 0) {
                    roofLoaded = true;
                }
            }

            if(roofLoaded) {
                if(activeDetails.roof == roofId) {
                    // remove all old roof
                    details = Array.from(currentRoof.parentNode.querySelectorAll(oldRoofDetails));
                    details.map(detail => {
                        detail.remove();
                    })

                    //opacity 1 to new roof
                    let currentShadows = Array.from(currentRoof.parentNode.querySelectorAll('[under-shadow-image="' + roofId + '"], [shadow-image="' + roofId + '"]'));
                    currentShadows.map(shadow => {
                        shadow.style.opacity = 1;
                    })
                    currentRoof.style.opacity = 1;
                }
                clearInterval(interval);
            }
        });
    }
}

function removeImageSingle(currentEl = false, detailSelector, removeAngle = 'angle1', interchangeblesIDs = false){
    let details = [];
    let isExteriorColor = false;

    if (interchangeblesIDs) {
        const detailsIds = detailSelector.split(',');
        details = detailsIds.flatMap(id =>
            Array.from(document.querySelectorAll('.detail-item-block[data-detail-id="' + id + '"]'))
        );
    } else {
        details = Array.from(document.querySelectorAll('.detail-item-block[data-detail-id="' + detailSelector + '"]'));
    }

    if(currentEl && currentEl.hasAttribute('exterior-color')) {
        isExteriorColor = true;
    }

    details.forEach(detail => {
        detail.classList.remove('select-user');
        detail.classList.remove('active');
        if(detail.classList.contains('active')) {
        }

        const detailName = detail.querySelector('.name').textContent;
        let name = detailName.replaceAll(' ','_');
        let angle = detail.dataset[removeAngle];

        let url = angle;

        let subUrls = url.split(',,')

        if (subUrls.length > 1){
            const multiName = detail.dataset.multipostName;
            let subName = multiName.split(',')

            for (let subKey in subUrls) {
                let ur = subUrls[subKey]
                if (ur == '' || ur == '-') {
                    continue;
                }
                if (subName.length > 1) {
                    if (subKey == 2 && subName[1]){
                        name = subName[1].replaceAll(' ', '_');

                    }else if (subName[subKey]) {
                        name = subName[subKey].replaceAll(' ', '_');
                    }
                }

                let parts = ur.split('/');
                let fileNameWithExtension = parts[parts.length - 1];
                let fileNameParts = fileNameWithExtension.split('.');
                let nameFile = fileNameParts[0]+'_'+ name;

                let removeImage = document.querySelector('img[data-name="' + nameFile + '"]');

                if (removeImage && !removeImage.hasAttribute('shadow-image') && !removeImage.hasAttribute('under-shadow-image')) {
                    removeImage.remove();
                }
            }
        } else if (subUrls.length == 1){
            if (url == '' || url == '-') {
            } else {
                let parts = url.split('/');
                let fileNameWithExtension = parts[parts.length - 1];
                let fileNameParts = fileNameWithExtension.split('.');
                let nameFile = fileNameParts[0]+'_'+ name;
                let removeImage = document.querySelector('img[data-name="' + nameFile + '"]');

                if(isExteriorColor && removeImage.getAttribute('exterior-color') == activeDetails.exteriorColor) {
                } else {
                    if (removeImage && !removeImage.hasAttribute('shadow-image') && !removeImage.hasAttribute('under-shadow-image')) {
                        removeImage.remove();
                    }
                }
            }
        }

    });

}
function removeImageSingleOld(detailSelector, removeAngle = 'angle1', interchangeblesIDs = false){

    if(interchangeblesIDs) {
        const detailsIds = detailSelector.split(',');
        const details = detailsIds.map(id => {
            return document.querySelector('.detail-item-block[data-detail-id="' + id + '"]');
        });

    }

    const detail = document.querySelector('.detail-item-block[data-detail-id="' + detailSelector + '"]');
    const detailName = detail.querySelector('.name').textContent;
    let name = detailName.replaceAll(' ','_');
    let angle = detail.dataset[removeAngle];

    let url = angle;

    let subUrls = url.split(',,')

    if (subUrls.length > 1){
        const multiName = detail.dataset.multipostName;
        let subName = multiName.split(',')

        for (let subKey in subUrls) {
            let ur = subUrls[subKey]
            if (ur == '' || ur == '-') {
                continue;
            }
            if (subName.length > 1) {
                name = subName[subKey].replaceAll(' ', '_');
            }

            let parts = ur.split('/');
            let fileNameWithExtension = parts[parts.length - 1];
            let fileNameParts = fileNameWithExtension.split('.');
            let nameFile = fileNameParts[0]+'_'+ name;

            let removeImage = document.querySelector('img[data-name="' + nameFile + '"]');

            if (removeImage){
                removeImage.remove();
            }
        }
    } else if (subUrls.length == 1){
        if (url == '' || url == '-') {
        } else {
            let parts = url.split('/');
            let fileNameWithExtension = parts[parts.length - 1];
            let fileNameParts = fileNameWithExtension.split('.');
            let nameFile = fileNameParts[0]+'_'+ name;
            let removeImage = document.querySelector('img[data-name="' + nameFile + '"]');
            if (removeImage){
                removeImage.remove();
            }
        }
    }

}

function removeImage(detail, mainSlides, thumbSlides, createEvent = null ){
    const detailName = detail.querySelector('.name').textContent;
    let name = detailName.replaceAll(' ','_');
    let angle1 = detail.dataset.angle1;
    let angle2 = detail.dataset.angle2;
    let angle3 = detail.dataset.angle3;
    let angle4 = detail.dataset.angle4;
    let angle5 = detail.dataset.angle5;
    let angle6 = detail.dataset.angle6;
    let angle7 = detail.dataset.angle7;
    let angle8 = detail.dataset.angle8;
    let angle9 = detail.dataset.angle9;
    let angle10 = detail.dataset.angle10;
    let urls = {
        'angle1': angle1,
        'angle2': angle2,
        'angle3': angle3,
        'angle4': angle4,
        'angle5': angle5,
        'angle6': angle6,
        'angle7': angle7,
        'angle8': angle8,
        'angle9': angle9,
        'angle10': angle10,
    }

    for (var key in urls) {
        let url = urls[key];

        let subUrls = url.split(',,')

        if (subUrls.length > 1){
            const multiName = detail.dataset.multipostName;
            let subName = multiName.split(',')

            for (let subKey in subUrls) {
                let ur = subUrls[subKey]
                if (ur == '' || ur == '-') {
                    continue;
                }
                if (subName.length > 1) {
                    name = subName[subKey].replaceAll(' ', '_');
                }


                let parts = ur.split('/');
                let fileNameWithExtension = parts[parts.length - 1];
                let fileNameParts = fileNameWithExtension.split('.');
                let nameFile = fileNameParts[0]+'_'+ name;

                mainSlides.forEach((mainSlide)=>{
                    let removeImage = mainSlide.querySelector('img[data-name="' + nameFile + '"]');
                    if (removeImage){
                        removeImage.remove();
                    }
                });
            }

        }else if (subUrls.length == 1){
            if (url == '' || url == '-') {
                continue;
            }
            let parts = url.split('/');
            let fileNameWithExtension = parts[parts.length - 1];
            let fileNameParts = fileNameWithExtension.split('.');
            let nameFile = fileNameParts[0]+'_'+ name;

            mainSlides.forEach((mainSlide)=>{
                let removeImage = mainSlide.querySelector('img[data-name="' + nameFile + '"]');
                if (removeImage) {
                    removeImage.classList.remove('visible');
                    removeImage.remove();
                }
            });
        }
    }
}

function summaryData(){
    const categories = {};
    document.querySelectorAll('.category-accordion').forEach(category => {
        const categoryTitle = category.querySelector('.category-acc-title').innerText.trim();
        categories[categoryTitle] = {};
        if (category.querySelectorAll('.child-cat-name').length > 0){
            category.querySelectorAll('.child-cat-name').forEach(subCategory => {
                const subCatTitle = subCategory.innerText.trim();
                categories[categoryTitle][subCatTitle] = {};
                const detailItems = subCategory.nextElementSibling.querySelectorAll('.detail-item-block.active');


                detailItems.forEach((item,index) => {
                    const name = item.querySelector('.detail-content .name').innerText.trim();
                    const price = item.dataset.price;
                    const summaryName = item.dataset.summaryName;
                    const uniqueKey = `${name}__${index}`;
                    categories[categoryTitle][subCatTitle][uniqueKey] = {
                        price: price,
                        summaryName: summaryName,
                        name: name
                    };
                });
            });
        }else {
            const detailItems = category.querySelectorAll('.detail-item-block');
            detailItems.forEach(item => {
                const name = item.querySelector('.detail-content .name').innerText.trim();
                const price = item.dataset.price;
                const summaryName = item.dataset.summaryName;
                categories[categoryTitle][name] = {
                    price: price,
                    summaryName: summaryName
                };
            });
        }
    });


    return categories;
}

function buildHtmlFromData(data, container) {
    let dualTone = document.querySelector('.tones-section[data-category-name-tone="Interior Color"]');
    let toneSwitch = dualTone.dataset.toneSwitch;
    Object.keys(data).forEach(category => {
        const categoryBlock = document.createElement('div');
        categoryBlock.classList.add('category-block');

        const categoryTitle = document.createElement('h4');
        categoryTitle.innerText = category;
        categoryBlock.appendChild(categoryTitle);
        const subCategories = data[category];
        if (typeof subCategories === 'object') {
            Object.keys(subCategories).forEach(subCat => {
                if (Object.keys(subCategories[subCat]).length === 0){
                    return false;
                }


                const subCatBlock = document.createElement('div');
                subCatBlock.classList.add('subcategory-block');

                if (typeof subCategories[subCat] === 'object') {
                    const items = subCategories[subCat];
                    let price = 0;
                    const lengthItems = Object.keys(items).length;
                    Object.keys(items).forEach((itemName, index) => {
                        if (toneSwitch == 'false' && items[itemName].summaryName == "Interior Color Tone 2"){
                            return;
                        }

                        const detailBlock = document.createElement('div');
                        detailBlock.classList.add('detail-block');
                        const itemNameElem = document.createElement('span');
                        itemNameElem.classList.add('item-name');
                        const addInfoBlock = document.createElement('span');
                        const itemPriceElem = document.createElement('span');
                        itemPriceElem.classList.add('item-price');

                        let summaryName = '';
                        let detailPrice = items[itemName].price;
                        if (toneSwitch == 'false' && items[itemName].summaryName == "Interior Color Tone 1") {
                            summaryName = 'Interior Color';

                        }else {
                            summaryName = items[itemName].summaryName;

                        }

                        itemNameElem.innerText += items[itemName].name;
                        addInfoBlock.innerText = summaryName;

                        detailBlock.appendChild(addInfoBlock);
                        detailBlock.appendChild(itemNameElem);

                        if ( detailPrice != 'Included'){
                            price = parseFloat(detailPrice);
                        }
                        if (price == 0){
                            price = 'Included';
                            itemPriceElem.innerText = price;
                        }else {
                            itemPriceElem.innerText = '$'+price;
                        }
                        detailBlock.appendChild(itemPriceElem);
                        subCatBlock.appendChild(detailBlock);
                    });
                    categoryBlock.appendChild(subCatBlock);
                } else {

                    const detailBlock = document.createElement('div');
                    detailBlock.classList.add('detail-block');
                    const itemNameElem = document.createElement('span');
                    itemNameElem.classList.add('item-name');
                    itemNameElem.innerText = subCat;
                    const addInfoBlock = document.createElement('span');

                    let detailPrice = subCategories[subCat].price;
                    let summaryName = subCategories[subCat].summaryName;
                    addInfoBlock.innerText = summaryName;

                    const itemPriceElem = document.createElement('span');
                    itemPriceElem.classList.add('item-price');
                    itemPriceElem.innerText = detailPrice;
                    detailBlock.appendChild(addInfoBlock);

                    detailBlock.appendChild(itemNameElem);
                    detailBlock.appendChild(itemPriceElem);
                    categoryBlock.appendChild(detailBlock);
                }
            });
        }

        container.appendChild(categoryBlock);
    });
}

function copySlider(copySlider = null) {
    const summarySliderBlock = document.querySelector('.summery-block .summery-slider');
    const initSliderPlace = document.querySelector('.builder-slider-block');
    let mainSlider, thumbSlider;

    if (copySlider) {
        // Переносим основной слайдер в summary
        mainSlider = document.querySelector('.builder-slider-block .main-slider');
        const summeryMain = summarySliderBlock.querySelector('.summery-main');
        if (!mainSlider || !summeryMain) return;
        summeryMain.appendChild(mainSlider);

        // Чистим возможный прежний таймер
        if (window.summaryAutoTimer) {
            clearInterval(window.summaryAutoTimer);
            window.summaryAutoTimer = null;
        }

        // Каждые 4 сек ищем уже скопированный слайдер и листаем его
        window.summaryAutoTimer = setInterval(() => {
            // 1) Находим main-slider внутри summary
            const el = document.querySelector('.summery-block .summery-slider .main-slider');
            if (!el) return; // если summary закрыли/вернули слайдер

            // 2) Находим контейнер со Swiper-инстансом
            const container = el.matches('.swiper, .swiper-container')
                ? el
                : (el.querySelector('.swiper, .swiper-container') || el);

            // 3) Если Swiper-инстанс есть — используем API
            const swiper = container && container.swiper ? container.swiper : null;
            if (swiper) {
                try {
                    if (swiper.params && swiper.params.loop) {
                        swiper.slideNext(600);
                    } else {
                        const total = swiper.slides ? swiper.slides.length : 0;
                        if (!total) return;
                        const nextIdx = (swiper.activeIndex + 1) % total;
                        swiper.slideTo(nextIdx, 600);
                    }
                    return;
                } catch (e) {}
            }

            // 4) Fallback: кликаем по кнопке "next", если она есть
            const nextBtn = container.querySelector('.swiper-button-next');
            if (nextBtn) {
                nextBtn.click();
                return;
            }

            // 5) Последний fallback: вручную переключаем активный слайд
            const slides = container.querySelectorAll('.swiper-wrapper .swiper-slide');
            if (!slides.length) return;
            const active = container.querySelector('.swiper-slide-active') || slides[0];
            const idx = Array.prototype.indexOf.call(slides, active);
            const next = slides[(idx + 1) % slides.length];
            if (active) active.classList.remove('swiper-slide-active');
            if (next) next.classList.add('swiper-slide-active');
            // (Мы не трогаем transform-ы wrapper'а, чтобы не конфликтовать со Swiper'ом)
        }, 4000);

    } else {
        // Возвращаем слайдер на место и останавливаем автопрокрутку
        mainSlider = document.querySelector('.summery-slider .main-slider');
        thumbSlider = initSliderPlace.querySelector('.thumb-slider-main');
        if (!mainSlider || !thumbSlider) return;
        initSliderPlace.insertBefore(mainSlider, thumbSlider);

        if (window.summaryAutoTimer) {
            clearInterval(window.summaryAutoTimer);
            window.summaryAutoTimer = null;
        }
    }
}

function disableOtherDetails(detail){
    let parentBlock = detail.closest('.single-selection-block');
    if (!parentBlock){
        return false;
    }
    const activeDetails = parentBlock.querySelectorAll('.detail-item-block.active')

    if (activeDetails.length > 0){
        activeDetails.forEach((el)=>{
            el.click();
        });
    }
}

function notEmpty(detail, event = null){
    let parentBlock = detail.closest('.not-empty');
    if (!parentBlock){
        return false;
    }
    if (detail.classList.contains('select-user') && event.isTrusted ||  detail.classList.contains('default-det') && event.isTrusted){
        return 'miss'
    }
}

function interchangebleDetails(detail){
    const interchangeblesIDs = detail.dataset.interchangebleDetails;

    if (!interchangeblesIDs){
        return false;
    }

    const details = interchangeblesIDs.split(',');

    details.forEach((id)=>{
        const changeDetail = document.querySelector('[data-detail-id="' + id + '"]')

        if (changeDetail && changeDetail.classList.contains('active')){
            changeDetail.click();
        }
    });
}
function disableRoof() {
    const categoryNames = [
        'Bikini Soft Top',
        'ABS Hardtop',
        'Full Soft Top',
        'Bimini Soft Top',
    ];

    const roofImgs = document.querySelectorAll('img[data-detail-category]');

    const matchingRoofImgs = Array.from(roofImgs).filter(img =>
        categoryNames.includes(img.getAttribute('data-detail-category').trim())
    );

    if (matchingRoofImgs.length === 0) {
        return false;
    }

    matchingRoofImgs.forEach((img)=>{
        img.remove();
    })

}
function setBodyColor(detail = null){
    let parentAccordion;
    if (!detail){
        let allCategoryAccordion = document.querySelectorAll('.builder-right-block .category-accordion');
        allCategoryAccordion.forEach((catAccordion)=>{
            let accordionTitleDef = catAccordion.dataset.cat;
            if ('Exterior Color' != accordionTitleDef){
                return false;
            }
            parentAccordion = catAccordion;
        })

    }else {
        parentAccordion = detail.closest('.category-accordion');
        const accordionTitle = parentAccordion.dataset.cat;
        if ('Exterior Color' != accordionTitle){
            return false;
        }
    }

    const activeDetail = parentAccordion.querySelector('.detail-item-block.active .detail-image');

    if (activeDetail) {
        const activeDetailId = activeDetail.closest('.detail-item-block').dataset.detailId;


        let img = activeDetail.querySelector('img');
        let imageDef;
        if (img) {
            imageDef = img.src;
        } else {
            imageDef = ''
        }
        const allBodyColorDetails = document.querySelectorAll('.detail-item-block.default-body-color');

        if (allBodyColorDetails.length > 0) {
            allBodyColorDetails.forEach((defaultDetail) => {
                const defaultImage = defaultDetail.querySelector('.detail-image img');

                defaultImage.src = imageDef
            });
        }


        const jerryColors = document.querySelectorAll('.detail-item-block.jerry-can-detail');
        const jerryColorsActive = document.querySelectorAll('.detail-item-block.jerry-can-detail.select-user');
        const jerryCanBlack = document.querySelectorAll('.detail-item-block.jerry-black');

        if (jerryColors.length > 0) {
            let jerryColorFound = false;
            jerryColors.forEach((color) => {
                let colorConnect = color.dataset.connectBody;
                if (colorConnect && colorConnect == activeDetailId) {
                    color.classList.add('set-color');
                    jerryColorFound = true;
                    if (activeDetails['jerryCanInserted']) {
                        color.click();
                    }
                } else {
                    if (color.classList.contains('set-color')) {
                        color.classList.remove('set-color');
                        if (color.classList.contains('select-user')){
                            color.click();
                        }
                    }
                }
            });
            if(!jerryColorFound && activeDetails['jerryCanInserted']) {
                if(document.querySelector('.detail-item-block.jerry-black')) {
                    document.querySelector('.detail-item-block.jerry-black').click();
                } else {
                    if(document.querySelector('.detail-item-block[data-default-origin="plate-cover"]')) {
                        document.querySelector('.detail-item-block.jerry-black').click();
                    }
                }
            }
        } else {
            delete activeDetails['jerry-can-color'];
        }
    }
}

function clickBodyColor(detail){

    let detailSlug = detail.dataset.defaultOrigin;
    let parentBlock = detail.closest('.category-details')
    let originDetail = parentBlock.querySelector('.detail-item-block.active[data-default-origin="' + detailSlug + '"]');

    originDetail.click();
}


function jerryCanSet(detail){
    const detailTitle = detail.querySelector('.name');
    const jerryCanColorsBlock = document.querySelector('.jerry-can-colors');
    const jerryCanColors = document.querySelectorAll('.jerry-can-colors .detail-item-block');
    if (detailTitle.textContent.trim() == 'Plate Cover'){
        jerryCanColorsBlock.classList.remove('active');
        jerryCanColors.forEach((color)=>{
            if (color.classList.contains('active')){
                color.click();
            }
        });
    }
    if (detailTitle.textContent.trim() != 'Can Holder Base'){
        return false;
    }

    jerryCanColorsBlock.classList.add('active');
}

var lastActiveBodyColorStyle = false;
var activeDetails = [];
function createImage(isExteriorColor = false, detail, detailId, mainSlides, thumbSlides, multiDetail, categoryName, detailName, positionArray, parentBlockCheck, interchangeblesIDs, wheels) {

    let prevActiveDetail,details,wheelDetail;

    const detailBlock = detail.closest('.category-details');
    const catTitle = detailBlock.previousElementSibling;

    if (wheels){
        wheelDetail = wheels.querySelector('.detail-item-block.active')
    }

    if (parentBlockCheck){
        prevActiveDetail = parentBlockCheck.querySelector('.detail-item-block.active')
    }

    if (interchangeblesIDs){
        details = interchangeblesIDs.split(',');
    }

    let parentCategory = detail.getAttribute('data-parent-category');
    if(parentCategory == 'Roof Options') {
        activeDetails['roof'] = detailId;
    }

    const slidesMap = Array.from(mainSlides).reduce((acc, slide) => {
        const matchClass = slide.className.match(/angle\d+/);
        if (matchClass) {
            acc[matchClass[0]] = slide;
        }
        return acc;
    }, {});
    let result = allAnglesSet[detailId];

    const hasAnyImages = (obj) => {
        if (!obj || typeof obj !== 'object') return false;
        return Object.values(obj).some(v => {
            if (typeof v !== 'string') return false;
            const s = v.trim();
            return s.length > 0 && /<img[\s>]/i.test(s);
        });
    };

    const newHasLayers =
        hasAnyImages(result?.res);

    if (!newHasLayers){

        const mainSliderImages = document.querySelectorAll('.builder-slider-block .main-slider .swiper-slide');

        removeImage(prevActiveDetail, mainSliderImages, [])

        return
    }
    let transmissionStitching = false;
    let switchStitchingValue = false;
    if(categoryName == 'Automatic Transmission Stitching' || categoryName == 'Manual Transmission Stitching'){
        transmissionStitching = true;

        let switchStitching = document.querySelector('.tones-section[data-category-name-tone="Stitching Color"]');
        let switchStitchingBlock = switchStitching.querySelector('.main-tones-block');
        switchStitchingValue = switchStitchingBlock.classList.contains('disable-stitching');
    }

    if (result && result.res) {
        let delayIndex = 0;
        let thumbStylesApplied = false;

        if(isExteriorColor) {
            activeDetails.exteriorColor = detailId;
        }

        Object.entries(result.res).forEach(([key, imgTags]) => {
            const mainSlide = slidesMap[key];
            const parser = new DOMParser();
            const doc = parser.parseFromString(imgTags, 'text/html');
            const imgElements = doc.querySelectorAll('img');

            if(imgElements.length == 0) {
                if(detail.getAttribute('data-default-origin') == 'plate-cover' || detail.classList.contains('jerry-can-detail') || detail.classList.contains('jerry-black')) {
                    manageJerryCan(false, detail.getAttribute('data-detail-id'), key);
                }
            }

            imgElements.forEach((imgElement) => {
                if(transmissionStitching){
                    imgElement.classList.add('str-img');
                    imgElement.style.transition = 'none';
                    if(switchStitchingValue){
                        imgElement.classList.add('opacity-img');
                    }
                }
                imgElement.classList.add('added_detail');
                let previewColorImage = mainSlide.querySelector('img[data-exterior-preview][src="' + imgElement.getAttribute('src') + '"]');
                if(isExteriorColor && previewColorImage ) {
                    let previouslyActive = mainSlide.querySelector('.preview_active_color');
                    previewColorImage.classList.add('preview_active_color');
                    previewColorImage.setAttribute('onload',`removePreviewSingle(this, "${key}")`);
                    let src =  previewColorImage.getAttribute('src');
                    previewColorImage.setAttribute('src','disabled');
                    delete activeDetails['jerry-can-color-' + key];
                    previewColorImage.setAttribute('src', src);
                    previewColorImage.style.transition = 'none';
                    previewColorImage.style.opacity = activeDetails.hasOwnProperty('jerry-can-color') && activeDetails['jerry-can-color'] != detailId ? 0 :1;
                    previewColorImage.style.display = 'block';

                } else {
                    if (mainSlide) {
                        setTimeout(() => {
                            let detailId = false;
                            detailId = detail.getAttribute('data-detail-id');

                            if(wheelDetail) {
                                let oldWheel = mainSlide.querySelector('[data-detail-category="Wheel Color"]');
                                oldWheel.style.transition = 'none';
                                imgElement.style.opacity = 1;
                                imgElement.style.transition = 'none';
                                detailId = wheelDetail.getAttribute('data-detail-id');
                            }

                            if(result.shadow && result.shadow[key]) {
                                imgElement.setAttribute('has-shadow', true);
                            }
                            if(result.under && result.under[key]) {
                                imgElement.setAttribute('has-under', true);
                            }
                            if(detail.getAttribute('data-parent-category') == "Roof Options" ) {
                                imgElement.setAttribute('roof-id', detail.getAttribute('data-detail-id'));
                                imgElement.style.opacity = 0;
                                imgElement.style.transition = 'none';
                                let prevActiveRoof =prevActiveDetail ? prevActiveDetail.getAttribute('data-detail-id') : false;
                                imgElement.setAttribute('onload',`removeOldRoof(this, ${prevActiveRoof})`);
                                imgElement.setAttribute('detail-is-roof', true);
                            }

                            let clonedElement = imgElement.cloneNode(true);
                            if(wheelDetail) {
                                clonedElement.setAttribute('onload',`removeImageSingle(this, "${detailId}", "${key}")`);
                            }
                            if(isExteriorColor) {
                                clonedElement.setAttribute('exterior-color', detailId);
                            }
                            if(prevActiveDetail && !wheelDetail && detail.getAttribute('data-parent-category') != "Roof Options") {
                                clonedElement.setAttribute('onload', prevActiveDetail ? `removeImageSingle(this, "${prevActiveDetail.getAttribute('data-detail-id')}", "${key}")` : '');
                            }
                            if(detail.getAttribute('data-default-origin') == 'plate-cover' || detail.classList.contains('jerry-can-detail') || detail.classList.contains('jerry-black')) {
                                clonedElement.setAttribute('onload', `manageJerryCan(this, ${detailId}, "${key}")`);
                                clonedElement.setAttribute('data-jerry-can-id', detailId);
                                if(multiDetail && detail.classList.contains('jerry-can-detail')) {
                                    clonedElement.style.opacity = 0;
                                    clonedElement.setAttribute('data-jerry-can-color', 'true');
                                    clonedElement.style.transition = 'none';
                                }
                                if(detail.classList.contains('jerry-can-detail') && activeDetails.exteriorColor != detail.dataset.connectBody) {
                                }
                            }


                            mainSlide.appendChild(clonedElement);

                        }, delayIndex*20);
                    }
                }
                if(isExteriorColor && !thumbStylesApplied) {

                } else {

                }
                delayIndex = delayIndex + 1;
            });
            setTimeout(()=>{
                document.querySelector('.builder-left-block').classList.add('show_added_details');

            }, delayIndex*75 + 100)
        });

        let shadowImages = [];
        let underShadowImages = [];
        if (result && result.shadow) {
            Object.entries(result.shadow).forEach(([key, imgTags]) => {
                const mainSlide = slidesMap[key];
                const parser = new DOMParser();
                const doc = parser.parseFromString(imgTags, 'text/html');
                const imgElements = doc.querySelectorAll('img');

                imgElements.forEach((imgElement) => {
                    if (mainSlide) {
                        let detailId = detail.getAttribute('data-detail-id');
                        const shadowImage = imgElement.cloneNode(true);
                        shadowImage.style.transition = '0s';
                        shadowImage.style.opacity = 1;
                        shadowImage.setAttribute('shadow-image', detailId);
                        shadowImage.setAttribute('onload', `removeShadow(this, ${detailId}, "${key}")`);
                        shadowImage.setAttribute('roof-id', detail.getAttribute('data-detail-id'));
                        shadowImage.style.opacity = 0;
                        shadowImage.style.transition = 'none';
                        mainSlide.appendChild(shadowImage);
                        shadowImages.push(shadowImage);
                    }
                });
            });

        }
        if (result && result.under) {
            Object.entries(result.under).forEach(([key, imgTags]) => {
                let detailId = detail.getAttribute('data-detail-id');
                const mainSlide = slidesMap[key];
                const parser = new DOMParser();
                const doc = parser.parseFromString(imgTags, 'text/html');
                const imgElements = doc.querySelectorAll('img');

                imgElements.forEach((imgElement) => {
                    if (mainSlide) {
                        underShadowImage = imgElement.cloneNode(true);
                        underShadowImage.style.transition = '0s';
                        underShadowImage.style.opacity = 1;
                        underShadowImage.setAttribute('under-shadow-image', detail.getAttribute('data-detail-id'));
                        underShadowImage.setAttribute('onload', `removeShadow(this, ${detailId}, "${key}")`);
                        underShadowImage.setAttribute('roof-id', detail.getAttribute('data-detail-id'));
                        underShadowImage.style.opacity = 0;
                        underShadowImage.style.transition = 'none';
                        mainSlide.appendChild(underShadowImage);

                        underShadowImages.push(underShadowImage);
                    }
                });
            });
        }

        if(detail.getAttribute('data-default-origin') == 'plate-cover' || detail.classList.contains('jerry-can-detail') || detail.classList.contains('jerry-black')) {
        } else {
            if(catTitle.textContent.trim() == 'Rear Options') {
                if (parentBlockCheck && prevActiveDetail && !prevActiveDetail.classList.contains('active')){
                    removeImage(prevActiveDetail, mainSlides, thumbSlides, true)
                }
                if(interchangeblesIDs){
                    details.forEach((id)=>{
                        const changeDetail = document.querySelector('[data-detail-id="' + id + '"]')
                        if (changeDetail){
                            removeImage(changeDetail, mainSlides, thumbSlides, true)
                        }
                    });
                }
            }
        }



    } else {
        console.log('error');
    }

    if (multiDetail){
        let multiIds = multiDetail.split(',');
        multiIds.shift();
        multiIds.forEach((id)=>{
            let resultMulti = allAnglesSet[id]
            if (resultMulti && resultMulti.res) {
                let delayIndex = 0;
                let showImages = [];
                let thumbStylesApplied = false;
                let lastActiveColor = false;

                Object.entries(resultMulti.res).forEach(([key, imgTags]) => {
                    const mainSlide = slidesMap[key];
                    const parser = new DOMParser();
                    const doc = parser.parseFromString(imgTags, 'text/html');
                    const imgElements = doc.querySelectorAll('img');

                    imgElements.forEach((imgElement) => {
                        imgElement.classList.add('added_detail');
                        if(detail.getAttribute('data-default-origin') == 'plate-cover' || detail.classList.contains('jerry-can-detail')) {
                            imgElement.setAttribute('data-jerry-can-id', detailId);
                            imgElement.classList.add('jerry-multidetail');
                            imgElement.style.opacity = 0;
                            imgElement.style.transition = 'none';
                            imgElement.setAttribute('onload', 'this.classList.add("loaded")');
                        }
                        if (mainSlide) {
                            setTimeout(() => {
                                mainSlide.appendChild(imgElement.cloneNode(true));
                            }, delayIndex*50);
                        }
                        delayIndex = delayIndex + 1;
                    });

                    document.querySelector('.builder-left-block').classList.add('show_added_details');
                });

            }

        })

    }
}

function checkExistImage(urls, detail){



    for (var key in urls) {
        let url = urls[key];
        let subUrls = url.split(',')

        if (subUrls.length > 1) {

            for (let subKey in subUrls) {
                let ur = subUrls[subKey]

                if (ur == '' || ur == '-') {
                    continue;
                }

                let parts = ur.split('/');
                let fileNameWithExtension = parts[parts.length - 1];
                let fileNameParts = fileNameWithExtension.split('.');
                let nameFile = fileNameParts[0];

                if (document.querySelector('.main-slider img[data-name="' + nameFile + '"]') && detail.classList.contains('default-det')) {
                    detail.classList.remove('default-det')
                    return false;
                }
            }
        }else if (subUrls.length == 1) {

            if (url == '' || url == '-') {
                continue;
            }
            let parts = url.split('/');
            let fileNameWithExtension = parts[parts.length - 1];
            let fileNameParts = fileNameWithExtension.split('.');
            let nameFile = fileNameParts[0];

            if (document.querySelector('.main-slider img[data-name="' + nameFile + '"]') && detail.classList.contains('default-det')) {
                detail.classList.remove('default-det')

                return false;
            }
        }
        return true
    }
}

function checkMobile(size){
    return window.innerWidth <= size;
}

function ifParent(name){
    const nameArray = [
        'Roof Options',
    ];

    return nameArray.includes(name)
}
function ifTitle(detail){

    const categoryDetails = detail.closest('.category-details')
    if (!categoryDetails) {
        return false;
    }
    const childName = categoryDetails.previousElementSibling?.classList.contains('child-cat-name')
        ? categoryDetails.previousElementSibling
        : null;


    if (!childName){
        return false
    }
    const name = childName.textContent.trim()

    const nameArray = [
        'Rear Options',
    ];

    return nameArray.includes(name)
}
function mobileHeightForOptions(){
    const leftBlock = document.querySelector('.builder-left-block');
    const rightBlock = document.querySelector('.builder-right-block');

    const rightBlockScrollableBlock = document.querySelectorAll('.btn-blocks');
    const header = document.querySelector('#main-header');

    if (leftBlock && rightBlock) {
        const leftBlockStyles = window.getComputedStyle(leftBlock);

        const paddingTop = parseFloat(leftBlockStyles.paddingTop);
        const paddingBottom = parseFloat(leftBlockStyles.paddingBottom);
        const blockHeight = leftBlock.offsetHeight;
        const headerHeight = header.offsetHeight;

        const totalHeight = blockHeight + headerHeight;

        const viewportHeight = window.innerHeight;
        const remainingHeight = viewportHeight - totalHeight;
        const scrollableHeight = remainingHeight - 170;

        rightBlockScrollableBlock.forEach((el)=>{

            el.style.maxHeight = `${scrollableHeight > 0 ? scrollableHeight : 0}px`;
            el.style.height = `${scrollableHeight > 0 ? scrollableHeight : 0}px`;
        })

        rightBlock.style.maxHeight = `${remainingHeight > 0 ? remainingHeight : 0}px`;

    }
}

function setDataInForm(price) {
    const selectDetail = document.querySelectorAll('.builder-main-content .detail-item-block.active');

    if (!selectDetail.length) {
        return;
    }

    const formField = document.querySelector('.summery-form');
    if (!formField) {
        return;
    }

    const processedCategories = {};

    let priceForm = formField.querySelector('.hs_price input.hs-input');
    let formattedPrice = `$${price.replace(/,/g, '')}`;

    priceForm.value = formattedPrice;


    selectDetail.forEach(detail => {
        const parentCategory = detail.closest('.category-accordion');

        if (!parentCategory) return;
        let detailName = detail.querySelector('.detail-content .name');

        let categoryName = parentCategory.dataset.cat;
        if (categoryName !== "Exterior Color") {
            categoryName = detail.dataset.detailCategory;
        }

        if (!categoryName) return;

        // --- Interior/Stitching ---
        const normalizedCat = categoryName.toLowerCase().replace(/\s+/g, '_');
        let toneSuffix = '';
        if (normalizedCat === 'interior_color' || normalizedCat === 'stitching_color') {
            const tone = detail.dataset.tone;
            if (tone === '1' || tone === '2') {
                toneSuffix = `_tone_${tone}`;
            }
        }
        const formattedClassName = `hs_${normalizedCat}${toneSuffix}`;
        // --- ---


        const formInput = formField.querySelector(`.${formattedClassName} div.input input`);

        if (formInput) {
            if (!processedCategories[formattedClassName]) {
                formInput.value = '';
                processedCategories[formattedClassName] = true;
            }
            formInput.value += formInput.value ? `, ${detailName.textContent.trim()}` : detailName.textContent.trim();


        }
    });

}


function checkMultiCategory(detail,event){
    const mainCat = detail.closest('.category-acc-content');
    const catBlock = detail.closest('.category-details');
    const multiCat = catBlock.dataset.multiCat;

    if (!multiCat ){
        return false;
    }

    if (event.isTrusted){
        let parentBlock = detail.closest('.category-details');
        let parentActiveDetail = parentBlock.querySelector('.detail-item-block.active');
        if (parentActiveDetail && parentActiveDetail !== detail){
            parentActiveDetail.classList.toggle('active');
        }
        detail.classList.toggle('active')
    }
    mainCat.querySelectorAll('.child-cat-name').forEach(el => {
        if (el.textContent.trim() === multiCat) {
            let nextEl = el.nextElementSibling;

            if (nextEl) {

                let activeDetails = nextEl.querySelector('.detail-item-block.active')

                if (activeDetails){

                    return true;
                }
            }
        }
    });
    return true
}

function ABSUnselect(detail, event){
    const mainDetailTitle = detail.querySelector('.name');
    const detailBlock = detail.closest('.category-details');
    if (!detailBlock && !event.isTrusted){
        return false
    }
    const catTitle = detailBlock.previousElementSibling;
    if (catTitle.textContent.trim() == 'ABS Hardtop'){
        const mainCat = detail.closest('.category-acc-content');
        const parentActiveDetail = mainCat.querySelectorAll('.detail-item-block.active');
        parentActiveDetail.forEach((el)=>{
            const detailTitle = el.querySelector('.name');
            if (mainDetailTitle.textContent.trim() !== detailTitle.textContent.trim()){
                el.classList.remove('active')

            }
        });

    }
}

if (window.innerWidth <= 560) {
    document.addEventListener("DOMContentLoaded", function () {
        const topAnchor = document.getElementById("main-header");
        const bottomAnchor = document.getElementById("slider-anchor");
        const innerBlock = document.querySelector(".btn-blocks");
        const btnsBlock  = document.querySelector('.builder-btn-block')
        const main = document.documentElement;
        main.style.overflow = "hidden"
        window.scrollTo(0, 0);

        let startY = 0;
        let isScrollingInside = false;
        let isAtTopAnchor = true;

        function isInnerScrolledToTop() {
            return innerBlock.scrollTop === 0;
        }

        function isInnerScrolledToBottom() {
            return innerBlock.scrollTop + innerBlock.clientHeight >= innerBlock.scrollHeight - 10;
        }


        function lockInnerScroll(lock) {
            innerBlock.style.overflow = lock ? "hidden" : "auto";
        }

        function lockMainScroll(lock) {
        }

        function scrollToAnchor(anchor) {
            if (stepFlag) return;
            anchor.scrollIntoView({ behavior: "smooth" });
            isAtTopAnchor = anchor === topAnchor;
            lockInnerScroll(isAtTopAnchor);
            lockMainScroll(!isAtTopAnchor);
        }

        function checkInitialPosition() {
            const topRect = topAnchor.getBoundingClientRect();
            const bottomRect = bottomAnchor.getBoundingClientRect();
            const viewportHeight = window.innerHeight;

            if (topRect.top >= 0 && topRect.top < viewportHeight) {
                lockInnerScroll(true);
                lockMainScroll(false);
                btnsBlock.style.display = "none";
            } else if (bottomRect.bottom <= viewportHeight && bottomRect.top >= 0) {
                lockInnerScroll(false);
                lockMainScroll(true);
                btnsBlock.style.display = "grid";
            } else {
                // Если ни один из якорей не в зоне видимости, но скролл не вверху
                if (window.scrollY > 0) {
                    btnsBlock.style.display = "grid";
                }
            }
        }

        document.addEventListener("touchstart", function (e) {
            startY = e.touches[0].clientY;
            isScrollingInside = innerBlock.contains(e.target);
        });

        document.addEventListener("touchend", function (e) {
            if (stepFlag) return;
            let endY = e.changedTouches[0].clientY;
            let deltaY = startY - endY;


            if (!isAtTopAnchor && isScrollingInside && deltaY < -50 && isInnerScrolledToTop()) {
                scrollToAnchor(topAnchor);
                btnsBlock.style.display = 'none';
                return;
            }

            if (isAtTopAnchor && isScrollingInside && deltaY > 50) {
                scrollToAnchor(bottomAnchor);
                btnsBlock.style.display = 'grid';
                return;
            }


            if (isScrollingInside) return;

            if (Math.abs(deltaY) > 50) {
                if (deltaY > 0) {
                    scrollToAnchor(bottomAnchor);
                    btnsBlock.style.display = 'grid';
                } else {
                    scrollToAnchor(topAnchor);
                    btnsBlock.style.display = 'none';
                }
            }
        });

        innerBlock.addEventListener("scroll", function (e) {
            if (!isAtTopAnchor && isInnerScrolledToBottom()) {
                innerBlock.scrollTop = innerBlock.scrollHeight - innerBlock.clientHeight;
            }
        });
        setTimeout(()=>{
            checkInitialPosition();
        }, 2000);

    });
}

function createImageTones(detail, detailId, mainSlides, tone, prevActiveDetail = null, opacity = null, type = null) {

    const slidesMap = Array.from(mainSlides).reduce((acc, slide) => {
        const matchClass = slide.className.match(/angle\d+/);
        if (matchClass) {
            acc[matchClass[0]] = slide;
        }
        return acc;
    }, {});

    const result = allAnglesSet[detailId];

    if (result && result.res) {
        let delayIndex = 0;

        Object.entries(result.res).forEach(([key, imgTags]) => {
            const mainSlide = slidesMap[key];
            if (!mainSlide || !imgTags) return;

            const imgTagsArr = imgTags.split(',,');

            imgTagsArr.forEach((tag) => {
                const parser = new DOMParser();
                const doc = parser.parseFromString(tag, 'text/html');
                const imgElement = doc.querySelector('img');
                if (!imgElement) return;

                const imageTone = imgElement.getAttribute('data-image-tone');

                if (String(imageTone) !== String(tone)) return;
                imgElement.classList.add('added_detail');
                imgElement.style.opacity = 0;
                imgElement.style.transition = 'none';
                if (opacity){
                    imgElement.classList.add('opacity-img');
                }

                if (type == 'str'){
                    imgElement.classList.add('str-img')
                }
                if (type == 'interior'){
                    imgElement.classList.add('interior-img')
                }
                if (type == 'jump'){
                    imgElement.classList.add('jump-img');
                    
                    // Jump Seats Stitching (строчки jump seats) - это тоже строчки!
                    // Проверяем по категории детали
                    const detailCategory = imgElement.getAttribute('data-detail-category');
                    if (detailCategory === 'Jump Seats Stitching') {
                        imgElement.classList.add('str-img'); // Добавляем класс строчки
                    }
                    
                    // Для jump seats используем параметр opacity для определения видимости
                    // Если opacity=true, добавляем класс opacity-img чтобы скрыть
                    if (opacity){
                        imgElement.classList.add('opacity-img');
                    }
                }

                setTimeout(() => {
                    const clonedElement = imgElement.cloneNode(true);
                    // clonedElement.setAttribute('data-detail-id', detailId);
                    // clonedElement.setAttribute('data-image-tone', tone);

                    // if (prevActiveDetail){
                    //     clonedElement.setAttribute('onload', prevActiveDetail ? `removeToneSingle(this, "${prevActiveDetail.getAttribute('data-detail-id')}", "${key}", "${tone}")` : '');
                    //
                    // }
                    clonedElement.onload = function() {
                        this.style.opacity = 1;
                        if (prevActiveDetail) {
                            removeToneSingle(prevActiveDetail.getAttribute('data-detail-id'), key, tone);
                        }
                    };
                    mainSlide.appendChild(clonedElement);
                }, delayIndex * 20);

                delayIndex++;
            });

            setTimeout(() => {
                document.querySelector('.builder-left-block').classList.add('show_added_details');
            }, delayIndex * 75 + 100);
        });

    } else {
    }
}

function removeToneSingle(detailSelector, removeAngle = 'angle1', tone){
    let details = [];

    details = Array.from(document.querySelectorAll('.detail-item-block[data-detail-id="' + detailSelector + '"]'));

    details.forEach(detail => {
        detail.classList.remove('select-user');
        detail.classList.remove('active');
        if(detail.classList.contains('active')) {
        }

        const detailName = detail.querySelector('.name').textContent;
        let name = detailName.replaceAll(' ','_');
        let angle = detail.dataset[removeAngle];

        let url = angle;

        let subUrls = url.split(',,')

        if (subUrls.length > 1){
            const multiName = detail.dataset.multipostName;
            let subName = multiName.split(',')

            for (let subKey in subUrls) {
                let ur = subUrls[subKey]
                if (ur == '' || ur == '-') {
                    continue;
                }
                if (subName.length > 1) {
                    name = subName[subKey].replaceAll(' ', '_');
                }

                let parts = ur.split('/');
                let fileNameWithExtension = parts[parts.length - 1];
                let fileNameParts = fileNameWithExtension.split('.');
                let nameFile = fileNameParts[0]+'_'+ name;

                if (tone == Number(subKey) + 1) {
                    let removeImage = document.querySelector('img[data-name="' + nameFile + '"]');
                    if (removeImage){
                        removeImage.remove();
                    }
                }

                // let removeImage = document.querySelector('img[data-name="' + nameFile + '"]');
                //
                // if (removeImage && !removeImage.hasAttribute('shadow-image') && !removeImage.hasAttribute('under-shadow-image')) {
                //     removeImage.remove();
                // }
            }
        } else if (subUrls.length == 1){
            if (url == '' || url == '-') {
            } else {
                let parts = url.split('/');
                let fileNameWithExtension = parts[parts.length - 1];
                let fileNameParts = fileNameWithExtension.split('.');
                let nameFile = fileNameParts[0]+'_'+ name;
                let removeImage = document.querySelector('img[data-name="' + nameFile + '"]');


                if (removeImage && !removeImage.hasAttribute('shadow-image') && !removeImage.hasAttribute('under-shadow-image')) {
                    removeImage.remove();
                }

            }
        }

    });

}

function removeImageTones(detail, mainSlides, tone ){
    const detailName = detail.querySelector('.name').textContent;
    let name = detailName.replaceAll(' ','_');
    let angle1 = detail.dataset.angle1;
    let angle2 = detail.dataset.angle2;
    let angle3 = detail.dataset.angle3;
    let angle4 = detail.dataset.angle4;
    let angle5 = detail.dataset.angle5;
    let angle6 = detail.dataset.angle6;
    let angle7 = detail.dataset.angle7;
    let angle8 = detail.dataset.angle8;
    let angle9 = detail.dataset.angle9;
    let angle10 = detail.dataset.angle10;
    let urls = {
        'angle1': angle1,
        'angle2': angle2,
        'angle3': angle3,
        'angle4': angle4,
        'angle5': angle5,
        'angle6': angle6,
        'angle7': angle7,
        'angle8': angle8,
        'angle9': angle9,
        'angle10': angle10,
    }
    for (var key in urls) {
        let url = urls[key];

        let subUrls = url.split(',,')

        if (subUrls.length > 1){
            const multiName = detail.dataset.multipostName;
            let subName = multiName.split(',')

            for (let subKey in subUrls) {
                let ur = subUrls[subKey]
                if (ur == '' || ur == '-') {
                    continue;
                }
                if (subName.length > 1) {
                    name = subName[subKey].replaceAll(' ', '_');
                }


                let parts = ur.split('/');
                let fileNameWithExtension = parts[parts.length - 1];
                let fileNameParts = fileNameWithExtension.split('.');
                let nameFile = fileNameParts[0]+'_'+ name;

                if (tone == Number(subKey) + 1) {
                    mainSlides.forEach((mainSlide)=>{
                        let removeImage = mainSlide.querySelector('img[data-name="' + nameFile + '"]');

                        if (removeImage){

                            removeImage.remove();
                        }
                    });
                }


            }

        }else if (subUrls.length == 1){
            if (url == '' || url == '-') {
                continue;
            }
            let parts = url.split('/');
            let fileNameWithExtension = parts[parts.length - 1];
            let fileNameParts = fileNameWithExtension.split('.');
            let nameFile = fileNameParts[0]+'_'+ name;

            mainSlides.forEach((mainSlide)=>{
                let removeImage = mainSlide.querySelector('img[data-name="' + nameFile + '"]');
                if (removeImage) {
                    removeImage.classList.remove('visible');
                    removeImage.remove();
                }
            });
        }
    }
}

function toggleTransmissionStitchingByDetail(detailEl) {
    const category = detailEl.dataset.detailCategory;

    if (category !== 'Transmission') return;
    // if (category !== 'Transmission Test') return;


    const nameEl = detailEl.querySelector('.name');
    if (!nameEl) return;

    const selected = nameEl.textContent.trim().toLowerCase();

    const autoBlockItem = document.querySelector('.category-details [data-detail-category="Automatic Transmission Stitching"]');
    const manualBlockItem = document.querySelector('.category-details [data-detail-category="Manual Transmission Stitching"]');

    if (!autoBlockItem || !manualBlockItem) return;


    let manualBlock = manualBlockItem.closest('.category-details');
    let manualBlockTitle = manualBlock?.previousElementSibling;
    let autoBlock = autoBlockItem.closest('.category-details');
    let autoBlockTitle = autoBlock?.previousElementSibling;

    const transmissionType = selected.includes('manual') ? 'manual' : 'auto';

    transmissionTypeGlob=transmissionType;

    let interiorTone = document.querySelector('.tones-section[data-category-name-tone="Interior Color"]');
    let interiorSwitch = interiorTone.dataset.toneSwitch;
    let stitchingTone = document.querySelector('.tones-section[data-category-name-tone="Stitching Color"]');
    let stitchingSwitch = stitchingTone.querySelector('.category-details-tones');
    if (interiorSwitch == 'false' && stitchingSwitch.classList.contains('disable-stitching')){
        const mainSliderImages = document.querySelector('.builder-slider-block .main-slider');
        let genTransmisImg = [];
        genTransmisImg = mainSliderImages.querySelectorAll('img.gen-img');


        // if (transmissionTypeGlob == 'auto'){
        //     genTransmisImg = mainSliderImages.querySelectorAll('img.gen-img.auto-img');
        // }else if (transmissionTypeGlob == 'manual'){
        //     genTransmisImg = mainSliderImages.querySelectorAll('img.gen-img.manual-img');
        // }
        genTransmisImg.forEach((img)=>{
            if (transmissionTypeGlob == 'auto'){
                if (img.classList.contains('auto-img')){
                    img.classList.remove('disable-gen-img')
                }else {
                    img.classList.add('disable-gen-img')
                }
            }else if (transmissionTypeGlob == 'manual'){
                if (img.classList.contains('manual-img')){
                    img.classList.remove('disable-gen-img')
                }else {
                    img.classList.add('disable-gen-img')
                }
            }
        });
        removeTransmissionStitching(autoBlock, manualBlock);

        // const colorDetail = interiorTone.querySelector('.detail-item-block.select-tone-1.select-tone-2');
        // const colorName = colorDetail.dataset.detailName;
        // const slug = colorName
        //     .toLowerCase()
        //     .replace(/\s+/g, '-')
        //     .replace(/[^a-z0-9\-]/g, '')
        //     .replace(/\-+/g, '-')
        //     .replace(/^\-+|\-+$/g, '');
        //
        // const genImages = mainSliderImages.querySelectorAll('img.gen-img');
        // genImages.forEach((img)=>{
        //     img.remove();
        // });
        // insertGeneratedImages(slug,transmissionType);
        // removeTransmissionStitching();
    }else {
        triggerStitchingClick(autoBlock, manualBlock)

    }
    //
    // let actualType = '';
    //
    // if (selected.includes('manual')) {
    //     actualType = manualBlock;
    //     let activeDetail = autoBlock.querySelector('.detail-item-block.active');
    //     if (activeDetail){
    //         activeDetail.classList.remove('active');
    //
    //         // console.log(activeDetail)
    //         // activeDetail.click();
    //     }
    //
    //     autoBlock.classList.add('checked-block')
    //     // autoBlock.style.display = '';
    //     // autoBlockTitle.style.display = '';
    //     // manualBlock.style.display = 'none';
    //     // manualBlockTitle.style.display = 'none';
    //     manualBlock.classList.remove('checked-block')
    //
    // } else {
    //     actualType = autoBlock;
    //
    //     let activeDetail = manualBlock.querySelector('.detail-item-block.active');
    //     if (activeDetail){
    //         activeDetail.classList.remove('active');
    //         // activeDetail.click();
    //     }
    //     autoBlock.classList.remove('checked-block')
    //     // autoBlock.style.display = 'none';
    //     // autoBlockTitle.style.display = 'none';
    //     manualBlock.classList.add('checked-block')
    //     // manualBlock.style.display = '';
    //     // manualBlockTitle.style.display = '';
    // }
    // activeTransmissionStitching(actualType)
}

function activeTransmissionStitching(actualType){
    let interiorActiveColor = document.querySelector('.tones-section[data-category-name-tone="Interior Color"] .category-details-tones .detail-item-block.select-tone-1');

    if (!interiorActiveColor){
        return false
    }
    const colorName = interiorActiveColor.dataset.detailName;

    let activeDetail = actualType.querySelector('.detail-item-block[data-detail-name="' + colorName + '"]')
    activeDetail.classList.add('active')
}

function removeTransmissionStitching(autoBlock, manualBlock){
    const autoActive = autoBlock.querySelector('.detail-item-block.active');
    const manualActive = manualBlock.querySelector('.detail-item-block.active');

    const mainSliderImages = document.querySelectorAll('.builder-slider-block .main-slider .swiper-slide');
    const thumbSliderImages = document.querySelectorAll('.builder-slider-block .thumb-slides .swiper-slide');

    // if (transmissionTypeGlob == 'auto') {
    //     visibleStitchingBlock = autoBlock;
    // } else if (transmissionTypeGlob == 'manual') {
    //     visibleStitchingBlock = manualBlock;
    // }
    const interiorSection = document.querySelector('.tones-section[data-category-name-tone="Interior Color"]')
    let toneOne = interiorSection.querySelector('.category-details-tones .select-tone-1')
    let colorName = toneOne.dataset.detailName;
    if (transmissionTypeGlob == 'manual') {

        if (autoActive) {


            autoActive.classList.remove('select-user');
            autoActive.classList.remove('active');
            autoActive.classList.remove('default-det');
            removeImage(autoActive, mainSliderImages, thumbSliderImages);
            let detailName = autoActive.dataset.detailName;
            let detail = manualBlock.querySelector('.detail-item-block[data-detail-name="' + detailName + '"]')
            let detailId = detail.dataset.detailId;

            // detail.click();

            const categoryName = detail.dataset.detailCategory;
            const multiDetail = detail.dataset.multipost;
            let positionArray = {};
            // detail.classList.add('select-user');
            // detail.classList.add('active');
            // detail.classList.add('default-det');


            // createImage( false, detail, detailId,mainSliderImages, thumbSliderImages, multiDetail, categoryName, detailName, positionArray)
            //
            // createImageTones(detail, colorId, mainSliderImages)

            oneTranssmision(colorName, true)
        }
    }
    if (transmissionTypeGlob == 'auto') {

        if (manualActive) {
            manualActive.classList.remove('select-user');
            manualActive.classList.remove('active');
            manualActive.classList.remove('default-det');
            removeImage(manualActive, mainSliderImages, thumbSliderImages);
            let detailName = manualActive.dataset.detailName;
            let detail = autoBlock.querySelector('.detail-item-block[data-detail-name="' + detailName + '"]')
            let detailId = detail.dataset.detailId;

            // detail.click();

            const categoryName = detail.dataset.detailCategory;
            const multiDetail = detail.dataset.multipost;
            let positionArray = {};
            // detail.classList.add('select-user');
            // detail.classList.add('active');
            // detail.classList.add('default-det');
            // createImage( false, detail, detailId,mainSliderImages, thumbSliderImages, multiDetail, categoryName, detailName, positionArray)
            oneTranssmision(colorName, true)

        }
    }

}

function triggerStitchingClick(autoBlock, manualBlock) {
    const autoActive = autoBlock.querySelector('.detail-item-block.active');
    const manualActive = manualBlock.querySelector('.detail-item-block.active');

    const mainSliderImages = document.querySelectorAll('.builder-slider-block .main-slider .swiper-slide');
    const thumbSliderImages = document.querySelectorAll('.builder-slider-block .thumb-slides .swiper-slide');

    // if (transmissionTypeGlob == 'auto') {
    //     visibleStitchingBlock = autoBlock;
    // } else if (transmissionTypeGlob == 'manual') {
    //     visibleStitchingBlock = manualBlock;
    // }

    if (transmissionTypeGlob == 'manual') {

        if (autoActive) {
            autoActive.classList.remove('select-user');
            autoActive.classList.remove('active');
            autoActive.classList.remove('default-det');
            removeImage(autoActive, mainSliderImages, thumbSliderImages);
            let detailName = autoActive.dataset.detailName;
            let detail = manualBlock.querySelector('.detail-item-block[data-detail-name="' + detailName + '"]')
            let detailId = detail.dataset.detailId;

            detail.click();

            const categoryName = detail.dataset.detailCategory;
            const multiDetail = detail.dataset.multipost;
            let positionArray = {};
            // detail.classList.add('select-user');
            // detail.classList.add('active');
            // detail.classList.add('default-det');


            // createImage( false, detail, detailId,mainSliderImages, thumbSliderImages, multiDetail, categoryName, detailName, positionArray)
            //
            // createImageTones(detail, colorId, mainSliderImages)
        }
    }
    if (transmissionTypeGlob == 'auto') {

        if (manualActive) {
            manualActive.classList.remove('select-user');
            manualActive.classList.remove('active');
            manualActive.classList.remove('default-det');
            removeImage(manualActive, mainSliderImages, thumbSliderImages);
            let detailName = manualActive.dataset.detailName;
            let detail = autoBlock.querySelector('.detail-item-block[data-detail-name="' + detailName + '"]')
            let detailId = detail.dataset.detailId;

            detail.click();

            const categoryName = detail.dataset.detailCategory;
            const multiDetail = detail.dataset.multipost;
            let positionArray = {};
            // detail.classList.add('select-user');
            // detail.classList.add('active');
            // detail.classList.add('default-det');
            // createImage( false, detail, detailId,mainSliderImages, thumbSliderImages, multiDetail, categoryName, detailName, positionArray)
        }
    }
}
// anti-smooth-on-load.js
(function () {
    // --- условия: только эти страницы + мобилка ---
    var isTargetPage = /^(\/wolf-builder-v2\/|\/custom-g-wagon-wolf-builder\/)$/i.test(location.pathname);
    var isMobile = (window.innerWidth <= 560) || /Mobi|Android/i.test(navigator.userAgent);
    var hasToFixed = (location.hash && location.hash.toLowerCase() === '#to-fixed');

    if (!isTargetPage || !isMobile || !hasToFixed) return;

    var GUARD_MS = 2000;                   // окно, в которое гасим плавность
    var start = Date.now();
    var restoring = false;
    var reentry = false;
    var bottomAnchor = null;
    var targetY = 0;

    function withinGuard() { return (Date.now() - start) < GUARD_MS; }
    function targetYFor(el) { var r = el.getBoundingClientRect(); return window.pageYOffset + r.top; }

    // --- ВРЕМЕННО глушим любые "smooth" вызовы ---
    var _scrollTo = window.scrollTo;
    var _scrollBy = window.scrollBy;
    var _siv = Element.prototype.scrollIntoView;

    window.scrollTo = function (x, y) {
        // Принудительно игнорируем behavior:smooth в варианте object
        if (typeof x === 'object' && x) return _scrollTo.call(window, x.left || 0, x.top || 0);
        return _scrollTo.call(window, x, y);
    };
    window.scrollBy = function (x, y) {
        if (typeof x === 'object' && x) return _scrollBy.call(window, x.left || 0, x.top || 0);
        return _scrollBy.call(window, x, y);
    };
    Element.prototype.scrollIntoView = function () {
        return _siv.call(this, { behavior: 'auto', block: 'start', inline: 'nearest' });
    };

    // --- Временно отключим jQuery-анимации (Divi часто крутит через $.animate) ---
    (function patchJQ() {
        var tries = 0, ivl = setInterval(function () {
            if (window.jQuery && jQuery.fn && jQuery.fn.animate) {
                try { jQuery.fx.off = true; } catch (e) {}
                clearInterval(ivl);
            }
            if (++tries > 40) clearInterval(ivl);
        }, 50);
        setTimeout(function () { try { if (window.jQuery) jQuery.fx.off = false; } catch (e) {} }, GUARD_MS + 100);
    })();

    // --- ФОКУС: мгновенно прыгаем к нижнему якорю и "держим" позицию в окно GUARD_MS ---
    function jumpTo(el) {
        targetY = Math.max(0, Math.round(targetYFor(el)));
        _scrollTo.call(window, 0, targetY); // мгновенно
    }

    function onScroll(e) {
        if (!withinGuard() || !bottomAnchor) { restore(); return; }
        if (reentry) return;

        var y = window.pageYOffset;
        if (Math.abs(y - targetY) > 2) {
            // любая попытка плавно "увезти" — возвращаем назад мгновенно
            reentry = true;
            _scrollTo.call(window, 0, targetY);
            // профилактика зацикливания
            requestAnimationFrame(function () { reentry = false; });
            try { e.preventDefault && e.preventDefault(); } catch (_) {}
        }
    }

    function restore() {
        if (restoring) return;
        restoring = true;
        window.removeEventListener('scroll', onScroll, { passive: false });
        window.scrollTo = _scrollTo;
        window.scrollBy = _scrollBy;
        Element.prototype.scrollIntoView = _siv;
    }

    function init() {
        bottomAnchor = document.getElementById('slider-anchor'); // <-- при необходимости замени id
        if (!bottomAnchor) { restore(); return; }

        // 1) Сразу ставим внизу (без анимации)

        jumpTo(bottomAnchor);

        // 2) Держим позицию, если Divi/плагины пытаются "докрутить"
        window.addEventListener('scroll', onScroll, { passive: false });

        // 3) Через GUARD_MS возвращаем исходное поведение
        setTimeout(restore, GUARD_MS);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
        init();
    }
})();

(()=>{
    const mobilePreloadImage = document.querySelector('img.mobile-image-preload');
    if (!mobilePreloadImage){
        return false;
    }

    setTimeout(() => {
        mobilePreloadImage.style.display = 'none';
    }, 2000);
})();