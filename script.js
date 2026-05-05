// --- 1. STATE & CONSTANTS ---
const STATES = {
    IDLE: 'IDLE',
    WAITING: 'WAITING',
    READY: 'READY',
    RESULT: 'RESULT',
    FALSE_START: 'FALSE_START'
};

const COLORS = {
    BACKGROUND: 0x0F172A,
    IDLE: 0x3B82F6,
    WAITING: 0xF59E0B,
    READY: 0x10B981,
    ERROR: 0xEF4444
};

const AppState = {
    currentState: STATES.IDLE,
    triggerTime: 0,
    targetDelayTime: 0,
    stats: { history: [], best: Infinity, average: 0 }
};

const DOM = {
    container: document.getElementById('game-container'),
    canvas: document.getElementById('three-canvas'),
    mainText: document.getElementById('main-text'),
    subText: document.getElementById('sub-text'),
    statAvg: document.getElementById('stat-avg'),
    statBest: document.getElementById('stat-best'),
    statCount: document.getElementById('stat-count'),
    btnReset: document.getElementById('reset-stats-btn')
};

// --- 2. THREE.JS ENGINE ---
let scene, camera, renderer, mainMesh, lights = {};

const geometries = {
    idle: new THREE.TorusKnotGeometry(1.5, 0.4, 128, 32),
    waiting: new THREE.SphereGeometry(1.8, 64, 64),
    ready: new THREE.IcosahedronGeometry(2, 0),
    error: new THREE.OctahedronGeometry(1.8, 0)
};

const materials = {
    standard: new THREE.MeshStandardMaterial({
        color: COLORS.IDLE,
        roughness: 0.2,
        metalness: 0.8,
        emissive: COLORS.IDLE,
        emissiveIntensity: 0.2
    })
};

