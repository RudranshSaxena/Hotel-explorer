// --- Global State Variables (Beginner simple style) ---
var hotelsListArray = [];
var favoritedHotelsArray = [];
var bookingListLogs = [];
var comparisonHotelsArray = [];

var currentCityFilter = "";
var currentSearchInput = "";
var currentMinPrice = "";
var currentMaxPrice = "";
var currentMinRating = "";
var currentMaxRating = "";
var currentSortOrder = "";

var currentPageIndex = 1;
var maxLimitPerPage = 5;
var totalMatchingItems = 0;

// --- LocalStorage Loader Helpers ---
function loadLocalStorageData() {
  // Favorites load
  var favs = localStorage.getItem("staybook_favs");
  if (favs) {
    favoritedHotelsArray = JSON.parse(favs);
  } else {
    favoritedHotelsArray = [];
  }

  // Bookings load
  var books = localStorage.getItem("staybook_books");
  if (books) {
    bookingListLogs = JSON.parse(books);
  } else {
    bookingListLogs = [];
  }
}

function saveFavorites() {
  localStorage.setItem("staybook_favs", JSON.stringify(favoritedHotelsArray));
}

function saveBookings() {
  localStorage.setItem("staybook_books", JSON.stringify(bookingListLogs));
}

function syncBadgesAndCounts() {
  // Set favorites badge
  document.getElementById('fav-badge-count-text').textContent = favoritedHotelsArray.length;
  
  // Set confirmed bookings badge count
  var activeCount = 0;
  for (var i = 0; i < bookingListLogs.length; i++) {
    if (bookingListLogs[i].status === 'Confirmed') {
      activeCount++;
    }
  }
  document.getElementById('book-badge-count-text').textContent = activeCount;
}

// Check if ID is favorited
function isHotelFavorited(id) {
  for (var i = 0; i < favoritedHotelsArray.length; i++) {
    if (favoritedHotelsArray[i].id === Number(id)) {
      return true;
    }
  }
  return false;
}

// Check if ID is in compare array
function isHotelComparing(id) {
  for (var i = 0; i < comparisonHotelsArray.length; i++) {
    if (comparisonHotelsArray[i].id === Number(id)) {
      return true;
    }
  }
  return false;
}

// --- Fetching API list ---
function fetchHotelsList() {
  var grid = document.getElementById('hotels-grid-target');
  
  // Draw standard loading skeleton
  grid.innerHTML = '';
  for (var s = 0; s < maxLimitPerPage; s++) {
    grid.innerHTML += '<div class="skeleton-card"></div>';
  }

  // Format simple HTTP URL parameters
  var skip = (currentPageIndex - 1) * maxLimitPerPage;
  var apiEndpointUrl = 'https://demohotelsapi.pythonanywhere.com/hotels/?limit=' + maxLimitPerPage + '&skip=' + skip;
  
  if (currentCityFilter !== "") {
    apiEndpointUrl += '&location=' + currentCityFilter;
  }
  if (currentMinPrice !== "") {
    apiEndpointUrl += '&min_price=' + currentMinPrice;
  }
  if (currentMaxPrice !== "") {
    apiEndpointUrl += '&max_price=' + currentMaxPrice;
  }
  if (currentMinRating !== "") {
    apiEndpointUrl += '&min_rating=' + currentMinRating;
  }
  if (currentMaxRating !== "") {
    apiEndpointUrl += '&max_rating=' + currentMaxRating;
  }
  if (currentSearchInput !== "") {
    apiEndpointUrl += '&search=' + currentSearchInput;
  }
  if (currentSortOrder !== "") {
    apiEndpointUrl += '&order_by=' + currentSortOrder;
  }

  // Simple direct fetch request
  fetch(apiEndpointUrl)
    .then(function(res) {
      return res.json();
    })
    .then(function(json) {
      hotelsListArray = json.data || [];
      totalMatchingItems = json.count || 0;

      // Set counts total text
      document.getElementById('listing-results-total-text').innerHTML = 'Found <strong>' + totalMatchingItems + ' stays</strong> matching selection';

      // Call simple drawing function
      drawHotelsGrid(hotelsListArray, grid);
      drawPaginationControls();
    })
    .catch(function(err) {
      console.log("Error loading database:", err);
      grid.innerHTML = '<div style="padding: 20px; text-align:center;"><h3>Failed to load database.</h3><p>Verify your connection and refresh.</p></div>';
    });
}

