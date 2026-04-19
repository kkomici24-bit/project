/**
 * Four Seasons Hotel Tirana — script.js
 * Front-End Only | jQuery + AJAX + DOM Manipulation
 */

/* ============================================================
   DOCUMENT READY
   ============================================================ */
$(document).ready(function () {

  /* ── 1. Loading Screen ──────────────────────────────────── */
  setTimeout(function () {
    $('#loading-screen').addClass('hidden');
    $('body').css('overflow', '');
  }, 2400);

  /* ── 2. Year in Footer ──────────────────────────────────── */
  $('#currentYear').text(new Date().getFullYear());

  /* ── 3. Sticky Navbar on Scroll ─────────────────────────── */
  $(window).on('scroll', function () {
    if ($(this).scrollTop() > 60) {
      $('#mainNav').addClass('scrolled');
    } else {
      $('#mainNav').removeClass('scrolled');
    }

    // Back to Top visibility
    if ($(this).scrollTop() > 400) {
      $('#backToTop').addClass('visible');
    } else {
      $('#backToTop').removeClass('visible');
    }

    // Scroll animations (simple AOS replacement)
    animateOnScroll();
  });

  /* ── 4. Back To Top ─────────────────────────────────────── */
  $('#backToTop').on('click', function () {
    $('html, body').animate({ scrollTop: 0 }, 600, 'swing');
  });

  /* ── 5. Active Nav Link on Scroll ───────────────────────── */
  $(window).on('scroll', updateActiveNav);

  /* ── 6. Load Data via AJAX ──────────────────────────────── */
  $.ajax({
    url: 'data.json',
    type: 'GET',
    dataType: 'json',
    success: function (data) {
      renderRooms(data.rooms);
      renderServices(data.services);
      renderTestimonials(data.testimonials);
      renderRestaurantTables(data.restaurant.tables);
      initPricingCalendar(data.pricing);
    },
    error: function () {
      console.warn('Could not load data.json — using inline defaults.');
      $('#roomsLoader').html(
        '<p class="text-danger">Nuk mund të ngarkohen dhomat. Ju lutem rifreshoni faqen ose kontaktoni recepsionin: <strong>+355 4 225 8888</strong>.</p>'
      );
    }
  });

  /* ── 7. Bootstrap Tooltips ──────────────────────────────── */
  $('[data-bs-toggle="tooltip"]').each(function () {
    new bootstrap.Tooltip(this);
  });

  /* ── 8. Hero Search → scroll to rooms ───────────────────── */
  $('#heroSearchBtn').on('click', function () {
    const type = $('#heroRoomType').val();
    if (type) {
      $('#filterType').val(type).trigger('change');
    }
    $('html, body').animate({ scrollTop: $('#rooms').offset().top - 80 }, 700);
  });

  /* ── 9. Set minimum dates ───────────────────────────────── */
  const today = new Date().toISOString().split('T')[0];
  $('input[type="date"]').attr('min', today);

  /* ── 10. Initial scroll animation check ─────────────────── */
  setTimeout(animateOnScroll, 300);
});


/* ============================================================
   SCROLL ANIMATION HELPER
   ============================================================ */
function animateOnScroll() {
  const windowBottom = $(window).scrollTop() + $(window).height();
  $('[data-aos]').each(function () {
    const elemTop = $(this).offset().top;
    if (windowBottom > elemTop + 60) {
      $(this).addClass('aos-animate');
    }
  });
}

/* ============================================================
   ACTIVE NAV LINK
   ============================================================ */
function updateActiveNav() {
  const scrollPos = $(window).scrollTop() + 100;
  $('section[id], footer[id]').each(function () {
    const top    = $(this).offset().top;
    const bottom = top + $(this).outerHeight();
    const id     = $(this).attr('id');
    if (scrollPos >= top && scrollPos < bottom) {
      $('.nav-link').removeClass('active');
      $(`.nav-link[href="#${id}"]`).addClass('active');
    }
  });
}

/* ============================================================
   RENDER ROOMS (AJAX Data)
   ============================================================ */
let allRooms = [];

function renderRooms(rooms) {
  allRooms = rooms;
  $('#roomsLoader').remove();
  displayRooms(rooms);
}

