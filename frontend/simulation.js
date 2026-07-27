const canvas = document.getElementById('bg-canvas');
const ctx = canvas.getContext('2d');

let width, height;
let nodes = [];
let transactions = [];

function resize() {
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width;
  canvas.height = height;
}

window.addEventListener('resize', resize);
resize();

class Node {
  constructor() {
    this.x = Math.random() * width;
    this.y = Math.random() * height;
    this.vx = (Math.random() - 0.5) * 0.5;
    this.vy = (Math.random() - 0.5) * 0.5;
    this.radius = Math.random() * 2 + 1;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;

    if (this.x < 0 || this.x > width) this.vx *= -1;
    if (this.y < 0 || this.y > height) this.vy *= -1;
  }

  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.5)';
    ctx.fill();
  }
}

class Transaction {
  constructor(from, to) {
    this.from = from;
    this.to = to;
    this.progress = 0;
    this.speed = Math.random() * 0.02 + 0.01;
  }

  update() {
    this.progress += this.speed;
  }

  draw() {
    const currentX = this.from.x + (this.to.x - this.from.x) * this.progress;
    const currentY = this.from.y + (this.to.y - this.from.y) * this.progress;

    ctx.beginPath();
    ctx.moveTo(this.from.x, this.from.y);
    ctx.lineTo(currentX, currentY);
    ctx.strokeStyle = `rgba(16, 185, 129, ${1 - this.progress})`; // Success green fading out
    ctx.lineWidth = 2;
    ctx.stroke();

    // Packet glowing head
    ctx.beginPath();
    ctx.arc(currentX, currentY, 3, 0, Math.PI * 2);
    ctx.fillStyle = '#10b981';
    ctx.fill();
    ctx.shadowBlur = 10;
    ctx.shadowColor = '#10b981';
  }
}

// Initialize nodes
for (let i = 0; i < 80; i++) {
  nodes.push(new Node());
}

function createTransaction() {
  const from = nodes[Math.floor(Math.random() * nodes.length)];
  let to = nodes[Math.floor(Math.random() * nodes.length)];
  while (to === from) {
    to = nodes[Math.floor(Math.random() * nodes.length)];
  }
  transactions.push(new Transaction(from, to));
}

// Randomly generate transactions to simulate activity
setInterval(createTransaction, 400);

function animate() {
  ctx.clearRect(0, 0, width, height);
  ctx.shadowBlur = 0;

  // Draw node connections
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const dx = nodes[i].x - nodes[j].x;
      const dy = nodes[i].y - nodes[j].y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < 150) {
        ctx.beginPath();
        ctx.moveTo(nodes[i].x, nodes[i].y);
        ctx.lineTo(nodes[j].x, nodes[j].y);
        ctx.strokeStyle = `rgba(56, 189, 248, ${0.15 - dist / 1000})`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }
    }
  }

  nodes.forEach(node => {
    node.update();
    node.draw();
  });

  for (let i = transactions.length - 1; i >= 0; i--) {
    transactions[i].update();
    transactions[i].draw();

    if (transactions[i].progress >= 1) {
      transactions.splice(i, 1);
    }
  }

  requestAnimationFrame(animate);
}

animate();
