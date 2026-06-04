// Timer
const minutesDisplay = document.getElementById("minutes");
const secondsDisplay = document.getElementById("seconds");
const playPauseBtn = document.getElementById("playPauseBtn");
const progressCircle = document.getElementById("progressCircle");

let timeInSeconds = 25 * 60; // 25 minutos em segundos
let initialTimeInSeconds = 25 * 60; // Armazena o tempo inicial
let intervalId = null;
let isRunning = false;

const circleRadius = 90;
const circleCircumference = 2 * Math.PI * circleRadius;

function updateDisplay() {
  const minutes = Math.floor(timeInSeconds / 60);
  const seconds = timeInSeconds % 60;
  minutesDisplay.textContent = String(minutes).padStart(2, '0');
  secondsDisplay.textContent = String(seconds).padStart(2, '0');
  
  // Atualizar progresso circular
  const progress = timeInSeconds / initialTimeInSeconds;
  const offset = circleCircumference * (1 - progress);
  progressCircle.style.strokeDashoffset = offset;
}

// Atualizar tempo quando o usuário editar
minutesDisplay.addEventListener('blur', () => {
  let value = parseInt(minutesDisplay.textContent) || 0;
  value = Math.max(0, Math.min(99, value)); // limitar entre 0 e 99
  minutesDisplay.textContent = String(value).padStart(2, '0');
  if (!isRunning) {
    timeInSeconds = value * 60 + parseInt(secondsDisplay.textContent);
    initialTimeInSeconds = timeInSeconds; // Atualizar tempo inicial
    updateDisplay();
  }
});

secondsDisplay.addEventListener('blur', () => {
  let value = parseInt(secondsDisplay.textContent) || 0;
  value = Math.max(0, Math.min(59, value)); // limitar entre 0 e 59
  secondsDisplay.textContent = String(value).padStart(2, '0');
  if (!isRunning) {
    timeInSeconds = parseInt(minutesDisplay.textContent) * 60 + value;
    initialTimeInSeconds = timeInSeconds; // Atualizar tempo inicial
    updateDisplay();
  }
});

// Permitir apenas números
[minutesDisplay, secondsDisplay].forEach(element => {
  element.addEventListener('keypress', (e) => {
    if (!/[0-9]/.test(e.key) && e.key !== 'Enter') {
      e.preventDefault();
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      element.blur();
    }
  });
  
  element.addEventListener('input', () => {
    // Limitar a 2 dígitos
    if (element.textContent.length > 2) {
      element.textContent = element.textContent.slice(0, 2);
      // Mover cursor para o final
      const range = document.createRange();
      const sel = window.getSelection();
      range.selectNodeContents(element);
      range.collapse(false);
      sel.removeAllRanges();
      sel.addRange(range);
    }
  });
});

function startTimer() {
  if (!isRunning) {
    isRunning = true;
    playPauseBtn.textContent = "Pause";
    
    intervalId = setInterval(() => {
      if (timeInSeconds > 0) {
        timeInSeconds--;
        updateDisplay();
      } else {
        pauseTimer();
        // Timer finalizado - piscar as cores
        const originalMinColor = minutesDisplay.style.color;
        const originalSecColor = secondsDisplay.style.color;
        minutesDisplay.style.color = "#ff0000";
        secondsDisplay.style.color = "#ff0000";
        setTimeout(() => {
          minutesDisplay.style.color = originalMinColor;
          secondsDisplay.style.color = originalSecColor;
        }, 1000);
      }
    }, 1000);
  }
}

function pauseTimer() {
  isRunning = false;
  playPauseBtn.textContent = "Start";
  clearInterval(intervalId);
}

playPauseBtn.addEventListener("click", () => {
  if (isRunning) {
    pauseTimer();
  } else {
    startTimer();
  }
});

// YouTube Player para música ambiente
let player;

function onYouTubeIframeAPIReady() {
  player = new YT.Player('player', {
    height: '1',
    width: '1',
    playerVars: {
      'autoplay': 0,
      'controls': 0,
      'loop': 1,
      'playlist': '' // será definido dinamicamente
    },
    events: {
      'onReady': onPlayerReady
    }
  });
}

function onPlayerReady(event) {
  // Player está pronto
  // Definir volume inicial
  player.setVolume(50);
}

// Controle de Volume
const volumeBtn = document.getElementById("volumeBtn");
const volumeSlider = document.getElementById("volumeSlider");
const volumeValue = document.getElementById("volumeValue");

volumeSlider.addEventListener("input", () => {
  const volume = volumeSlider.value;
  volumeValue.textContent = `${volume}%`;
  
  // Atualizar volume do player do YouTube
  if (player && player.setVolume) {
    player.setVolume(volume);
  }
  
  // Atualizar ícone baseado no volume
  if (volume == 0) {
    volumeBtn.innerHTML = '<i class="ph ph-speaker-simple-x"></i>';
    isMuted = true;
  } else if (volume <= 50) {
    volumeBtn.innerHTML = '<i class="ph ph-speaker-simple-low"></i>';
    isMuted = false;
    previousVolume = volume;
  } else {
    volumeBtn.innerHTML = '<i class="ph ph-speaker-simple-high"></i>';
    isMuted = false;
    previousVolume = volume;
  }
});

// Toggle mute ao clicar no botão
let isMuted = false;
let previousVolume = 50;

volumeBtn.addEventListener("click", () => {
  if (isMuted) {
    // Desmuta
    volumeSlider.value = previousVolume;
    volumeValue.textContent = `${previousVolume}%`;
    if (player && player.setVolume) {
      player.setVolume(previousVolume);
    }
    volumeBtn.innerHTML = previousVolume <= 50 ? '<i class="ph ph-speaker-simple-low"></i>' : '<i class="ph ph-speaker-simple-high"></i>';
    isMuted = false;
  } else {
    // Muta
    previousVolume = volumeSlider.value;
    volumeSlider.value = 0;
    volumeValue.textContent = "0%";
    if (player && player.setVolume) {
      player.setVolume(0);
    }
    volumeBtn.innerHTML = '<i class="ph ph-speaker-simple-x"></i>';
    isMuted = true;
  }
});

