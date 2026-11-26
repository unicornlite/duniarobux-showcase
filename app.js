// DuniaRobux - Client Logic
const RATE_PER_ROBUX = 118; // Rp 118 per Robux
const ROBLOX_TAX_RATE = 0.30; // 30% Roblox cut

let currentRobux = 500;
let currentUsername = "RobloxGamerID";
let qrisTimerInterval = null;

// DOM Elements
const robloxUsernameInput = document.getElementById("robloxUsername");
const btnCheckUser = document.getElementById("btnCheckUser");
const displayUsername = document.getElementById("displayUsername");
const avatarImage = document.getElementById("avatarImage");

const packageBtns = document.querySelectorAll(".package-btn");
const robuxSlider = document.getElementById("robuxSlider");
const sliderValue = document.getElementById("sliderValue");

const calcRobuxNet = document.getElementById("calcRobuxNet");
const calcBonus = document.getElementById("calcBonus");
const taxTargetRobux = document.getElementById("taxTargetRobux");
const calcGamepassPrice = document.getElementById("calcGamepassPrice");
const btnCopyGamepassPrice = document.getElementById("btnCopyGamepassPrice");

const sumRobux = document.getElementById("sumRobux");
const sumTotalRp = document.getElementById("sumTotalRp");
const checkoutBtnPrice = document.getElementById("checkoutBtnPrice");
const btnCheckout = document.getElementById("btnCheckout");

const guideRobuxVal = document.getElementById("guideRobuxVal");
const guideGpVal = document.getElementById("guideGpVal");

// Modal Elements
const qrisModal = document.getElementById("qrisModal");
const btnCloseModal = document.getElementById("btnCloseModal");
const modalStepPay = document.getElementById("modalStepPay");
const modalStepSuccess = document.getElementById("modalStepSuccess");
const btnSimulatePay = document.getElementById("btnSimulatePay");
const btnFinishOrder = document.getElementById("btnFinishOrder");
const qrisCountdown = document.getElementById("qrisCountdown");

const modalTargetUser = document.getElementById("modalTargetUser");
const modalRobuxAmount = document.getElementById("modalRobuxAmount");
const modalGamepassSet = document.getElementById("modalGamepassSet");
const modalTotalPay = document.getElementById("modalTotalPay");

const rcpUser = document.getElementById("rcpUser");
const rcpRobux = document.getElementById("rcpRobux");
const rcpGpPrice = document.getElementById("rcpGpPrice");

// Calculation Function
function updateCalculation(robux) {
  currentRobux = parseInt(robux, 10);
  if (isNaN(currentRobux) || currentRobux < 50) currentRobux = 50;

  // Gamepass formula: Target Robux / (1 - Tax)
  // Roblox rounds down floor(price * 0.7) = target
  const gamepassPrice = Math.ceil(currentRobux / (1 - ROBLOX_TAX_RATE));

  // Bonus
  let bonus = 0;
  if (currentRobux >= 5000) bonus = Math.floor(currentRobux * 0.05);
  else if (currentRobux >= 1000) bonus = Math.floor(currentRobux * 0.03);
  else if (currentRobux >= 500) bonus = 15;

  // Price in IDR
  const totalRupiah = currentRobux * RATE_PER_ROBUX;
  const formattedRp = "Rp " + totalRupiah.toLocaleString("id-ID");

  // Update UI
  calcRobuxNet.textContent = currentRobux.toLocaleString() + " R$";
  calcBonus.textContent = bonus > 0 ? bonus + " R$" : "0 R$";
  taxTargetRobux.textContent = currentRobux.toLocaleString();
  calcGamepassPrice.textContent = gamepassPrice.toLocaleString();

  sumRobux.textContent = currentRobux.toLocaleString() + " R$";
  sumTotalRp.textContent = formattedRp;
  checkoutBtnPrice.textContent = formattedRp;

  guideRobuxVal.textContent = currentRobux.toLocaleString() + " R$";
  guideGpVal.textContent = gamepassPrice.toLocaleString() + " R$";

  sliderValue.textContent = currentRobux.toLocaleString() + " R$";
  robuxSlider.value = currentRobux;

  // Sync Package Buttons active state
  packageBtns.forEach(btn => {
    if (parseInt(btn.dataset.robux, 10) === currentRobux) {
      btn.classList.add("active");
    } else {
      btn.classList.remove("active");
    }
  });
}

