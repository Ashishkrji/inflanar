(function($) {
    "use strict";

    // AJAX Search
    $(document).on('mouseup', function(e) {

        var searchresuls = $(".sidebar-search");

        // if the target of the click isn't the container nor a descendant of the container
        if (!searchresuls.is(e.target) && searchresuls.has(e.target).length === 0) {
            $("#datafetch").hide();
        }
    });

    // Function to handle file upload via AJAX
    function ajaxFileUpload(file, meta, nonce) {
        const progressBar = $(meta.output_src_class).find('.progress-bar');

        const fileData = new FormData();
        if (file) {
            fileData.append('action', 'inflanar_ajax_upload_file');
            fileData.append('nonce', nonce);
            fileData.append('file', file);
            fileData.append('meta', JSON.stringify(meta));
        }

        $.ajax({
            url: inflanarAjaxUrlObj.ajaxurl,
            type: 'POST',
            data: fileData,
            cache: false,
            contentType: false,
            processData: false,
            xhr: function() {
                const xhr = new window.XMLHttpRequest();
                xhr.upload.addEventListener("progress", function(evt) {
                    if (evt.lengthComputable) {
                        const percentComplete = Math.round((evt.loaded / evt.total) * 100);
                        progressBar.width(percentComplete + '%');
                        progressBar.html(percentComplete + '%');
                    }
                }, false);
                return xhr;
            },
            beforeSend: function() {
                $('.progress').show();
            },
            success: function(response) {
                if (response.success) {
                    if (response.data.type.startsWith('video/') || response.data.type.startsWith('image/')) {
                        $('.' + meta.output_src_class).attr('src', response.data.url);

                        $('<input>').attr({
                            value: response.data.id,
                            type: 'hidden',
                            name: meta.metaname,
                        }).appendTo('.' + meta.output_src_class);

                    } else {
                        alert('Invalid file type');
                    }
                } else {
                    alert('Error: ' + response.data.message);
                }

                $('.progress').hide();

                $(meta.output_src_class).prev('.delete-image').attr('data-media-id', response.data.id);
            },
            error: function() {
                // Handle AJAX error
                alert('An error occurred during the upload.');
            }
        });
    }

    // Event listener for file input change
    $('.upload-file').on('change', function(e) {
        const file = this.files[0];
        if (file) {
            ajaxFileUpload(
                file,
                JSON.parse($(this).attr('data-meta')),
                inflanarAjaxUrlObj.nonce
            );
        }
    });


    function delete_image() {

        $('.delete-image').on("click", function(e) {
            e.preventDefault();

            var placeholder = $(this).data('src');
            $(this).next('.upload-media').find('img').remove();
            $(this).next('.upload-media').find('input').remove();

            $(this).next('.upload-media').append(`<img src="${placeholder}" data-src="${placeholder}">`);

            $.ajax({
                url: inflanarAjaxUrlObj.ajaxurl,
                type: "POST",
                data: {
                    action: "inflanar_ajax_delete_image",
                    nonce: $(this).attr("data-nonce"),
                    media_id: $(this).attr("data-media-id")
                },
                success: function(response) {
                    alert(response.data.message);
                }
            });
        });
    }

    delete_image();


    function setupMediaUploader(selector, imageSize, name) {
        var frame;

        // attach a click event (or whatever you want) to some element on your page
        $(selector).on("click", function(event) {
            event.preventDefault();

            var uniqueNumber = $(this).data("unique-number");
            var originalSelector = selector; // Store the original selector

            // if a unique number exists, update the selector
            if (uniqueNumber !== undefined && uniqueNumber !== null) {
                originalSelector = `${originalSelector}[data-unique-number='${uniqueNumber}']`;
            }

            // if the frame has already been created, just reuse it
            if (frame) {
                frame.open();
                return;
            }

            frame = wp.media.frames.frame = wp.media({
                title: $(this).data("uploader-title"),
                button: {
                    text: $(this).data("uploader-button-text"),
                },
                multiple: false, // set this to true for multiple file selection
            });

            frame.on("select", function() {
                var attachment = frame.state().get("selection").first().toJSON();

                if (name !== undefined && name !== null) {
                    $(originalSelector).html(`
                    <input type="hidden" name="${name}" value="${attachment.id}">
                    ${attachment.type === "video" ? `<video width="320" height="240" controls><source src="${attachment.url}" type="video/mp4"></video>` : `<img src="${attachment.url}" alt="${attachment.title}">`}
                `);
                } else {
                    $(originalSelector).html(`
                    <input type="hidden" name="${originalSelector.replace(/\./g, '')}" value="${attachment.url}">
                    <input type="hidden" name="${originalSelector.replace(/\./g, '')}-id" value="${attachment.id}">
                    ${attachment.type === "video" ? `<video width="320" height="240" controls><source src="${attachment.url}" type="video/mp4"></video>` : `<img src="${attachment.url}" alt="${attachment.title}">`}
                `);
                }

                $(originalSelector).prev('.delete-image').attr('data-media-id', attachment.id);
            });

            frame.open();
        });
    }

    setupMediaUploader(".banner_image", "inflanar-1280x650");
    setupMediaUploader(".service_thumbnail", "inflanar-1280x650");
    setupMediaUploader(".portfolio_image", "inflanar-1280x650");


    // AJAX Search
    $('.keyword').on('keyup', function(event) {
        $.ajax({
            url: inflanarAjaxUrlObj.ajaxurl,
            type: 'POST',
            data: {
                action: 'inflanar_ajax_search',
                keyword: $('.keyword').val()
            },
            success: function(data) {
                if ($('.keyword').val().length !== 0) {
                    $('.datafetch').html(data);
                } else {
                    $('.datafetch').html('');
                }

            }
        });

        $("#datafetch").show();
    });


    // Register submit
    $('#register-submit').on('click', function(event) {
        event.preventDefault();

        var form = $('#register-form');
        form.addClass('processing-loader');

        $.ajax({
            url: inflanarAjaxUrlObj.ajaxurl,
            type: 'POST',
            data: {
                action: 'inflanar_ajax_register',
                nonce: inflanarAjaxUrlObj.nonce,
                data: $("form#register-form").serialize()
            },
            success: function(response) {
                if (response.success == true) {
                    $('#register-form').addClass('processing-loader');
                    $('#register-submit').hide();
                    Swal.fire({
                        icon: 'success',
                        title: response.data.message
                    }).then(function() {
                        if (response.data.redirect_url) {
                            window.location.href = response.data.redirect_url;
                        }
                    });
                } else {
                    Swal.fire({
                        icon: 'error',
                        title: response.data.message
                    });

                    form.removeClass('processing-loader');
                }
            }
        });
    });


    // Add feature field
    $("#add-feature").on("click", function(e) {
        e.preventDefault();
        var featureField = '<div class="feature-field input-group mb-3"><input type="text" class="form-control" name="service_features[]" placeholder="Features"><button class="btn btn-danger text-white remove-field" type="button">Remove</button></div>';
        $("#feature-fields").append(featureField);
    });

    // Remove feature field
    $("#feature-fields").on("click", ".remove-field", function() {
        $(this).parent(".feature-field").remove();
    });

    if ($('.education-field').length) {
        var educationCount = $('.education-field').length;
    } else {
        var educationCount = 0;
    }

    // Add education field
    $("#add-education").on("click", function(e) {
        e.preventDefault();
        educationCount++; // Increment count
        var educationField = '<div class="education-field inflanar-form-input mb-3"><input type="text" class="mb-3" name="educations[' + educationCount + '][name]" placeholder="Institute Name"><input type="text" class="mb-3" name="educations[' + educationCount + '][address]" placeholder="Address"><input type="text" class="mb-3" name="educations[' + educationCount + '][date]" placeholder="Date"><button class="btn btn-danger text-white remove-field" type="button">Remove</button></div>';
        $("#education-fields").append(educationField);
    });

    // Remove education field
    $("#education-fields").on("click", ".remove-field", function() {
        $(this).parent(".education-field").remove();
    });

    if ($('.portfolio-field').length) {
        var portfolioCount = $('.portfolio-field').length;
    } else {
        var portfolioCount = 0;
    }

    // Add portfolio field
    $("#add-portfolio").on("click", function(e) {
        e.preventDefault();

        portfolioCount++;

        var portfolioField = `
            <div class="portfolio-field mb-3">
                <input type="text" class="form-control mb-3" name="portfolio[${portfolioCount}][title]" placeholder="Title">
                <a href="#" class="upload-media portfolio_image" data-unique-number="${portfolioCount}">
                    <img src="../wp-content/plugins/inflanar-element/assets/images/placeholder-video.jpg">
                </a>
                <button class="btn btn-danger float-end mt-3 mb-3 text-white remove-field" type="button">Remove</button>
            </div>
        `;

        $("#portfolio-fields").append(portfolioField);

        setupMediaUploader(".portfolio_image", "inflanar-1280x650", `portfolio[${portfolioCount}][url]`);
    });

    // Add extra service 
    $('.add-extra').on('click', function(e) {
        e.preventDefault();

        var title = $(this).data('title');
        var id = $(this).data('extra-id');
        var price = parseFloat($(this).data('price'));

        var subtotal = $('.subtotal');
        var total = $('.total');
        var extra_service_total = parseFloat($('.extra-service-total').text().replace(inflanarAjaxUrlObj.currency, '')); // Fixed here
        var ex_total = parseFloat($('.extra-service-list').data('price'));

        if ($(this).hasClass('added')) {
            // Remove extra service
            $('.extra-service-list').find(`p[data-id="${id}"]`).remove();
            $(this).text('Add Now').removeClass('added');
            extra_service_total -= price;

            // Uncheck the associated checkbox
            $("#checkbox_" + id).prop("checked", false);
        } else {
            // Add extra service
            $(this).text('Remove').addClass('added');
            $('.extra-service-list').append(`
            <p data-id="${id}"><span>(+) ${title}</span> <span class="extra-service">${inflanarAjaxUrlObj.currency + price}</span></p>
        `);
            extra_service_total += price;

            // Check the associated checkbox
            $("#checkbox_" + id).prop("checked", true);
        }

        $('.extra-service-total').text(inflanarAjaxUrlObj.currency + extra_service_total);

        // Calculate new subtotal after considering all extra services
        var newSubtotal = ex_total + extra_service_total; // Fixed here

        // Update subtotal and total
        subtotal.text(inflanarAjaxUrlObj.currency + newSubtotal);
        total.text(inflanarAjaxUrlObj.currency + newSubtotal);
    });


    // Remove portfolio field
    $("#portfolio-fields").on("click", ".remove-field", function() {
        $(this).parent(".portfolio-field").remove();
    });


    // Login submit
    $('#login-submit').on('click', function(event) {
        event.preventDefault();

        var form = $('#login-form');
        form.addClass('processing-loader');

        $.ajax({
            url: inflanarAjaxUrlObj.ajaxurl,
            type: 'POST',
            data: {
                action: 'inflanar_ajax_login',
                nonce: inflanarAjaxUrlObj.nonce,
                login_data: $("form#login-form").serialize()
            },
            success: function(response) {
                if (response.success == true) {
                    $('#login-form').addClass('processing-loader');
                    $('#login-submit').hide();
                    Swal.fire({
                        icon: 'success',
                        title: response.data.message
                    });
                    window.location.href = response.data.redirect_url;
                } else {
                    $('#login-form').removeClass('processing-loader');
                    Swal.fire({
                        icon: 'error',
                        title: response.data.message
                    });

                    form.removeClass('processing-loader');
                }
            }
        });
    });

    // Update profile
    $('#profile-submit').on('click', function(event) {
        event.preventDefault();
        var updateBtn = $(this);
        updateBtn.html('<i class="fad fa-spinner-third fa-spin"></i> Updating...');

        $.ajax({
            url: inflanarAjaxUrlObj.ajaxurl,
            type: 'POST',
            data: {
                action: 'inflanar_ajax_update_profile',
                nonce: inflanarAjaxUrlObj.nonce,
                data: $("form#profile-form").serialize()
            },
            success: function(response) {
                if (response.success == true) {
                    Swal.mixin({
                        toast: true,
                        position: 'top-end',
                        showConfirmButton: false,
                        timer: 1000,
                    }).fire({
                        icon: 'success',
                        title: response.data.message
                    });
                } else {
                    Swal.fire({
                        icon: 'error',
                        title: response.data.message
                    });
                }

                // Restore the original download link text
                updateBtn.html(updateBtn.data('title'));
            }
        });
    });


    // Update portfolio
    $('#submit-portfolio').on('click', function(event) {
        event.preventDefault();
        var updateBtn = $(this);
        updateBtn.html('<i class="fad fa-spinner-third fa-spin"></i> Updating...');

        $.ajax({
            url: inflanarAjaxUrlObj.ajaxurl,
            type: 'POST',
            data: {
                action: 'inflanar_ajax_update_portfolio',
                nonce: inflanarAjaxUrlObj.nonce,
                data: $("form#portfolio-form").serialize()
            },
            success: function(response) {
                if (response.success == true) {
                    Swal.mixin({
                        toast: true,
                        position: 'top-end',
                        showConfirmButton: false,
                        timer: 1000,
                    }).fire({
                        icon: 'success',
                        title: response.data.message
                    });
                } else {
                    Swal.fire({
                        icon: 'error',
                        title: response.data.message
                    });
                }

                // Restore the original download link text
                updateBtn.html(updateBtn.data('title'));
            }
        });
    });

    // Create Service
    $('#create-service').on('click', function(event) {
        event.preventDefault();

        $('#service-form').addClass('processing-loader');
        $.ajax({
            url: inflanarAjaxUrlObj.ajaxurl,
            type: 'POST',
            data: {
                action: 'inflanar_ajax_create_service',
                nonce: inflanarAjaxUrlObj.nonce,
                data: $("form#service-form").serialize(),
                id: $(this).data('id')
            },
            success: function(response) {
                if (response.success == true) {
                    $('#service-form').addClass('processing-loader');
                    $('#create-service').hide();
                    Swal.fire({
                        icon: 'success',
                        title: response.data.message
                    });
                    window.location = response.data.redirect_url;
                } else {
                    $('#service-form').removeClass('processing-loader');
                    Swal.fire({
                        icon: 'error',
                        title: response.data.message
                    });
                }
            }
        });
    });

    // Delete Service
    $('.delete-service').on('click', function(event) {
        event.preventDefault();
        $(this).hide();
        $.ajax({
            url: inflanarAjaxUrlObj.ajaxurl,
            type: 'POST',
            data: {
                action: 'inflanar_ajax_delete_service',
                service_id: $(this).attr('data-service-id'),
                nonce: inflanarAjaxUrlObj.nonce
            },
            success: function(response) {
                if (response.success == true) {
                    Swal.fire({
                        icon: 'success',
                        title: response.data.message
                    });
                    window.location = response.data.services_url
                } else {
                    Swal.fire({
                        icon: 'error',
                        title: response.data.message
                    });
                }
            }
        });
    });

    // Submit Booking
    $('#submit-booking').on('click', function(e) {
        e.preventDefault();

        $('#booking-form').addClass('processing-loader');
        $.ajax({
            url: inflanarAjaxUrlObj.ajaxurl,
            type: 'POST',
            data: {
                action: 'inflanar_ajax_booking_detail',
                nonce: inflanarAjaxUrlObj.nonce,
                data: $("form#booking-form").serialize()
            },
            success: function(response) {
                if (response.success == true) {
                    $('#booking-form').addClass('processing-loader');
                    $('#submit-booking').hide();
                    Swal.mixin({
                        toast: true,
                        position: 'top-end',
                        showConfirmButton: false,
                        timer: 1000,
                    }).fire({
                        icon: 'success',
                        title: response.data.message
                    });
                    window.location = response.data.redirect_url;
                } else {
                    $('#booking-form').removeClass('processing-loader');
                    Swal.fire({
                        icon: 'error',
                        title: response.data.message
                    });
                }
            }
        });
    });


    // Submit Booking
    $('#book-now').on('click', function(e) {
        e.preventDefault();

        $('#booking-form').addClass('processing-loader');
        $.ajax({
            url: inflanarAjaxUrlObj.ajaxurl,
            type: 'POST',
            data: {
                action: 'inflanar_ajax_book_now',
                nonce: inflanarAjaxUrlObj.nonce,
                data: $("form#booking-form").serialize()
            },
            success: function(response) {
                if (response.success == true) {
                    $('#booking-form').addClass('processing-loader');
                    $('#book-now').hide();
                    Swal.mixin({
                        toast: true,
                        position: 'top-end',
                        showConfirmButton: false,
                        timer: 1000,
                    }).fire({
                        icon: 'success',
                        title: response.data.message
                    });
                    window.location = response.data.redirect_url;
                } else {
                    $('#booking-form').removeClass('processing-loader');
                    Swal.fire({
                        icon: 'error',
                        title: response.data.message
                    });
                }
            }
        });
    });

    // User AJAX Pagination
    $('.inflanar-pagination-ajax a').on('click', function(e) {
        e.preventDefault();

        $('.inflanar-pagination-ajax a').removeClass('active');

        $(this).addClass('active');

        var page = $(this).data('page-number');

        $.ajax({
            type: 'POST',
            url: inflanarAjaxUrlObj.ajaxurl,
            data: {
                action: 'inflanar_ajax_load_users_by_page',
                page: page,
                users_per_page: $('#user-list-container').data('ppp'),
                order: $('#user-list-container').data('order'),
                columns: $('#user-list-container').data('columns'),
                style: $('#user-list-container').data('style'),
                register_as: $('#user-list-container').data('register-as'),
                nonce: $('#user-list-container').data('nonce')
            },
            success: function(response) {
                $('#user-list-container').html(response);
            },
        });
    });

    // Service AJAX Pagination
    $('.inflanar-service-pagination-ajax a').on('click', function(e) {
        e.preventDefault();

        $('.inflanar-service-pagination-ajax a').removeClass('active');

        $(this).addClass('active');

        var page = $(this).data('page-number');

        $.ajax({
            type: 'POST',
            url: inflanarAjaxUrlObj.ajaxurl,
            data: {
                action: 'inflanar_ajax_load_services_by_page',
                page: page,
                posts_per_page: $('#service-list-container').data('ppp'),
                order: $('#service-list-container').data('order'),
                nonce: $('#service-list-container').data('nonce')
            },
            success: function(response) {
                $('#service-list-container').html(response);
            },
        });
    });


    // Portfolio AJAX Pagination
    $('.inflanar-portfolio-pagination-ajax a').on('click', function(e) {
        e.preventDefault();

        $('.inflanar-portfolio-pagination-ajax a').removeClass('active');

        $(this).addClass('active');

        var page = $(this).data('page-number');

        $.ajax({
            type: 'POST',
            url: inflanarAjaxUrlObj.ajaxurl,
            data: {
                action: 'inflanar_ajax_load_portfolio_by_page',
                page: page,
                posts_per_page: $('#portfolio-list-container').data('ppp'),
                order: $('#portfolio-list-container').data('order'),
                author: $('#portfolio-list-container').data('author'),
                nonce: $('#portfolio-list-container').data('nonce')
            },
            success: function(response) {
                $('#portfolio-list-container').html(response);
                portfolio_player();
            },
        });
    });

    // Add hover effect to stars
    $('.inflanar-rating li').on('click', function() {
        var rating = $(this).find('i').data('rating');
        $('#rating').val(rating);
        $(this).siblings().find('i').removeClass('fas active').addClass('fal');
        $(this).find('i').removeClass('fal').addClass('fas active');
        $(this).prevAll().find('i').removeClass('fal').addClass('fas active');
    });

    // Submit Task
    $('#submit-task').on('click', function(e) {
        e.preventDefault();

        $(this).hide();

        // Make the AJAX request
        $.ajax({
            type: 'POST',
            url: inflanarAjaxUrlObj.ajaxurl,
            data: {
                action: 'inflanar_ajax_submit_task_for_review',
                nonce: inflanarAjaxUrlObj.nonce,
                data: $('#taskform').serialize()
            },
            success: function(response) {
                if (response.success == true) {
                    Swal.mixin({
                        toast: true,
                        position: 'top-end',
                        showConfirmButton: false,
                        timer: 1000,
                    }).fire({
                        icon: 'success',
                        title: response.data.message
                    });

                    window.location = response.data.redirect_url;
                } else {
                    Swal.fire({
                        icon: 'error',
                        title: response.data.message
                    });

                    window.location = response.data.redirect_url;
                }
            }
        });
    });

    // Accet Task
    $('.accept-task').on('click', function(e) {
        e.preventDefault();

        $('.accept-task').hide();

        // Make the AJAX request
        $.ajax({
            type: 'POST',
            url: inflanarAjaxUrlObj.ajaxurl,
            data: {
                action: 'inflanar_ajax_accept_task',
                nonce: inflanarAjaxUrlObj.nonce,
                status: $(this).attr('data-status'),
                data: $('#taskform').serialize()
            },
            success: function(response) {
                if (response.success == true) {
                    Swal.mixin({
                        toast: true,
                        position: 'top-end',
                        showConfirmButton: false,
                        timer: 1000,
                    }).fire({
                        icon: 'success',
                        title: response.data.message
                    });

                    window.location = response.data.redirect_url;
                } else {
                    Swal.fire({
                        icon: 'error',
                        title: response.data.message
                    });

                    window.location = response.data.redirect_url;
                }
            }
        });
    });

    // Schedule
    $('#schedule').on('click', function(e) {
        e.preventDefault();

        // Make the AJAX request
        $.ajax({
            type: 'POST',
            url: inflanarAjaxUrlObj.ajaxurl,
            data: {
                action: 'inflanar_ajax_update_schedule',
                nonce: inflanarAjaxUrlObj.nonce,
                data: $('#scheduleform').serialize()
            },
            success: function(response) {
                if (response.success == true) {
                    Swal.fire({
                        icon: 'success',
                        title: response.data.message
                    });

                } else {
                    Swal.fire({
                        icon: 'error',
                        title: response.data.message
                    });
                }
            }
        });
    });

    // Open Ticket
    $('#open-ticket').on('click', function(e) {
        e.preventDefault();

        $(this).hide();

        // Make the AJAX request
        $.ajax({
            type: 'POST',
            url: inflanarAjaxUrlObj.ajaxurl,
            data: {
                action: 'inflanar_ajax_open_ticket',
                nonce: inflanarAjaxUrlObj.nonce,
                data: $('#ticket-form').serialize()
            },
            success: function(response) {
                if (response.success == true) {
                    Swal.mixin({
                        toast: true,
                        position: 'top-end',
                        showConfirmButton: false,
                        timer: 1000,
                    }).fire({
                        icon: 'success',
                        title: response.data.message
                    });

                    window.location = response.data.redirect_url;
                } else {
                    Swal.fire({
                        icon: 'error',
                        title: response.data.message
                    });

                    window.location = response.data.redirect_url;
                }
            }
        });
    });

    // Update Ticket
    $('#update-ticket').on('click', function(e) {
        e.preventDefault();

        $(this).hide();

        // Make the AJAX request
        $.ajax({
            type: 'POST',
            url: inflanarAjaxUrlObj.ajaxurl,
            data: {
                action: 'inflanar_ajax_update_ticket',
                nonce: inflanarAjaxUrlObj.nonce,
                data: $('#ticket-form').serialize()
            },
            success: function(response) {
                if (response.success == true) {
                    Swal.mixin({
                        toast: true,
                        position: 'top-end',
                        showConfirmButton: false,
                        timer: 1000,
                    }).fire({
                        icon: 'success',
                        title: response.data.message
                    });

                    window.location = response.data.redirect_url;
                } else {
                    Swal.fire({
                        icon: 'error',
                        title: response.data.message
                    });

                    window.location = response.data.redirect_url;
                }
            }
        });
    });


    // Wishlist Services
    $('.wishlist-service').on('click', function(e) {
        e.preventDefault();
        $(this).attr("disabled", "disabled").button('refresh');
        var button = $(this);
        button.children('.fa-heart').addClass("fa-spinner-third fa-spin").removeClass('fa-heart');
        $.ajax({
            url: inflanarAjaxUrlObj.ajaxurl,
            type: 'POST',
            data: {
                action: 'inflanar_ajax_service_add_wishlist',
                post_id: $(this).attr('data-id'),
                nonce: inflanarAjaxUrlObj.nonce
            },
            success: function(response) {
                if (response.success == true) {
                    Swal.mixin({
                        toast: true,
                        position: 'top-end',
                        showConfirmButton: false,
                        timer: 1000,
                    }).fire({
                        icon: 'success',
                        title: response.data.message
                    });
                    button.children('.fa-spinner-third').addClass("fas fa-heart").removeClass('fal fa-spinner-third fa-spin');
                } else {
                    Swal.mixin({
                        toast: true,
                        position: 'top-end',
                        showConfirmButton: false,
                        timer: 1000,
                    }).fire({
                        icon: 'success',
                        title: response.data.message
                    });
                }
            }
        });
    });

    // Remove Wishlist Service
    $('.remove-wishlist-service').on('click', function(e) {
        e.preventDefault();
        $.ajax({
            url: inflanarAjaxUrlObj.ajaxurl,
            type: 'POST',
            data: {
                action: 'inflanar_ajax_remove_service_from_wishlist',
                post_id: $(this).attr('data-id'),
                nonce: inflanarAjaxUrlObj.nonce
            },
            success: function(response) {
                if (response.success == true) {
                    Swal.mixin({
                        toast: true,
                        position: 'top-end',
                        showConfirmButton: false,
                        timer: 1000,
                    }).fire({
                        icon: 'success',
                        title: response.data.message
                    });
                    location.reload(true);
                } else {
                    Swal.mixin({
                        toast: true,
                        position: 'top-end',
                        showConfirmButton: false,
                        timer: 1000,
                    }).fire({
                        icon: 'error',
                        title: response.data.message
                    });
                }
            }
        });
    });

    // Follow User
    function follow_user() {
        $('.follow-user').on('click', function(e) {
            e.preventDefault();

            var follow_button = $(this);

            follow_button.html('<i class="fad fa-spinner-third fa-spin"></i>');

            $.ajax({
                url: inflanarAjaxUrlObj.ajaxurl,
                type: 'POST',
                data: {
                    action: 'inflanar_ajax_follow_user',
                    author_id: $(this).data('author-id'),
                    follow: $(this).data('follow')
                },
                success: function(response) {
                    if (response.success == true) {
                        Swal.mixin({
                            toast: true,
                            position: 'top-end',
                            showConfirmButton: false,
                            timer: 1000,
                        }).fire({
                            icon: 'success',
                            title: response.data.message
                        });

                        follow_button.html(follow_button.data('title'));
                    } else {
                        Swal.fire({
                            icon: 'error',
                            title: response.data.message
                        }).then(function() {
                            window.location = response.data.redirect_url;
                        });

                    }
                }
            });
        });
    }

    follow_user();

    // Change password
    $('#change-password').on('click', function(event) {
        event.preventDefault();
        $.ajax({
            url: inflanarAjaxUrlObj.ajaxurl,
            type: 'POST',
            data: {
                action: 'inflanar_ajax_change_password',
                user_id: $(this).attr('data-user-id'),
                password_data: $("form#password-form").serialize(),
                nonce: inflanarAjaxUrlObj.nonce
            },
            success: function(response) {
                if (response.success == true) {
                    Swal.fire({
                        icon: 'success',
                        title: response.data.message
                    });
                    location.reload(true);
                } else {
                    Swal.fire({
                        icon: 'error',
                        title: response.data.message
                    });
                }
            }
        });
    });


    // Withdraw money
    $('#payout').on('click', function(event) {
        event.preventDefault();
        var updateBtn = $(this);

        $.ajax({
            url: inflanarPluginAjaxObj.ajaxurl,
            type: 'POST',
            data: {
                action: 'inflanar_ajax_payout',
                nonce: inflanarAjaxUrlObj.nonce,
                data: $("form#payout-form").serialize()
            },
            success: function(response) {
                if (response.success == true) {
                    Swal.mixin({
                        toast: true,
                        position: 'top-end',
                        showConfirmButton: false,
                        timer: 1000,
                    }).fire({
                        icon: 'success',
                        title: response.data.message
                    });

                    window.location = response.data.redirect_url;
                } else {
                    Swal.fire({
                        icon: 'error',
                        title: response.data.message
                    });
                }

                // Restore the original download link text
                updateBtn.html(updateBtn.data('title'));
            }
        });
    });



    // Service Search sidebar
    $('#service-search-attr').on('change', function() {
        var formData = $(this).serialize();
        var currentUrl = inflanarAjaxUrlObj.homeurl + '/services';
        var queryUrl = currentUrl + '?' + formData;
        window.location.href = queryUrl;
    });

    flatpickr("#calendar", {
        mode: "multiple",
        dateFormat: "Y-m-d",
        inline: true,
    });

    if ($('#booking-calendar-sidebar').length) {
        var datesString = $('#booking-calendar-sidebar').val();
        var dateArray = datesString.split(', ').map(function(date) {
            return date.trim();
        });

        flatpickr("#booking-calendar-sidebar", {
            mode: false,
            dateFormat: "Y-m-d",
            inline: true,
            disable: dateArray
        });
    }

    if ($('#booking-calendar').length) {
        var datesString = $('#booking-calendar').val();
        var dateArray = datesString.split(', ').map(function(date) {
            return date.trim();
        });

        var datesStringSelected = $('#booking-calendar').data('selected');
        var dateArraySelected = datesStringSelected.split(', ').map(function(date) {
            return date.trim();
        });

        flatpickr("#booking-calendar", {
            mode: "multiple",
            dateFormat: "Y-m-d",
            inline: true,
            disable: dateArray,
            defaultDate: dateArraySelected
        });
    }

    function portfolio_player() {
        $(".portfolio-player").hover(function() {
            // Reset current time to 0 and play video on hover
            this.currentTime = 0;
            // Mute the video to comply with autoplay policies
            this.muted = true;
            // Play the video
            this.play();
        }, function() {
            // Pause video on mouse leave
            this.pause();
        });
    }


    $(document).ready(function() {
        portfolio_player();
    });

    $(document).ready(function() {
        // Initialize Masonry when the document is ready
        var container = $('#portfolio-list-container');
        if (container.length) {
            var masonry = new Masonry(container[0], {
                itemSelector: '.portfolio-item',
            });
        }
    });


})(jQuery);