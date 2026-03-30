/* =========================================
   1. KONFIGURASI & VARIABEL GLOBAL
   ========================================= */
const canvas = document.getElementById('canvas-webgl');
const ctx = canvas.getContext('2d');
const wrapper = document.getElementById('parallax-scene');
const cursor = document.getElementById('cursor-follower');

let stars = [];
let fallingStars = [];
let mouse = { x: 0, y: 0 };
let lastMouseX = window.innerWidth / 2;
let lastMouseY = window.innerHeight / 2;

let clickCount = 0;
const MAX_CLICKS = 100;

/* =========================================
   2. SISTEM CANVAS (BINTANG & GALAXY)
   ========================================= */
function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.onresize = resize;
resize();

class Star {
    constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 2;
        this.speed = Math.random() * 0.5;
    }
    draw() {
        ctx.fillStyle = "white";
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
    update() {
        let dx = (mouse.x - canvas.width / 2) * 0.05;
        let dy = (mouse.y - canvas.height / 2) * 0.05;
        this.x -= dx * this.speed;
        this.y -= dy * this.speed;

        if (this.x < 0) this.x = canvas.width;
        if (this.x > canvas.width) this.x = 0;
        if (this.y < 0) this.y = canvas.height;
        if (this.y > canvas.height) this.y = 0;
    }
}

class FallingStar {
    constructor() {
        this.reset();
    }
    reset() {
        this.x = Math.random() * canvas.width;
        this.y = -20;
        this.speed = Math.random() * 10 + 5;
        this.len = Math.random() * 100 + 50;
    }
    draw() {
        ctx.strokeStyle = "rgba(255, 255, 255, 0.5)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(this.x - this.len, this.y + this.len);
        ctx.stroke();
    }
    update() {
        this.x -= this.speed;
        this.y += this.speed;
        if (this.y > canvas.height || this.x < 0) this.reset();
    }
}

function init() {
    for (let i = 0; i < 200; i++) stars.push(new Star());
    for (let i = 0; i < 2; i++) fallingStars.push(new FallingStar());
}

function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    stars.forEach(s => { s.update(); s.draw(); });
    fallingStars.forEach(fs => { fs.update(); fs.draw(); });
    requestAnimationFrame(animate);
}

/* =========================================
   3. LOGIKA INTERAKSI & STAGE
   ========================================= */
function goToStage(n) {
    const current = document.querySelector('.stage.active');
    current.style.opacity = '0';
    current.style.transform = 'translateY(-20px)';

    setTimeout(() => {
        current.classList.remove('active');
        const next = document.getElementById(`stage${n}`);
        next.classList.add('active');
        runTypewriter(next);
    }, 1000);
}

function runTypewriter(stage) {
    const el = stage.querySelector('.typewriter');
    if (!el) return;

    const txt = el.getAttribute('data-text');
    el.innerHTML = '';
    let i = 0;

    function type() {
        if (i < txt.length) {
            let char = txt.charAt(i);
            el.innerHTML += char;
            i++;
            // Jeda puitis untuk tanda baca
            let speed = (char === ',' || char === '.') ? 400 : 60;
            setTimeout(type, speed);
        }
    }
    type();
}

function moveDodgeBtn() {
    const btn = document.getElementById('dodge-btn');
    if (!btn) return;

    clickCount++;
    if (!btn.classList.contains('is-moving')) {
        btn.classList.add('is-moving');
    }

    if (clickCount >= MAX_CLICKS) {
        btn.classList.add('run-away-fast');
        const directions = [
            { left: '-200vw', top: '50vh' },
            { left: '300vw', top: '50vh' },
            { left: '50vw', top: '-200vh' },
            { left: '50vw', top: '300vh' }
        ];
        const escapeRoute = directions[Math.floor(Math.random() * directions.length)];
        btn.innerText = "BYE! Capek dikejar terus! 🏃💨";
        btn.style.left = escapeRoute.left;
        btn.style.top = escapeRoute.top;
        setTimeout(() => btn.remove(), 1000);
        return;
    }

    const x = Math.random() * 80 + 10;
    const y = Math.random() * 80 + 10;
    btn.style.left = `${x}vw`;
    btn.style.top = `${y}vh`;

    if (clickCount > 80) btn.innerText = "Dikit lagi!";
    else if (clickCount > 50) btn.innerText = "Gak capek?";
    else btn.innerText = "Not Now";

    btn.style.transform = `scale(1.3) rotate(${Math.random() * 40 - 20}deg)`;
    setTimeout(() => { btn.style.transform = `scale(1) rotate(0deg)`; }, 150);
}

