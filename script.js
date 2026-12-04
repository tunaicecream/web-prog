
// Mäkelän Tilapuoti – E4 API ja E3 JavaScript-toiminnot

// API-asetukset
const API_BASE = "https://vectorsigma.org/briefer/api/v1";
const CUSTOMER_NUMBER = "1";
const API_LANGUAGE = "fi";

// Turvalliset localStorage-apufunktiot
function saveToStorage(key, value) {
    try {
        localStorage.setItem(key, value);
    } catch (error) {
        console.warn("Tietojen tallentaminen ei onnistunut.", error);
    }
}

function readFromStorage(key) {
    try {
        return localStorage.getItem(key) || "";
    } catch (error) {
        console.warn("Tallennettujen tietojen lukeminen ei onnistunut.", error);
        return "";
    }
}

// API-HAKU JA 429-UUDELLEENYRITYS

function wait(milliseconds) {
    return new Promise(function(resolve) {
        setTimeout(resolve, milliseconds);
    });
}

function getRetryDelay(response, attempt) {
    const retryAfter = response.headers.get("Retry-After");

    if (retryAfter) {
        const seconds = Number(retryAfter);

        if (Number.isFinite(seconds) && seconds >= 0) {
            return seconds * 1000;
        }

        const retryDate = Date.parse(retryAfter);

        if (!Number.isNaN(retryDate)) {
            return Math.max(0, retryDate - Date.now());
        }
    }

    return 1000 * Math.pow(2, attempt);
}

async function fetchApi(url) {
    const maxAttempts = 3;

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
        const response = await fetch(url);

        if (response.status === 429) {
            if (attempt === maxAttempts - 1) {
                throw new Error(
                    "Palvelin on ruuhkautunut. Yritä myöhemmin uudelleen."
                );
            }

            const delay = getRetryDelay(response, attempt);

            await wait(delay);
            continue;
        }

        if (!response.ok) {
            throw new Error(
                `Tietojen hakeminen epäonnistui (HTTP ${response.status}).`
            );
        }

        return await response.json();
    }

    throw new Error("Tietojen hakeminen epäonnistui.");
}

function createApiUrl(endpoint, parameters = {}) {
    const url = new URL(`${API_BASE}/${endpoint}`);

    url.searchParams.set("customer", CUSTOMER_NUMBER);
    url.searchParams.set("lang", API_LANGUAGE);

    Object.entries(parameters).forEach(function([key, value]) {
        if (value !== null && value !== undefined) {
            url.searchParams.set(key, value);
        }
    });

    return url.toString();
}

// TUOTELISTA

const searchInput = document.getElementById("product-search");
const productList = document.getElementById("product-list");
const productStatus = document.getElementById("product-status");
const productError = document.getElementById("product-error");
const productEmpty = document.getElementById("product-empty");
const loadMoreButton = document.getElementById("load-more");

