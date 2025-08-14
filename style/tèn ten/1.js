const correctPin = "0310";
const shootingStarts = [];
const pinInput = document.getElementById("pinInput");
const pinOverlay = document.getElementById("pinOverlay");
const keypad = document.getElementById("keypad");
const enterBtn = document.getElementById("enterBtn");
const canvas = document.getElementById("matrixCanvas");
const ctx = canvas.getContext("2d");

enterBtn.addEventListener("click", checkPin);
pinInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") checkPin();
});

keypad.addEventListener("click", (e) => {
  if (e.target.tagName === "BUTTON") {
    const value = e.target.getAttribute("data-value");
    if (value === "*") {
      pinInput.value = "";
    } else if (value === "#") {
      checkPin();
    } else if (pinInput.value.length < 4) {
      pinInput.value += value;
    }
  }
});

function checkPin() {
  if (pinInput.value === correctPin) {
    pinOverlay.style.display = "none";
    initApp();
    toggleMusic();
  } else {
    alert("Mã PIN sai! Hãy thử lại.");
    pinInput.value = "";
  }
}

// ---------- Khởi tạo canvas kích thước + columns/drops an toàn ----------
let W = canvas.width = window.innerWidth;
let H = canvas.height = window.innerHeight;

const fontSize = 20;
let columns = Math.max(1, Math.floor(W / fontSize));
let drops = Array(columns).fill(1);

// Khi thay đổi cửa sổ, cập nhật lại kích thước và drops
window.addEventListener("resize", () => {
  W = canvas.width = window.innerWidth;
  H = canvas.height = window.innerHeight;

  columns = Math.max(1, Math.floor(W / fontSize));
  drops = Array(columns).fill(1);

  // nếu đang có initDots (đã được định nghĩa), tái căn chữ hiện tại
  try {
    if (typeof initDots === "function" && Array.isArray(texts) && texts[currentTextIndex]) {
      initDots(texts[currentTextIndex]);
    }
  } catch (e) {
    console.error("resize -> initDots error:", e);
  }
});

const characters = "HAPPYBIRTHDAYCHUCMUNGSINHNHATTUOIMOIZUIZE";
const texts = ["3", "2", "1", "🎂", "15.10.2025", "HAPPY BIRTHDAY", "Gia Bảo"];
const BASE_DISPLAY_TIME = 3000;
const EXPLOSION_TIME = 300;
const CHAR_APPEAR_INTERVAL = 100;
let currentDisplayTime = BASE_DISPLAY_TIME;
let currentTextIndex = 0;
let currentCharIndex = 0;
let lastChangeTime = Date.now();
let lastCharTime = Date.now();
let state = "forming";
let explosionStartTime = 0;
let hue = 0;

function explodeDotsDynamic() {
  const dotCount = dots.length;
  const speedBoost = Math.max(1, 8 / (gap / 2)); // gap nhỏ thì speed lớn
  for (const dot of dots) {
    dot.vx = (Math.random() - 0.5) * 10 * speedBoost;
    dot.vy = (Math.random() - 0.5) * 10 * speedBoost;
  }
  // Thời gian nổ tỉ lệ theo số lượng dot
  EXPLOSION_TIME = Math.min(2000, 300 + dotCount * (gap <= 4 ? 0.7 : 0.5));
}

function drawMatrixRain() {
  const now = Date.now();
  hue = (hue + 1) % 360;

  ctx.fillStyle = "rgba(0, 0, 0, 0.1)";
  ctx.fillRect(0, 0, W, H);
  drawShootingStars();

  ctx.font = fontSize + "px monospace";
  for (let i = 0; i < drops.length; i++) {
    const textChar = characters[Math.floor(Math.random() * characters.length)];
    ctx.fillStyle = `hsl(${(hue + i * 10) % 360}, 100%, 65%)`;
    ctx.fillText(textChar, i * fontSize, drops[i] * fontSize);
    if (drops[i] * fontSize > H || Math.random() > 0.975) {
      drops[i] = 0;
    }
    drops[i]++;
  }

  for (const dot of dots) {
    dot.update();
    dot.draw(ctx);
  }

  if (state === "forming") {
    if (currentCharIndex < texts[currentTextIndex].length) {
      if (now - lastCharTime > CHAR_APPEAR_INTERVAL) {
        currentCharIndex++;
        initDots(texts[currentTextIndex]);
        lastCharTime = now;
      }
    } else {
      if (now - lastChangeTime > currentDisplayTime) {
        state = "exploding";
        explosionStartTime = now;
        explodeDotsDynamic(); // Gọi bản mới tự tính
      }
    }
  } else if (state === "exploding") {
    if (now - explosionStartTime > EXPLOSION_TIME) {
      currentTextIndex++;

      if (currentTextIndex >= texts.length) {
        if (!window.afterAllTextsFired) {
          window.afterAllTextsFired = true;
          const HEART_TEXT = "HAPPY BIRTHDAY";
          shootHeartsByCharacters(HEART_TEXT, 800, () => {
            playFinalHeartsOnce();
          });
        }
        return;
      }

      currentCharIndex = 0;
      const nextText = texts[currentTextIndex];
      currentDisplayTime = BASE_DISPLAY_TIME + (nextText.length > 5 ? 3000 : 0);
      initDots(nextText);
      lastChangeTime = now;
      lastCharTime = now;
      state = "forming";
      window.heartFired = false;
    }
  }
}