// --- Draw Grid lists ---
function drawHotelsGrid(hotels, targetElement) {
  if (hotels.length === 0) {
    targetElement.innerHTML = '<div style="background-color:#ffffff; padding:30px; text-align:center; border:1px solid #cccccc; border-radius:4px; width:100%; box-sizing:border-box;"><h3>No Matching Hotels Found</h3><p>Change your filter options or input search keywords.</p></div>';
    return;
  }

  targetElement.innerHTML = '';
  
  for (var i = 0; i < hotels.length; i++) {
    var h = hotels[i];
    var isFav = isHotelFavorited(h.id);
    var isComp = isHotelComparing(h.id);
    var formattedPriceVal = parseFloat(h.price).toLocaleString('en-IN');
    
    // Setup basic status text
    var scoreText = "Good";
    if (h.rating >= 4.5) {
      scoreText = "Exceptional";
    } else if (h.rating >= 4.0) {
      scoreText = "Fabulous";
    } else if (h.rating >= 3.5) {
      scoreText = "Very Good";
    }

    // Build simple card string concatenation
    var cardCode = '<div class="hotel-card" id="card-' + h.id + '">';
    
    // Left Column image block
    cardCode += '  <div class="hotel-card-image">';
    cardCode += '    <img src="' + h.thumbnail + '" alt="' + h.name + '">';
    
    var favClass = isFav ? "active" : "";
    var favHeart = isFav ? "♥" : "♡";
    cardCode += '    <button class="fav-btn ' + favClass + '" onclick="clickFavoriteButton(' + i + ')">' + favHeart + '</button>';
    cardCode += '  </div>';

    // Center Details Column block
    cardCode += '  <div class="hotel-card-details">';
    cardCode += '    <h3 class="hotel-name">' + h.name + '</h3>';
    cardCode += '    <div class="hotel-location">📍 ' + h.location + ' stays</div>';
    cardCode += '    <p class="hotel-desc">' + h.description + '</p>';
    cardCode += '    <span class="green-badge">Free Cancellation (No Prepayment)</span>';
    cardCode += '  </div>';

    // Right Pricing Column block
    cardCode += '  <div class="hotel-card-price-action">';
    cardCode += '    <div class="rating-row">';
    cardCode += '      <div class="rating-label">' + scoreText + '</div>';
    cardCode += '      <div class="rating-box">' + parseFloat(h.rating).toFixed(1) + '</div>';
    cardCode += '    </div>';
    cardCode += '    <div style="margin-top:auto; margin-bottom:10px;">';
    cardCode += '      <span class="price-label">1 night, 2 guests</span>';
    cardCode += '      <div class="price-value">₹' + formattedPriceVal + '</div>';
    cardCode += '      <span class="price-label">Includes taxes & fees</span>';
    cardCode += '    </div>';
    cardCode += '    <div style="display:flex; gap:5px; width:100%;">';
    
    var compClass = isComp ? "active" : "";
    cardCode += '      <button class="compare-btn ' + compClass + '" onclick="clickCompareButton(' + i + ')">⚖</button>';
    cardCode += '      <button class="see-deal-btn" onclick="openHotelDetailsPopup(' + h.id + ')">See details &rarr;</button>';
    cardCode += '    </div>';
    cardCode += '  </div>';

    cardCode += '</div>';

    targetElement.innerHTML += cardCode;
  }
}

function drawPaginationControls() {
  var totalPages = Math.ceil(totalMatchingItems / maxLimitPerPage) || 1;
  document.getElementById('pag-number-info-label').textContent = 'Page ' + currentPageIndex + ' of ' + totalPages;
  
  document.getElementById('pag-back-btn').disabled = (currentPageIndex === 1);
  document.getElementById('pag-forward-btn').disabled = (currentPageIndex === totalPages);
}

// --- Navigation tab switcher ---
function switchView(viewName) {
  // Update links active highlights
  document.getElementById('explore-view-tab-btn').classList.toggle('active', viewName === 'explore');
  document.getElementById('fav-view-tab-btn').classList.toggle('active', viewName === 'favorites');
  document.getElementById('bookings-view-tab-btn').classList.toggle('active', viewName === 'bookings');

  // Toggle display
  document.getElementById('explore-view-pane').style.display = viewName === 'explore' ? 'block' : 'none';
  document.getElementById('favorites-view-pane').style.display = viewName === 'favorites' ? 'block' : 'none';
  document.getElementById('bookings-view-pane').style.display = viewName === 'bookings' ? 'block' : 'none';

  if (viewName === 'favorites') {
    drawFavoritesView();
  } else if (viewName === 'bookings') {
    drawBookingsView();
  }
}

