/**
 * ============================================================================
 * SIMULADOR BILLETERA DIGITAL (ESTILO NEQUI) - LÓGICA COMPLETA EN JAVASCRIPT
 * Proyecto 100% ficticio. Sin conexión bancaria ni transacciones reales.
 * ============================================================================
 */

const STORAGE_KEY = 'nequi_simulador_v1_state';

// Estado por defecto de la simulación
function getDefaultState() {
  const now = new Date();
  const fmtDate = now.toISOString().split('T')[0];

  return {
    user: {
      name: 'MARTIN ROMERO',
      phone: '3213640731',
      pin: '1411',
      initialBalance: 250000
    },
    balance: 250000,
    hideBalance: false,
    darkMode: false,
    notificationsEnabled: true,
    notificationsLog: [
      {
        id: 'N-1',
        title: 'Bienvenido al Simulador',
        text: 'Todas las operaciones y saldos son ficticios.',
        time: 'Hoy'
      },
      {
        id: 'N-2',
        title: 'Abono inicial configurado',
        text: 'Tu saldo ficticio disponible inició en $ 250.000,00.',
        time: 'Hoy'
      }
    ],
    favorites: [
      { id: 'F-1', name: 'Andrés Gómez', phone: '3105551122' },
      { id: 'F-2', name: 'Laura Martínez', phone: '3205553344' },
      { id: 'F-3', name: 'Carlos Pérez', phone: '3015557788' }
    ],
    pockets: [
      { id: 'P-1', name: 'Viaje Ficticio', goal: 500000, saved: 100000 },
      { id: 'P-2', name: 'Fondo Emergencia Demo', goal: 300000, saved: 50000 }
    ],
    transactions: [
      {
        id: 'SIM-908412',
        type: 'income',
        category: 'Saldo inicial',
        title: 'Carga inicial de simulación',
        counterparty: 'Sistema Simulador',
        phone: '3213640731',
        note: 'Saldo base ficticio',
        amount: 250000,
        postBalance: 250000,
        date: fmtDate,
        time: '07:00',
        status: 'COMPLETADO (SIMULACIÓN)'
      }
    ]
  };
}

let appState = loadState();
let pinBuffer = '';

// Cargar o inicializar estado desde localStorage
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw);
    return { ...getDefaultState(), ...parsed };
  } catch (e) {
    console.warn('Error leyendo localStorage, restaurando estado base:', e);
    return getDefaultState();
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
  } catch (e) {
    console.warn('No se pudo guardar en localStorage:', e);
  }
}

// Formateador de moneda colombiana (COP ficticio)
function formatCOP(val) {
  const num = Number(val) || 0;
  return num.toLocaleString('es-CO', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function formatPhone(phone) {
  const clean = String(phone || '').replace(/\D/g, '');
  if (clean.length === 10) {
    return `${clean.slice(0, 3)} ${clean.slice(3, 6)} ${clean.slice(6)}`;
  }
  return clean;
}

function generateRefCode(prefix = 'SIM') {
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `${prefix}-${rand}`;
}

function getCurrentDateTime() {
  const now = new Date();
  const date = now.toISOString().split('T')[0];
  const time = now.toTimeString().slice(0, 5);
  return { date, time };
}

// Reloj simulado en barra superior
function startSimulatedClock() {
  const update = () => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const clockEl = document.getElementById('simClock');
    if (clockEl) clockEl.textContent = `${hh}:${mm}`;

    const greetEl = document.getElementById('greetingTimeText');
    if (greetEl) {
      const h = now.getHours();
      greetEl.textContent = h < 12 ? 'Buenos días,' : h < 19 ? 'Buenas tardes,' : 'Buenas noches,';
    }
  };
  update();
  setInterval(update, 15000);
}

// Notificación interna tipo Toast
let toastTimer = null;
function showToast(title, message, icon = '✓') {
  if (appState.notificationsEnabled) {
    appState.notificationsLog.unshift({
      id: generateRefCode('NOTIF'),
      title,
      text: message,
      time: getCurrentDateTime().time
    });
    if (appState.notificationsLog.length > 20) appState.notificationsLog.pop();
    saveState();
    updateNotifBadge();
  }

  const toast = document.getElementById('inAppNotification');
  document.getElementById('toastTitle').textContent = title;
  document.getElementById('toastMessage').textContent = message;
  document.getElementById('toastIcon').textContent = icon;
  toast.classList.remove('hidden');

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.add('hidden');
  }, 3400);
}

function updateNotifBadge() {
  const badge = document.getElementById('notifCountBadge');
  if (badge) badge.textContent = appState.notificationsLog.length;
}

// Simulación de carga asíncrona breve para realismo visual
function runWithLoader(text, callback) {
  const overlay = document.getElementById('loadingOverlay');
  document.getElementById('loadingText').textContent = text;
  overlay.classList.remove('hidden');
  setTimeout(() => {
    overlay.classList.add('hidden');
    callback();
  }, 650);
}

// Portapapeles seguro
function copyToClipboard(text, label = 'Dato copiado') {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      showToast(label, `"${text}" copiado al portapapeles.`, '📋');
    }).catch(() => {
      fallbackCopy(text, label);
    });
  } else {
    fallbackCopy(text, label);
  }
}

function fallbackCopy(text, label) {
  const ta = document.createElement('textarea');
  ta.value = text;
  document.body.appendChild(ta);
  ta.select();
  document.execCommand('copy');
  document.body.removeChild(ta);
  showToast(label, `"${text}" copiado.`, '📋');
}

// ============================================================================
// PANTALLA DE BIENVENIDA Y AUTENTICACIÓN CON PIN FICTICIO
// ============================================================================
function initWelcomeScreen() {
  document.getElementById('welcomeUserName').textContent = appState.user.name;
  document.getElementById('welcomeUserPhone').textContent = `${formatPhone(appState.user.phone)} (Ficticio)`;

  document.querySelectorAll('.key-btn[data-key]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (pinBuffer.length >= 4) return;
      pinBuffer += btn.dataset.key;
      renderPinDots();
      if (pinBuffer.length === 4) {
        validatePin();
      }
    });
  });

  document.getElementById('btnPinDelete').addEventListener('click', () => {
    pinBuffer = pinBuffer.slice(0, -1);
    document.getElementById('pinError').classList.add('hidden');
    renderPinDots();
  });

  document.getElementById('btnQuickEnter').addEventListener('click', () => {
    enterMainApp();
  });
}

function renderPinDots() {
  const dots = document.querySelectorAll('#pinDots span');
  dots.forEach((dot, idx) => {
    dot.classList.toggle('filled', idx < pinBuffer.length);
  });
}

function validatePin() {
  const errEl = document.getElementById('pinError');
  if (pinBuffer === appState.user.pin) {
    errEl.classList.add('hidden');
    runWithLoader('Iniciando sesión en entorno simulado...', () => {
      pinBuffer = '';
      renderPinDots();
      enterMainApp();
    });
  } else {
    errEl.classList.remove('hidden');
    pinBuffer = '';
    setTimeout(renderPinDots, 250);
  }
}