const imgSize = 100;
const scale = 15;
const delay = 10;
const imgUrls = [
  "./style/test.jpg", "./style/test1.jpg", "./style/test2.jpg",
  "./style/test3.jpg", "./style/test4.jpg", "./style/test5.jpg",
  "./style/test6.jpg", "./style/test7.jpg", "./style/test8.jpg",
  "./style/test9.jpg"
];

const heartGroup = document.createElement("div");
heartGroup.id = "heartGroup";
heartGroup.style.cssText = "position:absolute;top:0;left:0;width:100%;height:100%;z-index:10";
document.body.appendChild(heartGroup);

const heartPoints = [];
for (let t = 0; t < Math.PI * 2; t += 0.18) {
  const x = 16 * Math.pow(Math.sin(t), 3);
  const y = - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
  heartPoints.push({ x, y });
}

const offCanvas = document.createElement('canvas');
const offCtx = offCanvas.getContext('2d');
let targetPoints = [];
let dots = [];

class Dot {
  constructor(targetX, targetY) {
    this.x = Math.random() * W;
    this.y = Math.random() * H;
    this.targetX = targetX;
    this.targetY = targetY;
    this.vx = 0;
    this.vy = 0;
    this.size = 3;
  }
  update() {
    if (state === "forming") {
      const dx = this.targetX - this.x;
      const dy = this.targetY - this.y;
      const easing = 0.1;
      this.vx = (this.vx + dx * easing) * 0.75;
      this.vy = (this.vy + dy * easing) * 0.75;
      this.x += this.vx;
      this.y += this.vy;
    } else if (state === "exploding") {
      this.x += this.vx;
      this.y += this.vy;
      this.vx *= 1.05;
      this.vy *= 1.05;
    }
  }
  draw(ctx) {
    ctx.fillStyle = `hsl(${(hue + this.x / W * 100) % 360}, 100%, 65%)`;
    ctx.fillRect(this.x, this.y, this.size, this.size);
  }
}

function initDots(text) {
  let partialText = text.substring(0, currentCharIndex);
  if (partialText.length === 0) partialText = " ";
  targetPoints = getTextPixels(partialText);
  if (dots.length === 0) {
    dots = targetPoints.map(p => new Dot(p.x, p.y));
  } else {
    for (let i = 0; i < dots.length; i++) {
      if (i < targetPoints.length) {
        dots[i].targetX = targetPoints[i].x;
        dots[i].targetY = targetPoints[i].y;
      } else {
        dots[i].targetX = Math.random() * W;
        dots[i].targetY = H + 100 + Math.random() * 200;
      }
    }
    while (dots.length < targetPoints.length) {
      const p = targetPoints[dots.length];
      dots.push(new Dot(p.x, p.y));
    }
  }
}

function explodeDots() {
  for (const dot of dots) {
    dot.vx = (Math.random() - 0.5) * 10;
    dot.vy = (Math.random() - 0.5) * 10;
  }
}

function getTextPixels(text, x = W / 2, y = H / 2, align = 'center') {
  offCanvas.width = W;
  offCanvas.height = H;
  offCtx.clearRect(0, 0, W, H);
  let fontSizeOverlay = 500;
  offCtx.font = `bold ${fontSizeOverlay}px Arial`;
  while (offCtx.measureText(text).width > W * 0.9) {
    fontSizeOverlay -= 2;
    offCtx.font = `bold ${fontSizeOverlay}px Arial`;
  }
  offCtx.fillStyle = 'white';
  offCtx.textAlign = align;
  offCtx.textBaseline = 'middle';
  offCtx.fillText(text, x, y);
  const imageData = offCtx.getImageData(0, 0, W, H);
  const pixels = [];
  const gap = 4;
  for (let y = 0; y < H; y += gap) {
    for (let x = 0; x < W; x += gap) {
      const idx = (y * W + x) * 4;
      const r = imageData.data[idx];
      const g = imageData.data[idx + 1];
      const b = imageData.data[idx + 2];
      const a = imageData.data[idx + 3];
      if (r + g + b > 200 && a > 128) {
        pixels.push({ x, y });
      }
    }
  }
  return pixels;
}