function drawFavoritesView() {
  var favs = favoritedHotelsArray;
  var target = document.getElementById('favorites-list-target');
  
  if (favs.length === 0) {
    target.innerHTML = '<div style="background-color:#ffffff; padding:40px; border:1px dashed #cccccc; text-align:center; border-radius:4px;"><h3>No Favorites Bookmarked</h3><p>Save stays you like to collect them here.</p></div>';
    return;
  }

  drawHotelsGrid(favs, target);
}

function drawBookingsView() {
  var target = document.getElementById('bookings-list-target');
  
  if (bookingListLogs.length === 0) {
    target.innerHTML = '<div style="background-color:#ffffff; padding:40px; border:1px dashed #cccccc; text-align:center; border-radius:4px; grid-column:1/-1;"><h3>No Bookings Saved</h3><p>Reserve stays inside hotel cards details view.</p></div>';
    return;
  }

  target.innerHTML = '';
  for (var i = 0; i < bookingListLogs.length; i++) {
    var b = bookingListLogs[i];
    
    var isCancelled = (b.status === 'Cancelled');
    var badgeText = isCancelled ? 'Cancelled' : 'Confirmed';
    var badgeClass = isCancelled ? 'cancelled' : 'confirmed';

    var code = '<div class="booking-ticket">';
    code += '  <div class="ticket-header-img">';
    code += '    <img src="' + b.hotelThumbnail + '">';
    code += '  </div>';
    code += '  <div class="ticket-body">';
    code += '    <div class="ticket-hotel-title">' + b.hotelName + '</div>';
    code += '    <div style="font-weight:bold; margin-bottom:8px;">Reservation Log:</div>';
    code += '    <div class="ticket-lines-list">';
    code += '      <div class="ticket-line-row"><span>Status:</span><span class="ticket-status-label ' + badgeClass + '">' + badgeText + '</span></div>';
    code += '      <div class="ticket-line-row"><span>Check-in:</span><strong>' + b.checkIn + '</strong></div>';
    code += '      <div class="ticket-line-row"><span>Check-out:</span><strong>' + b.checkOut + '</strong></div>';
    code += '      <div class="ticket-line-row"><span>Stay Stats:</span><strong>' + b.guests + ' guest(s) / ' + b.nights + ' night(s)</strong></div>';
    code += '      <div class="ticket-line-row" style="border-top:1px solid #eeeeee; padding-top:4px; margin-top:4px;"><span>Total Price:</span><strong>₹' + parseFloat(b.grandTotal).toLocaleString('en-IN') + '</strong></div>';
    code += '    </div>';
    
    if (!isCancelled) {
      code += '    <button class="cancel-booking-btn" onclick="cancelReservationLog(' + b.id + ')">Cancel Reservation</button>';
    }
    
    code += '  </div>';
    code += '</div>';

    target.innerHTML += code;
  }
}

function cancelReservationLog(bookingId) {
  var confirmVal = confirm("Are you sure you want to cancel this reservation log?");
  if (confirmVal === true) {
    // Find booking log and update status
    for (var i = 0; i < bookingListLogs.length; i++) {
      if (bookingListLogs[i].id === Number(bookingId)) {
        bookingListLogs[i].status = 'Cancelled';
        break;
      }
    }
    saveBookings();
    syncBadgesAndCounts();
    drawBookingsView();
    alert("Reservation cancelled successfully.");
  }
}

// --- Favorites handler ---
function clickFavoriteButton(hotelIndex) {
  var hotel = hotelsListArray[hotelIndex];
  var index = -1;
  
  for (var i = 0; i < favoritedHotelsArray.length; i++) {
    if (favoritedHotelsArray[i].id === hotel.id) {
      index = i;
      break;
    }
  }

  if (index > -1) {
    favoritedHotelsArray.splice(index, 1);
    alert("Removed " + hotel.name + " from Favorites.");
  } else {
    favoritedHotelsArray.push(hotel);
    alert("Saved " + hotel.name + " to Favorites.");
  }

  saveFavorites();
  syncBadgesAndCounts();
  
  // Redraw grid
  fetchHotelsList();
}