function displayRooms(rooms) {
  const grid = $('#roomsGrid');
  grid.children('.room-col').remove();

  if (rooms.length === 0) {
    $('#noRoomsMsg').removeClass('d-none');
    return;
  }
  $('#noRoomsMsg').addClass('d-none');

  rooms.forEach(function (room) {
    const card = `
      <div class="col-lg-4 col-md-6 room-col" data-aos="fade-up"
           data-type="${room.type}" data-price="${room.price}" data-capacity="${room.capacity}">
        <div class="room-card h-100">
          <div class="room-card-img">
            <img src="${room.image}" alt="${room.name}" loading="lazy" />
            <span class="room-badge">${room.badge}</span>
            <span class="availability-badge">E lirë</span>
          </div>
          <div class="room-card-body">
            <div class="room-type-tag">${room.type.toUpperCase()}</div>
            <h3 class="room-card-title">${room.name}</h3>
            <p class="room-card-desc">${room.description}</p>
            <div class="room-features">
              ${room.features.map(f => `<span class="room-feature-tag">${f}</span>`).join('')}
            </div>
          </div>
          <div class="room-card-footer">
            <div class="room-price">
              <span class="room-price-from">Nga</span>
              <span class="room-price-amount">€${room.price}</span>
              <span class="room-price-per">/natë</span>
            </div>
            <div class="room-card-actions">
              <button class="btn btn-sm btn-outline-dark btn-details" data-id="${room.id}">
                <i class="bi bi-eye me-1"></i>Detaje
              </button>
              <button class="btn btn-sm btn-gold btn-reserve" data-type="${room.type}" data-name="${room.name}">
                <i class="bi bi-calendar-check me-1"></i>Rezervo
              </button>
            </div>
          </div>
        </div>
      </div>`;
    grid.append(card);
  });

  // Trigger scroll animation for new cards
  setTimeout(animateOnScroll, 100);

  // Room detail button
  $(document).off('click', '.btn-details').on('click', '.btn-details', function () {
    const id   = parseInt($(this).data('id'));
    const room = allRooms.find(r => r.id === id);
    if (room) openRoomModal(room);
  });

  // Reserve button → scroll to booking form
  $(document).off('click', '.btn-reserve').on('click', '.btn-reserve', function () {
    const type = $(this).data('type');
    const name = $(this).data('name');
    // Pre-fill booking form
    $('#bRoomType').val(type);
    $('html, body').animate({ scrollTop: $('#booking').offset().top - 80 }, 600);
  });
}

/* ── Room Modal ──────────────────────────────────────────────── */
function openRoomModal(room) {
  $('#modalRoomImg').attr('src', room.image).attr('alt', room.name);
  $('#modalRoomBadge').text(room.badge);
  $('#modalRoomName').text(room.name);
  $('#modalRoomDesc').text(room.description);
  $('#modalRoomPrice').html(
    `<span class="modal-price-amount">€${room.price}</span>
     <span class="modal-price-sub text-muted"> / natë · ${room.size}</span>`
  );
  const details = room.features.map(f =>
    `<span class="modal-detail-tag"><i class="bi bi-check-circle text-gold"></i>${f}</span>`
  ).join('');
  $('#modalRoomDetails').html(details);

  // Modal reserve button
  $('#modalBookBtn').off('click').on('click', function () {
    $('#bRoomType').val(room.type);
    bootstrap.Modal.getInstance('#roomDetailModal').hide();
    $('html, body').animate({ scrollTop: $('#booking').offset().top - 80 }, 600);
  });

  new bootstrap.Modal('#roomDetailModal').show();
}

/* ── Room Filters ────────────────────────────────────────────── */
$(document).on('change', '#filterType, #filterPrice, #filterCapacity', function () {
  applyRoomFilters();
});

function applyRoomFilters() {
  const type     = $('#filterType').val();
  const price    = $('#filterPrice').val();
  const capacity = $('#filterCapacity').val();

  let filtered = allRooms.filter(function (room) {
    let pass = true;

    if (type !== 'all' && room.type !== type) pass = false;

    if (price !== 'all') {
      const [min, max] = price.split('-').map(Number);
      if (room.price < min || room.price > max) pass = false;
    }

    if (capacity !== 'all') {
      const cap = parseInt(capacity);
      if (capacity === '6') {
        if (room.capacity < 6) pass = false;
      } else {
        if (room.capacity !== cap) pass = false;
      }
    }

    return pass;
  });

  displayRooms(filtered);
}

