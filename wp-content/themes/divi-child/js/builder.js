jQuery(document).ready(function ($) {

    window.current_build_object = [];
    var colorsBtn = document.querySelectorAll('.color');
    var colorFront = document.getElementById('base-color--front');
    var colorRear = document.getElementById('base-color--rear');
    var gasTank = document.getElementById('gas-tank');
    var gasTankImage = document.getElementById('gas');
    var currentColor = {
        current: 'b3b2ae',
        active: document.querySelector('.active-color')
    };

    function tankColor(color) {
        gasTank.className.includes('element-panel--active') ? gasTankImage.src = "https://expeditionmotorcompany.com/wp-content/uploads/config/gas/tank-".concat(color, ".png") : null;
    } // If user choose color by clicking, hover on different color will just toggle image.


    function backToPreviousColor() {
        colorsBtn.forEach(function (button) {
            button.addEventListener('mouseleave', function () {
                var color = this.dataset.color;

                if (currentColor.current !== color) {
                    colorFront.src = "https://expeditionmotorcompany.com/wp-content/uploads/config/colors/front-".concat(currentColor.current, ".jpg");
                    colorRear.src = "https://expeditionmotorcompany.com/wp-content/uploads/config/colors/rear-".concat(currentColor.current, ".jpg");
                    tankColor(currentColor.current);
                }
            });
        });
    } // Functionality for changing base color of a car


    function baseColorsEvents(event) {
        colorsBtn.forEach(function (button) {
            // Set background colors for each button
            button.style.backgroundColor = "#".concat(button.dataset.color);
            button.addEventListener(event, function () {
                // Set proper image (base color) based on HEX color in data attribute
                var baseColor = this.dataset.color;
                colorFront.src = "https://expeditionmotorcompany.com/wp-content/uploads/config/colors/front-".concat(baseColor, ".jpg");
                colorRear.src = "https://expeditionmotorcompany.com/wp-content/uploads/config/colors/rear-".concat(baseColor, ".jpg");
                tankColor(baseColor);


                if (event === 'click') {
                    this.classList.add('active-color');
                    currentColor.active !== this ? currentColor.active.classList.remove('active-color') : null;
                    currentColor.active = this;
                    currentColor.current = baseColor;
                    gasTank.dataset.code = "tank-".concat(currentColor.current); // Set proper color code for gas tank after choosing color
                    // Check if user already choose gas tank with the same color as whole car.
                    // If so, always update tank color, after car color change
                    window.current_build_object['Body Color'] = $(this).text();
                    generateInputField();
                    tankColor(currentColor.current);
                }

                backToPreviousColor();
            });
        });
    }

    baseColorsEvents('click');
    baseColorsEvents('mouseenter');
    /* ------------------- SINGLE CHOICE SETTINGS ------------------- */

    var elementPanel = document.querySelectorAll('.element-panel');
    var checkBoxBtn = document.getElementById('no-roof');
    var currnetElement = {};
    var previousElement = {};
    var bothViewsElements = {};
    var finalPrice = {
        price: 180000
    }; // Functionality for elements that are visible on both views - changing e.g. roof on front view cause updating view on rear.
    window.current_build_object['Price'] = "$".concat(finalPrice.price);
    window.current_build_object['Body Color'] = "Silver";

    function bothSidesVisibility(category, name) {
        const $elementFront = document.getElementById("".concat(category, "_front"));
        const $elementRear = document.getElementById("".concat(category, "_rear"));
        if($elementFront){
            $elementFront.src = "https://expeditionmotorcompany.com/wp-content/uploads/config/".concat(category, "_front/front-").concat(name, ".png");
        }
        if($elementRear){
            document.getElementById("".concat(category, "_rear")).src = "https://expeditionmotorcompany.com/wp-content/uploads/config/".concat(category, "_rear/rear-").concat(name, ".png"); // If user choosed the roof automatically uncheck the checkbox
        }

        checkBoxBtn.firstElementChild.checked ? checkBoxBtn.firstElementChild.checked = false : null; // Until user won't choose the roof checkbox will be disable in order not to toggle "no roof"

        checkBoxBtn.firstElementChild.disabled ? checkBoxBtn.firstElementChild.disabled = false : null;
    } // Toggle roof visiblity functionality - on page load checkbox is checked


    checkBoxBtn.addEventListener('click', function () {
        // Check if checkbox is checked or user did not choose the roof. If so, hide roof.
        if (this.firstElementChild.checked || !Object.keys(bothViewsElements).length) {
            document.getElementById('roof_front').src = 'https://expeditionmotorcompany.com/wp-content/uploads/config/roof_front/front-none.png';
            document.getElementById('roof_rear').src = 'https://expeditionmotorcompany.com/wp-content/uploads/config/roof_rear/rear-none.png';
            return;
        } // If user has already choose the roof, clicking checkbox will always toggle the view between no roof and chosen roof.


        if (bothViewsElements.part === 'roof') {
            document.getElementById('roof_front').src = "https://expeditionmotorcompany.com/wp-content/uploads/config/roof_front/front-".concat(bothViewsElements.name, ".png");
            document.getElementById('roof_rear').src = "https://expeditionmotorcompany.com/wp-content/uploads/config/roof_rear/rear-".concat(bothViewsElements.name, ".png");
        }
    }); // Functionality for updating current price based on clicked element.

    function calculatePrice(current, previous) {
        if(typeof current.dataset.price !== 'undefined'){

            if(current.classList.contains('element-panel--active') 
                && current.classList.contains('js-element-single')){
                    return;
            }

            finalPrice.price += parseFloat(current.dataset.price);
            
            const $parent = current.parentElement;
            if($parent.classList.contains('single-choice-dropdown')){
                const $prev = $parent.querySelector('.element-panel--active');
                if($prev){
                    finalPrice.price -= parseFloat($prev.dataset.price);
                }
            }
            
            // If user has already clicked on one element and then clicked another from the same category, subtract previous price and add current.

            // console.log(window.current_build_object);

            // if (previous && current.dataset.category === previous.dataset.category) {
            //     finalPrice.price -= parseFloat(previous.dataset.price);
            //     finalPrice.price += parseFloat(current.dataset.price);
            //     return;
            // }

            // if(current.classList.contains('element-panel--active')){
            //     finalPrice.price -= parseFloat(current.dataset.price);
            //     return;
            // }
            generateInputField();
        }
    }

    function additionsElementsEvents(event) {
        elementPanel.forEach(function (panel) {
            panel.addEventListener(event, function (e) {
                var _this$dataset = this.dataset,
                    code = _this$dataset.code,
                    id = _this$dataset.id,
                    category = _this$dataset.category,
                    namecategory = _this$dataset.namecategory,
                    name = _this$dataset.name,
                    view = _this$dataset.view,
                    side = _this$dataset.side,
                    visible = _this$dataset.visible,
                    part = _this$dataset.part; // Update image based on currently hovered element from the list.

                if (event === 'mouseenter' && visible !== "false") {
                    document.getElementById(id).src = "https://expeditionmotorcompany.com/wp-content/uploads/config/".concat(id, "/").concat(code, ".png");
                }

                if (event === 'click') {
                    e.stopPropagation();
                    calculatePrice(this, previousElement.element);
                    const $parent = this.parentElement;
                    if($parent.classList.contains('single-choice-dropdown')){
                        Array.from($parent.children)
                            .forEach(c => c.classList.remove('element-panel--active'));
                    }
                    this.classList.add('element-panel--active');
                    currnetElement[id] = {
                        code: code,
                        id: id,
                        element: this,
                        name: name
                    };
                    view === 'both' ? bothViewsElements = {
                        code: code,
                        id: id,
                        element: this,
                        name: name,
                        side: side,
                        part: part
                    } : null;
                    var namehtml = $(this).find('.element-desc .element-name')[0];
                    window.current_build_object[namecategory] = $(namehtml).text();
                    if (visible !== "false") {
                        const $element = document.getElementById(id);
                        if($element){
                            $element.src = "https://expeditionmotorcompany.com/wp-content/uploads/config/".concat(id, "/").concat(code, ".png");
                        }
                    }
                    this.className.includes('both-sides') ? bothSidesVisibility(category, name) : null; // Check if currently clicked part should be visible on both views
                    // Save lastly clicked panel

                    // if(previousElement.element 
                    //     && previousElement.element !== this
                    //     && previousElement.element.dataset.namecategory === previousElement.element.dataset.namecategory
                    // ){
                    //     previousElement.element.classList.remove('element-panel--active');
                    // }
                    previousElement.element = this;
                    
                    // previousElement.element && previousElement.element !== this ? previousElement.element.classList.remove('element-panel--active') : null;
                    // previousElement.element = this; // Update current price after clicking on the element

                    document.querySelector('.final-price .price').innerHTML = "$".concat(numberWithCommas(finalPrice.price));
                    document.querySelector('.fixed-footer_bottom .final-price .price').innerHTML = "$".concat(numberWithCommas(finalPrice.price));
                    window.current_build_object['Price'] = "$".concat(finalPrice.price);
                    generateInputField();
                }
            });
        });
    } // If user choose element by clicking always back to this photo after mouseleave


    function backToPreviousElement() {
        elementPanel.forEach(function (button) {
            button.addEventListener('mouseleave', function () {
                var _this$dataset2 = this.dataset,
                    id = _this$dataset2.id,
                    view = _this$dataset2.view,
                    visible = _this$dataset2.visible,
                    side = _this$dataset2.side; // Check if currently watched category has had chosen element. If so update image based on hovered element, but without clicking always back to the previously checked item.

                if (visible !== "false") {
                    const $element = document.getElementById(id);
                    if($element){
                        if (currnetElement[id] && currnetElement[id].code !== 'none') {
                            // Because of possibility of choosing elements on both views, check if currently watched category has that option.
                            // If so, always back to the previously checked item that name is combination of current view and currently chosen item from this category.
                            $element.src = "https://expeditionmotorcompany.com/wp-content/uploads/config/".concat(id, "/").concat(view === 'both' ? "".concat(side, "-").concat(bothViewsElements.name) : "".concat(currnetElement[id].code), ".png");
                        } else {
                            // Check if currently watched category has had chosen element. If not, update image based on hovered element, but without clicking always back to the EMPTY photo.
                            $element.src = "https://expeditionmotorcompany.com/wp-content/uploads/config/".concat(id, "/").concat(view === 'both' ? "".concat(side, "-").concat(bothViewsElements.name || 'none') : 'none', ".png");
                        }
                    }
                }
            });
        });
    }

    backToPreviousElement();
    additionsElementsEvents('click');
    additionsElementsEvents('mouseenter');
    /* ------------------- MULTIPLE CHOICE SETTINGS e.g. accessories category ------------------- */

    var restCategoryPanels = document.querySelectorAll('.multiple-choice--panel');
    var carImage = document.getElementById('config-result--front'); // Accessories category for multi choice items.

    var accessoriesCart = function () {
        var cart = {};
        return function (part) {
            return {
                addToCart: function addToCart() {
                    // If currently clicked item does not exist in the cart, add it if exists remove it - preventing doubling.
                    !cart[part.dataset.code] ? cart[part.dataset.code] = part : delete cart[part.dataset.code];
                    return cart;
                },
                toggleActiveClass: function toggleActiveClass() {
                    // If currently clicked item does not exist in the cart add active class and add item to the cart by invoking "addToCart"
                    if (!cart[part.dataset.code]) {
                        this.addToCart();
                        part.classList.add('element-panel--active');
                        return;
                    } // If currently clicked item exists in the cart remove active class and remove item from the cart by invoking "addToCart"


                    this.addToCart();
                    part.classList.remove('element-panel--active');
                },
                returnCart: function returnCart() {
                    return cart;
                }
            };
        };
    }(); // Adding event listener for every panel in accessories category.


    function accessoriesCategory(event) {
        restCategoryPanels.forEach(function (button) {
            button.addEventListener(event, function () {
                var _this$dataset3 = this.dataset,
                    code = _this$dataset3.code,
                    id = _this$dataset3.id,
                    alt = _this$dataset3.alt,
                    price = _this$dataset3.price;
                var zindex = code === 'black_front' ? 0 : 999; // Setting z-index property for black grill - it must be "under" rollbar and light guards.

                if (event === 'click') {
                    // Check if user added accessory item to the cart by clicking.
                    if (!accessoriesCart(this).returnCart()[code]) {
                        const $hoverPicture = document.getElementById(code);
                        if($hoverPicture !== null){
                            document.getElementById(code).remove(); // Remove picture that was added with hover - preventing doubling the same picture.
                        }

                        accessoriesCart(this).toggleActiveClass(); // Add active class for currently clicked accessory item and add it to the cart.

                        addNewImage(code, id, alt, zindex); // Add new image after user click.

                        finalPrice.price += parseFloat(price);
                        document.querySelector('.final-price .price').innerHTML = "$".concat(numberWithCommas(finalPrice.price));
                        document.querySelector('.fixed-footer_bottom .final-price .price').innerHTML = "$".concat(numberWithCommas(finalPrice.price));

                        window.current_build_object['Price'] = "$".concat(finalPrice.price);
                        var additional = accessoriesCart(this).returnCart();

                        window.current_build_object['Additional'] = '';
                        let additional_formatted = '';
                        for (let element in additional) {
                            const namehtml = $(additional[element]).find('.element-desc .element-name')[0];
                            const nameHtml = $(namehtml).text(); 

                            if(!window.current_build_object['Additional'].includes(nameHtml)){
                                additional_formatted += nameHtml + ', ';
                            }
                        }
                        window.current_build_object['Additional'] = additional_formatted;
                        generateInputField();
                        return;
                    }

                    document.getElementById(code).remove(); // Remove picture that was added with hover - preventing doubling the same picture.

                    accessoriesCart(this).toggleActiveClass(); // Remove active class for currently clicked accessory item and remove it from the cart.

                    finalPrice.price -= parseFloat(price);
                    document.querySelector('.final-price .price').innerHTML = "$".concat(numberWithCommas(finalPrice.price));

                    document.querySelector('.fixed-footer_bottom .final-price .price').innerHTML = "$".concat(numberWithCommas(finalPrice.price));
                    var additional = accessoriesCart(this).returnCart();

                    window.current_build_object['Additional'] = '';
                    let additional_formatted = '';
                    for (let element in additional) {
                        const namehtml = $(additional[element]).find('.element-desc .element-name')[0];
                        const nameHtml = $(namehtml).text(); 

                        if(!window.current_build_object['Additional'].includes(nameHtml)){
                            additional_formatted += nameHtml + ', ';
                        }
                    }
                    window.current_build_object['Additional'] = additional_formatted;
                    generateInputField();
                    return;
                }

                if (event === 'mouseenter') {
                    // Check if currently hovered item is in the cart if so "do nothing".
                    // If there is no hovered item in the cart, add corresponding image.
                    // It is responsible for dynamically updating images to move the cursor without clicking.
                    accessoriesCart(this).returnCart()[code] ? null : addNewImage(code, id, alt, zindex);
                    return;
                }

                if (event === 'mouseleave') {
                    // If there is no item in the cart and currently "unhovered" item has corresponding image, remove it from the DOM.
                    // It is responsible for dynamically updating images to move the cursor without clicking.
                    !accessoriesCart(this).returnCart()[code] && document.getElementById(code) ? document.getElementById(code).remove() : null;
                }
            });
        });
    } // Functionality for accessories category. Dynamic adding images based on user interaction - click, hover and "mouseleave" event.


    function addNewImage(code, id, alt, zindex) {
        var image = document.createElement('IMG');
        image.setAttribute('src', "https://expeditionmotorcompany.com/wp-content/uploads/config/".concat(id, "/").concat(code, ".png"));
        image.setAttribute('id', code);
        image.setAttribute('class', 'additions');
        image.setAttribute('alt', alt);
        carImage.appendChild(image);
        image.style.zIndex = zindex;
    }

    accessoriesCategory('click');
    accessoriesCategory('mouseenter');
    accessoriesCategory('mouseleave');
    /* ------------------- DROPDOWNS SETTINGS ------------------- */

    var dropDownButton = {
        active: null
    };

    const boxBtnClickHandler = function (event) {
        // debugger;
        // Toggle if clicked button is the same.
        this.classList.toggle('box-btn--active');
        this.children[0].classList.toggle('arrow-wrapper--open');
        this.nextElementSibling.classList.toggle('box-dropdown--close'); // Close previous opened buton and open currently clicked one.

        if (!this.classList.contains('js-box-btn_child') 
            && dropDownButton.active 
            && this !== dropDownButton.active) {
            dropDownButton.active.classList.remove('box-btn--active');
            dropDownButton.active.children[0].classList.remove('arrow-wrapper--open');
            dropDownButton.active.nextElementSibling.classList.add('box-dropdown--close');
        }

        dropDownButton.active = this;
        // ga('gtm1.send', 'event', 'Wolf Builder', 'click', 'Properties change');
    };

    document.querySelectorAll('.box-btn').forEach(function (button) {
        button.addEventListener('click', boxBtnClickHandler);
    });
    /*
    document.addEventListener('click', function (e) {
        if (e.target !== dropDownButton.active && dropDownButton.active !== null) {
            dropDownButton.active.classList.remove('box-btn--active');
            dropDownButton.active.children[0].classList.remove('arrow-wrapper--open');
            dropDownButton.active.nextElementSibling.classList.add('box-dropdown--close');
        }
    });*/

    /* ------------------- VIEW SWITCHING SETTINGS ------------------- */

    var front = document.getElementById('front-btn');
    var rear = document.getElementById('rear-btn');
    var activeView = {
        button: document.querySelector('.visualisation-btn--active')
    };

    function changeVisualisationSide(e) {
        var side = e.target.dataset.side;
        var opposite = side === 'front' ? 'rear' : 'front'; // Change configuration panels on the right

        document.getElementById("visualisation--".concat(opposite)).classList.add('hide-visualisation');
        document.getElementById("visualisation--".concat(side)).classList.remove('hide-visualisation'); // Change image views between front and rear

        document.getElementById("config-result--".concat(side)).classList.remove('config-image--hide');
        document.getElementById("config-result--".concat(opposite)).classList.add('config-image--hide'); // Check which view is currently active

        if (activeView.button !== this) {
            this.classList.add('visualisation-btn--active');
            activeView.button.classList.remove('visualisation-btn--active');
            activeView.button = this;
        }

        // ga('gtm1.send', 'event', 'Wolf Builder', 'click', 'Front/Back change');
    }

    front.addEventListener('click', changeVisualisationSide);
    rear.addEventListener('click', changeVisualisationSide);

    function generateInputField() {
        let html = '';
        for (var element in window.current_build_object) {
            if(typeof element !== 'undefined'){
                html += element + ': ' + window.current_build_object[element] + '\n ';
            }
        }
		console.log('html:', html);
		jQuery(document).trigger('buildObjectReady');
        $('#LEADCF38').val(html);
    }


    const openModalBtnNew = document.querySelectorAll('.new-open-contact-btn');
    const closeModalBtnsNew = document.querySelectorAll('.js-new-contact-wrapper--close');
    const popUpWrapperNew = document.querySelector('.newform-popup-wrapper');
    // var popUpOverlayNew = document.querySelector('.newform-popup-overlay');
    const popUpWindowNew = document.querySelector('.newform-contact-form--window');

    function openPopupWindowNew() {
        document.querySelector('html body').classList.add('modal-opened');
        popUpWrapperNew.classList.add('popup-wrapper--open');
        // popUpOverlayNew.classList.add('popup-overlay--open');
        popUpWindowNew.classList.add('contact-form--window--open');
        document.getElementById('main-header').classList.add('modal-opened--menu');
        // ga('gtm1.send', 'event', 'Contact Form', 'open', 'Open contact form');
        fbq('track', 'Contact');
        // document.querySelector('.wpcf7-form').addEventListener('submit', function (e) {

        //     e.preventDefault();
        //     ga('gtm1.send', 'event', 'Contact Form', 'submit', 'Form Submit event');
        //     fbq('track', 'Lead');
        // });
    }

    openModalBtnNew.forEach(function (button) {
        button.addEventListener('click', openPopupWindowNew);
        button.addEventListener('click', editConfigurator);
    });

    if (document.getElementById('et_mobile_nav_menu')) {
        var nav = document.getElementById('et_mobile_nav_menu');
        nav.children[0].addEventListener('click', function () {
            var mobileNav = document.querySelector('#mobile_menu .open-contact-btn');
            mobileNav.addEventListener('click', openPopupWindowNew);
        });
    }

    function closePopupWindowNew() {
        popUpWindowNew.classList.remove('contact-form--window--open');
        // popUpOverlayNew.classList.remove('popup-overlay--open');
        // ga('gtm1.send', 'event', 'Contact Form', 'close', 'Close contact form');
        setTimeout(function () {
            document.getElementById('main-header').classList.remove('modal-opened--menu');
            popUpWrapperNew.classList.remove('popup-wrapper--open');
            document.querySelector('html body').classList.remove('modal-opened');
        }, 500);
    }

    if (closeModalBtnsNew) {
        closeModalBtnsNew.forEach(b => b.addEventListener('click', closePopupWindowNew));
    }
    // if (popUpOverlayNew) {
    //     popUpOverlayNew.addEventListener('click', closePopupWindowNew);
    // }

    //Contact form - checkbox value
    var checkbox = document.querySelector('.wpcf7-checkbox input[type="checkbox"]');

    if (checkbox) {
        checkbox.addEventListener('change', function () {
            if (!this.checked) {
                this.value = 'Do not sign me up for email updates';
                return;
            }
        });
    }
    /*if(typeof window.location.hash != "undefined" && window.location.hash == "#contact_us"){
        openPopupWindowNew();
    }*/

    const noRoofBtn = document.querySelector('#no-roof');
    if(noRoofBtn !== null){
        noRoofBtn.addEventListener("click", function(){
            const buildObject = {...window.current_build_object};
            if(buildObject['Roof'] !== undefined) {
                delete buildObject['Roof'];
                window.current_build_object = buildObject;
            }
            generateInputField();
        });
    }
    /* setTimeout(() => {
        var frontBtn = document.getElementById('front-btn');
        var rearBtn = document.getElementById('rear-btn');
        var rearImg = document.getElementById('config-result--rear');
        var frontImg = document.getElementById('config-result--front');
        rearBtn.click();
        frontBtn.click();
        rearImg.style.opacity = '1';
        frontImg.style.opacity = '1';
        }, 1500); */
});