if (searchInput && productList && productStatus) {
    let products = [];
    let nextCursor = null;
    let totalProducts = 0;
    let isLoading = false;
    let lastRequestedCursor = null;
    let hasLoadedProducts = false;

    searchInput.value = readFromStorage("tilapuoti-product-search");

    const categoryNames = {
        vegetables: "Vihannekset",
        eggs: "Kananmunat",
        berries: "Marjat",
        other: "Muut tuotteet"
    };

    function showProductError(message) {
        if (productError) {
            productError.textContent = message;
            productError.hidden = false;
        }
    }

    function hideProductError() {
        if (productError) {
            productError.textContent = "";
            productError.hidden = true;
        }
    }

    function createProductCard(product) {
        const card = document.createElement("article");
        card.className = "info-card";
        card.dataset.productCard = "";

        // Yhtenäinen kuvake kaikille tuotteille
const productIcons = {
    carrots: "🥕",
    potatoes: "🥔",
    eggs: "🥚",
    blackcurrants: "🫐",
    peas: "🫛",
    cucumber: "🥒",
    blueberries: "🫐",
    onions: "🧅",
    lingonberries: "🍒",
    "rye-bread": "🍞",
    beetroot: "🍠",
    flour: "🌾"
};

const placeholder = document.createElement("div");
placeholder.className = "product-image-placeholder";
placeholder.setAttribute("aria-hidden", "true");
placeholder.textContent = productIcons[product.id] || "🌱";

card.appendChild(placeholder);

        const heading = document.createElement("h3");
        heading.textContent = product.name || "Nimetön tuote";
        card.appendChild(heading);

        const category = document.createElement("p");
        category.textContent =
            categoryNames[product.category] || "Tuote";
        card.appendChild(category);

        if (
            typeof product.price === "number" &&
            Number.isFinite(product.price) &&
            product.unit
        ) {
            const price = document.createElement("p");
            price.textContent =
                `${product.price.toFixed(2).replace(".", ",")} € / ${product.unit}`;
            card.appendChild(price);
        }

        const season = document.createElement("p");
        season.textContent = product.in_season
            ? "Saatavilla sesongissa"
            : "Ei tällä hetkellä sesongissa";
        card.appendChild(season);

        if (product.stock_low === true) {
            const stock = document.createElement("p");
            stock.textContent = "Varastossa vähän jäljellä";
            card.appendChild(stock);
        }

        if (
            typeof product.from_farm === "string" &&
            product.from_farm.trim()
        ) {
            const farm = document.createElement("p");
            farm.textContent = `Tuottaja: ${product.from_farm}`;
            card.appendChild(farm);
        }

        if (Array.isArray(product.labels) && product.labels.length > 0) {
            const labels = document.createElement("p");
            labels.textContent = product.labels
                .filter(function(label) {
                    return typeof label === "string" && label.trim();
                })
                .join(" · ");

            if (labels.textContent) {
                card.appendChild(labels);
            }
        }

        return card;
    }

    function renderProducts() {
        if (!hasLoadedProducts && products.length === 0) {
        return;
        }

        const searchTerm = searchInput.value
            .trim()
            .toLocaleLowerCase("fi");

        const filteredProducts = products.filter(function(product) {
            const searchableText = [
                product.name,
                product.category,
                product.from_farm,
                ...(Array.isArray(product.labels) ? product.labels : [])
            ]
                .filter(Boolean)
                .join(" ")
                .toLocaleLowerCase("fi");

            return searchableText.includes(searchTerm);
        });

        productList.replaceChildren();

        filteredProducts.forEach(function(product) {
            productList.appendChild(createProductCard(product));
        });

        productStatus.textContent =
            `Näytetään ${filteredProducts.length} / ${totalProducts} tuotetta.`;

        if (productEmpty) {
            productEmpty.hidden = filteredProducts.length !== 0;
        }

        if (loadMoreButton) {
            loadMoreButton.hidden = !nextCursor;
        }
    }

    async function loadProducts() {
        if (isLoading) {
            return;
        }

        isLoading = true;
        hideProductError();

        if (loadMoreButton) {
            loadMoreButton.disabled = true;
            loadMoreButton.textContent = "Ladataan...";
        }

        productStatus.textContent = "Tuotteita ladataan...";

        const requestedCursor = lastRequestedCursor;

        try {
            const parameters = {
                limit: 50
            };

            if (requestedCursor !== null) {
                parameters.cursor = requestedCursor;
            }

            const url = createApiUrl("items", parameters);
            const data = await fetchApi(url);

            if (!data || !Array.isArray(data.items)) {
                throw new Error("Palvelin palautti virheelliset tuotetiedot.");
            }

            // Lisätään vain tuotteet, joita ei ole vielä listassa.
const existingIds = new Set(
    products.map(function(product) {
        return product.id;
    })
);

const newProducts = data.items.filter(function(product) {
    return product.id && !existingIds.has(product.id);
});

products = products.concat(newProducts);

            if (typeof data.total === "number") {
                totalProducts = data.total;
            } else {
                totalProducts = products.length;
            }

            nextCursor = data.next || null;
            lastRequestedCursor = nextCursor;

            hasLoadedProducts = true;

            renderProducts();

        } catch (error) {
            console.error("Tuotteiden hakeminen epäonnistui:", error);

            showProductError(
                error.message || "Tuotteiden lataaminen epäonnistui."
            );

            productStatus.textContent =
                "Tuotteita ei voitu ladata.";

            if (loadMoreButton) {
                loadMoreButton.hidden = false;
                loadMoreButton.textContent = "Yritä uudelleen";
            }

        } finally {
            isLoading = false;
            
            if (!productError || productError.hidden) {
                productStatus.textContent =
                    products.length + " / " + totalProducts + " tuotetta ladattu.";
            }

            if (loadMoreButton) {
                loadMoreButton.disabled = false;

                if (nextCursor) {
                    loadMoreButton.textContent = "Näytä lisää";
                    loadMoreButton.hidden = false;
                } else if (productError && !productError.hidden) {
                    loadMoreButton.hidden = false;
                } else {
                    loadMoreButton.hidden = true;
                    loadMoreButton.textContent = "Näytä lisää";
                }
            }
        }
    }

    searchInput.addEventListener("input", function() {
        saveToStorage("tilapuoti-product-search", searchInput.value);
        renderProducts();
    });

    if (loadMoreButton) {
        loadMoreButton.addEventListener("click", loadProducts);
    }

    loadProducts();
}

// ASIAKASTIEDOT JA AUKIOLOAJAT

const customerStatus = document.getElementById("customer-status");