function enterMainApp() {
  document.getElementById('welcomeScreen').classList.remove('active');
  document.getElementById('welcomeScreen').classList.add('hidden');
  document.getElementById('mainAppContainer').classList.remove('hidden');
  refreshAllUI();
  navigateTo('home');
}

// ============================================================================
// NAVEGACIÓN ENTRE VISTAS
// ============================================================================
function navigateTo(viewName) {
  document.querySelectorAll('.app-view').forEach(v => v.classList.remove('active'));
  const target = document.getElementById(`view-${viewName}`);
  if (target) {
    target.classList.add('active');
    target.scrollTop = 0;
  }

  // Actualizar barra inferior
  document.querySelectorAll('.bottom-nav .nav-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.nav === viewName);
  });

  // Cerrar menú contextual si estaba abierto
  document.getElementById('contextMenuDropdown').classList.add('hidden');

  // Acciones específicas al abrir vistas
  if (viewName === 'receive') drawSimulatedQR();
  if (viewName === 'movements') renderAllTransactions();
  if (viewName === 'pockets') renderPockets();
  if (viewName === 'pay') populatePayContacts();
  if (viewName === 'profile') syncProfileForm();
}

// ============================================================================
// ACTUALIZACIÓN GLOBAL DE INTERFAZ Y SALDOS
// ============================================================================
function refreshAllUI() {
  // Tema oscuro
  document.body.classList.toggle('dark-mode', Boolean(appState.darkMode));
  const darkToggle = document.getElementById('darkModeToggle');
  if (darkToggle) darkToggle.checked = Boolean(appState.darkMode);

  // Nombre e iniciales
  const name = appState.user.name;
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0].toUpperCase())
    .join('') || 'US';

  document.getElementById('headerAvatar').textContent = initials;
  document.getElementById('headerUserName').textContent = name;
  document.getElementById('welcomeUserName').textContent = name;
  document.getElementById('receiveUserName').textContent = name;
  document.getElementById('vcHolderName').textContent = name.toUpperCase();

  // Teléfono ficticio
  const formattedPhone = formatPhone(appState.user.phone);
  document.getElementById('cardPhoneDisplay').textContent = formattedPhone;
  document.getElementById('receivePhoneDisplay').textContent = formattedPhone;
  document.getElementById('welcomeUserPhone').textContent = `${formattedPhone} (Ficticio)`;

  // Saldos
  const pocketsTotal = appState.pockets.reduce((acc, p) => acc + Number(p.saved || 0), 0);
  const grandTotal = Number(appState.balance) + pocketsTotal;

  const mainBalEl = document.getElementById('mainBalanceDisplay');
  const totalWithPocketsEl = document.getElementById('totalWithPocketsDisplay');
  const eyeLabel = document.getElementById('eyeLabel');

  if (appState.hideBalance) {
    mainBalEl.textContent = '••••••••';
    totalWithPocketsEl.textContent = '$ ••••••••';
    eyeLabel.textContent = 'Mostrar';
  } else {
    mainBalEl.textContent = formatCOP(appState.balance);
    totalWithPocketsEl.textContent = `$ ${formatCOP(grandTotal)}`;
    eyeLabel.textContent = 'Ocultar';
  }

  // Disponibles en vistas internas
  const availFormatted = `$ ${formatCOP(appState.balance)}`;
  document.getElementById('sendAvailableText').textContent = availFormatted;
  document.getElementById('withdrawAvailableText').textContent = availFormatted;
  document.getElementById('totalPocketsAmount').textContent = `$ ${formatCOP(pocketsTotal)}`;
  document.getElementById('pocketsMainAvail').textContent = availFormatted;

  renderFavorites();
  renderRecentTransactions();
  renderAllTransactions();
  renderPockets();
  updateNotifBadge();
}

// ============================================================================
// REGISTRO DE MOVIMIENTOS FICTICIOS
// ============================================================================
function recordTransaction({ type, category, title, counterparty, phone = '', note = '', amount }) {
  const { date, time } = getCurrentDateTime();
  const tx = {
    id: generateRefCode('SIM'),
    type, // 'income' | 'expense' | 'pocket'
    category,
    title,
    counterparty,
    phone,
    note,
    amount: Number(amount),
    postBalance: Number(appState.balance),
    date,
    time,
    status: 'EXITOSO (SIMULACIÓN)'
  };
  appState.transactions.unshift(tx);
  saveState();
  refreshAllUI();
  return tx;
}

// ============================================================================
// FAVORITOS FICTICIOS
// ============================================================================
function renderFavorites() {
  const container = document.getElementById('favoritesStrip');
  if (!appState.favorites.length) {
    container.innerHTML = `<span class="muted-small">Sin contactos favoritos aún.</span>`;
    return;
  }

  container.innerHTML = appState.favorites.map(fav => {
    const ini = fav.name.slice(0, 2).toUpperCase();
    return `
      <div class="fav-pill" data-fav-phone="${fav.phone}" data-fav-name="${fav.name}" title="Enviar plata a ${fav.name}">
        <div class="fav-avatar">${ini}</div>
        <strong>${fav.name}</strong>
        <span>${formatPhone(fav.phone)}</span>
      </div>
    `;
  }).join('');

  container.querySelectorAll('.fav-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      document.getElementById('sendPhone').value = pill.dataset.favPhone;
      document.getElementById('sendRecipient').value = pill.dataset.favName;
      navigateTo('send');
    });
  });
}

function openAddFavoriteModal() {
  openModal(
    'Agregar favorito ficticio',
    `
      <div class="form-group">
        <label>Nombre ficticio</label>
        <input type="text" id="newFavName" placeholder="Ej: Sofía Castro" />
      </div>
      <div class="form-group">
        <label>Celular ficticio (10 dígitos)</label>
        <input type="tel" id="newFavPhone" maxlength="10" placeholder="Ej: 3150009988" />
      </div>
      <p id="favModalErr" class="error-text hidden"></p>
    `,
    `
      <button type="button" class="btn-secondary" onclick="closeModal()">Cancelar</button>
      <button type="button" class="btn-primary" id="btnSaveFavModal">Guardar</button>
    `
  );

  document.getElementById('btnSaveFavModal').addEventListener('click', () => {
    const name = document.getElementById('newFavName').value.trim();
    const phone = document.getElementById('newFavPhone').value.replace(/\D/g, '');
    const err = document.getElementById('favModalErr');

    if (name.length < 2 || phone.length !== 10) {
      err.textContent = 'Ingresa un nombre válido y un celular ficticio de 10 dígitos.';
      err.classList.remove('hidden');
      return;
    }

    appState.favorites.push({ id: generateRefCode('FAV'), name, phone });
    saveState();
    refreshAllUI();
    closeModal();
    showToast('Favorito agregado', `${name} se guardó en tus contactos ficticios.`);
  });
}

