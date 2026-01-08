// Game variables
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const livesElement = document.getElementById('lives');
const gameOverElement = document.getElementById('gameOver');
const startBtn = document.getElementById('startBtn');

let score = 0;
let lives = 3;
let gameRunning = false;
let animationId;

// Ball properties
const ball = {
    x: canvas.width / 2,
    y: canvas.height - 30,
    radius: 8,
    speedX: 5,
    speedY: -5,
    color: '#0af'
};

// Paddle properties
const paddle = {
    width: 100,
    height: 12,
    x: canvas.width / 2 - 50,
    y: canvas.height - 20,
    color: '#f0f',
    speed: 8
};

// Brick properties
const brickRowCount = 5;
const brickColumnCount = 10;
const brickWidth = 55;
const brickHeight = 20;
const brickPadding = 5;
const brickOffsetTop = 50;
const brickOffsetLeft = 25;

// Create bricks
const bricks = [];
const brickColors = ['#f0f', '#0af', '#0fa', '#ff0'];

for (let c = 0; c < brickColumnCount; c++) {
    bricks[c] = [];
    for (let r = 0; r < brickRowCount; r++) {
        bricks[c][r] = {
            x: c * (brickWidth + brickPadding) + brickOffsetLeft,
            y: r * (brickHeight + brickPadding) + brickOffsetTop,
            status: 1,
            color: brickColors[r % brickColors.length]
        };
    }
}

// Particle effects
const particles = [];

function createParticles(x, y, color) {
    for (let i = 0; i < 10; i++) {
        particles.push({
            x: x,
            y: y,
            radius: Math.random() * 3 + 1,
            color: color,
            speedX: Math.random() * 6 - 3,
            speedY: Math.random() * 6 - 3,
            life: 30
        });
    }
}

function drawParticles() {
    for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.life / 30;
        ctx.fill();
        ctx.closePath();
        
        p.x += p.speedX;
        p.y += p.speedY;
        p.life--;
        
        if (p.life <= 0) {
            particles.splice(i, 1);
            i--;
        }
    }
    ctx.globalAlpha = 1;
}

// Draw functions
function drawBall() {
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fillStyle = ball.color;
    ctx.fill();
    ctx.closePath();
    
    // Add glow effect
    ctx.shadowColor = ball.color;
    ctx.shadowBlur = 15;
    ctx.fill();
    ctx.shadowBlur = 0;
}

function drawPaddle() {
    ctx.beginPath();
    ctx.roundRect(paddle.x, paddle.y, paddle.width, paddle.height, 6);
    ctx.fillStyle = paddle.color;
    ctx.fill();
    ctx.closePath();
    
    // Add glow effect
    ctx.shadowColor = paddle.color;
    ctx.shadowBlur = 15;
    ctx.fill();
    ctx.shadowBlur = 0;
}

function drawBricks() {
    for (let c = 0; c < brickColumnCount; c++) {
        for (let r = 0; r < brickRowCount; r++) {
            if (bricks[c][r].status === 1) {
                const brickX = bricks[c][r].x;
                const brickY = bricks[c][r].y;
                
                ctx.beginPath();
                ctx.roundRect(brickX, brickY, brickWidth, brickHeight, 4);
                ctx.fillStyle = bricks[c][r].color;
                ctx.fill();
                ctx.closePath();
                
                // Add glow effect
                ctx.shadowColor = bricks[c][r].color;
                ctx.shadowBlur = 10;
                ctx.fill();
                ctx.shadowBlur = 0;
            }
        }
    }
}

// Game logic
function movePaddle() {
    document.addEventListener('mousemove', (e) => {
        const relativeX = e.clientX - canvas.getBoundingClientRect().left;
        if (relativeX > 0 && relativeX < canvas.width) {
            paddle.x = relativeX - paddle.width / 2;
        }
    });
}

function moveBall() {
    ball.x += ball.speedX;
    ball.y += ball.speedY;
    
    // Wall collision (left/right)
    if (ball.x + ball.radius > canvas.width || ball.x - ball.radius < 0) {
        ball.speedX = -ball.speedX;
    }
    
    // Wall collision (top)
    if (ball.y - ball.radius < 0) {
        ball.speedY = -ball.speedY;
    }
    
    // Paddle collision
    if (
        ball.y + ball.radius > paddle.y &&
        ball.x > paddle.x &&
        ball.x < paddle.x + paddle.width &&
        ball.y - ball.radius < paddle.y + paddle.height
    ) {
        ball.speedY = -ball.speedY;
        // Change ball angle based on where it hits the paddle
        const hitPos = (ball.x - (paddle.x + paddle.width/2)) / (paddle.width/2);
        ball.speedX = hitPos * 6;
        
        // Add particles
        createParticles(ball.x, ball.y, paddle.color);
    }
    
    // Bottom collision (lose life)
    if (ball.y + ball.radius > canvas.height) {
        lives--;
        livesElement.textContent = `Lives: ${lives}`;
        
        if (lives <= 0) {
            gameOver();
        } else {
            resetBall();
        }
    }
    
    // Brick collision
    for (let c = 0; c < brickColumnCount; c++) {
        for (let r = 0; r < brickRowCount; r++) {
            const brick = bricks[c][r];
            if (brick.status === 1) {
                if (
                    ball.x > brick.x &&
                    ball.x < brick.x + brickWidth &&
                    ball.y > brick.y &&
                    ball.y < brick.y + brickHeight
                ) {
                    ball.speedY = -ball.speedY;
                    brick.status = 0;
                    score += 10;
                    scoreElement.textContent = `Score: ${score}`;
                    
                    // Add particles
                    createParticles(brick.x + brickWidth/2, brick.y + brickHeight/2, brick.color);
                    
                    // Check win condition
                    if (score === brickRowCount * brickColumnCount * 10) {
                        gameOver(true);
                    }
                }
            }
        }
    }
}

function resetBall() {
    ball.x = canvas.width / 2;
    ball.y = canvas.height - 30;
    ball.speedX = 5 * (Math.random() > 0.5 ? 1 : -1);
    ball.speedY = -5;
}

function resetGame() {
    score = 0;
    lives = 3;
    scoreElement.textContent = `Score: ${score}`;
    livesElement.textContent = `Lives: ${lives}`;
    
    // Reset bricks
    for (let c = 0; c < brickColumnCount; c++) {
        for (let r = 0; r < brickRowCount; r++) {
            bricks[c][r].status = 1;
        }
    }
    
    resetBall();
    gameOverElement.style.display = 'none';
    gameRunning = true;
    startBtn.style.display = 'none';
}

function gameOver(isWin = false) {
    gameRunning = false;
    gameOverElement.textContent = isWin ? "YOU WIN!" : "GAME OVER";
    gameOverElement.style.display = 'block';
    startBtn.style.display = 'block';
    startBtn.textContent = 'PLAY AGAIN';
    cancelAnimationFrame(animationId);
}

// Game loop
function draw() {
    // Clear canvas with a subtle trail effect
    ctx.fillStyle = 'rgba(10, 10, 22, 0.2)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    drawBricks();
    drawBall();
    drawPaddle();
    drawParticles();
    
    if (gameRunning) {
        moveBall();
    }
    
    animationId = requestAnimationFrame(draw);
}

// Initialize game
function init() {
    movePaddle();
    startBtn.addEventListener('click', () => {
        resetGame();
    });
    draw();
}

// Start the game
init();