$('#resetFilters, #clearFiltersBtn').on('click', function () {
  $('#filterType').val('all');
  $('#filterPrice').val('all');
  $('#filterCapacity').val('all');
  displayRooms(allRooms);
});


/* ============================================================
   RENDER SERVICES
   ============================================================ */
function renderServices(services) {
  const grid = $('#servicesGrid');
  grid.empty();

  services.forEach(function (svc, i) {
    const delay = i * 0.08;
    const priceHtml = svc.price > 0
      ? `<span class="service-price-tag">Nga €${svc.price}</span>`
      : `<span class="service-price-tag" style="color:var(--gold-dark);">Falas për Të Ftuarit</span>`;

    grid.append(`
      <div class="col-lg-3 col-md-4 col-sm-6" data-aos="fade-up" style="transition-delay:${delay}s">
        <div class="service-card">
          <div class="service-icon">
            <i class="bi ${svc.icon}"></i>
          </div>
          <h4 class="service-name">${svc.name}</h4>
          <p class="service-desc">${svc.description}</p>
          ${priceHtml}
        </div>
      </div>`);
  });

  setTimeout(animateOnScroll, 100);
}


/* ============================================================
   TESTIMONIALS CAROUSEL
   ============================================================ */
function renderTestimonials(testimonials) {
  const inner = $('#testimonialsInner');
  const dots  = $('#testimonialDots');
  inner.empty();
  dots.empty();

  testimonials.forEach(function (t, i) {
    const stars = '★'.repeat(t.rating) + '☆'.repeat(5 - t.rating);
    const activeClass = i === 0 ? 'active' : '';

    inner.append(`
      <div class="carousel-item ${activeClass}">
        <div class="testimonial-card">
          <div class="testimonial-quote">"</div>
          <p class="testimonial-text">${t.comment}</p>
          <div class="testimonial-stars">${stars}</div>
          <img src="${t.avatar}" alt="${t.name}" class="testimonial-avatar" />
          <p class="testimonial-name">${t.name}</p>
          <p class="testimonial-role">${t.role}</p>
          <p class="testimonial-date">${t.date}</p>
        </div>
      </div>`);

    dots.append(`
      <button type="button" data-bs-target="#testimonialsCarousel" data-bs-slide-to="${i}"
              class="${activeClass}" aria-label="Slide ${i+1}"></button>`);
  });
}


/* ============================================================
   RESTAURANT TABLE MAP
   ============================================================ */
let selectedTableId = null;

function renderRestaurantTables(tables) {
  // Clear previous tables from each section
  $('.section-tables').empty();

  tables.forEach(function (table) {
    const icon = table.capacity <= 2 ? '🍽️' : table.capacity <= 4 ? '🪑' : '🛋️';
    const btn = $(`
      <button class="table-btn ${table.status}" data-id="${table.id}"
              data-number="${table.number}" data-capacity="${table.capacity}"
              data-location="${table.location}"
              ${table.status === 'reserved' ? 'disabled' : ''}>
        <span class="table-icon">${icon}</span>
        <span class="table-num">${table.number}</span>
        <span class="table-cap">${table.capacity}p</span>
      </button>`);

    $(`.floor-section[data-section="${table.location}"] .section-tables`).append(btn);
  });

  // Table click handler
  $(document).off('click', '.table-btn.available, .table-btn.selected')
    .on('click', '.table-btn.available, .table-btn.selected', function () {
      const $btn  = $(this);
      const id    = $btn.data('id');
      const num   = $btn.data('number');
      const cap   = $btn.data('capacity');

      if (selectedTableId === id) {
        // Deselect
        $btn.removeClass('selected').addClass('available');
        selectedTableId = null;
        $('#selectedTableInfo').hide();
        $('#confirmTableBtn').prop('disabled', true);
        return;
      }

      // Deselect previous
      if (selectedTableId) {
        $(`.table-btn[data-id="${selectedTableId}"]`)
          .removeClass('selected').addClass('available');
      }

      $btn.removeClass('available').addClass('selected');
      selectedTableId = id;

      $('#selectedTableName').text(`${num} (${cap} persona)`);
      $('#selectedTableInfo').show();
      $('#confirmTableBtn').prop('disabled', false);
    });
}