// ============================================================================
// MÓDULO: ENVIAR PLATA
// ============================================================================
function initSendModule() {
  const form = document.getElementById('sendMoneyForm');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const phone = document.getElementById('sendPhone').value.replace(/\D/g, '');
    const recipient = document.getElementById('sendRecipient').value.trim();
    const amount = Number(document.getElementById('sendAmount').value);
    const note = document.getElementById('sendNote').value.trim();
    const saveFav = document.getElementById('sendSaveFavorite').checked;
    const errEl = document.getElementById('sendError');

    errEl.classList.add('hidden');

    if (phone.length !== 10) {
      errEl.textContent = 'El número de celular ficticio debe tener exactamente 10 dígitos.';
      errEl.classList.remove('hidden');
      return;
    }
    if (recipient.length < 2) {
      errEl.textContent = 'Ingresa el nombre del destinatario ficticio.';
      errEl.classList.remove('hidden');
      return;
    }
    if (!amount || amount < 100) {
      errEl.textContent = 'Ingresa un monto ficticio mínimo de $ 100.';
      errEl.classList.remove('hidden');
      return;
    }
    if (amount > appState.balance) {
      errEl.textContent = `Saldo insuficiente. Disponible: $ ${formatCOP(appState.balance)}.`;
      errEl.classList.remove('hidden');
      return;
    }

    // Pantalla de confirmación antes de enviar
    openModal(
      'Confirmar envío simulado',
      `
        <div class="receipt-watermark">REVISIÓN DE OPERACIÓN FICTICIA</div>
        <div class="receipt-row"><span>Destinatario:</span><strong>${recipient}</strong></div>
        <div class="receipt-row"><span>Celular ficticio:</span><strong>${formatPhone(phone)}</strong></div>
        <div class="receipt-row"><span>Valor a enviar:</span><strong>$ ${formatCOP(amount)}</strong></div>
        <div class="receipt-row"><span>Nota:</span><strong>${note || 'Sin nota'}</strong></div>
        <div class="receipt-row"><span>Nuevo saldo estimado:</span><strong>$ ${formatCOP(appState.balance - amount)}</strong></div>
      `,
      `
        <button type="button" class="btn-secondary" onclick="closeModal()">Cancelar</button>
        <button type="button" class="btn-primary" id="btnConfirmSend">Confirmar envío</button>
      `
    );

    document.getElementById('btnConfirmSend').addEventListener('click', () => {
      closeModal();
      runWithLoader('Enviando plata ficticia...', () => {
        appState.balance -= amount;

        if (saveFav && !appState.favorites.some(f => f.phone === phone)) {
          appState.favorites.push({ id: generateRefCode('FAV'), name: recipient, phone });
        }

        const tx = recordTransaction({
          type: 'expense',
          category: 'Envío de plata',
          title: `Envío a ${recipient}`,
          counterparty: recipient,
          phone,
          note: note || 'Envío entre cuentas simuladas',
          amount
        });

        form.reset();
        showToast('Envío ficticio exitoso', `Enviaste $ ${formatCOP(amount)} a ${recipient}.`);
        showReceiptModal(tx);
        navigateTo('home');
      });
    });
  });
}

// ============================================================================
// MÓDULO: RECIBIR PLATA Y CÓDIGO QR LOCAL
// ============================================================================
function drawSimulatedQR() {
  const canvas = document.getElementById('receiveQrCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const size = canvas.width;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, size, size);

  // Generar patrón determinista basado en el teléfono ficticio
  const seedStr = `SIMULADOR-NEQUI-${appState.user.phone}-${appState.user.name}`;
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) % 1000000007;
  }

  const cells = 21;
  const cellSize = Math.floor(size / cells);
  ctx.fillStyle = '#200020';

  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      // Esquinas de posicionamiento estilo QR
      const inTopLeft = r < 7 && c < 7;
      const inTopRight = r < 7 && c >= cells - 7;
      const inBottomLeft = r >= cells - 7 && c < 7;

      if (inTopLeft || inTopRight || inBottomLeft) {
        const lr = r % 7;
        const lc = c < 7 ? c : c - (cells - 7);
        const br = r >= cells - 7 ? r - (cells - 7) : lr;
        if (br === 0 || br === 6 || lc === 0 || lc === 6 || (br >= 2 && br <= 4 && lc >= 2 && lc <= 4)) {
          ctx.fillRect(c * cellSize, r * cellSize, cellSize, cellSize);
        }
      } else {
        hash = (hash * 1664525 + 1013904223) % 4294967296;
        if ((hash & 1) === 1) {
          ctx.fillRect(c * cellSize, r * cellSize, cellSize, cellSize);
        }
      }
    }
  }

  // Emblema central magenta de simulación
  ctx.fillStyle = '#da0081';
  ctx.fillRect(size / 2 - 18, size / 2 - 18, 36, 36);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 10px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SIM', size / 2, size / 2 + 4);
}

function initReceiveModule() {
  document.getElementById('btnCopyReceivePhone').addEventListener('click', () => {
    copyToClipboard(appState.user.phone, 'Número ficticio copiado');
  });

  document.getElementById('copyAccountChip').addEventListener('click', () => {
    copyToClipboard(appState.user.phone, 'Celular ficticio copiado');
  });

  const form = document.getElementById('receiveMoneyForm');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const sender = document.getElementById('receiveSender').value.trim();
    const amount = Number(document.getElementById('receiveAmount').value);
    const note = document.getElementById('receiveNote').value.trim();
    const errEl = document.getElementById('receiveError');

    errEl.classList.add('hidden');

    if (sender.length < 2) {
      errEl.textContent = 'Ingresa el nombre del remitente ficticio.';
      errEl.classList.remove('hidden');
      return;
    }
    if (!amount || amount < 100) {
      errEl.textContent = 'Ingresa un valor ficticio válido (mínimo $ 100).';
      errEl.classList.remove('hidden');
      return;
    }

    runWithLoader('Acreditando dinero ficticio...', () => {
      appState.balance += amount;
      const tx = recordTransaction({
        type: 'income',
        category: 'Recepción de plata',
        title: `Recibido de ${sender}`,
        counterparty: sender,
        note: note || 'Ingreso simulado',
        amount
      });
      form.reset();
      showToast('¡Recibiste plata ficticia!', `+ $ ${formatCOP(amount)} de ${sender}.`, '💰');
      showReceiptModal(tx);
      navigateTo('home');
    });
  });
}

