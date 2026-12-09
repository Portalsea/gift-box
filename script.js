const scene = document.querySelector(".gift-scene");
const giftButton = document.getElementById("gift-button");
const replayButton = document.getElementById("replay-button");
const designButton = document.getElementById("design-button");
const customizeButton = document.getElementById("customize-button");
const customizeDialog = document.getElementById("customize-dialog");
const shareDialog = document.getElementById("share-dialog");
const customizeForm = document.getElementById("customize-form");
const customizeEyebrow = document.getElementById("customize-eyebrow");
const customizeHeading = document.getElementById("customize-heading");
const customizeSubmit = document.getElementById("customize-submit");
const messageFields = document.getElementById("message-fields");
const designFields = document.getElementById("design-fields");
const closeDialogButton = document.getElementById("close-dialog");
const closeShareDialogButton = document.getElementById("close-share-dialog");
const recipientInput = document.getElementById("recipient-input");
const messageInput = document.getElementById("message-input");
const senderInput = document.getElementById("sender-input");
const recipientText = document.getElementById("recipient");
const messageText = document.getElementById("message");
const senderText = document.getElementById("sender");
const letter = document.querySelector(".letter");
const confetti = document.querySelector(".confetti");
const appStatus = document.getElementById("app-status");
const customizeStatus = document.getElementById("customize-status");
const shareUrlInput = document.getElementById("share-url");
const shareStatus = document.getElementById("share-status");
const copyLinkButton = document.getElementById("copy-link");
const shareLinkButton = document.getElementById("share-link-button");
const customizeFields = [recipientInput, messageInput, senderInput];
const designChoices = Array.from(document.querySelectorAll(".design-choice"));
const legacyBoxColors = ["midnight", "rose", "forest"];
const designValues = {
    box: ["cube", "hatbox", "cottage", "chest", "envelope", "pouch", "cake", "heart"],
    boxColor: ["default", "ruby", "ocean", "royal", "teal", "sage", "lavender", "plum", "sakura", "coral", "sunshine", "gold", "charcoal", "snow"].concat(legacyBoxColors),
    confetti: ["mixed", "stars", "bubbles", "sparkle", "hearts", "petals"],
    paper: ["classic", "botanical", "confetti", "ruled", "watercolor", "starry", "kraft", "grid", "vintage", "loveletter", "rosegold", "valentine"],
    background: ["warm", "blush", "garden", "dusk", "sky", "picnic", "mint", "polka", "sunburst", "heartfield", "bokeh", "rosewater", "starry"]
};
const defaultDesigns = {
    box: "cube",
    boxColor: "default",
    confetti: "mixed",
    paper: "classic",
    background: "warm"
};
const defaultMessage = {
    recipient: "you",
    message: "I made this little gift just for you.",
    sender: "someone special",
    designs: defaultDesigns
};

let animationTimer = 0;
let confettiStyle = "";
let pendingMessage = null;
let selectedDesigns = Object.assign({}, defaultDesigns);
let customizeMode = "message";

function setAppStatus(message) {
    appStatus.textContent = message;
    appStatus.hidden = !message;
}

function setGiftOpen(isOpen) {
    if (isOpen) {
        setGiftMessage(pendingMessage || defaultMessage);
    }

    scene.classList.toggle("is-open", isOpen);
    giftButton.setAttribute("aria-label", isOpen ? "Close the gift" : "Open the gift");
    letter.setAttribute("aria-hidden", String(!isOpen));
    replayButton.hidden = !isOpen;
}

function setGiftMessage(data) {
    recipientText.textContent = data.recipient;
    messageText.textContent = data.message;
    senderText.textContent = data.sender;
    setDesigns(data.designs);
}

function setDesigns(designs) {
    selectedDesigns = Object.assign({}, defaultDesigns, designs);
    if (legacyBoxColors.includes(selectedDesigns.box)) {
        if (designs.boxColor === undefined) {
            selectedDesigns.boxColor = selectedDesigns.box;
        }
        selectedDesigns.box = "cube";
    }

    scene.dataset.boxDesign = selectedDesigns.box;
    scene.dataset.boxColor = selectedDesigns.boxColor;
    letter.dataset.paperDesign = selectedDesigns.paper;
    document.body.dataset.background = selectedDesigns.background;
    scene.dataset.confetti = selectedDesigns.confetti;
    if (selectedDesigns.confetti !== confettiStyle) {
        fillConfetti(selectedDesigns.confetti);
    }

    designChoices.forEach(function (choice) {
        const isSelected = selectedDesigns[choice.dataset.designGroup] === choice.dataset.designValue;
        choice.setAttribute("aria-pressed", String(isSelected));
    });
}