class BuilderOptionsChain{
    constructor(nextOption){
        if(nextOption){
            this.nextOption = nextOption;
        }
    }
    handleOption(option){
        throw new Error('handlerOption method must be implemented in child class');
    }
}

class PriceOption extends BuilderOptionsChain{
    handleOption(option){
        if(option.key === 'Price'){
            const $element = $configurator.querySelector(`[data-option-name="${option.key}"]`);
            if($element){
                $element.innerText = numberWithCommas(option.value);
            }
            return;
        }

        if(this.nextOption){
            return this.nextOption.handleOption(option);
        }
    }
}

class RoofOption extends BuilderOptionsChain{
    handleOption(option){
        const {key, value} = option;
        if(key === 'Roof full'){
            let color = undefined;
    
            const $fullTopElement = document.querySelector('[data-option-name="Soft Top Full"]')
                .children[1];

            if(value.includes("Beige")){
                color = 'Beige';
            } 

            if(value.includes("Black")){
                color = 'Black';
            } 

            if(typeof color !== 'undefined'){
                $fullTopElement.innerText = color;
            } 

            return;
        } 

        if(key === 'Roof bikini'){
            let color = undefined;
            
            const $bikiniTopElement = document.querySelector('[data-option-name="Soft Top Bikini"]')
                .children[1];

            if(value.includes("Beige")){
                color = 'Beige';
            } 

            if(value.includes("Black")){
                color = 'Black';
            } 

            if(typeof color !== 'undefined'){
                $bikiniTopElement.innerText = color;
            }
            return;
        }

        if(this.nextOption){
            return this.nextOption.handleOption(option);
        }
    }
}