/* Confirm restaurant reservation */
$(document).on('click', '#confirmTableBtn', function () {
  const date  = $('#restDate').val();
  const time  = $('#restTime').val();
  const name  = $('#restName').val().trim();
  const guests= $('#restGuests').val();

  if (!date || !time || !name || !guests) {
    alert('Ju lutem plotësoni të gjitha fushat para konfirmimit.');
    return;
  }

  // Mark table as reserved in UI
  const $btn = $(`.table-btn[data-id="${selectedTableId}"]`);
  $btn.removeClass('selected available').addClass('reserved').prop('disabled', true);

  const tableNum = $btn.data('number');

  $('#tableConfirmMsg').text(
    `Tavolina ${tableNum} u rezervua për ${name} — ${date} në orën ${time} (${guests} persona).`
  );
  new bootstrap.Modal('#tableSuccessModal').show();

  // Reset
  selectedTableId = null;
  $('#selectedTableInfo').hide();
  $('#confirmTableBtn').prop('disabled', true);
  $('#restDate, #restTime, #restGuests, #restName').val('');

  // Show email popup
  showEmailPopup(`Konfirmimi i tavolinës ${tableNum} u dërgua në email.`);
});


/* ============================================================
   PRICING CALENDAR
   ============================================================ */
function initPricingCalendar(pricingData) {
  // Trigger recalculation when any field changes
  $('#calcCheckin, #calcCheckout, #calcRoomType').on('change', calculatePrice);
  $('.extra-check').on('change', calculatePrice);
}

function calculatePrice() {
  const checkin  = $('#calcCheckin').val();
  const checkout = $('#calcCheckout').val();
  const roomSel  = $('#calcRoomType option:selected');
  const basePrice= parseFloat(roomSel.data('price')) || 0;

  if (!checkin || !checkout || !basePrice) {
    $('#summaryBody').html(`
      <div class="summary-placeholder text-center py-4">
        <i class="bi bi-calendar3 display-4 text-muted"></i>
        <p class="text-muted mt-2">Zgjidhni datat dhe dhomën për të parë çmimin.</p>
      </div>`);
    $('#summaryFooter').hide();
    return;
  }

  const d1   = new Date(checkin);
  const d2   = new Date(checkout);
  const diff = Math.round((d2 - d1) / (1000 * 60 * 60 * 24));

  if (diff <= 0) {
    $('#summaryBody').html(
      `<p class="text-danger px-3 pt-3">Data e check-out duhet të jetë pas check-in.</p>`);
    $('#summaryFooter').hide();
    return;
  }

  // Calculate per-night price considering seasons
  let totalBasePrice = 0;
  const seasonBreakdown = [];
  const seasonCounts = { normal: 0, weekend: 0, summer: 0, holiday: 0 };

  for (let i = 0; i < diff; i++) {
    const d   = new Date(d1);
    d.setDate(d.getDate() + i);
    const season    = getSeasonMultiplier(d);
    const nightCost = parseFloat((basePrice * season.mult).toFixed(2));
    totalBasePrice += nightCost;
    seasonCounts[season.name]++;
  }

  // Extras
  let extrasTotal = 0;
  const extrasBreakdown = [];

  $('.extra-check:checked').each(function () {
    const label = $(this).closest('label').find('strong').text();
    const price = parseFloat($(this).data('price'));
    const val   = $(this).val();
    let amount  = 0;

    // Per-night extras
    if (val === 'breakfast' || val === 'parking') {
      amount = price * diff;
    } else {
      amount = price;
    }

    extrasTotal += amount;
    extrasBreakdown.push({ label, amount });
  });

  const subtotal = totalBasePrice + extrasTotal;
  const tax      = parseFloat((subtotal * 0.1).toFixed(2));
  const total    = parseFloat((subtotal + tax).toFixed(2));

  // Build season rows
  let seasonRows = '';
  const seasonNames = { normal: 'Ditë Normale', weekend: 'Fundjavë', summer: 'Sezon Veror', holiday: 'Festë' };
  Object.entries(seasonCounts).forEach(([k, v]) => {
    if (v > 0) seasonRows += `
      <div class="summary-row">
        <span>${seasonNames[k]} (${v} natë)</span>
        <span class="val">×${v}</span>
      </div>`;
  });

  // Extra rows
  let extraRows = extrasBreakdown.map(e =>
    `<div class="summary-row"><span>${escapeHtml(e.label)}</span><span class="val">€${e.amount.toFixed(2)}</span></div>`
  ).join('');

  const roomName = escapeHtml(roomSel.text().split(' —')[0]);

  $('#summaryBody').html(`
    <div class="summary-row">
      <span><i class="bi bi-bed me-2 text-gold"></i>Dhoma</span>
      <strong>${roomName}</strong>
    </div>
    <div class="summary-row">
      <span><i class="bi bi-calendar me-2 text-gold"></i>Netët</span>
      <strong>${diff} natë</strong>
    </div>
    ${seasonRows}
    <div class="summary-row">
      <span>Çmimi Bazë</span>
      <span class="val">€${totalBasePrice.toFixed(2)}</span>
    </div>
    ${extraRows}
    <div class="summary-row">
      <span>Taksa (10%)</span>
      <span class="val">€${tax.toFixed(2)}</span>
    </div>
  `);

  $('#summaryTotal').text(`€${total.toFixed(2)}`);
  $('#summaryFooter').show();
}