// --- Comparison logic helpers ---
function clickCompareButton(hotelIndex) {
  var hotel = hotelsListArray[hotelIndex];
  var index = -1;

  for (var i = 0; i < comparisonHotelsArray.length; i++) {
    if (comparisonHotelsArray[i].id === hotel.id) {
      index = i;
      break;
    }
  }

  if (index > -1) {
    comparisonHotelsArray.splice(index, 1);
    alert("Removed " + hotel.name + " from Compare list.");
  } else {
    if (comparisonHotelsArray.length >= 3) {
      alert("Error: You can only compare a maximum of 3 hotels!");
      return;
    }
    comparisonHotelsArray.push(hotel);
    alert("Added " + hotel.name + " to Compare list.");
  }

  renderCompareDrawerStrip();
  fetchHotelsList();
}

function renderCompareDrawerStrip() {
  var drawer = document.getElementById('compare-drawer-strip');
  
  if (comparisonHotelsArray.length === 0) {
    drawer.style.display = 'none';
    return;
  }

  var pills = document.getElementById('compare-pills-list-target');
  pills.innerHTML = '<span class="compare-pill-label">Compare Stays:</span>';
  
  for (var i = 0; i < comparisonHotelsArray.length; i++) {
    var h = comparisonHotelsArray[i];
    pills.innerHTML += `
      <div class="compare-pill">
        <span>${h.name}</span>
        <span class="compare-pill-close" onclick="removeCompareItem(${h.id})">✖</span>
      </div>
    `;
  }

  drawer.style.display = 'flex';
}

function removeCompareItem(id) {
  var index = -1;
  for (var i = 0; i < comparisonHotelsArray.length; i++) {
    if (comparisonHotelsArray[i].id === Number(id)) {
      index = i;
      break;
    }
  }
  
  if (index > -1) {
    comparisonHotelsArray.splice(index, 1);
    renderCompareDrawerStrip();
    fetchHotelsList();
  }
}

function openCompareModalWindow() {
  var modal = document.getElementById('compare-modal-window');
  var box = modal.querySelector('.modal-box');

  if (comparisonHotelsArray.length === 0) {
    modal.style.display = 'none';
    return;
  }

  var tableRows = `
    <button class="close-modal-btn" onclick="closeCompareModal()">X</button>
    <h2>Compare Stays</h2>
    <table class="comparison-table">
      <tr>
        <th>Hotel Name</th>
        ${comparisonHotelsArray.map(h => `<td><strong>${h.name}</strong></td>`).join('')}
      </tr>
      <tr>
        <th>City Location</th>
        ${comparisonHotelsArray.map(h => `<td>${h.location}</td>`).join('')}
      </tr>
      <tr>
        <th>Nightly Tariff</th>
        ${comparisonHotelsArray.map(h => `<td>₹${parseFloat(h.price).toLocaleString('en-IN')}</td>`).join('')}
      </tr>
      <tr>
        <th>Ratings</th>
        ${comparisonHotelsArray.map(h => `<td>${parseFloat(h.rating).toFixed(1)} ★</td>`).join('')}
      </tr>
      <tr>
        <th>Details</th>
        ${comparisonHotelsArray.map(h => `<td style="color:#666666; line-height:1.4;">${h.description}</td>`).join('')}
      </tr>
    </table>
  `;

  box.innerHTML = tableRows;
  modal.style.display = 'flex';
}

function closeCompareModal() {
  document.getElementById('compare-modal-window').style.display = 'none';
}

// --- Details popup modal ---
var activeDetailSlides = [];
var activeDetailIndex = 0;