// ===== SISTEMA DE MENU MUSICAL =====
const menuToggle = document.getElementById("menuToggle");
const menuWrapper = document.getElementById("menuWrapper");
const menuButtons = document.querySelectorAll(".menu-btn");
let currentActiveButton = null;
let menuCloseTimeout;

// Toggle do menu
menuToggle.addEventListener("click", () => {
  const isExpanded = menuWrapper.classList.toggle("expanded");
  
  if (isExpanded) {
    // Menu aberto - inicia timer de fechamento automático
    startMenuCloseTimer();
  } else {
    // Menu fechado - cancela timer
    clearTimeout(menuCloseTimeout);
  }
});

// Atualizar data e hora
function updateDateTime() {
  const now = new Date();
  
  // Atualizar dia do mês
  document.getElementById('timeNumber').textContent = now.getDate();
  
  // Atualizar dia da semana
  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  document.getElementById('weekday').textContent = weekdays[now.getDay()];
  
  // Atualizar data completa
  const day = String(now.getDate()).padStart(2, '0');
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const year = now.getFullYear();
  document.getElementById('fullDate').textContent = `${day}/${month}/${year}`;
}

// Atualizar a cada minuto
updateDateTime();
setInterval(updateDateTime, 60000);

// Função para iniciar timer de fechamento
function startMenuCloseTimer() {
  clearTimeout(menuCloseTimeout);
  menuCloseTimeout = setTimeout(() => {
    menuWrapper.classList.remove("expanded");
  }, 5000); // 5 segundos
}

// Manter menu aberto ao passar mouse
menuWrapper.addEventListener("mouseenter", () => {
  clearTimeout(menuCloseTimeout);
});

menuWrapper.addEventListener("mouseleave", () => {
  if (menuWrapper.classList.contains("expanded")) {
    startMenuCloseTimer();
  }
});

// Funcionalidade dos botões de música
menuButtons.forEach((btn) => {
  // Clique esquerdo: tocar música
  btn.addEventListener("click", (e) => {
    // Prevenir ação padrão se for clique com Shift (para trocar imagem)
    if (e.shiftKey) {
      e.preventDefault();
      // Abrir seletor de arquivo
      const fileInput = btn.querySelector('.btn-image-input');
      fileInput.click();
      return;
    }
    
    const videoId = btn.getAttribute("data-video");
    const gifName = btn.getAttribute("data-gif");
    const label = btn.getAttribute("data-label");
    
    if (currentActiveButton === btn) {
      // Pausar se clicar no mesmo botão
      if (player && player.pauseVideo) {
        player.pauseVideo();
      }
      btn.classList.remove("active");
      currentActiveButton = null;
      // Voltar ao fundo padrão
      document.body.style.backgroundImage = "url('assets/UI/Mountain.png')";
      // Resetar texto do menu toggle
      menuToggle.textContent = "Change vibe";
      // Limpar "Now Playing"
      document.getElementById('musicTitle').textContent = "";
      document.getElementById('musicSubtitle').textContent = "";
      document.getElementById('nowPlaying').classList.remove('visible');
    } else {
      // Remover active de todos os botões
      menuButtons.forEach(b => b.classList.remove("active"));
      
      // Ativar o botão clicado
      btn.classList.add("active");
      currentActiveButton = btn;
      
      // Atualizar texto do menu toggle
      menuToggle.textContent = label;
      
      // Atualizar "Now Playing"
      document.getElementById('musicTitle').textContent = label + " Mix";
      document.getElementById('musicSubtitle').textContent = "Chill Vibes";
      document.getElementById('nowPlaying').classList.add('visible');
      
      // Mudar o background (verificar se GIF existe, senão usar Mountain.png)
      const gifsDisponiveis = ['Lofi.gif', 'Rain.gif', 'Room.gif'];
      if (gifName && gifsDisponiveis.includes(gifName)) {
        document.body.style.backgroundImage = `url('assets/Gifs/${gifName}')`;
      } else {
        document.body.style.backgroundImage = "url('assets/UI/Mountain.png')";
      }
      
      // Tocar o vídeo
      if (player && player.loadVideoById) {
        player.loadVideoById({
          'videoId': videoId,
          'startSeconds': 0
        });
        player.setLoop(true);
      }
    }
  });
  
  // Clique direito: trocar imagem de fundo do botão
  btn.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    const fileInput = btn.querySelector('.btn-image-input');
    fileInput.click();
  });
  
  // Handler para trocar a imagem do botão
  const fileInput = btn.querySelector('.btn-image-input');
  fileInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        // Trocar a imagem de fundo do botão
        btn.style.backgroundImage = `url('${event.target.result}')`;
        btn.style.backgroundSize = 'cover';
        btn.style.backgroundPosition = 'center';
        
        // Salvar a imagem no localStorage
        const btnLabel = btn.getAttribute('data-label');
        localStorage.setItem(`menu-btn-bg-${btnLabel}`, event.target.result);
      };
      reader.readAsDataURL(file);
    }
  });
  
  // Restaurar imagem salva ao carregar
  const btnLabel = btn.getAttribute('data-label');
  const savedImage = localStorage.getItem(`menu-btn-bg-${btnLabel}`);
  if (savedImage) {
    btn.style.backgroundImage = `url('${savedImage}')`;
    btn.style.backgroundSize = 'cover';
    btn.style.backgroundPosition = 'center';
  }
});