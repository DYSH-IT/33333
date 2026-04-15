const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const player = {
    x: canvas.width / 2 - 25,
    y: canvas.height - 60,
    width: 20,
    height: 20,
    color: 'blue',
    speed: 5,
    dx: 0
};

const bullets = [];
const enemies = [];
const enemyBullets = [];

let score = 0;
let gameOver = false;

function drawPlayer() {
    ctx.fillStyle = player.color;
    ctx.fillRect(player.x, player.y, player.width, player.height);
}

function drawEnemies() {
    for (let i = 0; i < enemies.length; i++) {
        ctx.fillStyle = enemy.color;
        ctx.fillRect(enemies[i].x, enemies[i].y, enemy.width, enemy.height);
    }
}

function clear() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function newPos() {
    player.x += player.dx;

    // Wall detection
    if (player.x < 0) {
        player.x = 0;
    }

    if (player.x + player.width > canvas.width) {
        player.x = canvas.width - player.width;
    }
}

function drawBullets() {
    for (let i = 0; i < bullets.length; i++) {
        ctx.fillStyle = 'red';
        ctx.fillRect(bullets[i].x, bullets[i].y, bullets[i].width, bullets[i].height);
    }
}

function moveBullets() {
    for (let i = 0; i < bullets.length; i++) {
        bullets[i].y -= bullets[i].speed;
        if (bullets[i].y < 0) {
            bullets.splice(i, 1);
            i--;
        }
    }
}

const enemy = {
    width: 20,
    height: 20,
    color: 'yellow',
    speed: 2
};

function spawnEnemies() {
    setInterval(() => {
        if (gameOver) return;
        const x = Math.random() * (canvas.width - enemy.width);
        const y = -enemy.height;
        enemies.push({ x, y });
    }, 1000);
}

function moveEnemies() {
    for (let i = 0; i < enemies.length; i++) {
        enemies[i].y += enemy.speed;
        if (enemies[i].y > canvas.height) {
            enemies.splice(i, 1);
            i--;
        }
    }
}

function enemyShoot() {
    setInterval(() => {
        if (gameOver) return;
        for (let i = 0; i < enemies.length; i++) {
            if (Math.random() < 0.2) {
                const bullet = {
                    x: enemies[i].x + enemy.width / 2 - 2.5,
                    y: enemies[i].y + enemy.height,
                    width: 5,
                    height: 10,
                    speed: 5,
                    color: 'orange'
                };
                enemyBullets.push(bullet);
            }
        }
    }, 2000);
}

function drawEnemyBullets() {
    for (let i = 0; i < enemyBullets.length; i++) {
        ctx.fillStyle = enemyBullets[i].color;
        ctx.fillRect(enemyBullets[i].x, enemyBullets[i].y, enemyBullets[i].width, enemyBullets[i].height);
    }
}

function moveEnemyBullets() {
    for (let i = 0; i < enemyBullets.length; i++) {
        enemyBullets[i].y += enemyBullets[i].speed;
        if (enemyBullets[i].y > canvas.height) {
            enemyBullets.splice(i, 1);
            i--;
        }
    }
}

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playShootSound() {
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    oscillator.type = 'triangle';
    oscillator.frequency.setValueAtTime(440, audioCtx.currentTime);
    gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.00001, audioCtx.currentTime + 0.5);
    oscillator.start(audioCtx.currentTime);
    oscillator.stop(audioCtx.currentTime + 0.5);
}

function playExplosionSound() {
    const bufferSize = audioCtx.sampleRate;
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const output = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
    }

    const source = audioCtx.createBufferSource();
    source.buffer = buffer;
    const gainNode = audioCtx.createGain();
    source.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    gainNode.gain.setValueAtTime(0.2, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.00001, audioCtx.currentTime + 0.5);
    source.start(audioCtx.currentTime);
    source.stop(audioCtx.currentTime + 0.5);
}

function detectCollisions() {
    // Player bullets with enemies
    for (let i = 0; i < bullets.length; i++) {
        for (let j = 0; j < enemies.length; j++) {
            if (
                bullets[i] &&
                enemies[j] &&
                bullets[i].x < enemies[j].x + enemy.width &&
                bullets[i].x + bullets[i].width > enemies[j].x &&
                bullets[i].y < enemies[j].y + enemy.height &&
                bullets[i].y + bullets[i].height > enemies[j].y
            ) {
                bullets.splice(i, 1);
                i--;
                enemies.splice(j, 1);
                j--;
                score += 10;
                playExplosionSound();
            }
        }
    }

    // Enemy bullets with player
    for (let i = 0; i < enemyBullets.length; i++) {
        if (
            enemyBullets[i].x < player.x + player.width &&
            enemyBullets[i].x + enemyBullets[i].width > player.x &&
            enemyBullets[i].y < player.y + player.height &&
            enemyBullets[i].y + enemyBullets[i].height > player.y
        ) {
            gameOver = true;
            playExplosionSound();
        }
    }
}

function drawScore() {
    ctx.fillStyle = 'white';
    ctx.font = '20px Arial';
    ctx.fillText(`Score: ${score}`, 10, 20);
}

function drawGameOver() {
    ctx.fillStyle = 'white';
    ctx.font = '50px Arial';
    ctx.fillText('GAME OVER', canvas.width / 2 - 150, canvas.height / 2);
    ctx.font = '20px Arial';
    ctx.fillText('Press R to Restart', canvas.width / 2 - 75, canvas.height / 2 + 40);
}

function restartGame() {
    gameOver = false;
    score = 0;
    player.x = canvas.width / 2 - 25;
    player.y = canvas.height - 60;
    bullets.length = 0;
    enemies.length = 0;
    enemyBullets.length = 0;
    update();
}

function update() {
    if (gameOver) {
        drawGameOver();
        return;
    }

    clear();
    drawPlayer();
    drawBullets();
    drawEnemies();
    drawEnemyBullets();
    drawScore();

    newPos();
    moveBullets();
    moveEnemies();
    moveEnemyBullets();
    detectCollisions();
    
    requestAnimationFrame(update);
}

function movePlayer(e) {
    if (gameOver && e.key === 'r') {
        restartGame();
    }
    if (e.key === 'ArrowRight' || e.key === 'Right') {
        player.dx = player.speed;
    } else if (e.key === 'ArrowLeft' || e.key === 'Left') {
        player.dx = -player.speed;
    } else if (e.key === ' ' || e.key === 'Spacebar') {
        shoot();
    }
}

function shoot() {
    playShootSound();
    const bullet = {
        x: player.x + player.width / 2 - 2.5,
        y: player.y,
        width: 5,
        height: 10,
        speed: 7
    };
    bullets.push(bullet);
}

function stopPlayer(e) {
    if (
        e.key === 'ArrowRight' ||
        e.key === 'Right' ||
        e.key === 'ArrowLeft' ||
        e.key === 'Left'
    ) {
        player.dx = 0;
    }
}

function startGame() {
    spawnEnemies();
    enemyShoot();
    update();
}

window.onload = () => {
    startGame();
};

document.addEventListener('keydown', movePlayer);
document.addEventListener('keyup', stopPlayer);