class CheckboxOption extends BuilderOptionsChain{
    handleOption(option){
        const {key, value} = option;
        $configurator
            .querySelectorAll(`[data-option-name="${key}"]`)
            .forEach($e => $e.style.display = 'none');
        if(value.includes(', ')){
            value.split(', ')
                .forEach(v => {
                    if(v === ''){
                        return;
                    }

                    if(v.includes('Pod Light')){
                        v = 'Pod Light';
                    }

                    const $element = $configurator.querySelector(`[data-option-name="${key}"][data-option-value="${v}"]`);
        
                    if($element){
                        $element.style.display = "flex";
                    }
                });
            return;
        } 

        
        if(key === 'Additional'){
            if(!value.includes('Black Grille & Headlight Surrounds')){
                const $element = $configurator.querySelector(`[data-option-name="${key}"][data-option-value="Body Grille & Headlight Surrounds"]`);
        
                if($element){
                    $element.style.display = "flex";
                }
            }

            if(!value.includes('Chrome Grille Emblem')){
                const $element = $configurator.querySelector(`[data-option-name="${key}"][data-option-value="Black Grille Emblem"]`);
        
                if($element){
                    $element.style.display = "flex";
                }
            }

            return;
        }

        if(this.nextOption){
            return this.nextOption.handleOption(option);
        }
    }
}