// Package Buttons Event
packageBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    const val = btn.dataset.robux;
    updateCalculation(val);
  });
});

// Slider Event
robuxSlider.addEventListener("input", (e) => {
  updateCalculation(e.target.value);
});

// Username Check
btnCheckUser.addEventListener("click", () => {
  const username = robloxUsernameInput.value.trim();
  if (!username) {
    showToast("⚠️ Harap masukkan username Roblox kamu");
    return;
  }
  currentUsername = username;
  displayUsername.textContent = username;
  showToast("✓ Username @" + username + " berhasil diverifikasi");
});

// Copy Gamepass Price
btnCopyGamepassPrice.addEventListener("click", () => {
  const price = calcGamepassPrice.textContent.replace(/,/g, "").trim();
  navigator.clipboard.writeText(price).then(() => {
    showToast("📋 Angka Gamepass " + price + " R$ disalin ke clipboard!");
  }).catch(() => {
    showToast("📋 Nilai: " + price + " R$");
  });
});

// Checkout Modal
btnCheckout.addEventListener("click", () => {
  const username = robloxUsernameInput.value.trim() || "RobloxUser";
  currentUsername = username;

  modalTargetUser.textContent = currentUsername;
  modalRobuxAmount.textContent = calcRobuxNet.textContent;
  modalGamepassSet.textContent = calcGamepassPrice.textContent + " R$";
  modalTotalPay.textContent = sumTotalRp.textContent;

  modalStepPay.style.display = "block";
  modalStepSuccess.style.display = "none";
  qrisModal.classList.add("show");

  startQrisTimer(15 * 60);
});

btnCloseModal.addEventListener("click", () => {
  qrisModal.classList.remove("show");
  if (qrisTimerInterval) clearInterval(qrisTimerInterval);
});

function startQrisTimer(durationSeconds) {
  if (qrisTimerInterval) clearInterval(qrisTimerInterval);
  let timer = durationSeconds;
  qrisTimerInterval = setInterval(() => {
    const minutes = Math.floor(timer / 60);
    const seconds = timer % 60;
    qrisCountdown.textContent = 
      (minutes < 10 ? "0" : "") + minutes + ":" + 
      (seconds < 10 ? "0" : "") + seconds;

    if (--timer < 0) {
      clearInterval(qrisTimerInterval);
      qrisCountdown.textContent = "00:00 (EXPIRED)";
    }
  }, 1000);
}

// Simulate Payment
btnSimulatePay.addEventListener("click", () => {
  btnSimulatePay.disabled = true;
  btnSimulatePay.textContent = "⏳ Memverifikasi transaksi QRIS...";

  setTimeout(() => {
    btnSimulatePay.disabled = false;
    btnSimulatePay.textContent = "⚡ Simulasi: Sudah Membayar (Auto Check)";

    modalStepPay.style.display = "none";
    modalStepSuccess.style.display = "block";

    rcpUser.textContent = currentUsername;
    rcpRobux.textContent = calcRobuxNet.textContent;
    rcpGpPrice.textContent = calcGamepassPrice.textContent + " R$";

    showToast("🎉 Pembayaran QRIS Sukses! Bot otomatis membeli gamepass.");
  }, 1500);
});

btnFinishOrder.addEventListener("click", () => {
  qrisModal.classList.remove("show");
  if (qrisTimerInterval) clearInterval(qrisTimerInterval);
});

// Toast Helper
function showToast(message) {
  const container = document.getElementById("toastContainer");
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => {
    toast.remove();
  }, 3500);
}

// Initial Run
updateCalculation(500);