function openHotelDetailsPopup(id) {
  // Call details fetch API
  fetch('https://demohotelsapi.pythonanywhere.com/hotels/' + id + '/')
    .then(function(res) { return res.json(); })
    .then(function(json) {
      var h = json.data;
      
      activeDetailSlides = [h.thumbnail].concat(h.photos || []);
      activeDetailIndex = 0;

      var modal = document.getElementById('details-modal-window');
      var box = modal.querySelector('.modal-box');

      // Date format strings
      var today = new Date();
      var tomorrow = new Date();
      tomorrow.setDate(today.getDate() + 1);
      
      var formatYMD = function(d) {
        return d.toISOString().split('T')[0];
      };
      var inDate = formatYMD(today);
      var outDate = formatYMD(tomorrow);

      var priceVal = parseFloat(h.price).toLocaleString('en-IN');
      var customReviews = Storage_getReviews(h.id);

      var detailCode = `
        <button class="close-modal-btn" onclick="closeDetailsModal()">X</button>
        <div style="font-size:12px; font-weight:bold; color:#006ce4; text-transform:uppercase;">${h.location} stays</div>
        <h2 style="margin:5px 0 10px 0; font-size:24px;">${h.name}</h2>
        <div style="font-weight:bold; color:#fbbf24; margin-bottom:15px;">Rating score: ${parseFloat(h.rating).toFixed(1)} / 5.0</div>
        
        <div class="detail-grid">
          
          <!-- Left section: Slider & Reviews -->
          <div>
            <div class="slider-area">
              <div id="slide-wrap-container" style="height:100%;">
                ${activeDetailSlides.map((src, idx) => `
                  <img src="${src}" class="slider-img ${idx === 0 ? 'active' : ''}">
                `).join('')}
              </div>
              <div class="slider-arrows">
                <button class="slider-arrow-btn" onclick="changeSlideIndex(-1)">&larr;</button>
                <button class="slider-arrow-btn" onclick="changeSlideIndex(1)">&rarr;</button>
              </div>
            </div>

            <p style="font-size:13px; color:#555555; line-height:1.5; margin-top:15px;">${h.description}</p>

            <!-- Amenities list chips -->
            <div class="amenities-list">
              <h3>Property Amenities:</h3>
              <div class="amenity-row">
                <div class="amenity-item">Free WiFi</div>
                <div class="amenity-item">Air conditioning</div>
                <div class="amenity-item">LED TV</div>
                <div class="amenity-item">Cafe Breakfast</div>
                <div class="amenity-item">Swimming Pool</div>
              </div>
            </div>

            <!-- Reviews Engine -->
            <div class="reviews-box">
              <h3>Guest Guest Reviews</h3>
              <form class="add-review-form" id="review-submit-form" onsubmit="submitCustomReview(event, ${h.id})">
                <div style="margin-bottom:10px;">
                  <label style="font-size:12px; font-weight:bold;">Review Score (Stars):</label>
                  <select id="rev-stars-select" required>
                    <option value="5">5 Stars</option>
                    <option value="4">4 Stars</option>
                    <option value="3">3 Stars</option>
                    <option value="2">2 Stars</option>
                    <option value="1">1 Star</option>
                  </select>
                </div>
                <input type="text" id="rev-name-input" placeholder="Your Name" required>
                <textarea id="rev-text-input" rows="3" placeholder="Write review comments..." required></textarea>
                <button type="submit">Submit Review</button>
              </form>

              <div class="reviews-list-stack" id="reviews-list-target">
                <!-- Dynamic reviews -->
              </div>
            </div>

          </div>

          <!-- Right sidebar reservation calculations -->
          <div>
            <div class="booking-card">
              <div style="font-size: 11px; color:#666666;">Tariff Rate:</div>
              <div style="font-size:22px; font-weight:bold; margin-bottom:15px;">₹${priceVal} <span style="font-size:12px; font-weight:normal;">/night</span></div>

              <form id="details-book-form" onsubmit="submitSimulatedBooking(event, ${h.id}, '${h.name}', '${h.thumbnail}', ${h.price})">
                <div class="booking-field">
                  <label>Check-In Date</label>
                  <input type="date" id="book-in-date" min="${inDate}" value="${inDate}" onchange="recalculateTariffCosts(${h.price})" required>
                </div>
                <div class="booking-field">
                  <label>Check-Out Date</label>
                  <input type="date" id="book-out-date" min="${outDate}" value="${outDate}" onchange="recalculateTariffCosts(${h.price})" required>
                </div>
                <div class="booking-field">
                  <label>Guests</label>
                  <select id="book-guests-qty" onchange="recalculateTariffCosts(${h.price})">
                    <option value="1">1 Guest</option>
                    <option value="2" selected>2 Guests</option>
                    <option value="3">3 Guests (Extra guest fee)</option>
                    <option value="4">4 Guests (Extra guest fee)</option>
                  </select>
                </div>

                <div class="booking-addons">
                  <div class="booking-addon-item">
                    <input type="checkbox" id="add-bf" onchange="recalculateTariffCosts(${h.price})"> <span>Breakfast Package (+₹450/n per guest)</span>
                  </div>
                  <div class="booking-addon-item">
                    <input type="checkbox" id="add-spa" onchange="recalculateTariffCosts(${h.price})"> <span>SPA passes (+₹1,200 per guest)</span>
                  </div>
                  <div class="booking-addon-item">
                    <input type="checkbox" id="add-cab" onchange="recalculateTariffCosts(${h.price})"> <span>Airport Cab Pickup (+₹1,000)</span>
                  </div>
                </div>

                <!-- Dynamic pricing rows list -->
                <div class="price-breakdown-box" id="price-breakdown-rows-target">
                  <!-- Recalculated dynamic rows -->
                </div>

                <button type="submit" class="book-btn">Confirm Reservation</button>
              </form>
            </div>
          </div>

        </div>
      `;

      box.innerHTML = detailCode;
      modal.style.display = 'flex';
      
      // Draw reviews initially
      renderReviewsList(customReviews);

      // Initial cost calculation call
      recalculateTariffCosts(h.price);
    })
    .catch(function(err) {
      alert("Could not load details from database.");
    });
}