function getSeasonMultiplier(date) {
  const month   = date.getMonth() + 1; // 1-12
  const day     = date.getDay();       // 0=Sun, 6=Sat
  const monthDay= (date.getMonth() * 100) + date.getDate();

  // Holidays (Albanian public holidays approximation)
  const holidays = [
    101, 102,  // New Year
    314,       // Summer starts (informal)
    401,       // April 1st
    501,       // Labour Day
    528,       // Mother Teresa Day
    1128,      // Independence Day
    1129,      // Liberation Day
    1208,      // National Youth Day
    1225, 1226 // Christmas
  ];

  if (holidays.includes(monthDay)) return { name: 'holiday', mult: 1.8 };
  if (month >= 6 && month <= 8)    return { name: 'summer',  mult: 1.5 };
  if (day === 0 || day === 6)      return { name: 'weekend', mult: 1.3 };
  return { name: 'normal', mult: 1.0 };
}


/* ============================================================
   BOOKING FORM VALIDATION & SUBMIT
   ============================================================ */
$(document).on('submit', '#bookingForm', function (e) {
  e.preventDefault();
  e.stopPropagation();

  const form = this;

  // jQuery validation
  let valid = true;

  // Name
  if (!$('#bName').val().trim() || $('#bName').val().trim().length < 3) {
    $('#bName').addClass('is-invalid');
    valid = false;
  } else {
    $('#bName').removeClass('is-invalid').addClass('is-valid');
  }

  // Email
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRe.test($('#bEmail').val())) {
    $('#bEmail').addClass('is-invalid');
    valid = false;
  } else {
    $('#bEmail').removeClass('is-invalid').addClass('is-valid');
  }

  // Phone
  if (!$('#bPhone').val().trim()) {
    $('#bPhone').addClass('is-invalid');
    valid = false;
  } else {
    $('#bPhone').removeClass('is-invalid').addClass('is-valid');
  }

  // Room type
  if (!$('#bRoomType').val()) {
    $('#bRoomType').addClass('is-invalid');
    valid = false;
  } else {
    $('#bRoomType').removeClass('is-invalid').addClass('is-valid');
  }

  // Guests
  if (!$('#bGuests').val()) {
    $('#bGuests').addClass('is-invalid');
    valid = false;
  } else {
    $('#bGuests').removeClass('is-invalid').addClass('is-valid');
  }

  // Dates
  const cin  = $('#bCheckin').val();
  const cout = $('#bCheckout').val();
  if (!cin) {
    $('#bCheckin').addClass('is-invalid');
    valid = false;
  } else {
    $('#bCheckin').removeClass('is-invalid').addClass('is-valid');
  }
  if (!cout || (cin && cout <= cin)) {
    $('#bCheckout').addClass('is-invalid');
    $('#bCheckout').siblings('.invalid-feedback').text('Check-out duhet të jetë pas check-in.');
    valid = false;
  } else {
    $('#bCheckout').removeClass('is-invalid').addClass('is-valid');
  }

  if (!valid) return;

  // Simulate AJAX send
  const btn = $('#bookingSubmitBtn');
  btn.html('<span class="spinner-border spinner-border-sm me-2"></span>Duke dërguar…')
     .prop('disabled', true);

  simulateAjaxSend(function () {
    btn.html('<i class="bi bi-check-circle me-2"></i>Konfirmo Rezervimin').prop('disabled', false);

    const refCode = '#GE-' + Math.floor(100000 + Math.random() * 900000);
    const name    = $('#bName').val().trim();
    const room    = $('#bRoomType option:selected').text().split(' —')[0];

    $('#bookingRefCode').text(refCode);
    $('#bookingConfirmMsg').text(
      `Faleminderit ${name}! Rezervimi juaj për ${room} u regjistrua me sukses. Kodi: ${refCode}`
    );

    new bootstrap.Modal('#bookingSuccessModal').show();

    // Reset form
    $('#bookingForm')[0].reset();
    $('#bookingForm .is-valid').removeClass('is-valid');

    showEmailPopup(`Konfirmimi i rezervimit ${refCode} u dërgua.`);
  });
});