function allDotsGone() {
  return dots.every(dot =>
    dot.x < -50 || dot.x > W + 50 || dot.y < -50 || dot.y > H + 50
  );
}

function drawMatrixRain() {
  const now = Date.now();
  hue = (hue + 1) % 360;

  ctx.fillStyle = "rgba(0, 0, 0, 0.1)";
  ctx.fillRect(0, 0, W, H);
  drawShootingStars();

  ctx.font = fontSize + "px monospace";
  for (let i = 0; i < drops.length; i++) {
    const textChar = characters[Math.floor(Math.random() * characters.length)];
    ctx.fillStyle = `hsl(${(hue + i * 10) % 360}, 100%, 65%)`;
    ctx.fillText(textChar, i * fontSize, drops[i] * fontSize);
    if (drops[i] * fontSize > H || Math.random() > 0.975) {
      drops[i] = 0;
    }
    drops[i]++;
  }

  for (const dot of dots) {
    dot.update();
    dot.draw(ctx);
  }

  if (state === "forming") {
    if (currentCharIndex < texts[currentTextIndex].length) {
      if (now - lastCharTime > CHAR_APPEAR_INTERVAL) {
        currentCharIndex++;
        initDots(texts[currentTextIndex]);
        lastCharTime = now;
      }
    } else {
      if (now - lastChangeTime > currentDisplayTime) {
        state = "exploding";
        explodeDotsDynamic();
      }
    }
  } else if (state === "exploding") {
    // ⬇ Chỉ sang bước tiếp khi toàn bộ dot ra khỏi màn hình
    if (allDotsGone()) {
      currentTextIndex++;

      if (currentTextIndex >= texts.length) {
        if (!window.afterAllTextsFired) {
          window.afterAllTextsFired = true;
          const HEART_TEXT = "HAPPY BIRTHDAY";
          shootHeartsByCharacters(HEART_TEXT, 800, () => {
            playFinalHeartsOnce();
          });
        }
        return;
      }

      currentCharIndex = 0;
      const nextText = texts[currentTextIndex];
      currentDisplayTime = BASE_DISPLAY_TIME + (nextText.length > 5 ? 3000 : 0);
      initDots(nextText);
      lastChangeTime = now;
      lastCharTime = now;
      state = "forming";
      window.heartFired = false;
    }
  }
}


function shootHeartsByCharacters(fullText, delayPerChar = 800, onFinish) {
  let offsetX = 0;
  const totalChars = fullText.length;

  fullText.split("").forEach((char, index) => {
    setTimeout(() => {
      const width = measureCharWidth(char);
      shootHeartsToFormText(char, offsetX);
      offsetX += width + 80;
      if (index === totalChars - 1 && typeof onFinish === "function") {
        setTimeout(onFinish, 2300);
      }
    }, index * delayPerChar);
  });
}

function measureCharWidth(char) {
  offCtx.font = `bold 300px Arial`;
  return offCtx.measureText(char).width / 5; 
}

function shootHeartsToFormText(text, offsetX = 0) {
  const startX = W / 2;
  const heartStartY = H - 20;
  const textCenterY = H / 2;
  const heartScale = 0.3;

  const pixels = getTextPixels(text, startX, textCenterY, 'center');
  
  const sticker = document.createElement("img");
  sticker.src = "./style/test11.gif";
  sticker.className = "sticker-shooter";
  sticker.style.cssText = `
    position: absolute;
    left: ${startX - 30}px;
    top: ${heartStartY - 40}px;
    width: 50px;
    height: 50px;
    z-index: 25;
    pointer-events: none;
  `;
  document.body.appendChild(sticker);
  setTimeout(() => sticker.remove(), 3000);

  // 🎯 Thay vì i * 4 → dùng tốc độ cố định để gap nào cũng giống
  const speed = 20; // ms mỗi pixel, giữ cố định
  pixels.forEach((pixel, idx) => {
    const heart = document.createElement("img");
    heart.src = "./style/test10.jpg";
    heart.className = "sticker-heart";
    heart.style.cssText = `
      position: absolute;
      left: ${startX}px;
      top: ${heartStartY}px;
      width: 14px;
      height: 14px;
      opacity: 1;
      transition: all 2.2s ease-out;
      z-index: 20;
      transform: scale(0.3) rotate(0deg);
    `;
    document.body.appendChild(heart);

    const dx = pixel.x * heartScale - startX + offsetX - 20;
    const dy = pixel.y * heartScale - heartStartY - 60;

    setTimeout(() => {
      heart.style.transform = `translate(${dx}px, ${dy}px) scale(0.7) rotate(720deg)`;
      heart.style.opacity = "1";
    }, idx * speed); // tốc độ cố định
  });
}