// ============================================================================
// MÓDULO: SACAR PLATA
// ============================================================================
function initWithdrawModule() {
  const form = document.getElementById('withdrawForm');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const point = document.getElementById('withdrawPoint').value;
    const amount = Number(document.getElementById('withdrawAmount').value);
    const errEl = document.getElementById('withdrawError');

    errEl.classList.add('hidden');

    if (!amount || amount < 10000 || amount % 10000 !== 0) {
      errEl.textContent = 'El retiro ficticio debe ser mínimo $ 10.000 y múltiplo de $ 10.000.';
      errEl.classList.remove('hidden');
      return;
    }
    if (amount > appState.balance) {
      errEl.textContent = `No tienes saldo ficticio suficiente. Disponible: $ ${formatCOP(appState.balance)}.`;
      errEl.classList.remove('hidden');
      return;
    }

    const fakeOtp = Math.floor(100000 + Math.random() * 900000);

    openModal(
      'Confirmar retiro simulado',
      `
        <div class="receipt-watermark">RETIRO FICTICIO EN PUNTO AUTORIZADO DEMO</div>
        <div class="receipt-row"><span>Punto de retiro:</span><strong>${point}</strong></div>
        <div class="receipt-row"><span>Monto a retirar:</span><strong>$ ${formatCOP(amount)}</strong></div>
        <div class="receipt-row"><span>Código ficticio temporal:</span><strong>${fakeOtp}</strong></div>
      `,
      `
        <button type="button" class="btn-secondary" onclick="closeModal()">Cancelar</button>
        <button type="button" class="btn-primary" id="btnConfirmWithdraw">Confirmar retiro</button>
      `
    );

    document.getElementById('btnConfirmWithdraw').addEventListener('click', () => {
      closeModal();
      runWithLoader('Generando comprobante de retiro...', () => {
        appState.balance -= amount;
        const tx = recordTransaction({
          type: 'expense',
          category: 'Retiro de plata',
          title: `Retiro en ${point}`,
          counterparty: point,
          note: `Código retiro ficticio: ${fakeOtp}`,
          amount
        });
        form.reset();
        showToast('Retiro ficticio realizado', `Código ${fakeOtp} generado por $ ${formatCOP(amount)}.`, '🏧');
        showReceiptModal(tx);
        navigateTo('home');
      });
    });
  });
}

// ============================================================================
// MÓDULO: RECARGAS CELULARES
// ============================================================================
function initTopupModule() {
  document.querySelectorAll('.op-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.op-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('selectedOperator').value = btn.dataset.op;
    });
  });

  const form = document.getElementById('topupForm');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const operator = document.getElementById('selectedOperator').value;
    const phone = document.getElementById('topupPhone').value.replace(/\D/g, '');
    const amount = Number(document.getElementById('topupAmount').value);
    const errEl = document.getElementById('topupError');

    errEl.classList.add('hidden');

    if (phone.length !== 10) {
      errEl.textContent = 'Ingresa un número celular ficticio de 10 dígitos.';
      errEl.classList.remove('hidden');
      return;
    }
    if (!amount || amount < 1000) {
      errEl.textContent = 'El valor mínimo de recarga ficticia es $ 1.000.';
      errEl.classList.remove('hidden');
      return;
    }
    if (amount > appState.balance) {
      errEl.textContent = 'Saldo ficticio insuficiente para esta recarga.';
      errEl.classList.remove('hidden');
      return;
    }

    openModal(
      'Resumen de recarga ficticia',
      `
        <div class="receipt-watermark">RECARGA TELEFÓNICA SIMULADA</div>
        <div class="receipt-row"><span>Operador:</span><strong>${operator}</strong></div>
        <div class="receipt-row"><span>Número celular:</span><strong>${formatPhone(phone)}</strong></div>
        <div class="receipt-row"><span>Valor recarga:</span><strong>$ ${formatCOP(amount)}</strong></div>
      `,
      `
        <button type="button" class="btn-secondary" onclick="closeModal()">Cancelar</button>
        <button type="button" class="btn-primary" id="btnConfirmTopup">Recargar ahora</button>
      `
    );

    document.getElementById('btnConfirmTopup').addEventListener('click', () => {
      closeModal();
      runWithLoader('Aplicando recarga ficticia...', () => {
        appState.balance -= amount;
        const tx = recordTransaction({
          type: 'expense',
          category: 'Recarga celular',
          title: `Recarga ${operator}`,
          counterparty: operator,
          phone,
          note: `Línea ficticia ${formatPhone(phone)}`,
          amount
        });
        form.reset();
        showToast('Recarga ficticia exitosa', `$ ${formatCOP(amount)} a ${formatPhone(phone)}.`, '📱');
        showReceiptModal(tx);
        navigateTo('home');
      });
    });
  });
}

// ============================================================================
// MÓDULO: PAGOS (QR FICTICIO, COMERCIOS, CONTACTOS)
// ============================================================================
function populatePayContacts() {
  const select = document.getElementById('payContactSelect');
  if (!select) return;
  select.innerHTML = appState.favorites.map(f =>
    `<option value="${f.name}|${f.phone}">${f.name} (${formatPhone(f.phone)})</option>`
  ).join('');
}

function initPayModule() {
  const tabs = document.querySelectorAll('#payModeTabs .seg-btn');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const mode = tab.dataset.paymode;
      document.getElementById('payModeInput').value = mode;

      document.getElementById('payPanelQr').classList.toggle('hidden', mode !== 'qr');
      document.getElementById('payPanelMerchant').classList.toggle('hidden', mode !== 'merchant');
      document.getElementById('payPanelContact').classList.toggle('hidden', mode !== 'contact');

      if (mode === 'merchant') {
        document.getElementById('payTargetName').value = document.getElementById('merchantSelect').value;
        document.getElementById('payReference').value = generateRefCode('COM');
      } else if (mode === 'contact' && appState.favorites.length) {
        const first = appState.favorites[0];
        document.getElementById('payTargetName').value = first.name;
        document.getElementById('payReference').value = first.phone;
      }
    });
  });

  document.getElementById('btnSimulateScanQr').addEventListener('click', () => {
    const sampleMerchants = [
      { name: 'Restaurante Sabor Local Sim', ref: 'QR-77412', amount: 34000 },
      { name: 'Librería Central Demo', ref: 'QR-55219', amount: 48500 },
      { name: 'Cafetería El Grano Simulado', ref: 'QR-11904', amount: 12500 }
    ];
    const pick = sampleMerchants[Math.floor(Math.random() * sampleMerchants.length)];
    document.getElementById('payTargetName').value = pick.name;
    document.getElementById('payReference').value = pick.ref;
    document.getElementById('payAmount').value = pick.amount;
    showToast('QR ficticio leído', `Comercio: ${pick.name}`, '📷');
  });

  document.getElementById('merchantSelect').addEventListener('change', (e) => {
    document.getElementById('payTargetName').value = e.target.value;
    document.getElementById('payReference').value = generateRefCode('COM');
  });

  document.getElementById('payContactSelect').addEventListener('change', (e) => {
    const [cName, cPhone] = e.target.value.split('|');
    document.getElementById('payTargetName').value = cName || '';
    document.getElementById('payReference').value = cPhone || '';
  });

  const form = document.getElementById('payForm');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const targetName = document.getElementById('payTargetName').value.trim();
    const ref = document.getElementById('payReference').value.trim();
    const amount = Number(document.getElementById('payAmount').value);
    const errEl = document.getElementById('payError');

    errEl.classList.add('hidden');

    if (targetName.length < 2 || ref.length < 2) {
      errEl.textContent = 'Completa el nombre del comercio/contacto y la referencia ficticia.';
      errEl.classList.remove('hidden');
      return;
    }
    if (!amount || amount < 100) {
      errEl.textContent = 'Ingresa un valor ficticio válido (mínimo $ 100).';
      errEl.classList.remove('hidden');
      return;
    }
    if (amount > appState.balance) {
      errEl.textContent = 'Saldo ficticio insuficiente para realizar este pago.';
      errEl.classList.remove('hidden');
      return;
    }

    openModal(
      'Confirmar pago simulado',
      `
        <div class="receipt-watermark">PAGO EN COMERCIO / QR FICTICIO</div>
        <div class="receipt-row"><span>Destino:</span><strong>${targetName}</strong></div>
        <div class="receipt-row"><span>Referencia:</span><strong>${ref}</strong></div>
        <div class="receipt-row"><span>Valor a pagar:</span><strong>$ ${formatCOP(amount)}</strong></div>
      `,
      `
        <button type="button" class="btn-secondary" onclick="closeModal()">Cancelar</button>
        <button type="button" class="btn-primary" id="btnConfirmPay">Pagar ahora</button>
      `
    );

    document.getElementById('btnConfirmPay').addEventListener('click', () => {
      closeModal();
      runWithLoader('Procesando pago ficticio...', () => {
        appState.balance -= amount;
        const tx = recordTransaction({
          type: 'expense',
          category: 'Pago QR / Comercio',
          title: `Pago a ${targetName}`,
          counterparty: targetName,
          note: `Ref: ${ref}`,
          amount
        });
        form.reset();
        showToast('Pago ficticio aprobado', `Pagaste $ ${formatCOP(amount)} a ${targetName}.`, '🧾');
        showReceiptModal(tx);
        navigateTo('home');
      });
    });
  });
}