const confettiStyles = {
    mixed: { glyph: "", colors: ["#c9ad78", "#d9c7a6", "#d8a8a0", "#b8c2ad", "#e7d8bd"] },
    stars: { glyph: "\u2605\uFE0E", colors: ["#e7c46a", "#f2d98a", "#d8b86a", "#f6e7b4", "#c9ad78"] },
    bubbles: { glyph: "", colors: ["#8bbbd8", "#a8cfe8", "#9ccfc0", "#b9d9ee"] },
    sparkle: { glyph: "\u2726\uFE0E", colors: ["#e7c46a", "#9aa5d8", "#d3a8e0", "#f2d98a", "#bcd3ee"] },
    hearts: { glyph: "\u2665\uFE0E", colors: ["#e5677f", "#f08aa0", "#c9374f", "#f5a5b5", "#d9546e"] },
    petals: { glyph: "", colors: ["#f2a7b8", "#f7c6d0", "#e98aa2", "#fbd0d8", "#d96a85"] }
};

function fillConfetti(style) {
    const key = confettiStyles[style] ? style : "mixed";
    const config = confettiStyles[key];
    const fragment = document.createDocumentFragment();

    confettiStyle = key;
    confetti.textContent = "";

    for (let index = 0; index < 38; index += 1) {
        const piece = document.createElement("span");
        piece.className = "confetti-piece";
        if (config.glyph) {
            piece.textContent = config.glyph;
            piece.classList.add("is-glyph");
        }
        piece.style.setProperty("--left", `${Math.random() * 100}%`);
        piece.style.setProperty("--size", `${4 + Math.random() * 5}px`);
        piece.style.setProperty("--duration", `${7 + Math.random() * 8}s`);
        piece.style.setProperty("--delay", `${-Math.random() * 14}s`);
        piece.style.setProperty("--drift", `${Math.round(Math.random() * 120 - 60)}px`);
        piece.style.setProperty("--rotation", `${Math.round(Math.random() * 720 - 360)}deg`);
        piece.style.setProperty("--color", config.colors[Math.floor(Math.random() * config.colors.length)]);
        fragment.append(piece);
    }

    confetti.append(fragment);
}

function isValidMessage(data) {
    return data
        && typeof data.recipient === "string"
        && data.recipient.trim().length > 0
        && data.recipient.length <= 24
        && typeof data.message === "string"
        && data.message.trim().length > 0
        && data.message.length <= 110
        && typeof data.sender === "string"
        && data.sender.trim().length > 0
        && data.sender.length <= 24
        && isValidDesigns(data.designs);
}

function isValidDesigns(designs) {
    if (designs === undefined) {
        return true;
    }

    return designs
        && typeof designs === "object"
        && !Array.isArray(designs)
        && Object.keys(designValues).every(function (group) {
            return designs[group] === undefined
                || designValues[group].includes(designs[group])
                || group === "box" && legacyBoxColors.includes(designs[group]);
        });
}

function encodeUtf8ToBase64Url(data) {
    const bytes = new TextEncoder().encode(JSON.stringify(data));
    let binary = "";

    for (let index = 0; index < bytes.length; index += 1) {
        binary += String.fromCharCode(bytes[index]);
    }

    return btoa(binary)
        .replace(/\+/g, "-")
        .replace(/\//g, "_")
        .replace(/=+$/g, "");
}

function decodeBase64UrlUtf8(payload) {
    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(normalized.length + ((4 - normalized.length % 4) % 4), "=");
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, function (character) {
        return character.charCodeAt(0);
    });

    return JSON.parse(new TextDecoder("utf-8").decode(bytes));
}

function loadSharedMessage() {
    const legacyPrefix = "#gift=";
    const prefix = "#gift?";
    const hash = window.location.hash;
    if (!hash.startsWith(legacyPrefix) && !hash.startsWith(prefix)) {
        pendingMessage = defaultMessage;
        setGiftMessage(defaultMessage);
        setGiftOpen(false);
        setAppStatus("");
        return;
    }

    try {
        let data;
        if (hash.startsWith(legacyPrefix)) {
            const payload = hash.slice(legacyPrefix.length);

            try {
                data = decodeBase64UrlUtf8(payload);
            } catch (base64Error) {
                data = JSON.parse(decodeURIComponent(payload));
            }
        } else {
            const params = new URLSearchParams(hash.slice(prefix.length));
            data = {
                recipient: params.get("to"),
                message: params.get("msg"),
                sender: params.get("from")
            };
        }

        if (!isValidMessage(data)) {
            throw new Error("The shared message has an invalid data shape.");
        }

        pendingMessage = data;
        setGiftMessage(data);
        setGiftOpen(false);
        setAppStatus("Hadiah siap. Klik kotaknya untuk membaca pesan.");
    } catch (error) {
        console.error("Loading shared message failed:", error);
        pendingMessage = defaultMessage;
        setGiftMessage(defaultMessage);
        setGiftOpen(false);
        setAppStatus("Tautan hadiah ini tidak valid atau pesannya rusak.");
    }
}

function playGiftAnimation() {
    window.clearTimeout(animationTimer);
    setGiftOpen(false);
    animationTimer = window.setTimeout(function () {
        setGiftOpen(true);
        animationTimer = 0;
    }, 180);
}

