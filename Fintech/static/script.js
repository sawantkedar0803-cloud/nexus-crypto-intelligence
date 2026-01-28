// 1. 3D Background Setup (Three.js)
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });

renderer.setSize(window.innerWidth, window.innerHeight);
document.getElementById('three-container').appendChild(renderer.domElement);

const particlesGeometry = new THREE.BufferGeometry();
const particlesCount = 2000;
const posArray = new Float32Array(particlesCount * 3);

for(let i=0; i < particlesCount * 3; i++) {
    posArray[i] = (Math.random() - 0.5) * 10;
}

particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
const material = new THREE.PointsMaterial({
    size: 0.005,
    color: 0x8b5cf6,
    transparent: true,
    opacity: 0.6
});

const particlesMesh = new THREE.Points(particlesGeometry, material);
scene.add(particlesMesh);
camera.position.z = 3;

function animate() {
    requestAnimationFrame(animate);
    particlesMesh.rotation.y += 0.0005;
    renderer.render(scene, camera);
}
animate();

// 2. Market Data & Modal Logic
let currentChart = null;

async function fetchMarketData() {
    try {
        const response = await fetch('/api/market-data');
        const data = await response.json();

        const grid = document.getElementById('market-grid');
        grid.innerHTML = '';

        data.forEach(coin => {
            const dayChange = coin.price_change_percentage_24h_in_currency;
            const weekChange = coin.price_change_percentage_7d_in_currency;
            const isVolatile = Math.abs(dayChange) > 5;

            const card = document.createElement('div');
            card.className = 'glass-card';
            card.onclick = () => openCoinModal(coin);

            card.innerHTML = `
                <div class="card-top">
                    <img src="${coin.image}" alt="${coin.name}">
                    <div>
                        <h2>${coin.name}</h2>
                        <small style="opacity: 0.5">${coin.symbol.toUpperCase()}</small>
                    </div>
                </div>
                <div class="price">$${coin.current_price.toLocaleString()}</div>
                <div class="trend-badges">
                    <span class="badge ${dayChange >= 0 ? 'up' : 'down'}">24h: ${dayChange.toFixed(1)}%</span>
                    <span class="badge ${weekChange >= 0 ? 'up' : 'down'}">7d: ${weekChange.toFixed(1)}%</span>
                    ${isVolatile ? '<span class="badge volatility-alert">High Volatility</span>' : ''}
                </div>
            `;

            grid.appendChild(card);
        });

        VanillaTilt.init(document.querySelectorAll(".glass-card"), {
            max: 10, speed: 400, glare: true, "max-glare": 0.2
        });

    } catch (error) {
        console.error("Fetch Error:", error);
    }
}

async function openCoinModal(coin) {
    const modal = document.getElementById('insight-modal');
    const header = document.getElementById('modal-header');
    const analysis = document.getElementById('analysis-panel');

    modal.style.display = "block";
    header.innerHTML = `
        <div style="display:flex; align-items:center; gap:20px">
            <img src="${coin.image}" width="60">
            <h1>${coin.name} Performance Details</h1>
        </div>
    `;

    // Fetch Chart Data
    const response = await fetch(`/api/coin-details/${coin.id}`);
    const chartData = await response.json();

    const labels = chartData.prices.map(p => new Date(p[0]).toLocaleDateString());
    const prices = chartData.prices.map(p => p[1]);

    if (currentChart) currentChart.destroy();

    const ctx = document.getElementById('coinChart').getContext('2d');
    currentChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Price (USD)',
                data: prices,
                borderColor: '#8b5cf6',
                borderWidth: 3,
                tension: 0.4,
                pointRadius: 0,
                fill: true,
                backgroundColor: 'rgba(139, 92, 246, 0.1)'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                x: { ticks: { color: '#64748b' }, grid: { display: false } },
                y: { ticks: { color: '#64748b' }, grid: { color: 'rgba(255,255,255,0.05)' } }
            }
        }
    });

    // Generate Intelligence Insight
    const shortTrend = coin.price_change_percentage_24h_in_currency > 0 ? "Bullish" : "Bearish";
    const longTrend = coin.price_change_percentage_7d_in_currency > 0 ? "Bullish" : "Bearish";

    analysis.innerHTML = `
        <h3>Insight Summary</h3>
        <p>Current movement is <strong>${shortTrend}</strong> in the short term. Compared to the 7-day trend (<strong>${longTrend}</strong>),
        ${shortTrend === longTrend ? "the momentum is consistent." : "there is a potential trend reversal occurring."}</p>
        <p style="margin-top:10px; color:#94a3b8;">Volatility Score: ${Math.abs(coin.price_change_percentage_24h_in_currency).toFixed(2)}/10</p>
    `;
}

// Modal Close logic
document.querySelector('.close-btn').onclick = () => {
    document.getElementById('insight-modal').style.display = "none";
};

window.onload = fetchMarketData;