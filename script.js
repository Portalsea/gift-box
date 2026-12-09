const scene = document.querySelector(".gift-scene");
const giftButton = document.getElementById("gift-button");
const replayButton = document.getElementById("replay-button");
const customizeButton = document.getElementById("customize-button");
const customizeDialog = document.getElementById("customize-dialog");
const shareDialog = document.getElementById("share-dialog");
const customizeForm = document.getElementById("customize-form");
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
const defaultMessage = {
    recipient: "you",
    message: "I made this little gift just for you.",
    sender: "someone special"
};

let animationTimer = 0;
let pendingMessage = null;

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
}

function fillConfetti() {
    const colors = ["#c9ad78", "#d9c7a6", "#d8a8a0", "#b8c2ad", "#e7d8bd"];
    const fragment = document.createDocumentFragment();

    for (let index = 0; index < 38; index += 1) {
        const piece = document.createElement("span");
        piece.className = "confetti-piece";
        piece.style.setProperty("--left", `${Math.random() * 100}%`);
        piece.style.setProperty("--size", `${4 + Math.random() * 5}px`);
        piece.style.setProperty("--duration", `${7 + Math.random() * 8}s`);
        piece.style.setProperty("--delay", `${-Math.random() * 14}s`);
        piece.style.setProperty("--drift", `${Math.round(Math.random() * 120 - 60)}px`);
        piece.style.setProperty("--rotation", `${Math.round(Math.random() * 720 - 360)}deg`);
        piece.style.setProperty("--color", colors[Math.floor(Math.random() * colors.length)]);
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
        && data.sender.length <= 24;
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
        setGiftMessage(defaultMessage);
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
        sender: values[2]
    };
    pendingMessage = messageData;
    setGiftMessage(defaultMessage);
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

customizeButton.addEventListener("click", function () {
    setAppStatus("");
    customizeStatus.textContent = "";
    customizeDialog.showModal();
    recipientInput.focus();
});

closeDialogButton.addEventListener("click", function () {
    customizeDialog.close();
});

closeShareDialogButton.addEventListener("click", function () {
    shareDialog.close();
});

customizeForm.addEventListener("submit", saveMessage);
copyLinkButton.addEventListener("click", copyShareLink);
shareLinkButton.addEventListener("click", shareLink);

fillConfetti();
loadSharedMessage();
window.addEventListener("hashchange", loadSharedMessage);
