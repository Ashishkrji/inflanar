(function($) {
    "use strict";
    $(document).on('ready', function() {

        /*====================================
            Header Sticky JS
        ======================================*/
        var activeSticky = $("#active-sticky"),
            winDow = $(window);
        winDow.on("scroll", function() {
            var scroll = $(window).scrollTop(),
                isSticky = activeSticky;
            if (scroll < 50) {
                isSticky.removeClass("is-sticky");
            } else {
                isSticky.addClass("is-sticky");
            }
        });

        /*====================================
            Select2 JS
        ======================================*/
        $('.multiple-select').select2({
            allowClear: true,
            closeOnSelect: false,
            theme: 'classic'
        });

        /*====================================
            CounterUp JS
        ======================================*/
        $('.in-counter').counterUp({
            time: 1500,
        });

        /* Testimonial Slider */
        var swiper = new Swiper(".inflanar-slider-related", {
            autoplay: {
                delay: 3333500,
            },
            mousewheel: false,
            keyboard: true,
            loop: false, // Change this to false
            grabCursor: true,
            spaceBetween: 30,
            centeredSlides: false,
            navigation: {
                nextEl: ".swiper-button-next",
                prevEl: ".swiper-button-prev",
            },
            breakpoints: {
                320: {
                    slidesPerView: 1, // Changed from "1" to 1
                },
                428: {
                    slidesPerView: 2, // Changed from "2" to 2
                },
                768: {
                    slidesPerView: 3, // Changed from "3" to 3
                },
                1024: {
                    slidesPerView: 4, // Changed from "4" to 4
                },
            },
        });



        /*====================================
            Scrool To Top JS
        ======================================*/
        var lastScrollTop = '';
        var scrollToTopBtn = '.scrollToTop'

        function stickyMenu($targetMenu, $toggleClass) {
            var st = $(window).scrollTop();
            if ($(window).scrollTop() > 600) {
                if (st > lastScrollTop) {
                    $targetMenu.removeClass($toggleClass);

                } else {
                    $targetMenu.addClass($toggleClass);
                };
            } else {
                $targetMenu.removeClass($toggleClass);
            };
            lastScrollTop = st;
        };

        $(window).on("scroll", function() {
            stickyMenu($('.sticky-header'), "active");
            if ($(this).scrollTop() > 400) {
                $(scrollToTopBtn).addClass('show');
            } else {
                $(scrollToTopBtn).removeClass('show');
            }
        });

        $(scrollToTopBtn).on('click', function(e) {
            e.preventDefault();
            $('html, body').animate({
                scrollTop: 0
            }, 500);
            return false;
        });

        $('.inflanar-header__lang').on("click", function() {
            $('.select2-dropdown.select2-dropdown--below').addClass('active');
        });

        $('.selection').on("click", function() {
            $('body').addClass('oy-hidden');
        });

    });
   

    /*====================================
        Mobile Menu
    ======================================*/
    var $offcanvasNav = $("#offcanvas-menu a");
    $offcanvasNav.on("click", function() {
        var link = $(this);
        var closestUl = link.closest("ul");
        var activeLinks = closestUl.find(".active");
        var closestLi = link.closest("li");
        var linkStatus = closestLi.hasClass("active");
        var count = 0;

        closestUl.find("ul").slideUp(function() {
            if (++count == closestUl.find("ul").length)
                activeLinks.removeClass("active");
        });
        if (!linkStatus) {
            closestLi.children("ul").slideDown();
            closestLi.addClass("active");
        }
    });




    /*====================================
            Testimonial Slider
    ======================================*/
    var swiper = new Swiper(".inflanar-slider-testimonial", {
        autoplay: {
            delay: 3333500,
        },
        mousewheel: true,
        keyboard: true,
        loop: true,
        grabCursor: true,
        spaceBetween: 0,
        centeredSlides: false,
        pagination: {
            el: '.swiper-pagination__testimonial',
            type: 'bullets',
            clickable: true,
        },
        breakpoints: {
            320: {
                slidesPerView: "1",
            },
            428: {
                slidesPerView: "1",
            },
            768: {
                slidesPerView: "1",
            },
            1024: {
                slidesPerView: "2",
            },
        },
    });


    /*====================================
            Preloader JS
    ======================================*/
    $(window).on('load', function(event) {
        $('#loading').delay(800).fadeOut(500);
    })



})(jQuery);

new ModalVideo('.js-video-btn');