function toggleMusic() {
  const audio = document.getElementById("bgm");
  if (audio.paused) {
    audio.play();
  } else {
    audio.pause();
  }
}
currentDisplayTime = BASE_DISPLAY_TIME + (texts[0].length > 4 ? 2000 : 0);

function drawShootingStars() {
  for (let i = shootingStarts.length - 1; i >= 0; i--) {
    const star = shootingStarts[i];
    const dx = Math.cos(star.angle) * star.length;
    const dy = Math.sin(star.angle) * star.length;

    ctx.beginPath();
    ctx.moveTo(star.x, star.y);
    ctx.lineTo(star.x - dx, star.y - dy);
    ctx.strokeStyle = `rgba(255, 255, 255, ${star.opacity})`;
    ctx.lineWidth = 2;
    ctx.stroke();

    star.x += Math.cos(star.angle) * star.speed;
    star.y += Math.sin(star.angle) * star.speed;
    star.opacity -= 0.01;

    if (star.opacity <= 0) {
      shootingStarts.splice(i, 1); 
    }
  }
}

function createShootingHeart() {
  const heart = document.createElement("img");
  heart.src = "./style/test10.jpg";
  heart.className = "sticker-heart";
  heart.style.position = "fixed";
  heart.style.width = "20px";
  heart.style.height = "20px";
  heart.style.left = "0px";
  heart.style.bottom = "0px";
  heart.style.opacity = "1";
  heart.style.transition = "transform 2.5s linear, opacity 2.5s linear";
  heart.style.zIndex = "9999";
  document.body.appendChild(heart);
  const targetX = window.innerWidth - 40;
  const targetY = -window.innerHeight + 60;

  requestAnimationFrame(() => {
    heart.style.transform = `translate(${targetX}px, ${targetY}px) rotate(720deg) scale(0.5)`;
    heart.style.opacity = "0";
  });

  setTimeout(() => heart.remove(), 2600);
}

let photoHeartsShown = false;
let finalHeartsPlayed = false;
function playFinalHeartsOnce() {
  if (finalHeartsPlayed) return;
  finalHeartsPlayed = true;
  spawnPhotoHearts();
  createShootingHeart();
  setInterval(() => createShootingHeart(), 2000);
}

function spawnPhotoHearts() {
  if (photoHeartsShown) return;
  photoHeartsShown = true;

  heartPoints.forEach((point, i) => {
    setTimeout(() => {
      const heart = document.createElement('img');
      heart.src = imgUrls[i % imgUrls.length];
      heart.className = 'photo';
      heart.dataset.index = i;
      heart.style.position = 'absolute';
      heart.style.left = `calc(50% + ${point.x * scale}px - ${imgSize / 2}px)`;
      heart.style.top = `calc(50% + ${point.y * scale}px - ${imgSize / 2}px)`;
      heart.style.cursor = 'pointer';
      heart.style.pointerEvents = 'auto';

      heart.addEventListener('click', () => {
        document.querySelectorAll('.sticker-heart, .sticker-shooter').forEach(el => el.remove());
        heartGroup.style.transition = 'opacity .25s ease';
        heartGroup.style.opacity = '0';
        setTimeout(() => {
          heartGroup.innerHTML = '';
          heartGroup.style.display = 'none';
        }, 250);
        showAvatarFlow();
      });

      heartGroup.appendChild(heart);
      setTimeout(() => heart.classList.add('show'), 10);
    }, i * delay);
  });
}

let avatarFlowStarted = false;