function closeDetailsModal() {
  document.getElementById('details-modal-window').style.display = 'none';
}

// --- Slider functions ---
function changeSlideIndex(offset) {
  var slides = document.querySelectorAll('#slide-wrap-container .slider-img');
  if (slides.length === 0) return;

  slides[activeDetailIndex].classList.remove('active');
  
  activeDetailIndex += offset;
  if (activeDetailIndex >= activeDetailSlides.length) {
    activeDetailIndex = 0;
  }
  if (activeDetailIndex < 0) {
    activeDetailIndex = activeDetailSlides.length - 1;
  }

  slides[activeDetailIndex].classList.add('active');
}

// --- Custom Reviews helpers ---
function Storage_getReviews(hotelId) {
  var data = localStorage.getItem("staybook_reviews");
  var parsed = data ? JSON.parse(data) : {};
  return parsed[hotelId] || [];
}

function Storage_addReview(hotelId, review) {
  var data = localStorage.getItem("staybook_reviews");
  var parsed = data ? JSON.parse(data) : {};
  if (!parsed[hotelId]) parsed[hotelId] = [];
  
  var newReview = {
    id: Date.now(),
    date: new Date().toLocaleDateString(),
    ...review
  };
  parsed[hotelId].unshift(newReview);
  localStorage.setItem("staybook_reviews", JSON.stringify(parsed));
  return newReview;
}

function renderReviewsList(reviews) {
  var listTarget = document.getElementById('reviews-list-target');
  if (reviews.length === 0) {
    listTarget.innerHTML = '<p style="color:#777777; font-style:italic;">No reviews yet. Share your experience!</p>';
    return;
  }

  listTarget.innerHTML = '';
  for (var i = 0; i < reviews.length; i++) {
    var r = reviews[i];
    var stars = '';
    for (var s = 0; s < r.rating; s++) {
      stars += '★';
    }

    var revHTML = `
      <div class="review-item">
        <div class="review-user-name">${r.name} <span style="color:#fbbf24; margin-left:8px;">${stars}</span></div>
        <div style="color:#888888; font-size:10px; margin-bottom:5px;">Submitted: ${r.date}</div>
        <p style="margin:0; line-height:1.4;">${r.text}</p>
      </div>
    `;
    listTarget.innerHTML += revHTML;
  }
}

function submitCustomReview(event, hotelId) {
  event.preventDefault();
  
  var name = document.getElementById('rev-name-input').value.trim();
  var text = document.getElementById('rev-text-input').value.trim();
  var stars = parseInt(document.getElementById('rev-stars-select').value);

  var newRev = Storage_addReview(hotelId, {
    name: name,
    rating: stars,
    text: text
  });

  // Reload list inside modal
  var current = Storage_getReviews(hotelId);
  renderReviewsList(current);

  // Reset
  document.getElementById('rev-name-input').value = '';
  document.getElementById('rev-text-input').value = '';
  
  alert("Thank you! Your review comment was added.");
}