// Clear validation on input
$('#bookingForm input, #bookingForm select, #bookingForm textarea').on('input change', function () {
  $(this).removeClass('is-invalid is-valid');
});


/* ============================================================
   CONTACT FORM
   ============================================================ */
$(document).on('submit', '#contactForm', function (e) {
  e.preventDefault();

  const name    = $('#cName').val().trim();
  const email   = $('#cEmail').val().trim();
  const subject = $('#cSubject').val().trim();
  const message = $('#cMessage').val().trim();

  if (!name || !email || !subject || !message) {
    alert('Ju lutem plotësoni të gjitha fushat.');
    return;
  }

  const btn = $('#contactSubmitBtn');
  btn.prop('disabled', true);
  $('#contactSending').show();
  $('#contactSuccess').hide();

  simulateAjaxSend(function () {
    $('#contactSending').hide();
    $('#contactSuccess').show();
    btn.prop('disabled', false);
    $('#contactForm')[0].reset();
    showEmailPopup(`Mesazhi i ${name} u dërgua me sukses.`);
    setTimeout(() => $('#contactSuccess').fadeOut(), 6000);
  });
});


/* ============================================================
   FEEDBACK / TESTIMONIALS
   ============================================================ */
let selectedRating = 0;

// Star rating interaction
$(document).on('mouseover', '.star', function () {
  const val = parseInt($(this).data('value'));
  highlightStars(val);
});

$(document).on('mouseout', '#starRating', function () {
  highlightStars(selectedRating);
});

$(document).on('click', '.star', function () {
  selectedRating = parseInt($(this).data('value'));
  $('#fbRating').val(selectedRating);
  highlightStars(selectedRating);
});

function highlightStars(count) {
  $('.star').each(function () {
    if (parseInt($(this).data('value')) <= count) {
      $(this).addClass('active');
    } else {
      $(this).removeClass('active');
    }
  });
}