// ============================================================================
// MÓDULO: BOLSILLOS DE AHORRO
// ============================================================================
function renderPockets() {
  const container = document.getElementById('pocketsContainer');
  if (!container) return;

  if (!appState.pockets.length) {
    container.innerHTML = `
      <div class="empty-state">
        <p>No tienes bolsillos creados aún.</p>
        <p class="muted-small">Crea un bolsillo ficticio para separar dinero de tu saldo principal.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = appState.pockets.map(p => {
    const pct = p.goal > 0 ? Math.min(100, Math.round((p.saved / p.goal) * 100)) : 100;
    return `
      <div class="pocket-card">
        <div class="pocket-top">
          <div>
            <strong>${p.name}</strong>
            <div class="muted-small">Meta: $ ${formatCOP(p.goal)} (${pct}%)</div>
          </div>
          <strong style="color: var(--nequi-magenta);">$ ${formatCOP(p.saved)}</strong>
        </div>
        <div class="pocket-progress-bar">
          <div class="pocket-progress-fill" style="width: ${pct}%"></div>
        </div>
        <div class="pocket-actions">
          <button type="button" class="btn-primary" onclick="openPocketMoveModal('${p.id}', 'deposit')">+ Meter plata</button>
          <button type="button" class="btn-outline" onclick="openPocketMoveModal('${p.id}', 'withdraw')">- Sacar plata</button>
          <button type="button" class="btn-danger" style="flex:0.4" onclick="deletePocket('${p.id}')" title="Eliminar bolsillo">🗑️</button>
        </div>
      </div>
    `;
  }).join('');
}

function openNewPocketModal() {
  openModal(
    'Crear bolsillo ficticio',
    `
      <div class="form-group">
        <label>Nombre del bolsillo</label>
        <input type="text" id="pocketNameInput" placeholder="Ej: Regalo cumpleaños" />
      </div>
      <div class="form-group">
        <label>Meta de ahorro ficticia (COP)</label>
        <input type="number" id="pocketGoalInput" min="1000" step="1000" placeholder="Ej: 300000" />
      </div>
      <p id="pocketCreateErr" class="error-text hidden"></p>
    `,
    `
      <button type="button" class="btn-secondary" onclick="closeModal()">Cancelar</button>
      <button type="button" class="btn-primary" id="btnCreatePocketConfirm">Crear bolsillo</button>
    `
  );

  document.getElementById('btnCreatePocketConfirm').addEventListener('click', () => {
    const name = document.getElementById('pocketNameInput').value.trim();
    const goal = Number(document.getElementById('pocketGoalInput').value);
    const err = document.getElementById('pocketCreateErr');

    if (name.length < 2 || !goal || goal < 1000) {
      err.textContent = 'Ingresa un nombre válido y una meta mínima de $ 1.000.';
      err.classList.remove('hidden');
      return;
    }

    appState.pockets.push({
      id: generateRefCode('PKT'),
      name,
      goal,
      saved: 0
    });
    saveState();
    refreshAllUI();
    closeModal();
    showToast('Bolsillo creado', `"${name}" listo para ahorrar dinero ficticio.`, '👛');
  });
}

window.openPocketMoveModal = function(pocketId, action) {
  const pocket = appState.pockets.find(p => p.id === pocketId);
  if (!pocket) return;

  const isDeposit = action === 'deposit';
  const maxAllowed = isDeposit ? appState.balance : pocket.saved;

  openModal(
    isDeposit ? `Meter plata a "${pocket.name}"` : `Sacar plata de "${pocket.name}"`,
    `
      <div class="info-pill-box">
        <span>${isDeposit ? 'Disponible principal:' : 'Saldo en bolsillo:'}</span>
        <strong>$ ${formatCOP(maxAllowed)}</strong>
      </div>
      <div class="form-group">
        <label>Valor a transferir (COP)</label>
        <input type="number" id="pocketMoveAmount" min="100" step="100" placeholder="Ej: 20000" />
      </div>
      <p id="pocketMoveErr" class="error-text hidden"></p>
    `,
    `
      <button type="button" class="btn-secondary" onclick="closeModal()">Cancelar</button>
      <button type="button" class="btn-primary" id="btnConfirmPocketMove">Confirmar</button>
    `
  );

  document.getElementById('btnConfirmPocketMove').addEventListener('click', () => {
    const amount = Number(document.getElementById('pocketMoveAmount').value);
    const err = document.getElementById('pocketMoveErr');

    if (!amount || amount < 100) {
      err.textContent = 'Ingresa un monto mínimo de $ 100.';
      err.classList.remove('hidden');
      return;
    }
    if (amount > maxAllowed) {
      err.textContent = 'El monto supera el saldo disponible para esta transferencia.';
      err.classList.remove('hidden');
      return;
    }

    if (isDeposit) {
      appState.balance -= amount;
      pocket.saved += amount;
      recordTransaction({
        type: 'pocket',
        category: 'Bolsillos',
        title: `Ahorro en ${pocket.name}`,
        counterparty: `Bolsillo: ${pocket.name}`,
        note: 'Transferencia de disponible a bolsillo',
        amount
      });
      showToast('Ahorro agregado', `Pasaste $ ${formatCOP(amount)} a ${pocket.name}.`, '👛');
    } else {
      pocket.saved -= amount;
      appState.balance += amount;
      recordTransaction({
        type: 'income',
        category: 'Bolsillos',
        title: `Retiro de bolsillo ${pocket.name}`,
        counterparty: `Bolsillo: ${pocket.name}`,
        note: 'Devolución de bolsillo a disponible',
        amount
      });
      showToast('Plata devuelta al disponible', `$ ${formatCOP(amount)} regresaron a tu saldo.`, '💸');
    }

    closeModal();
  });
};

window.deletePocket = function(pocketId) {
  const idx = appState.pockets.findIndex(p => p.id === pocketId);
  if (idx === -1) return;
  const pocket = appState.pockets[idx];

  if (pocket.saved > 0) {
    appState.balance += pocket.saved;
    recordTransaction({
      type: 'income',
      category: 'Cierre de bolsillo',
      title: `Cierre bolsillo ${pocket.name}`,
      counterparty: pocket.name,
      note: 'Saldo devuelto al eliminar bolsillo',
      amount: pocket.saved
    });
  }

  appState.pockets.splice(idx, 1);
  saveState();
  refreshAllUI();
  showToast('Bolsillo eliminado', `Se cerró "${pocket.name}".`);
};

// ============================================================================
// MÓDULO: SERVICIOS PÚBLICOS Y OTROS
// ============================================================================
function initServicesModule() {
  const defaultCompanies = {
    'Agua': 'Acueducto Metropolitano Sim',
    'Energía': 'Energía Central Demo S.A.',
    'Gas': 'Gas Natural Virtual',
    'Internet': 'Fibra Óptica SimNet',
    'Telefonía': 'Telecomunicaciones Demo',
    'Televisión': 'TV Cable Simulado',
    'Otros servicios': 'Administración / Otros Sim'
  };

  document.querySelectorAll('.service-card-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.service-card-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const srv = btn.dataset.service;
      document.getElementById('serviceCategoryInput').value = srv;
      document.getElementById('selectedServiceTitle').textContent = `Pagar servicio de ${srv} (Simulado)`;
      document.getElementById('serviceCompany').value = defaultCompanies[srv] || 'Empresa Simulada';
    });
  });

  const form = document.getElementById('servicePayForm');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const category = document.getElementById('serviceCategoryInput').value;
    const company = document.getElementById('serviceCompany').value.trim();
    const ref = document.getElementById('serviceRef').value.trim();
    const amount = Number(document.getElementById('serviceAmount').value);
    const errEl = document.getElementById('serviceError');

    errEl.classList.add('hidden');

    if (company.length < 2 || ref.length < 3) {
      errEl.textContent = 'Ingresa la empresa y referencia ficticia del servicio.';
      errEl.classList.remove('hidden');
      return;
    }
    if (!amount || amount < 1000) {
      errEl.textContent = 'Ingresa un valor ficticio válido (mínimo $ 1.000).';
      errEl.classList.remove('hidden');
      return;
    }
    if (amount > appState.balance) {
      errEl.textContent = 'Saldo ficticio insuficiente para pagar esta factura.';
      errEl.classList.remove('hidden');
      return;
    }

    openModal(
      `Confirmar pago de ${category}`,
      `
        <div class="receipt-watermark">PAGO DE SERVICIO SIMULADO</div>
        <div class="receipt-row"><span>Servicio:</span><strong>${category}</strong></div>
        <div class="receipt-row"><span>Empresa:</span><strong>${company}</strong></div>
        <div class="receipt-row"><span>Referencia:</span><strong>${ref}</strong></div>
        <div class="receipt-row"><span>Valor factura:</span><strong>$ ${formatCOP(amount)}</strong></div>
      `,
      `
        <button type="button" class="btn-secondary" onclick="closeModal()">Cancelar</button>
        <button type="button" class="btn-primary" id="btnConfirmService">Pagar factura</button>
      `
    );

    document.getElementById('btnConfirmService').addEventListener('click', () => {
      closeModal();
      runWithLoader(`Pagando servicio de ${category}...`, () => {
        appState.balance -= amount;
        const tx = recordTransaction({
          type: 'expense',
          category: `Servicio: ${category}`,
          title: `${category} - ${company}`,
          counterparty: company,
          note: `Contrato/Ref: ${ref}`,
          amount
        });
        document.getElementById('serviceRef').value = '';
        document.getElementById('serviceAmount').value = '';
        showToast('Servicio pagado', `Factura de ${category} por $ ${formatCOP(amount)} pagada.`, '💡');
        showReceiptModal(tx);
        navigateTo('home');
      });
    });
  });
}

// ============================================================================
// MÓDULO: HISTORIAL DE MOVIMIENTOS Y COMPROBANTES
// ============================================================================
function buildTxHTML(tx) {
  const sign = tx.type === 'income' ? '+' : '-';
  const icon = tx.type === 'income' ? '↓' : tx.type === 'pocket' ? '👛' : '↑';
  return `
    <div class="tx-item" onclick="showReceiptModalById('${tx.id}')">
      <div class="tx-left">
        <div class="tx-badge ${tx.type}">${icon}</div>
        <div class="tx-info">
          <strong>${tx.title}</strong>
          <small>${tx.date} • ${tx.time} • ${tx.category}</small>
        </div>
      </div>
      <div class="tx-right">
        <span class="tx-amount ${tx.type}">${sign} $ ${formatCOP(tx.amount)}</span>
        <span class="tx-post-bal">Saldo: $ ${formatCOP(tx.postBalance)}</span>
      </div>
    </div>
  `;
}

function renderRecentTransactions() {
  const list = document.getElementById('recentTransactionsList');
  if (!list) return;
  const recent = appState.transactions.slice(0, 5);
  if (!recent.length) {
    list.innerHTML = `<div class="empty-state">No hay movimientos ficticios registrados.</div>`;
    return;
  }
  list.innerHTML = recent.map(buildTxHTML).join('');
}

function renderAllTransactions() {
  const list = document.getElementById('allTransactionsList');
  if (!list) return;

  const query = (document.getElementById('movSearchInput')?.value || '').toLowerCase().trim();
  const typeFilter = document.getElementById('movTypeFilter')?.value || 'all';
  const dateFilter = document.getElementById('movDateFilter')?.value || '';

  const filtered = appState.transactions.filter(tx => {
    const matchesType = typeFilter === 'all' || tx.type === typeFilter;
    const matchesDate = !dateFilter || tx.date === dateFilter;
    const matchesQuery =
      !query ||
      tx.title.toLowerCase().includes(query) ||
      tx.counterparty.toLowerCase().includes(query) ||
      tx.id.toLowerCase().includes(query) ||
      (tx.note && tx.note.toLowerCase().includes(query));
    return matchesType && matchesDate && matchesQuery;
  });

  if (!filtered.length) {
    list.innerHTML = `<div class="empty-state">No se encontraron movimientos con los filtros seleccionados.</div>`;
    return;
  }

  list.innerHTML = filtered.map(buildTxHTML).join('');
}

window.showReceiptModalById = function(txId) {
  const tx = appState.transactions.find(t => t.id === txId);
  if (tx) showReceiptModal(tx);
};

function showReceiptModal(tx) {
  const sign = tx.type === 'income' ? '+' : '-';
  openModal(
    'Comprobante de simulación',
    `
      <div class="receipt-box" id="printableReceipt">
        <div class="receipt-watermark">DOCUMENTO DE SIMULACIÓN - NO VÁLIDO COMO SOPORTE BANCARIO REAL</div>
        <div class="receipt-check">✓</div>
        <h4 style="text-align:center; margin-bottom:10px;">${tx.title}</h4>
        <div class="receipt-row"><span>Referencia simulada:</span><strong>${tx.id}</strong></div>
        <div class="receipt-row"><span>Estado:</span><strong>${tx.status}</strong></div>
        <div class="receipt-row"><span>Fecha y hora:</span><strong>${tx.date} ${tx.time}</strong></div>
        <div class="receipt-row"><span>Tipo operación:</span><strong>${tx.category}</strong></div>
        <div class="receipt-row"><span>Contacto / Comercio:</span><strong>${tx.counterparty}</strong></div>
        ${tx.phone ? `<div class="receipt-row"><span>Celular ficticio:</span><strong>${formatPhone(tx.phone)}</strong></div>` : ''}
        <div class="receipt-row"><span>Detalle / Nota:</span><strong>${tx.note || 'N/A'}</strong></div>
        <div class="receipt-row"><span>Valor operación:</span><strong>${sign} $ ${formatCOP(tx.amount)}</strong></div>
        <div class="receipt-row"><span>Saldo posterior:</span><strong>$ ${formatCOP(tx.postBalance)}</strong></div>
      </div>
    `,
    `
      <button type="button" class="btn-outline" id="btnDownloadReceiptTxt">📥 Descargar comprobante</button>
      <button type="button" class="btn-secondary" id="btnRepeatTx">🔁 Repetir</button>
      <button type="button" class="btn-primary" onclick="closeModal()">Listo</button>
    `
  );

  document.getElementById('btnDownloadReceiptTxt').addEventListener('click', () => {
    downloadReceiptFile(tx);
  });

  document.getElementById('btnRepeatTx').addEventListener('click', () => {
    closeModal();
    if (tx.phone) {
      document.getElementById('sendPhone').value = tx.phone;
      document.getElementById('sendRecipient').value = tx.counterparty;
      document.getElementById('sendAmount').value = tx.amount;
      navigateTo('send');
    } else {
      navigateTo('pay');
      document.getElementById('payTargetName').value = tx.counterparty;
      document.getElementById('payAmount').value = tx.amount;
    }
  });
}

function downloadReceiptFile(tx) {
  const content = [
    '====================================================',
    '  SIMULADOR BILLETERA DIGITAL - COMPROBANTE FICTICIO',
    '  ESTE DOCUMENTO NO TIENE VALIDEZ BANCARIA REAL',
    '====================================================',
    `Referencia: ${tx.id}`,
    `Estado: ${tx.status}`,
    `Fecha y Hora: ${tx.date} ${tx.time}`,
    `Operación: ${tx.title}`,
    `Categoría: ${tx.category}`,
    `Destino / Origen: ${tx.counterparty}`,
    `Nota: ${tx.note || 'Sin nota'}`,
    `Monto Ficticio: $ ${formatCOP(tx.amount)} COP`,
    `Saldo Posterior Ficticio: $ ${formatCOP(tx.postBalance)} COP`,
    '===================================================='
  ].join('\n');

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Comprobante_Simulacion_${tx.id}.txt`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('Comprobante descargado', `Archivo ${tx.id}.txt generado.`, '📥');
}

function exportHistoryCSV() {
  const headers = ['Referencia', 'Fecha', 'Hora', 'Tipo', 'Categoria', 'Titulo', 'Contraparte', 'Monto_Ficticio', 'Saldo_Posterior', 'Estado'];
  const rows = appState.transactions.map(tx => [
    tx.id,
    tx.date,
    tx.time,
    tx.type,
    `"${tx.category}"`,
    `"${tx.title}"`,
    `"${tx.counterparty}"`,
    tx.amount,
    tx.postBalance,
    `"${tx.status}"`
  ].join(','));

  const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'historial_simulador_ficticio.csv';
  a.click();
  URL.revokeObjectURL(url);
  showToast('Historial CSV exportado', 'Se descargó tu historial ficticio.', '📊');
}

// ============================================================================
// PERFIL, AJUSTES Y REINICIO DE SIMULACIÓN
// ============================================================================
function syncProfileForm() {
  document.getElementById('profileNameInput').value = appState.user.name;
  document.getElementById('profilePhoneInput').value = appState.user.phone;
  document.getElementById('profileInitBalance').value = appState.user.initialBalance;
  document.getElementById('darkModeToggle').checked = Boolean(appState.darkMode);
  document.getElementById('privacyHideToggle').checked = Boolean(appState.hideBalance);
  document.getElementById('notifPrefToggle').checked = Boolean(appState.notificationsEnabled);
}

function initProfileModule() {
  document.getElementById('profileForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const newName = document.getElementById('profileNameInput').value.trim();
    const newPhone = document.getElementById('profilePhoneInput').value.replace(/\D/g, '');
    const newInitBal = Number(document.getElementById('profileInitBalance').value);

    if (newName.length < 2 || newPhone.length !== 10 || newInitBal < 0) {
      showToast('Datos inválidos', 'Verifica nombre, celular de 10 dígitos y saldo inicial.', '⚠️');
      return;
    }

    appState.user.name = newName;
    appState.user.phone = newPhone;
    appState.user.initialBalance = newInitBal;
    saveState();
    refreshAllUI();
    showToast('Perfil actualizado', 'Se guardaron tus datos ficticios.');
  });

  document.getElementById('pinChangeForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const newPin = document.getElementById('newPinInput').value.trim();
    if (!/^\d{4}$/.test(newPin)) {
      showToast('PIN inválido', 'El PIN ficticio debe tener exactamente 4 dígitos.', '⚠️');
      return;
    }
    appState.user.pin = newPin;
    saveState();
    document.getElementById('newPinInput').value = '';
    showToast('PIN ficticio actualizado', 'Usa el nuevo PIN en tu próximo ingreso.', '🔒');
  });

  document.getElementById('darkModeToggle').addEventListener('change', (e) => {
    appState.darkMode = e.target.checked;
    saveState();
    refreshAllUI();
  });

  document.getElementById('privacyHideToggle').addEventListener('change', (e) => {
    appState.hideBalance = e.target.checked;
    saveState();
    refreshAllUI();
  });

  document.getElementById('notifPrefToggle').addEventListener('change', (e) => {
    appState.notificationsEnabled = e.target.checked;
    saveState();
  });

  document.getElementById('btnShowHelpModal').addEventListener('click', () => {
    openModal(
      'Acerca de este Simulador',
      `
        <p><strong>SimuWallet</strong> es una simulación interactiva inspirada en billeteras digitales móviles.</p>
        <ul style="margin-left:18px; display:flex; flex-direction:column; gap:6px;">
          <li>Todo el dinero, saldos, QR y comprobantes son <strong>100% ficticios</strong>.</li>
          <li>Los datos se guardan localmente en tu navegador mediante <code>localStorage</code>.</li>
          <li>Puedes reiniciar el saldo o borrar todos los datos en cualquier momento.</li>
        </ul>
      `,
      `<button type="button" class="btn-primary" onclick="closeModal()">Entendido</button>`
    );
  });

  document.getElementById('btnDownloadCsvProfile').addEventListener('click', exportHistoryCSV);

  document.getElementById('btnResetDefaults').addEventListener('click', () => {
    const customInit = appState.user.initialBalance;
    const customName = appState.user.name;
    const customPhone = appState.user.phone;
    const customPin = appState.user.pin;

    appState = getDefaultState();
    appState.user.name = customName;
    appState.user.phone = customPhone;
    appState.user.pin = customPin;
    appState.user.initialBalance = customInit;
    appState.balance = customInit;
    appState.transactions[0].amount = customInit;
    appState.transactions[0].postBalance = customInit;

    saveState();
    refreshAllUI();
    showToast('Simulación reiniciada', `Saldo restaurado a $ ${formatCOP(customInit)}.`, '🔄');
  });

  document.getElementById('btnEraseAllData').addEventListener('click', () => {
    localStorage.removeItem(STORAGE_KEY);
    appState = getDefaultState();
    saveState();
    refreshAllUI();
    showToast('Datos borrados', 'Se restableció toda la simulación de fábrica.', '🗑️');
  });

  document.getElementById('btnLogout').addEventListener('click', () => {
    document.getElementById('mainAppContainer').classList.add('hidden');
    document.getElementById('welcomeScreen').classList.remove('hidden');
    document.getElementById('welcomeScreen').classList.add('active');
    pinBuffer = '';
    renderPinDots();
  });
}

