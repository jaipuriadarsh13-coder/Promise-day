// Wait for window load to ensure all resources and layout are ready
window.onload = () => {
    initBootSequence();
    initMusicPlayer();
};

function initBootSequence() {
    const terminalText = document.getElementById('terminal-text');
    const bootScreen = document.getElementById('boot-screen');
    const mainInterface = document.getElementById('main-interface');

    // Boot sequence messages
    const bootMessages = [
        "Initializing TrustOS...",
        "Loading Shared Moments...",
        "Analyzing Care Levels... 100%",
        "Compiling Promises...",
        "System Ready 🤍"
    ];

    let msgIndex = 0;

    function typeLine() {
        if (msgIndex < bootMessages.length) {
            const line = document.createElement('div');
            line.textContent = `> ${bootMessages[msgIndex]}`;
            // Optional: Typewriter effect per line could go here, but line-by-line is faster/cleaner for boot
            terminalText.appendChild(line);
            msgIndex++;

            // Random delay for "processing" feel
            const delay = Math.random() * 600 + 300;
            setTimeout(typeLine, delay);
        } else {
            // Sequence finished
            setTimeout(() => {
                bootScreen.style.opacity = '0';
                setTimeout(() => {
                    bootScreen.style.display = 'none';
                    mainInterface.classList.remove('hidden'); // CRITICAL FIX: Ensure class is removed

                    initInteractions(); // Initialize main site logic only after boot
                }, 1000);
            }, 1000);
        }
    }

    // Start
    setTimeout(typeLine, 500);
}

function initInteractions() {
    initObservers();
    initPromiseCards();
    initSealButton();
}

// --- 2. Interactive Promise Cards (3D Tilt & Expand) ---
function initPromiseCards() {
    const cards = document.querySelectorAll('.promise-card');

    cards.forEach(card => {
        // Expand/Collapse Logic
        card.addEventListener('click', (e) => {
            // Prevent immediate closing if clicking inside specific elements? No, whole card toggles.

            // Close others
            cards.forEach(c => {
                if (c !== card) {
                    c.classList.remove('expanded');
                    // Reset 3D transform on others
                    c.style.transform = `perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)`;
                }
            });
            // Toggle current
            card.classList.toggle('expanded');

            // If expanded, remove 3D tilt temporarily to make reading easier
            if (card.classList.contains('expanded')) {
                card.style.transform = `perspective(1000px) rotateX(0) rotateY(0) scale3d(1.05, 1.05, 1.05)`;
            }
        });

        // 3D Tilt Logic (Mouse Move)
        card.addEventListener('mousemove', (e) => {
            if (card.classList.contains('expanded')) return; // Don't tilt if reading

            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            // Calculate rotation (max 15 degrees)
            const xPct = x / rect.width;
            const yPct = y / rect.height;

            const xRot = (0.5 - yPct) * 20; // Rotate X based on Y position
            const yRot = (xPct - 0.5) * 20; // Rotate Y based on X position

            card.style.transform = `perspective(1000px) rotateX(${xRot}deg) rotateY(${yRot}deg) scale3d(1.02, 1.02, 1.02)`;
        });

        // Reset Tilt (Mouse Leave)
        card.addEventListener('mouseleave', () => {
            if (card.classList.contains('expanded')) return;
            card.style.transform = `perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)`;
        });
    });
}


// --- 3. Scroll Reveal Animation ---
function initObservers() {
    const observerOptions = {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.content-section').forEach(section => {
        observer.observe(section);
    });
}


// --- 4. Seal Promises Logic (Canvas Particles) ---
function initSealButton() {
    const sealBtn = document.getElementById('seal-promise-btn');
    const confirmationMsg = document.getElementById('confirmation-msg');
    const canvas = document.getElementById('particle-canvas');
    const ctx = canvas.getContext('2d');

    // Resize canvas
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });

    sealBtn.addEventListener('click', (e) => {
        // Trigger Explosion
        const rect = sealBtn.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        explodeParticles(centerX, centerY);

        // HIde Button
        sealBtn.style.transform = "scale(0.8)";
        sealBtn.style.opacity = "0";
        sealBtn.style.pointerEvents = "none";

        setTimeout(() => {
            sealBtn.style.display = "none";
            confirmationMsg.classList.add('visible');
        }, 400);
    });

    // Particle System
    let particles = [];

    function explodeParticles(x, y) {
        for (let i = 0; i < 150; i++) {
            particles.push(new Particle(x, y));
        }
        animateParticles();
    }

    class Particle {
        constructor(x, y) {
            this.x = x;
            this.y = y;
            this.size = Math.random() * 5 + 2;
            this.speedX = (Math.random() - 0.5) * 15;
            this.speedY = (Math.random() - 0.5) * 15;
            this.color = `hsl(${Math.random() * 60 + 260}, 100%, 70%)`; // Purple/Pink hues
            this.life = 100;
            this.gravity = 0.1;
        }
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            this.speedY += this.gravity;
            this.life -= 1.5;
            this.size *= 0.96;
        }
        draw() {
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        for (let i = 0; i < particles.length; i++) {
            particles[i].update();
            particles[i].draw();
        }

        // Remove dead particles
        particles = particles.filter(p => p.life > 0);

        if (particles.length > 0) {
            requestAnimationFrame(animateParticles);
        }
    }
}

// --- 5. Music Player ---
function initMusicPlayer() {
    const musicBtn = document.getElementById('music-toggle');
    const audio = document.getElementById('bg-music');
    let isPlaying = false;

    musicBtn.addEventListener('click', () => {
        if (isPlaying) {
            audio.pause();
            musicBtn.textContent = "🎵"; // Muted icon
            musicBtn.style.transform = "rotate(0deg)";
        } else {
            // Attempt play
            audio.play().then(() => {
                musicBtn.textContent = "🔊"; // Playing icon
                musicBtn.style.transform = "rotate(360deg)";
            }).catch(e => {
                console.log("Audio play failed (user interaction needed likely):", e);
                alert("Please ensure valid audio file is in 'assets/music.mp3'");
            });
        }
        isPlaying = !isPlaying;
    });
}
