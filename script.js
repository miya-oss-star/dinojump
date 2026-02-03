let dinoY = window.innerHeight / 2;
let velocity = 0;
const gravity = 0.1;
const jumpPower = -5;
let score = 0;
let gameActive = false;
let pipes = [];
let pipeDistanceCounter = 0;

const dino = document.getElementById('dino');
const scoreDisplay = document.getElementById('score');

// 操作：タップでジャンプ
function jump() {
    if (!gameActive) return;
    velocity = jumpPower;

    // ★追加：ジャンプ音を鳴らす
    const jumpSound = new Audio('sounds/jump.mp3');
    jumpSound.play().catch(() => {
        // 最初の1回目のタップまで音がブロックされるブラウザ対策
        console.log("音がブロックされました");
    });
}

document.addEventListener('touchstart', (e) => {
    jump();
    e.preventDefault();
}, { passive: false });

document.addEventListener('mousedown', jump);

function startGame() {
    gameActive = true;
    score = 0;
    dinoY = window.innerHeight / 2;
    velocity = 0;
    pipes = [];
    pipeDistanceCounter = 0;
    scoreDisplay.innerText = score;

    document.getElementById('start-screen').style.display = 'none';
    document.getElementById('result-screen').style.display = 'none';

    // 古い土管を掃除
    document.querySelectorAll('.pipe').forEach(p => p.remove());

    requestAnimationFrame(update);
}

function update() {
    if (!gameActive) return;

    // 恐竜の動き
    velocity += gravity;
    dinoY += velocity;
    dino.style.top = dinoY + 'px';

    // 地面・天井判定
    if (dinoY < 0 || dinoY > window.innerHeight - 60) {
        endGame();
    }

    // 土管の動き
    handlePipes();

    requestAnimationFrame(update);
}

function handlePipes() {
    const moveSpeed = 4; // 土管が流れる速さ
    pipeDistanceCounter += moveSpeed;

    // 土管の間隔調整（画面幅の約半分進んだら次を作る）
    if (pipes.length === 0 || pipeDistanceCounter > window.innerWidth * 0.6) {
        createPipe();
        pipeDistanceCounter = 0;
    }

    pipes.forEach((pipePair, index) => {
        pipePair.x -= moveSpeed;
        pipePair.topPipe.style.left = pipePair.x + 'px';
        pipePair.bottomPipe.style.left = pipePair.x + 'px';

        // 当たり判定
        if (checkCollision(pipePair)) {
            endGame();
        }

        // スコア加算
        if (!pipePair.passed && pipePair.x < window.innerWidth * 0.15) {
            pipePair.passed = true;
            score++;
            scoreDisplay.innerText = score;
        }

        // 画面外で削除
        if (pipePair.x < -100) {
            pipePair.topPipe.remove();
            pipePair.bottomPipe.remove();
            pipes.splice(index, 1);
        }
    });
}

function createPipe() {
    const gap = 350; // 恐竜が通る隙間の広さ（ここを大きくすると簡単になるよ）
    const minHeight = 100;
    const maxHeight = window.innerHeight - gap - minHeight;
    const randomHeight = Math.random() * (maxHeight - minHeight) + minHeight;

    const topPipe = document.createElement('div');
    topPipe.classList.add('pipe');
    topPipe.style.height = randomHeight + 'px';
    topPipe.style.top = '0';

    const bottomPipe = document.createElement('div');
    bottomPipe.classList.add('pipe');
    bottomPipe.style.height = (window.innerHeight - randomHeight - gap) + 'px';
    bottomPipe.style.bottom = '0';

    document.getElementById('game-screen').appendChild(topPipe);
    document.getElementById('game-screen').appendChild(bottomPipe);

    pipes.push({
        x: window.innerWidth,
        topPipe: topPipe,
        bottomPipe: bottomPipe,
        passed: false
    });
}

function checkCollision(pipePair) {
    const dinoRect = dino.getBoundingClientRect();
    const topRect = pipePair.topPipe.getBoundingClientRect();
    const bottomRect = pipePair.bottomPipe.getBoundingClientRect();

    // 衝突判定（少し余裕を持たせるために内側に5px縮小）
    const buffer = 5;
    return (
        dinoRect.right - buffer > topRect.left &&
        dinoRect.left + buffer < topRect.right &&
        (dinoRect.top + buffer < topRect.bottom || dinoRect.bottom - buffer > bottomRect.top)
    );
}

function endGame() {
    gameActive = false;
    document.getElementById('final-score').innerText = score;
    document.getElementById('result-screen').style.display = 'flex';
}

function showStartScreen() {
    document.getElementById('result-screen').style.display = 'none';
    document.getElementById('start-screen').style.display = 'flex';
}