class SlotMachine {
    constructor() {
        this.reels = ['reel1', 'reel2', 'reel3'];
        this.symbols = [
            ['ALL', 'MOON', 'RUG', 'HODL', 'WAGMI', 'DEGEN', 'PUMP', 'DUMP'],
            ['IN', 'TO', 'THE', 'OR', 'NOT', 'AND', 'BUT', 'FOR'],
            ['ALL', 'WIN', 'LOSE', 'REKT', 'RICH', 'BROKE', 'YOLO', 'APE']
        ];
        this.spinCount = 0;
        this.isSpinning = false;
        this.jackpotTriggered = false;
        this.jackpotRange = { min: 20, max: 40 };
        this.jackpotSpin = Math.floor(Math.random() * (this.jackpotRange.max - this.jackpotRange.min + 1)) + this.jackpotRange.min;
        
        this.audio = {
            bgMusic: null,
            spin: null,
            jackpot: null
        };
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.initializeReels();
        this.preloadAudio();
    }

    preloadAudio() {
        // Preload audio files
        this.audio.bgMusic = new Audio('/bg-music.mp3');
        this.audio.spin = new Audio('/spin.wav');
        this.audio.jackpot = new Audio('/jackpot.wav');
        
        // Configure audio
        this.audio.bgMusic.loop = true;
        this.audio.bgMusic.volume = 0.3;
        this.audio.spin.volume = 0.5;
        this.audio.jackpot.volume = 0.7;
        
        // Add error handlers for missing audio files
        Object.values(this.audio).forEach(audio => {
            audio.addEventListener('error', () => {
                console.log('Audio file not found, continuing without sound');
            });
        });
    }

    setupEventListeners() {
        const lever = document.getElementById('lever');
        const closeJackpot = document.getElementById('closeJackpot');
        
        lever.addEventListener('click', () => this.spin());
        closeJackpot.addEventListener('click', () => this.closeJackpot());
        
        // Start background music on first user interaction
        document.addEventListener('click', this.startBackgroundMusic.bind(this), { once: true });
    }

    startBackgroundMusic() {
        if (this.audio.bgMusic) {
            this.audio.bgMusic.play().catch(() => {
                console.log('Background music autoplay blocked');
            });
        }
    }

    initializeReels() {
        this.reels.forEach((reelId, index) => {
            const reel = document.getElementById(reelId);
            const symbolsContainer = reel.querySelector('.reel-symbols');
            
            // Create multiple sets of symbols for smooth animation
            const symbolsHTML = this.symbols[index].concat(this.symbols[index]).map(symbol => 
                `<span class="symbol">${symbol}</span>`
            ).join('');
            
            symbolsContainer.innerHTML = symbolsHTML;
        });
    }

    async spin() {
        if (this.isSpinning) return;
        
        this.isSpinning = true;
        this.spinCount++;
        
        // Play spin sound
        if (this.audio.spin) {
            this.audio.spin.currentTime = 0;
            this.audio.spin.play().catch(() => {});
        }
        
        // Add visual effects
        const lever = document.getElementById('lever');
        const machine = document.getElementById('slotMachine').querySelector('.machine-frame');
        
        lever.classList.add('pulling');
        machine.classList.add('shaking');
        
        // Check if this should be a jackpot spin
        const isJackpot = !this.jackpotTriggered && this.spinCount === this.jackpotSpin;
        
        // Start reel animations
        this.reels.forEach((reelId, index) => {
            const reel = document.getElementById(reelId);
            const symbolsContainer = reel.querySelector('.reel-symbols');
            
            symbolsContainer.classList.add('spinning');
            
            // Calculate final position
            setTimeout(() => {
                const finalSymbol = isJackpot ? this.getJackpotSymbol(index) : this.getRandomSymbol(index);
                const symbolIndex = this.symbols[index].indexOf(finalSymbol);
                const offset = -symbolIndex * 120; // 120px per symbol
                
                symbolsContainer.style.transform = `translateY(${offset}px)`;
                symbolsContainer.classList.remove('spinning');
            }, 1500 + (index * 200)); // Staggered timing
        });
        
        // Clean up effects
        setTimeout(() => {
            lever.classList.remove('pulling');
            machine.classList.remove('shaking');
            this.isSpinning = false;
            
            // Check for jackpot
            if (isJackpot) {
                this.triggerJackpot();
            }
        }, 2500);
    }

    getRandomSymbol(reelIndex) {
        const symbols = this.symbols[reelIndex];
        return symbols[Math.floor(Math.random() * symbols.length)];
    }

    getJackpotSymbol(reelIndex) {
        const jackpotCombination = ['ALL', 'IN', 'ALL'];
        return jackpotCombination[reelIndex];
    }

    triggerJackpot() {
        this.jackpotTriggered = true;
        
        // Play jackpot sound
        if (this.audio.jackpot) {
            this.audio.jackpot.play().catch(() => {});
        }
        
        // Show jackpot overlay
        setTimeout(() => {
            const overlay = document.getElementById('jackpotOverlay');
            overlay.classList.add('show');
        }, 500);
    }

    closeJackpot() {
        const overlay = document.getElementById('jackpotOverlay');
        overlay.classList.remove('show');
    }
}

// Initialize the slot machine when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new SlotMachine();
});

// Add some extra visual effects
document.addEventListener('mousemove', (e) => {
    const cursor = { x: e.clientX, y: e.clientY };
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;
    
    const deltaX = (cursor.x - centerX) / centerX;
    const deltaY = (cursor.y - centerY) / centerY;
    
    const machine = document.querySelector('.slot-machine');
    if (machine) {
        machine.style.transform = `
            rotateY(${deltaX * 2}deg) 
            rotateX(${-deltaY * 2}deg)
        `;
    }
});

// Reset transform when mouse leaves
document.addEventListener('mouseleave', () => {
    const machine = document.querySelector('.slot-machine');
    if (machine) {
        machine.style.transform = 'rotateY(0deg) rotateX(0deg)';
    }
});

// Add keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        const lever = document.getElementById('lever');
        lever.click();
    }
});

// Console easter egg
console.log(`
    ╔═══════════════════════════════════════╗
    ║              $ALLIN SLOT              ║
    ║         The Ultimate RUG Game         ║
    ║                                       ║
    ║  Contract: ALLLzDbTFq8VXYwG4awsXGt... ║
    ║                                       ║
    ║         Press SPACE to spin!          ║
    ╚═══════════════════════════════════════╝
`);

// Add some performance monitoring
let frameCount = 0;
let lastTime = performance.now();

function trackPerformance() {
    frameCount++;
    const currentTime = performance.now();
    
    if (currentTime - lastTime >= 1000) {
        const fps = Math.round(frameCount / ((currentTime - lastTime) / 1000));
        frameCount = 0;
        lastTime = currentTime;
        
        if (fps < 30) {
            document.body.classList.add('low-performance');
        } else {
            document.body.classList.remove('low-performance');
        }
    }
    
    requestAnimationFrame(trackPerformance);
}

requestAnimationFrame(trackPerformance);