function showAvatarFlow() {
  if (avatarFlowStarted) return;
  avatarFlowStarted = true;
  const img = document.getElementById("birthdayImage");
  img.style.display = "block";

  const info = document.createElement("div");
  info.id = "infoBox";
  info.innerHTML = `
    <div style="
      position: fixed;
      bottom: 30px;
      left: 50%;
      transform: translateX(-50%);
      text-align: center;
      color: white;
      font-size: 50px;
      font-family: 'monospace';
      z-index: 15;
      transition: all 0.5s ease;
    ">
      <div><strong>Gia Bảo</strong></div>
      <div>🎂 03/07</div>
      <div style="font-size: 15px; color: #FF69B4; margin-top: 10px;">🎉 Happy Birthday 🎉</div>
    </div>
  `;
  document.body.appendChild(info);
  img.addEventListener("click", () => {
    img.style.display = "none";
    const infoBox = document.getElementById("infoBox");
    if (infoBox) {
      const inner = infoBox.firstElementChild;
      inner.style.bottom = "auto";
      inner.style.top = "0px";
      inner.style.left = "50%";
      inner.style.transform = "translateX(-50%)";
      inner.style.fontSize = "20px";
      inner.style.zIndex = "9999";
      inner.style.background = "rgba(0,0,0,0.5)";
      inner.style.padding = "10px 20px";
      inner.style.borderBottom = "2px solid hotpink";
      inner.style.borderRadius = "0 0 12px 12px";
    }

    const poem = document.createElement("div");
    poem.id = "poemBox";
    poem.innerHTML = `
      <div style="
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 80vw;
        max-width: 350px;
        padding: 20px;
        background: rgba(255, 255, 255, 0.08);
        border: 2px solid #FF69B4;
        border-radius: 12px;
        color: #fff;
        font-size: 16px;
        font-family: 'Courier New', monospace;
        text-align: left;
        line-height: 1.6;
        z-index: 15;
        box-shadow: 0 0 15px rgba(255, 105, 180, 0.3);
        cursor: pointer;
      ">
        <div style="font-weight: bold; font-size: 18px; margin-bottom: 10px; text-align: center;">
          🌸 Chúc Tuổi Mới 🌸
        </div>
        <div>
          Thêm một tuổi – thêm nụ cười,<br>
          Gói tròn hạnh phúc giữa đời rong chơi.<br>
          Gió đưa nhẹ những ước mơ xa,<br>
          Mỗi ngày tỉnh giấc – nắng chan hòa.<br><br>
          Tuổi mới đến – đừng ngại ngần,<br>
          Trái tim rực rỡ, vẫn trong ngần.<br>
          Điều hay chưa đến – rồi sẽ đến,<br>
          Chúc bạn tuổi mới… thật an nhiên!
        </div>
      </div>
    `;
    document.body.appendChild(poem);
    poem.addEventListener("click", () => {
      poem.remove();

      const wish = document.createElement("div");
      wish.id = "wishBox";
      wish.innerHTML = `
        <div style="
          position: fixed;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 80vw;
          max-width: 300px;
          padding: 20px;
          background: rgba(255, 255, 255, 0.1);
          border: 2px solid #FFD700;
          border-radius: 12px;
          color: #00FFFF;
          font-size: 18px;
          font-family: 'Courier New', monospace;
          text-align: center;
          line-height: 1.5;
          z-index: 15;
          box-shadow: 0 0 15px rgba(255, 215, 0, 0.3);
        ">
          <div style="font-weight: bold; font-size: 20px; margin-bottom: 10px;">💌 Lời chúc</div>
          <div>
            Chúc Gia Bảo:<br>
            🌟 Luôn mạnh khỏe<br>
            😊 Tràn ngập tiếng cười<br>
            💖 Hạnh phúc mỗi ngày!
          </div>
        </div>
      `;
      document.body.appendChild(wish);
      wish.addEventListener("click", () => {
        window.close();
        setTimeout(() => {
          window.location.href = "https://www.google.com";
        }, 300);
      });
    });
  });
}

function initApp() {
  initDots(texts[currentTextIndex]);
  lastChangeTime = Date.now();
  lastCharTime = Date.now();
  setInterval(drawMatrixRain, 50);
  createShootingStar(); 
  setInterval(() => createShootingStar(), 2000);
}

function createStickerHeart() {
  const sticker = document.createElement("img");
  sticker.src = "./style/test10.jpg"; 
  sticker.className = "sticker-heart";
  sticker.style.position = "absolute";
  sticker.style.width = "60px";
  sticker.style.height = "60px";
  sticker.style.left = "0px";
  sticker.style.top = "100%";
  sticker.style.opacity = "1";
  sticker.style.transition = "all 2s ease-out";
  sticker.style.zIndex = "30";
  document.body.appendChild(sticker);

  const targetX = window.innerWidth / 2 - 30;
  const targetY = window.innerHeight / 2 - 30;

  setTimeout(() => {
    sticker.style.left = `${targetX}px`;
    sticker.style.top = `${targetY}px`;
    sticker.style.opacity = "0";
    sticker.style.transform = "scale(0.5) rotate(720deg)";
  }, 50);

  setTimeout(() => {
    sticker.remove();
  }, 2500);
}