function saveMessage(event) {
    event.preventDefault();
    if (customizeMode === "design") {
        saveGiftData(Object.assign({}, pendingMessage || defaultMessage, {
            designs: Object.assign({}, selectedDesigns)
        }));
        return;
    }

    const values = customizeFields.map(function (field) {
        return field.value.trim();
    });
    const emptyIndex = values.findIndex(function (value) {
        return !value;
    });

    customizeFields.forEach(function (field) {
        field.setCustomValidity("");
    });

    if (emptyIndex !== -1) {
        const invalidField = customizeFields[emptyIndex];
        invalidField.setCustomValidity("Please enter a value.");
        invalidField.reportValidity();
        return;
    }

    const messageData = {
        recipient: values[0],
        message: values[1],
        sender: values[2],
        designs: Object.assign({}, selectedDesigns)
    };
    saveGiftData(messageData);
}

function saveGiftData(messageData) {
    pendingMessage = messageData;
    setGiftMessage(messageData);
    setGiftOpen(false);
    customizeStatus.textContent = "";
    customizeDialog.close();

    if (window.location.protocol !== "https:") {
        setAppStatus("Pesan siap untuk pratinjau. Untuk membuat tautan yang bisa dibagikan, buka halaman melalui GitHub Pages.");
        return;
    }

    const shareUrl = new URL(window.location.href);
    shareUrl.hash = `gift=${encodeUtf8ToBase64Url(messageData)}`;
    shareUrlInput.value = shareUrl.toString();
    shareStatus.textContent = "";
    setAppStatus("");
    shareDialog.showModal();
}

function openCustomizeDialog(mode) {
    customizeMode = mode;
    setAppStatus("");
    customizeStatus.textContent = "";
    setDesigns(pendingMessage ? pendingMessage.designs : defaultDesigns);

    const designMode = mode === "design";
    messageFields.hidden = designMode;
    designFields.hidden = !designMode;
    customizeFields.forEach(function (field) {
        field.disabled = designMode;
    });
    customizeEyebrow.textContent = designMode ? "MAKE IT YOURS" : "MAKE IT PERSONAL";
    customizeHeading.textContent = designMode ? "Customize your gift" : "Create your own";
    customizeSubmit.textContent = designMode ? "Apply design" : "Wrap it up";

    customizeDialog.showModal();
    (designMode ? designChoices[0] : recipientInput).focus();
}

function discardDesignChanges() {
    if (customizeMode === "design") {
        setDesigns(pendingMessage ? pendingMessage.designs : defaultDesigns);
    }
}

async function copyShareLink() {
    if (!navigator.clipboard || !navigator.clipboard.writeText) {
        shareUrlInput.focus();
        shareUrlInput.select();
        shareStatus.textContent = "Tautan sudah dipilih. Salin dengan Ctrl+C.";
        return;
    }

    try {
        await navigator.clipboard.writeText(shareUrlInput.value);
        shareStatus.textContent = "Tautan berhasil disalin.";
    } catch (error) {
        console.error("Copying share link failed:", error);
        shareUrlInput.focus();
        shareUrlInput.select();
        shareStatus.textContent = "Tautan tidak bisa disalin otomatis. Salin teks yang sudah dipilih dengan Ctrl+C.";
    }
}

async function shareLink() {
    const shareData = {
        title: "A Little Gift for You",
        text: "Ada hadiah dan pesan untukmu:",
        url: shareUrlInput.value
    };

    if (navigator.share) {
        try {
            await navigator.share(shareData);
        } catch (error) {
            if (error.name !== "AbortError") {
                console.error("Sharing link failed:", error);
                shareStatus.textContent = "Menu berbagi gagal dibuka. Salin tautan sebagai gantinya.";
            }
        }
        return;
    }

    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`${shareData.text} ${shareData.url}`)}`;
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
}

customizeFields.forEach(function (field) {
    field.addEventListener("input", function () {
        field.setCustomValidity("");
    });
});

giftButton.addEventListener("click", function () {
    window.clearTimeout(animationTimer);
    animationTimer = 0;
    setGiftOpen(!scene.classList.contains("is-open"));
});

replayButton.addEventListener("click", playGiftAnimation);

designButton.addEventListener("click", function () {
    openCustomizeDialog("design");
});

customizeButton.addEventListener("click", function () {
    openCustomizeDialog("message");
});

designChoices.forEach(function (choice) {
    choice.addEventListener("click", function () {
        const group = choice.dataset.designGroup;
        const value = choice.dataset.designValue;
        if (!designValues[group] || !designValues[group].includes(value)) {
            return;
        }

        setDesigns(Object.assign({}, selectedDesigns, { [group]: value }));
    });
});

closeDialogButton.addEventListener("click", function () {
    discardDesignChanges();
    customizeDialog.close();
});

customizeDialog.addEventListener("cancel", discardDesignChanges);

closeShareDialogButton.addEventListener("click", function () {
    shareDialog.close();
});

customizeForm.addEventListener("submit", saveMessage);
copyLinkButton.addEventListener("click", copyShareLink);
shareLinkButton.addEventListener("click", shareLink);

fillConfetti();
loadSharedMessage();
window.addEventListener("hashchange", loadSharedMessage);