class RadioOption extends BuilderOptionsChain{
    handleOption(option){
        const {key, value} = option;
        if(key === 'Rear Jerry Can Holder'){
            $configurator.querySelectorAll('[data-option-name="Rear Jerry Can Holder"]')
                .forEach($e => $e.style.display = 'none');

            if(value === 'No Jerry Can Holder'){
                return;
            } 

            const $chapter = $configurator.querySelector('[data-chapter="Rear End"]');
            const $holder = $configurator
                .querySelector('[data-option-name="Rear Jerry Can Holder"][data-option-value="Holder"]');

            if($chapter){
                $chapter.style.display = "block";
            }
            
            if($holder){
                $holder.style.display = 'flex';
                if(value.includes('Black')){
                    $holder.children[1].innerText = 'Black';
                } else if(value.includes('Body') && window.current_build_object['Body Color'] !== undefined){
                    $holder.children[1].innerText = window.current_build_object['Body Color'].trim();
                }
            }
            return;
        }

        if(key === 'Lamp Guards'){
            const $container = $configurator.querySelector('[data-option-name="Lamp Guards"]');
            if($container){
                if(value === 'No Guards'){
                    $container.style.display = 'none';
                } else {
                    const $chapter = $configurator.querySelector('[data-chapter="Rear End"]');
                    if($chapter){
                        $chapter.style.display = "block";
                    }
                    $container.style.display = 'flex';
                }
            }
        }
        
        if (key === 'engine' && value == 'LS3 V8'){

            const manual = document.querySelector('[data-option-value="Manual Gearbox"] .option-selected-name');
            const auto = document.querySelector('[data-option-value="Automatic Transmission"] .option-selected-name');

            manual.textContent = 'Manual Transmission';
            auto.textContent = 'Automatic Transmission';

        }else if(key === 'engine'){

            const manual = document.querySelector('[data-option-value="Manual Gearbox"] .option-selected-name');
            const auto = document.querySelector('[data-option-value="Automatic Transmission"] .option-selected-name');

            manual.textContent = 'Mercedes 711.117 Manual';
            auto.textContent = 'Mercedes 722.6 Automatic';
        }

        const $elements = $configurator.querySelectorAll(`[data-option-name="${key}"]`);
        $elements.forEach($e => $e.style.display = 'none');
        const $element = $configurator.querySelector(`[data-option-name="${key}"][data-option-value="${value.trim()}"]`);
        if($element){
            $element.style.display = "flex";
        }
        return;
    }
}