// Submit feedback
$(document).on('submit', '#feedbackForm', function (e) {
  e.preventDefault();

  const name    = $('#fbName').val().trim();
  const email   = $('#fbEmail').val().trim();
  const rating  = parseInt($('#fbRating').val());
  const comment = $('#fbComment').val().trim();

  if (!name || !email || !comment) {
    alert('Ju lutem plotësoni të gjitha fushat.');
    return;
  }

  if (rating === 0) {
    alert('Ju lutem zgjidhni vlerësimin me yje.');
    return;
  }

  // DOM Manipulation: build new testimonial card via jQuery (no innerHTML interpolation)
  const starsText = '★'.repeat(rating) + '☆'.repeat(5 - rating);
  const now       = new Date();
  const dateStr   = now.toLocaleDateString('sq-AL', { month: 'long', year: 'numeric' });

  const $avatar   = $('<div>').addClass('dynamic-avatar').text(name.charAt(0).toUpperCase());
  const $nameEl   = $('<strong>').text(name);
  const $dateEl   = $('<small>').addClass('d-block text-muted').text(dateStr);
  const $nameWrap = $('<div>').append($nameEl, $dateEl);
  const $starsEl  = $('<span>').addClass('ms-auto text-gold').text(starsText);
  const $reviewer = $('<div>').addClass('dynamic-reviewer').append($avatar, $nameWrap, $starsEl);
  const $commentEl = $('<p>').addClass('mb-0')
                             .css({ fontSize: '.9rem', color: 'var(--text-muted)' })
                             .text(comment);
  const $col = $('<div>').addClass('col-md-6 col-lg-4')
                         .append($('<div>').addClass('dynamic-testimonial-card')
                                          .append($reviewer, $commentEl));

  $('#dynamicTestimonials').prepend($col);

  // Reset form
  $('#feedbackForm')[0].reset();
  selectedRating = 0;
  highlightStars(0);
  $('#fbRating').val(0);

  // Scroll to new card
  $('html, body').animate({ scrollTop: $('#dynamicTestimonials').offset().top - 80 }, 500);
});


/* ============================================================
   NEWSLETTER FORM
   ============================================================ */
$(document).on('submit', '#newsletterForm', function (e) {
  e.preventDefault();
  const email = $('#newsletterEmail').val().trim();
  if (!email) return;

  simulateAjaxSend(function () {
    $('#newsletterEmail').val('');
    showEmailPopup(`${email} u abonua me sukses!`);
  });
});


/* ============================================================
   HERO QUICK DATE SYNC → BOOKING FORM
   ============================================================ */
$('#heroCheckin').on('change', function () {
  $('#bCheckin').val($(this).val());
  $('#calcCheckin').val($(this).val()).trigger('change');
});
$('#heroCheckout').on('change', function () {
  $('#bCheckout').val($(this).val());
  $('#calcCheckout').val($(this).val()).trigger('change');
});


/* ============================================================
   EMAIL POPUP HELPER
   ============================================================ */
function showEmailPopup(msg) {
  $('#emailPopupMsg').text(msg);
  $('#emailPopup').addClass('show');
  setTimeout(function () { $('#emailPopup').removeClass('show'); }, 5000);
}

$('#emailPopupClose').on('click', function () {
  $('#emailPopup').removeClass('show');
});


/* ============================================================
   SIMULATE AJAX SEND (fake delay)
   ============================================================ */
function simulateAjaxSend(callback) {
  // Simulate network latency (1.2–2s)
  const delay = 1200 + Math.random() * 800;
  setTimeout(callback, delay);
}


/* ============================================================
   COUNTER ANIMATION
   ============================================================ */
function animateCounters() {
  $('.stat-number').each(function () {
    const $el    = $(this);
    const target = parseInt($el.data('count'));
    if ($el.data('animated')) return;
    $el.data('animated', true);

    $({ count: 0 }).animate({ count: target }, {
      duration: 2000,
      easing: 'swing',
      step: function () {
        $el.text(Math.floor(this.count).toLocaleString());
      },
      complete: function () {
        $el.text(target.toLocaleString() + (target >= 1000 ? '' : '+'));
      }
    });
  });
}

// Trigger counter when about section is visible
$(window).on('scroll', function () {
  const aboutTop = $('#about').offset().top;
  const winBottom = $(window).scrollTop() + $(window).height();
  if (winBottom > aboutTop + 200) {
    animateCounters();
  }
});


/* ============================================================
   SMOOTH SCROLL FOR NAV LINKS
   ============================================================ */
$(document).on('click', 'a[href^="#"]', function (e) {
  const target = $(this).attr('href');
  if (target === '#' || !$(target).length) return;
  e.preventDefault();
  $('html, body').animate({ scrollTop: $(target).offset().top - 75 }, 700, 'swing');

  // Close mobile menu
  if ($('#navMenu').hasClass('show')) {
    $('#navMenu').collapse('hide');
  }
});


/* ============================================================
   XSS HELPER
   ============================================================ */
function escapeHtml(text) {
  return $('<div>').text(text).html();
}