// --- Dynamic reservation calculator logic ---
function recalculateTariffCosts(pricePerNight) {
  var inDateVal = document.getElementById('book-in-date').value;
  var outDateVal = document.getElementById('book-out-date').value;
  var guestsQty = parseInt(document.getElementById('book-guests-qty').value);

  var inDate = new Date(inDateVal);
  // Set min check-out constraint
  var nextDay = new Date(inDate);
  nextDay.setDate(nextDay.getDate() + 1);
  
  var ymd = nextDay.toISOString().split('T')[0];
  document.getElementById('book-out-date').min = ymd;

  if (new Date(outDateVal) <= inDate) {
    document.getElementById('book-out-date').value = ymd;
    outDateVal = ymd;
  }

  var outDate = new Date(outDateVal);
  var timeDiff = outDate - inDate;
  var nights = Math.max(1, Math.ceil(timeDiff / (1000 * 60 * 60 * 24)));

  var baseTotal = pricePerNight * nights;
  
  var extraGuestsCount = Math.max(0, guestsQty - 2);
  var extraGuestFees = extraGuestsCount * 600 * nights;

  var addOnsTotal = 0;
  var addonBreakdownHtml = '';

  if (document.getElementById('add-bf').checked) {
    var bfCost = 450 * guestsQty * nights;
    addOnsTotal += bfCost;
    addonBreakdownHtml += `
      <div class="price-breakdown-row">
        <span>Breakfast package:</span>
        <span>₹${bfCost.toLocaleString('en-IN')}</span>
      </div>
    `;
  }

  if (document.getElementById('add-spa').checked) {
    var spaCost = 1200 * guestsQty;
    addOnsTotal += spaCost;
    addonBreakdownHtml += `
      <div class="price-breakdown-row">
        <span>Spa Access Pass:</span>
        <span>₹${spaCost.toLocaleString('en-IN')}</span>
      </div>
    `;
  }

  if (document.getElementById('add-cab').checked) {
    addOnsTotal += 1000;
    addonBreakdownHtml += `
      <div class="price-breakdown-row">
        <span>Airport Cab Transit:</span>
        <span>₹1,000</span>
      </div>
    `;
  }

  var grandTotal = baseTotal + extraGuestFees + addOnsTotal;

  var rowsHtml = `
    <div class="price-breakdown-row">
      <span>Tariff Base Cost (₹${pricePerNight.toLocaleString('en-IN')} × ${nights} nights):</span>
      <span>₹${baseTotal.toLocaleString('en-IN')}</span>
    </div>
  `;
  if (extraGuestFees > 0) {
    rowsHtml += `
      <div class="price-breakdown-row">
        <span>Extra occupancy fees (₹600 × ${extraGuestsCount} guest(s) × ${nights} nights):</span>
        <span>₹${extraGuestFees.toLocaleString('en-IN')}</span>
      </div>
    `;
  }
  rowsHtml += addonBreakdownHtml;
  rowsHtml += `
    <div class="price-breakdown-row grand-total-row">
      <span>Grand Total:</span>
      <span>₹${grandTotal.toLocaleString('en-IN')}</span>
    </div>
  `;

  document.getElementById('price-breakdown-rows-target').innerHTML = rowsHtml;
}

function submitSimulatedBooking(event, hotelId, hotelName, hotelThumbnail, pricePerNight) {
  event.preventDefault();

  var inDateVal = document.getElementById('book-in-date').value;
  var outDateVal = document.getElementById('book-out-date').value;
  var guestsQty = parseInt(document.getElementById('book-guests-qty').value);

  var inDate = new Date(inDateVal);
  var outDate = new Date(outDateVal);
  var nights = Math.max(1, Math.ceil((outDate - inDate) / (1000 * 60 * 60 * 24)));

  // Re-sum calculation
  var baseTotal = pricePerNight * nights;
  var extraGuestFees = Math.max(0, guestsQty - 2) * 600 * nights;
  var addOnsTotal = 0;
  if (document.getElementById('add-bf').checked) addOnsTotal += 450 * guestsQty * nights;
  if (document.getElementById('add-spa').checked) addOnsTotal += 1200 * guestsQty;
  if (document.getElementById('add-cab').checked) addOnsTotal += 1000;

  var finalGrandTotal = baseTotal + extraGuestFees + addOnsTotal;

  var resLog = Storage.addBooking({
    hotelId: hotelId,
    hotelName: hotelName,
    hotelThumbnail: hotelThumbnail,
    checkIn: inDateVal,
    checkOut: outDateVal,
    guests: guestsQty,
    nights: nights,
    grandTotal: finalGrandTotal
  });

  closeDetailsModal();
  syncAppState();

  // Show alert box
  alert("Booking Confirmed Successfully!\n\nHotel: " + hotelName + "\nStay Duration: " + inDateVal + " to " + outDateVal + "\nTotal PricePaid: ₹" + finalGrandTotal.toLocaleString('en-IN') + "\nBooking Reservation ID: #" + resLog.id);
  
  switchView('bookings');
}