class ColorOption extends BuilderOptionsChain{
    handleOption(option){
        const {key, value} = option;
        if(key === 'Body Color'){
            const $holder = $configurator
                .querySelector('[data-option-name="Body Color"]').children[1];

            $holder.innerText = value.trim();

            return;
        }

        if(this.nextOption){
            return this.nextOption.handleOption(option);
        }
    }
}

class HideOptions extends BuilderOptionsChain{
    handleOption(){
        const $chapter = $configurator.querySelector('[data-chapter="Rear End"]');
        if($chapter){
            $chapter.style.display = "none";
        }

        if(this.nextOption){
            return this.nextOption.handleOption();
        }
    }
}


const radioOption = new RadioOption();
const checkboxOption = new CheckboxOption(radioOption);
const roofOption = new RoofOption(checkboxOption);
const colorOption = new ColorOption(roofOption);
const priceOption = new PriceOption(colorOption);
const hideOptions = new HideOptions();

function numberWithCommas(x) {
    return x.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}


function editConfigurator(){
    $configurator = document.querySelector('#constructor-details');
    const object = window.current_build_object;
    hideOptions.handleOption();
    for (const key in object) {
        if (Object.hasOwnProperty.call(object, key)) {
            const value = object[key];
            priceOption.handleOption({key, value});
        }
    }
}