// ============================================================================
// UTILIDADES DE MODALES Y EVENTOS GENERALES
// ============================================================================
function openModal(title, bodyHTML, footerHTML = '') {
  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalBody').innerHTML = bodyHTML;
  document.getElementById('modalFooter').innerHTML = footerHTML;
  document.getElementById('appModal').classList.remove('hidden');
}

window.closeModal = function() {
  document.getElementById('appModal').classList.add('hidden');
};

function initGlobalListeners() {
  // Navegación delegada por atributo data-nav
  document.querySelectorAll('[data-nav]').forEach(el => {
    el.addEventListener('click', () => {
      navigateTo(el.dataset.nav);
    });
  });

  // Mostrar / ocultar saldo
  document.getElementById('btnToggleBalance').addEventListener('click', () => {
    appState.hideBalance = !appState.hideBalance;
    saveState();
    refreshAllUI();
  });

  // Chips de montos rápidos
  document.querySelectorAll('.chip-amount').forEach(chip => {
    chip.addEventListener('click', () => {
      const targetInput = document.getElementById(chip.dataset.target);
      if (targetInput) targetInput.value = chip.dataset.val;
    });
  });

  // Modal cerrar
  document.getElementById('btnCloseModal').addEventListener('click', closeModal);
  document.getElementById('appModal').addEventListener('click', (e) => {
    if (e.target.id === 'appModal') closeModal();
  });

  // Botón agregar favorito
  document.getElementById('btnAddFavoriteModal').addEventListener('click', openAddFavoriteModal);

  // Botón nuevo bolsillo
  document.getElementById('btnOpenNewPocket').addEventListener('click', openNewPocketModal);

  // Exportar CSV desde movimientos
  document.getElementById('btnExportCsvTop').addEventListener('click', exportHistoryCSV);

  // Filtros en movimientos
  document.getElementById('movSearchInput').addEventListener('input', renderAllTransactions);
  document.getElementById('movTypeFilter').addEventListener('change', renderAllTransactions);
  document.getElementById('movDateFilter').addEventListener('change', renderAllTransactions);
  document.getElementById('btnClearFilters').addEventListener('click', () => {
    document.getElementById('movSearchInput').value = '';
    document.getElementById('movTypeFilter').value = 'all';
    document.getElementById('movDateFilter').value = '';
    renderAllTransactions();
  });

  // Panel de notificaciones internas
  document.getElementById('btnNotificationsPanel').addEventListener('click', () => {
    const itemsHTML = appState.notificationsLog.length
      ? appState.notificationsLog.map(n => `
          <div class="receipt-row" style="flex-direction:column; gap:2px;">
            <div style="display:flex; justify-content:space-between;">
              <strong>${n.title}</strong>
              <small>${n.time}</small>
            </div>
            <span>${n.text}</span>
          </div>
        `).join('')
      : '<p class="muted-small">Sin notificaciones recientes.</p>';

    openModal(
      'Notificaciones internas',
      itemsHTML,
      `<button type="button" class="btn-primary" onclick="closeModal()">Cerrar</button>`
    );
  });

  // Menú contextual de tres puntos
  const ctxBtn = document.getElementById('btnContextMenu');
  const ctxMenu = document.getElementById('contextMenuDropdown');
  ctxBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    ctxMenu.classList.toggle('hidden');
  });

  document.addEventListener('click', () => {
    ctxMenu.classList.add('hidden');
  });

  ctxMenu.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => {
      const act = btn.dataset.action;
      ctxMenu.classList.add('hidden');
      if (act === 'export-csv') exportHistoryCSV();
      if (act === 'toggle-dark') {
        appState.darkMode = !appState.darkMode;
        saveState();
        refreshAllUI();
      }
      if (act === 'config-balance') navigateTo('profile');
      if (act === 'reset-sim') document.getElementById('btnResetDefaults').click();
    });
  });
}

// ============================================================================
// INICIALIZACIÓN AL CARGAR EL DOM
// ============================================================================
document.addEventListener('DOMContentLoaded', () => {
  startSimulatedClock();
  initWelcomeScreen();
  initGlobalListeners();
  initSendModule();
  initReceiveModule();
  initWithdrawModule();
  initTopupModule();
  initPayModule();
  initServicesModule();
  initProfileModule();
  refreshAllUI();
});