/* =========================================
   4. PERAYAAN & AUDIO
   ========================================= */
function celebrate() {
    document.body.style.background = "radial-gradient(circle, #2d1b4e 0%, #010206 100%)";
    createFirework(lastMouseX, lastMouseY);
    goToStage(4);
}

function createFirework(x, y) {
    confetti({
        particleCount: 500,
        spread: 360,
        startVelocity: 60,
        gravity: 0.3,
        origin: { x: x / window.innerWidth, y: y / window.innerHeight },
        colors: ['#7dd3fc', '#c084fc', '#f472b6', '#ffffff', '#fbbf24'],
        shapes: ['star'],
        ticks: 400,
        scale: 1.2,
        disableForReducedMotion: true
    });

    setTimeout(() => {
        confetti({
            particleCount: 100,
            spread: 360,
            startVelocity: 30,
            gravity: 0.1,
            origin: { 
                x: (x + (Math.random() * 100 - 50)) / window.innerWidth, 
                y: (y + (Math.random() * 100 - 50)) / window.innerHeight 
            },
            colors: ['#c084fc', '#f472b6'],
            shapes: ['circle'],
            ticks: 300,
            scale: 0.8,
            opacity: 0.3
        });
    }, 150);
}

const audio = document.getElementById('main-track');
const statusText = document.getElementById('status');
const widget = document.querySelector('.audio-widget');

// Data lagu (Sesuaikan nama file kamu)
const playlist = [
    { name: "Starry Night", file: "music.mp3" }, 
    { name: "Midnight City", file: "midnight.mp3" },
    { name: "Eternal Eclipse", file: "ambient.mp3" }
];

let currentTrackIndex = 0;

// Fungsi klik widget atas (Play/Pause)
function toggleAudio() {
    if (audio.paused) {
        audio.play();
        widget.classList.add('playing');
        // Ganti status jadi nama lagu yang lagi aktif + " (VIBING)"
        statusText.innerText = playlist[currentTrackIndex].name.toUpperCase() + " • VIBING";
    } else {
        audio.pause();
        widget.classList.remove('playing');
        statusText.innerText = "COSMOS SILENT..";
    }
}

/* =========================================
   5. EVENT LISTENERS & STARTUP
   ========================================= */
window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    lastMouseX = e.clientX;
    lastMouseY = e.clientY;

    cursor.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;

    const moveX = (e.clientX - window.innerWidth / 2) * 0.01;
    const moveY = (e.clientY - window.innerHeight / 2) * 0.01;
    wrapper.style.transform = `translate(${moveX}px, ${moveY}px)`;
});

document.addEventListener('DOMContentLoaded', () => {
    const dodgeBtn = document.getElementById('dodge-btn');
    if (dodgeBtn) {
        dodgeBtn.addEventListener('click', moveDodgeBtn);
    }
    
    // Inisialisasi awal
    init();
    animate();
    runTypewriter(document.querySelector('#stage1'));
});

/*music bar*/
function changeTrack(index) {
    currentTrackIndex = index;
    audio.src = playlist[index].file;
    
    // Langsung putar
    audio.play();
    widget.classList.add('playing');
    statusText.innerText = playlist[index].name.toUpperCase() + " • VIBING";
    
    // Update UI Sidebar (Garis Biru & Bar)
    updateSidebarUI(index);
}

function updateSidebarUI(activeIndex) {
    const items = document.querySelectorAll('.track-item');
    items.forEach((item, idx) => {
        item.classList.remove('active');
        // Hapus bar lama kalau ada
        const bars = item.querySelector('.playing-bars');
        if (bars) bars.remove();

        if (idx === activeIndex) {
            item.classList.add('active');
            item.insertAdjacentHTML('beforeend', '<div class="playing-bars"><span></span><span></span><span></span></div>');
        }
    });
}