if (customerStatus) {
    async function loadCustomer() {
        customerStatus.textContent = "Asiakastietoja ladataan...";

        try {
            const url = createApiUrl("customer");
            const customer = await fetchApi(url);

            if (!customer || typeof customer !== "object") {
                throw new Error("Asiakastietoja ei saatu.");
            }

            function setText(id, value) {
                const element = document.getElementById(id);

                if (element) {
                    element.textContent =
                        typeof value === "string" && value.trim()
                            ? value
                            : "Tietoa ei saatavilla";
                }
            }

            setText("customer-name", customer.company);
            setText("customer-type", customer.type);
            setText("customer-contact", customer.contact);
            setText("customer-town", customer.town);
            setText("customer-address", customer.address);

            const locationDescription =
                document.getElementById("location-description");

            if (locationDescription) {
                locationDescription.textContent =
                    `${customer.company || "Tilapuoti"} sijaitsee osoitteessa ` +
                    `${customer.address || customer.town || "Ilmajoki"}.`;
            }

            const mapsLink = document.getElementById("maps-link");

            if (mapsLink && customer.address) {
                mapsLink.href =
                    "https://www.google.com/maps/search/?api=1&query=" +
                    encodeURIComponent(customer.address);
            }

            function renderHours(elementId, hours) {
                const container = document.getElementById(elementId);

                if (!container) {
                    return;
                }

                container.replaceChildren();

                if (!Array.isArray(hours) || hours.length === 0) {
                    const row = document.createElement("tr");
                    const cell = document.createElement("td");

                    cell.textContent = "Aukioloaikoja ei ole ilmoitettu.";

                    row.appendChild(cell);
                    container.appendChild(row);
                    return;
                }

                hours.forEach(function(entry) {
                    const row = document.createElement("tr");
                    const dayCell = document.createElement("th");
                    const timeCell = document.createElement("td");

                    dayCell.textContent = entry.days || "Päivät";
                    timeCell.textContent =
                        entry.open && entry.close
                            ? `${entry.open}–${entry.close}`
                            : "Suljettu tai ei ilmoitettu";

                    row.appendChild(dayCell);
                    row.appendChild(timeCell);
                    container.appendChild(row);
                });
            }

            renderHours("normal-hours", customer.hours);
            renderHours("summer-hours", customer.summer_hours);

            customerStatus.textContent =
                "Asiakastiedot ladattu onnistuneesti.";

        } catch (error) {
            console.error("Asiakastietojen hakeminen epäonnistui:", error);

            customerStatus.textContent =
                error.message || "Asiakastietojen lataaminen epäonnistui.";
        }
    }

    loadCustomer();
}

// YHTEYDENOTTOLOMAKE – E3

const form = document.getElementById("contact-form");

if (form) {
    const nameField = document.getElementById("name");
    const emailField = document.getElementById("email");
    const subjectField = document.getElementById("subject");
    const messageField = document.getElementById("message");
    const status = document.getElementById("form-status");

    const storageKey = "tilapuoti-contact-draft";

    function saveFormDraft() {
        const draft = {
            name: nameField.value,
            email: emailField.value,
            subject: subjectField.value,
            message: messageField.value
        };

        saveToStorage(storageKey, JSON.stringify(draft));
    }

    function restoreFormDraft() {
        try {
            const savedDraft = readFromStorage(storageKey);

            if (!savedDraft) {
                return;
            }

            const draft = JSON.parse(savedDraft);

            nameField.value = draft.name || "";
            emailField.value = draft.email || "";
            subjectField.value = draft.subject || "";
            messageField.value = draft.message || "";

        } catch (error) {
            console.warn(
                "Lomakkeen luonnoksen palauttaminen epäonnistui.",
                error
            );
        }
    }

    restoreFormDraft();

    form.addEventListener("input", saveFormDraft);
    form.addEventListener("change", saveFormDraft);

    function clearErrors() {
        document.querySelectorAll(".error-message").forEach(function(error) {
            error.textContent = "";
        });

        form.querySelectorAll("input, select, textarea").forEach(function(field) {
            field.classList.remove("form-error");
            field.removeAttribute("aria-invalid");
        });
    }

    function showError(field, errorId, errorText) {
        const errorElement = document.getElementById(errorId);

        if (errorElement) {
            errorElement.textContent = errorText;
        }

        field.classList.add("form-error");
        field.setAttribute("aria-invalid", "true");
    }

    form.addEventListener("submit", function(event) {
        event.preventDefault();

        clearErrors();

        status.textContent = "";
        status.className = "";

        const invalidFields = [];

        if (nameField.value.trim() === "") {
            showError(nameField, "name-error", "Kirjoita nimesi.");
            invalidFields.push(nameField);
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(emailField.value.trim())) {
            showError(
                emailField,
                "email-error",
                "Tarkista sähköpostiosoitteesi."
            );
            invalidFields.push(emailField);
        }

        if (subjectField.value === "") {
            showError(subjectField, "subject-error", "Valitse viestin aihe.");
            invalidFields.push(subjectField);
        }

        if (messageField.value.trim() === "") {
            showError(messageField, "message-error", "Kirjoita viestisi.");
            invalidFields.push(messageField);
        }

        if (invalidFields.length > 0) {
            status.textContent =
                `Lomakkeessa on ${invalidFields.length} korjattavaa kenttää. Tarkista virheilmoitukset.`;

            status.className = "failure";
            invalidFields[0].focus();

            return;
        }

        status.textContent =
            "Kiitos! Viestisi on valmis. Lomake ei vielä lähetä sähköpostia. Voit tarkistaa viestin ennen sen lähettämistä.";

        status.className = "success";

        saveFormDraft();
    });
}
