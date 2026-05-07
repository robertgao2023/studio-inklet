const form = document.querySelector("#commissionForm");
const packageSelect = document.querySelector("#package");
const emailInput = document.querySelector("#email");
const ideaInput = document.querySelector("#idea");
const refsInput = document.querySelector("#refs");
const formNote = document.querySelector("#formNote");
const saveDraftButton = document.querySelector("#saveDraft");
const parentEmail = "info@whartonranch.com";
const previewMaxDimension = 900;

function renderProtectedArtwork(container) {
  const source = container.dataset.src;
  const label = container.dataset.label || "Protected artwork preview";
  const image = new Image();

  image.addEventListener("load", () => {
    const scale = Math.min(1, previewMaxDimension / Math.max(image.naturalWidth, image.naturalHeight));
    const width = Math.max(1, Math.round(image.naturalWidth * scale));
    const height = Math.max(1, Math.round(image.naturalHeight * scale));
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");

    canvas.width = width;
    canvas.height = height;
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", label);

    context.fillStyle = "#fffdf8";
    context.fillRect(0, 0, width, height);
    context.filter = "contrast(0.84) brightness(1.08) saturate(0.88)";
    context.drawImage(image, 0, 0, width, height);
    context.filter = "none";

    const watermark = container.dataset.watermark || "PREVIEW";
    context.save();
    context.translate(width / 2, height / 2);
    context.rotate(-Math.PI / 7);
    context.font = `800 ${Math.max(22, Math.round(width / 18))}px Inter, sans-serif`;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillStyle = "rgba(31, 32, 40, 0.18)";
    context.strokeStyle = "rgba(255, 253, 248, 0.55)";
    context.lineWidth = Math.max(3, width / 150);

    const stepY = Math.max(90, height / 4);
    const stepX = Math.max(260, width / 2);

    for (let y = -height; y <= height; y += stepY) {
      for (let x = -width; x <= width; x += stepX) {
        context.strokeText(watermark, x, y);
        context.fillText(watermark, x, y);
      }
    }

    context.restore();
    container.replaceChildren(canvas);
  });

  image.addEventListener("error", () => {
    container.textContent = "Artwork preview unavailable.";
  });

  image.src = source;
}

function collectRequest() {
  return {
    package: packageSelect.value.trim(),
    email: emailInput.value.trim(),
    idea: ideaInput.value.trim(),
    refs: refsInput.value.trim(),
    savedAt: new Date().toISOString()
  };
}

function saveRequest() {
  const request = collectRequest();
  localStorage.setItem("studio-inklet-request", JSON.stringify(request));
  formNote.textContent = "Request saved on this device.";
}

function buildEmail(request) {
  const subject = encodeURIComponent(`Commission request: ${request.package}`);
  const body = encodeURIComponent(
    [
      "Hi Studio Inklet parent team,",
      "",
      `Package: ${request.package}`,
      `Customer email: ${request.email}`,
      "",
      "Character idea:",
      request.idea,
      "",
      "References:",
      request.refs || "No links provided yet.",
      "",
      "I understand this request will be parent-reviewed before payment is requested."
    ].join("\n")
  );

  return `mailto:${parentEmail}?subject=${subject}&body=${body}`;
}

document.querySelectorAll(".choose-package").forEach((button) => {
  button.addEventListener("click", () => {
    packageSelect.value = button.dataset.package;
    document.querySelector("#request").scrollIntoView({ behavior: "smooth" });
  });
});

document.querySelectorAll(".protected-art").forEach(renderProtectedArtwork);

document.addEventListener("contextmenu", (event) => {
  if (event.target.closest(".protected-art")) {
    event.preventDefault();
  }
});

document.addEventListener("dragstart", (event) => {
  if (event.target.closest(".protected-art")) {
    event.preventDefault();
  }
});

saveDraftButton.addEventListener("click", saveRequest);

form.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!form.reportValidity()) {
    return;
  }

  const request = collectRequest();
  localStorage.setItem("studio-inklet-request", JSON.stringify(request));
  formNote.textContent = "Opening an email draft for parent review.";
  window.location.href = buildEmail(request);
});

const savedRequest = localStorage.getItem("studio-inklet-request");

if (savedRequest) {
  try {
    const request = JSON.parse(savedRequest);
    packageSelect.value = request.package || packageSelect.value;
    emailInput.value = request.email || "";
    ideaInput.value = request.idea || "";
    refsInput.value = request.refs || "";
    formNote.textContent = "Restored the last saved request on this device.";
  } catch {
    localStorage.removeItem("studio-inklet-request");
  }
}
