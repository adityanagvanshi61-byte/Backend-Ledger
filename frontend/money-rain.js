(function initMoneyRain() {
  const style = document.createElement('style');
  style.innerHTML = `
    .money-rain-container {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      pointer-events: none;
      z-index: 9999;
      overflow: hidden;
    }
    .money-drop {
      position: absolute;
      top: -50px;
      font-size: 2rem;
      user-select: none;
      animation: fall linear forwards;
    }
    @keyframes fall {
      to {
        transform: translateY(110vh) rotate(360deg);
      }
    }
  `;
  document.head.appendChild(style);

  const container = document.createElement('div');
  container.className = 'money-rain-container';
  document.body.appendChild(container);

  const moneySymbols = ['💵', '💸', '🪙', '💰'];

  function createMoneyDrop() {
    const drop = document.createElement('div');
    drop.className = 'money-drop';
    drop.innerText = moneySymbols[Math.floor(Math.random() * moneySymbols.length)];
    
    // Random starting x position
    drop.style.left = Math.random() * 100 + 'vw';
    
    // Random size
    const size = Math.random() * 1.5 + 1; // 1rem to 2.5rem
    drop.style.fontSize = size + 'rem';
    
    // Random fall duration between 3s and 7s
    const duration = Math.random() * 4 + 3;
    drop.style.animationDuration = duration + 's';
    
    // Random rotation start
    drop.style.transform = `rotate(${Math.random() * 360}deg)`;
    
    container.appendChild(drop);
    
    // Remove after animation completes
    setTimeout(() => {
      drop.remove();
    }, duration * 1000);
  }

  // Create a new drop every 300ms
  setInterval(createMoneyDrop, 300);
})();