// --- Boot and Listeners binding ---
window.onload = function() {
  // Set simple date constraints
  var today = new Date();
  var tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);
  
  var ymd = function(d) { return d.toISOString().split('T')[0]; };
  document.getElementById('checkin-date-input').min = ymd(today);
  document.getElementById('checkout-date-input').min = ymd(tomorrow);

  loadLocalStorageData();
  syncAppState();
  fetchHotelsList();

  // Theme toggle Click listener
  document.getElementById('theme-btn').onclick = function() {
    var isDark = document.body.classList.toggle('dark-theme-mode');
    Storage.setTheme(isDark ? 'dark' : 'light');
  };

  // Header tabs
  document.getElementById('explore-view-tab-btn').onclick = function() { switchView('explore'); };
  document.getElementById('fav-view-tab-btn').onclick = function() { switchView('favorites'); };
  document.getElementById('bookings-view-tab-btn').onclick = function() { switchView('bookings'); };
  document.getElementById('logo-click-btn').onclick = function() { switchView('explore'); };

  // Filter Inputs change listeners
  var changeFilterValues = function() {
    currentMinPrice = document.getElementById('min-price-box').value;
    currentMaxPrice = document.getElementById('max-price-box').value;
    currentMinRating = document.getElementById('min-rating-box').value;
    currentMaxRating = document.getElementById('max-rating-box').value;
    currentPageIndex = 1;
    fetchHotelsList();
  };

  document.getElementById('min-price-box').oninput = changeFilterValues;
  document.getElementById('max-price-box').oninput = changeFilterValues;
  document.getElementById('min-rating-box').oninput = changeFilterValues;
  document.getElementById('max-rating-box').oninput = changeFilterValues;

  // Reset Button
  document.getElementById('clear-filters-btn').onclick = function() {
    document.getElementById('min-price-box').value = '';
    document.getElementById('max-price-box').value = '';
    document.getElementById('min-rating-box').value = '';
    document.getElementById('max-rating-box').value = '';
    document.getElementById('dest-search-input').value = '';
    document.getElementById('sort-select-menu').value = '';

    // Remove links selection
    var links = document.querySelectorAll('.city-link');
    for (var i = 0; i < links.length; i++) {
      links[i].classList.remove('selected');
    }
    document.querySelector('.city-link[data-city=""]').classList.add('selected');

    currentCityFilter = "";
    currentSearchInput = "";
    currentMinPrice = "";
    currentMaxPrice = "";
    currentMinRating = "";
    currentMaxRating = "";
    currentSortOrder = "";
    
    currentPageIndex = 1;
    fetchHotelsList();
    alert("All search filters cleared.");
  };

  // Search Form Submit
  document.getElementById('search-go-btn').onclick = function() {
    var city = document.getElementById('dest-search-input').value.trim();
    currentSearchInput = city;
    currentPageIndex = 1;

    // Highlight selection badge matching input text
    var links = document.querySelectorAll('.city-link');
    for (var i = 0; i < links.length; i++) {
      if (links[i].dataset.city.toLowerCase() === city.toLowerCase()) {
        links[i].classList.add('selected');
      } else {
        links[i].classList.remove('selected');
      }
    }

    fetchHotelsList();
  };

  // City Link filters Clicks
  document.getElementById('city-links-container').onclick = function(e) {
    var link = e.target.closest('.city-link');
    if (!link) return;

    var links = document.querySelectorAll('.city-link');
    for (var i = 0; i < links.length; i++) {
      links[i].classList.remove('selected');
    }
    link.classList.add('selected');

    currentCityFilter = link.dataset.city;
    document.getElementById('dest-search-input').value = link.dataset.city;
    currentPageIndex = 1;
    fetchHotelsList();
  };

  // Sort changes
  document.getElementById('sort-select-menu').onchange = function(e) {
    currentSortOrder = e.target.value;
    currentPageIndex = 1;
    fetchHotelsList();
  };

  // Pagination
  document.getElementById('pag-back-btn').onclick = function() {
    if (currentPageIndex > 1) {
      currentPageIndex--;
      fetchHotelsList();
    }
  };

  document.getElementById('pag-forward-btn').onclick = function() {
    var totalPages = Math.ceil(totalMatchingItems / maxLimitPerPage);
    if (currentPageIndex < totalPages) {
      currentPageIndex++;
      fetchHotelsList();
    }
  };

  // Compare Drawer btn click
  document.getElementById('compare-submit-trigger-btn').onclick = function() {
    openCompareModalWindow();
  };
};

function syncAppState() {
  syncBadgesAndCounts();
}

// Storage definition shortcut
var Storage = {
  addBooking: function(b) {
    return Storage_addBooking(b);
  },
  setTheme: function(t) {
    localStorage.setItem("staybook_theme", t);
  }
};

function Storage_addBooking(booking) {
  var list = bookingListLogs;
  var newBooking = {
    id: Date.now(),
    bookedAt: new Date().toISOString(),
    status: 'Confirmed',
    ...booking
  };
  list.unshift(newBooking);
  localStorage.setItem("staybook_books", JSON.stringify(list));
  return newBooking;
}