function documentClickListener(e){
    let $builderWrapper = e.target.closest('.panels-wrapper');
    if($builderWrapper === null){
        $builderWrapper = document.querySelector('.panels-wrapper');
        const $btns = $builderWrapper.querySelectorAll('.box-btn');
        const $dropdowns = $builderWrapper.querySelectorAll('.box-dropdown');
        Array.from($btns).forEach(b => {
            b.classList.remove('box-btn--active');
            const arrow = b.querySelector('.arrow-wrapper');
            if(arrow !== null){
                arrow.classList.remove('arrow-wrapper--open');
            }
        });
        Array.from($dropdowns).forEach(d => d.classList.add('box-dropdown--close'));
    }
}

let panelWrapper = document.querySelector('.panels-wrapper');
if (panelWrapper){
    document.addEventListener('click', documentClickListener);
}
// document.addEventListener('click', documentClickListener);

const $contactUsCheckbox = document.querySelector('#email_updates');
if($contactUsCheckbox){
    $zohoEmailCheckbox = document.querySelector('#Email_Opt_Out');
    if($zohoEmailCheckbox){
        function changeContactUsCheckboxHandler(e){
            if(e.target.checked){
                $zohoEmailCheckbox.removeAttribute('checked');
            } else {
                $zohoEmailCheckbox.setAttribute('checked', 'checked');
            }
        }
        $contactUsCheckbox.addEventListener('change', changeContactUsCheckboxHandler);
    }
}