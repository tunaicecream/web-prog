
// Mäkelän Tilapuoti – E3 JavaScript-toiminnot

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

// TUOTELISTAN HAKU

const searchInput = document.getElementById("product-search");
const productCards = document.querySelectorAll("[data-product-card]");
const productStatus = document.getElementById("product-status");

if (searchInput && productStatus) {
    const totalProducts = productCards.length;

    // Palautetaan aikaisempi hakusana
    searchInput.value = readFromStorage("tilapuoti-product-search");

    function filterProducts() {
        const searchTerm = searchInput.value.trim().toLocaleLowerCase("fi");
        let visibleCount = 0;

        productCards.forEach(function(card) {
            const productText = card.textContent.toLocaleLowerCase("fi");
            const matches = productText.includes(searchTerm);

            card.hidden = !matches;

            if (matches) {
                visibleCount++;
            }
        });

        productStatus.textContent =
            `Näytetään ${visibleCount} / ${totalProducts} tuotetta.`;

        // Tallennetaan hakusana selaimeen
        saveToStorage("tilapuoti-product-search", searchInput.value);
    }

    searchInput.addEventListener("input", filterProducts);

    // Suoritetaan haku myös sivun avautuessa
    filterProducts();
}

// YHTEYDENOTTOLOMAKE

const form = document.getElementById("contact-form");

if (form) {
    const nameField = document.getElementById("name");
    const emailField = document.getElementById("email");
    const subjectField = document.getElementById("subject");
    const messageField = document.getElementById("message");
    const status = document.getElementById("form-status");

    const storageKey = "tilapuoti-contact-draft";

    // Tallennetaan lomakkeen keskeneräinen sisältö
    function saveFormDraft() {
        const draft = {
            name: nameField.value,
            email: emailField.value,
            subject: subjectField.value,
            message: messageField.value
        };

        saveToStorage(storageKey, JSON.stringify(draft));
    }

    // Palautetaan aikaisemmin tallennettu lomake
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
            console.warn("Lomakkeen luonnoksen palauttaminen epäonnistui.", error);
        }
    }

    restoreFormDraft();

    // Tallennetaan sisältö kirjoittamisen aikana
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

        errorElement.textContent = errorText;
        field.classList.add("form-error");
        field.setAttribute("aria-invalid", "true");
    }

    form.addEventListener("submit", function(event) {
        event.preventDefault();

        clearErrors();

        status.textContent = "";
        status.className = "";

        const invalidFields = [];

        // Nimen tarkistus
        if (nameField.value.trim() === "") {
            showError(nameField, "name-error", "Kirjoita nimesi.");
            invalidFields.push(nameField);
        }

        // Sähköpostin tarkistus
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(emailField.value.trim())) {
            showError(
                emailField,
                "email-error",
                "Tarkista sähköpostiosoitteesi."
            );
            invalidFields.push(emailField);
        }

        // Aiheen tarkistus
        if (subjectField.value === "") {
            showError(subjectField, "subject-error", "Valitse viestin aihe.");
            invalidFields.push(subjectField);
        }

        // Viestin tarkistus
        if (messageField.value.trim() === "") {
            showError(messageField, "message-error", "Kirjoita viestisi.");
            invalidFields.push(messageField);
        }

        // Virhetilanne
        if (invalidFields.length > 0) {
            status.textContent =
                `Lomakkeessa on ${invalidFields.length} korjattavaa kenttää. Tarkista virheilmoitukset.`;

            status.className = "failure";

            // Siirretään kohdistus ensimmäiseen virheelliseen kenttään
            invalidFields[0].focus();

            return;
        }

        // Onnistunut tarkistus
        status.textContent =
            "Kiitos! Viestisi on valmis. Lomake ei vielä lähetä sähköpostia. Voit tarkistaa viestin ennen sen lähettämistä.";

        status.className = "success";

        // Säilytetään viesti, koska sitä ei oikeasti lähetetty
        saveFormDraft();
    });
}