function init3D() {
    scene = new THREE.Scene();
    scene.fog = new THREE.Fog(COLORS.BACKGROUND, 10, 20);

    const aspect = DOM.container.clientWidth / DOM.container.clientHeight;
    camera = new THREE.PerspectiveCamera(50, aspect, 0.1, 100);
    camera.position.z = 8;

    renderer = new THREE.WebGLRenderer({ 
        canvas: DOM.canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance"
    });
    renderer.setSize(DOM.container.clientWidth, DOM.container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    lights.ambient = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(lights.ambient);

    lights.directional = new THREE.DirectionalLight(0xffffff, 1);
    lights.directional.position.set(5, 5, 5);
    scene.add(lights.directional);

    lights.backlight = new THREE.DirectionalLight(0xffffff, 0.5);
    lights.backlight.position.set(-5, -5, -5);
    scene.add(lights.backlight);

    mainMesh = new THREE.Mesh(geometries.idle, materials.standard);
    scene.add(mainMesh);

    requestAnimationFrame(animate);
}

window.addEventListener('resize', () => {
    if (!camera || !renderer) return;
    const width = DOM.container.clientWidth;
    const height = DOM.container.clientHeight;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
});

function animate(time) {
    requestAnimationFrame(animate);

    // High precision timing check
    if (AppState.currentState === STATES.WAITING) {
        if (performance.now() >= AppState.targetDelayTime) {
            triggerStimulus();
        }
    }

    animateMesh(time);
    renderer.render(scene, camera);
}

function animateMesh(time) {
    const timeSeconds = time * 0.001;

    switch(AppState.currentState) {
        case STATES.IDLE:
        case STATES.RESULT:
            mainMesh.rotation.x = timeSeconds * 0.5;
            mainMesh.rotation.y = timeSeconds * 0.3;
            mainMesh.position.y = Math.sin(timeSeconds * 2) * 0.2;
            mainMesh.scale.set(1, 1, 1);
            break;
        case STATES.WAITING:
            mainMesh.rotation.y = timeSeconds * 0.2;
            mainMesh.rotation.x = timeSeconds * 0.1;
            const pulse = 1 + Math.sin(timeSeconds * 4) * 0.05;
            mainMesh.scale.set(pulse, pulse, pulse);
            mainMesh.position.y = 0;
            break;
        case STATES.READY:
            mainMesh.rotation.x = timeSeconds * 5;
            mainMesh.rotation.y = timeSeconds * 3;
            mainMesh.scale.lerp(new THREE.Vector3(1.2, 1.2, 1.2), 0.2);
            break;
        case STATES.FALSE_START:
            mainMesh.position.x = (Math.random() - 0.5) * 0.2;
            mainMesh.position.y = (Math.random() - 0.5) * 0.2;
            mainMesh.rotation.z += 0.1;
            break;
    }
}

// --- 3. GAME LOGIC ---
function updateUI(mainLine, subLine, colorHex, containerBorderHex) {
    DOM.mainText.textContent = mainLine;
    DOM.subText.textContent = subLine;
    DOM.mainText.style.color = colorHex;
    DOM.container.style.boxShadow = `inset 0 0 40px rgba(0,0,0,0.5), 0 0 0 2px ${containerBorderHex}40`;
}

function setMeshVisuals(geometry, color) {
    mainMesh.geometry = geometry;
    materials.standard.color.setHex(color);
    materials.standard.emissive.setHex(color);
}

function changeState(newState) {
    AppState.currentState = newState;
    DOM.mainText.classList.remove('animate-pulse-soft');

    switch(newState) {
        case STATES.IDLE:
            setMeshVisuals(geometries.idle, COLORS.IDLE);
            updateUI("Click to Start", "When the shape turns green, click instantly.", "#F1F5F9", "#1E293B");
            break;
        case STATES.WAITING:
            const delay = 1000 + Math.random() * 4000;
            AppState.targetDelayTime = performance.now() + delay;
            setMeshVisuals(geometries.waiting, COLORS.WAITING);
            updateUI("Wait for it...", "", "#F59E0B", "#F59E0B");
            DOM.mainText.classList.add('animate-pulse-soft');
            break;
        case STATES.READY:
            AppState.triggerTime = performance.now();
            setMeshVisuals(geometries.ready, COLORS.READY);
            updateUI("CLICK NOW!", "", "#10B981", "#10B981");
            break;
        case STATES.RESULT:
            setMeshVisuals(geometries.idle, COLORS.IDLE);
            break;
        case STATES.FALSE_START:
            setMeshVisuals(geometries.error, COLORS.ERROR);
            updateUI("Too Soon!", "Click to try again.", "#EF4444", "#EF4444");
            setTimeout(() => { mainMesh.position.set(0,0,0); }, 50);
            break;
    }
}

function triggerStimulus() {
    if (AppState.currentState === STATES.WAITING) {
        changeState(STATES.READY);
    }
}

function handleInteraction(e) {
    if(e) e.preventDefault();
    const now = performance.now();

    switch(AppState.currentState) {
        case STATES.IDLE:
        case STATES.RESULT:
        case STATES.FALSE_START:
            changeState(STATES.WAITING);
            break;
        case STATES.WAITING:
            changeState(STATES.FALSE_START);
            break;
        case STATES.READY:
            const reactionTime = now - AppState.triggerTime;
            recordScore(reactionTime);
            changeState(STATES.RESULT);
            updateUI(`${Math.round(reactionTime)} ms`, "Click to restart", "#3B82F6", "#3B82F6");
            break;
    }
}

// --- 4. STATISTICS ---
function recordScore(time) {
    AppState.stats.history.push(time);
    if (time < AppState.stats.best) AppState.stats.best = time;
    const sum = AppState.stats.history.reduce((a, b) => a + b, 0);
    AppState.stats.average = sum / AppState.stats.history.length;
    renderStats();
}

function resetStats() {
    AppState.stats = { history: [], best: Infinity, average: 0 };
    renderStats();
    changeState(STATES.IDLE);
}

function renderStats() {
    const count = AppState.stats.history.length;
    DOM.statCount.textContent = count;
    DOM.statBest.textContent = count > 0 ? `${Math.round(AppState.stats.best)} ms` : '-- ms';
    DOM.statAvg.textContent = count > 0 ? `${Math.round(AppState.stats.average)} ms` : '-- ms';
}

// --- 5. INITIALIZATION ---
DOM.container.addEventListener('pointerdown', handleInteraction, { passive: false });
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        handleInteraction();
    }
});
DOM.btnReset.addEventListener('click', resetStats);

init3D();
changeState(STATES.IDLE);