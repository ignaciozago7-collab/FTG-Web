    // --- UTILIDAD DE RENDIMIENTO: DEBOUNCE ---
    function debounce(fn, delay = 150) {
      let timer = null;
      return function(...args) {
        if (timer) clearTimeout(timer);
        timer = setTimeout(() => fn.apply(this, args), delay);
      };
    }
    
    // --- UX GLOBAL ---
    window.alert = function(msg) {
      const txt = String(msg ?? '');
      const low = txt.toLowerCase();
      const isError = ['error', 'por favor', 'inválido', 'invalido', 'atención', 'atencion', 'restringido', 'ingresá', 'ingresa', 'selecciona', 'no puede', 'no se pudo', 'falta', 'vacío', 'vacio', '⚠️', '❌'].some(k => low.includes(k));
      mostrarToast(txt, isError ? 'error' : 'success');
    };

    function mostrarToast(mensaje, tipo = 'success') {
      let container = document.getElementById('toast-container');
      if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        container.style.cssText = 'position: fixed; bottom: 20px; right: 20px; z-index: 9999; display: flex; flex-direction: column; gap: 10px; max-width: min(420px, calc(100vw - 24px));';
        if(document.body) document.body.appendChild(container); else document.documentElement.appendChild(container);
      }

      const toast = document.createElement('div');
      const bg = tipo === 'success' ? '#1e4620' : '#7f1d1d';
      const borderCol = tipo === 'success' ? 'rgba(149, 255, 83, 0.45)' : 'rgba(255, 83, 83, 0.5)';
      const icon = tipo === 'success' ? '✅' : '⚠️';
      const msgHtml = String(mensaje ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/\n/g, '<br>');
      toast.style.cssText = `background: ${bg}; border: 1px solid ${borderCol}; color: white; padding: 12px 18px; border-radius: 10px; box-shadow: 0 6px 18px rgba(0,0,0,0.45); font-size: 0.92rem; font-weight: 500; line-height: 1.35; display: flex; align-items: flex-start; gap: 10px; opacity: 0; transform: translateY(20px); transition: all 0.25s ease;`;
      toast.innerHTML = `<span style="flex-shrink: 0;">${icon}</span> <span>${msgHtml}</span>`;
      
      container.appendChild(toast);
      
      setTimeout(() => { toast.style.opacity = '1'; toast.style.transform = 'translateY(0)'; }, 10);
      const duracion = tipo === 'error' ? 4500 : 3500;
      setTimeout(() => { toast.style.opacity = '0'; toast.style.transform = 'translateY(20px)'; setTimeout(() => toast.remove(), 300); }, duracion);
    }

    async function cerrarSesionConConfirmacion() {
      if (await confirmAsync('¿Cerrar sesión?')) cerrarSesion();
    }

    function aplicarTemaGuardado() {
      try {
        const tema = localStorage.getItem('ftg_theme') || 'dark';
        const esClaro = (tema === 'light');
        if (document.body) document.body.classList.toggle('light-mode', esClaro);
        const btnDesk = document.getElementById('btnTemaSidebar');
        if (btnDesk) btnDesk.innerText = esClaro ? '🌙 Modo Oscuro' : '☀️ Modo Claro';
        const icoMob = document.getElementById('icoTemaMobile');
        const lblMob = document.getElementById('lblTemaMobile');
        if (icoMob) icoMob.innerText = esClaro ? '🌙' : '☀️';
        if (lblMob) lblMob.innerText = esClaro ? 'Oscuro' : 'Claro';
      } catch (e) {}
    }

    function toggleTemaClaroOscuro() {
      const esClaroAhora = document.body.classList.toggle('light-mode');
      try { localStorage.setItem('ftg_theme', esClaroAhora ? 'light' : 'dark'); } catch (e) {}
      aplicarTemaGuardado();
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', aplicarTemaGuardado);
    } else {
      aplicarTemaGuardado();
    }

    window.confirmAsync = function(mensaje) {
      return new Promise((resolve) => {
        const overlay = document.createElement('div');
        overlay.className = 'modal-overlay';
        overlay.style.display = 'flex';
        overlay.style.zIndex = '10000';
        
        const box = document.createElement('div');
        box.className = 'modal-content';
        box.style.maxWidth = '350px';
        box.style.textAlign = 'center';
        
        const title = document.createElement('h3');
        title.innerText = 'Confirmar';
        title.style.marginBottom = '15px';
        
        const text = document.createElement('p');
        text.innerText = mensaje;
        text.style.color = 'var(--text-dim)';
        text.style.marginBottom = '20px';
        
        const btnRow = document.createElement('div');
        btnRow.style.display = 'flex';
        btnRow.style.gap = '10px';
        
        const btnCancel = document.createElement('button');
        btnCancel.className = 'btn btn-outline';
        btnCancel.style.flex = '1';
        btnCancel.innerText = 'Cancelar';
        btnCancel.onclick = () => { overlay.remove(); resolve(false); };
        
        const btnOk = document.createElement('button');
        btnOk.className = 'btn';
        if (mensaje.toLowerCase().includes('eliminar') || mensaje.toLowerCase().includes('quitar') || mensaje.toLowerCase().includes('borrar') || mensaje.toLowerCase().includes('desactivar')) {
             btnOk.classList.add('btn-danger');
        }
        btnOk.style.flex = '1';
        btnOk.innerText = 'Aceptar';
        btnOk.onclick = () => { overlay.remove(); resolve(true); };
        
        btnRow.appendChild(btnCancel);
        btnRow.appendChild(btnOk);
        box.appendChild(title);
        box.appendChild(text);
        box.appendChild(btnRow);
        overlay.appendChild(box);
        document.body.appendChild(overlay);
      });
    };

    window.promptAsync = function(mensaje, placeholder = '') {
      return new Promise((resolve) => {
        const overlay = document.createElement('div');
        overlay.className = 'modal-overlay';
        overlay.style.display = 'flex';
        overlay.style.zIndex = '10000';
        
        const box = document.createElement('div');
        box.className = 'modal-content';
        box.style.maxWidth = '350px';
        box.style.textAlign = 'center';
        
        const title = document.createElement('h3');
        title.innerText = 'Ingresar Dato';
        title.style.marginBottom = '10px';
        
        const text = document.createElement('p');
        text.innerText = mensaje;
        text.style.color = 'var(--text-dim)';
        text.style.marginBottom = '15px';
        
        const input = document.createElement('input');
        input.type = 'text';
        input.placeholder = placeholder;
        input.style.width = '100%';
        input.style.marginBottom = '15px';
        input.style.boxSizing = 'border-box';
        
        const btnRow = document.createElement('div');
        btnRow.style.display = 'flex';
        btnRow.style.gap = '10px';
        
        const btnCancel = document.createElement('button');
        btnCancel.className = 'btn btn-outline';
        btnCancel.style.flex = '1';
        btnCancel.innerText = 'Cancelar';
        btnCancel.onclick = () => { overlay.remove(); resolve(null); };
        
        const btnOk = document.createElement('button');
        btnOk.className = 'btn';
        btnOk.style.flex = '1';
        btnOk.innerText = 'Aceptar';
        btnOk.onclick = () => { overlay.remove(); resolve(input.value); };
        
        btnRow.appendChild(btnCancel);
        btnRow.appendChild(btnOk);
        box.appendChild(title);
        box.appendChild(text);
        box.appendChild(input);
        box.appendChild(btnRow);
        overlay.appendChild(box);
        document.body.appendChild(overlay);
        
        setTimeout(() => input.focus(), 100);
      });
    };
    // --- FIN UX GLOBAL ---

    const SUPABASE_URL = 'https://ltoiylrqpbplfiuhvfbi.supabase.co';
    const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx0b2l5bHJxcGJwbGZpdWh2ZmJpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODkzODE4MTQsImV4cCI6MjEwNDk1NzgxNH0.hMNtR9jD4hHb4EYDnjyq7NSMa7VBCp24j_0fH0zS4d4';
    const _supabase = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

    let alumnosData = [];
    const _cacheNormTexto = new Map();
    let _cacheResolverNombre = new Map();

    let limiteAlumnos = 50;
    let limiteLibroDiario = 50;
    let alumnosFiltradosCache = [];

    let asistenciasMesData = [];
    let feriadosData = {};
    let staffData = [];
    let planesData = [];
      let chartIngresosInstance = null;
      let chartEgresosInstance = null;
      let chartComparativoInstance = null;
    let liquidacionesData = [];
    let cajaData = [];

    // ESTRUCTURA DE DATOS LOCALES PARA EL CRONOGRAMA DINÁMICO
    let cronogramaData = {
      dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"],
      horas: ["08:00", "08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00", "17:30", "18:00", "18:30", "19:00", "19:30"],
      turnos: {},
      clasesMap: {},
      avisos: [
        { id: 1, texto: "Recuerda cobrar cuotas del 1 al 10.", fecha: "Hoy" }
      ]
    };

    // Funciones debounced para entradas de búsqueda en tiempo real
    const filtrarAlumnosDebounced = debounce(() => filtrarAlumnos(), 140);
    const filtrarAsistenciasDebounced = debounce(() => filtrarAsistencias(), 140);
    const renderizarLibroDiarioDebounced = debounce(() => renderizarLibroDiario(), 140);
    const filtrarPacientesNutriDebounced = debounce(() => filtrarPacientesNutri(), 140);
    const filtrarPlanesDebounced = debounce(() => filtrarPlanes(), 140);
    const buscarAlumnoEnGrillaDebounced = debounce(() => buscarAlumnoEnGrilla(), 140);
    const filtrarListaCronoDebounced = debounce(() => filtrarListaCrono(), 140);
    const filtrarListaMasivaAsistenciaDebounced = debounce(() => filtrarListaMasivaAsistencia(), 140);

    // REGISTRO DE SERVICE WORKER PARA PWA (APP MÓVIL)
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js')
          .then(reg => console.log('FTG App instalable lista en el dispositivo:', reg.scope))
          .catch(err => console.warn('PWA SW error:', err));
      });
    }

    document.addEventListener('DOMContentLoaded', async () => {

        // Auto-cargar mes actual de forma global y sincronicar todos los selectores
        const hoyGlobal = new Date();
        const strMesGlobal = `${hoyGlobal.getFullYear()}-${(hoyGlobal.getMonth() + 1).toString().padStart(2, '0')}`;
        
        const monthInputsIds = ['cierreMesFiltro', 'filtroMesLiq', 'filtroMesCaja', 'mesHorasFiltro'];
        
        monthInputsIds.forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                if (!el.value) el.value = localStorage.getItem('mesOperativo') || strMesGlobal;
                
                // Add sync listener
                el.addEventListener('change', function(e) {
                    const newVal = e.target.value;
                    if (newVal) localStorage.setItem('mesOperativo', newVal);
                    else localStorage.removeItem('mesOperativo');
                    monthInputsIds.forEach(otherId => {
                        const otherEl = document.getElementById(otherId);
                        if (otherEl && otherEl !== e.target && otherEl.value !== newVal) {
                            otherEl.value = newVal;
                            // Optionally dispatch 'change' to update the other component's data?
                            // For now just visually syncs it. Let's dispatch change so they reload their data too!
                            if (otherEl.offsetParent !== null) { 
                                // Only trigger refresh if the element is visible
                                otherEl.dispatchEvent(new Event('change'));
                            }
                        }
                    });
                });
            }
        });
        

      document.body.addEventListener('focusin', (e) => {
          if (e.target.tagName === 'INPUT' && (e.target.type === 'number' || e.target.type === 'text')) {
              e.target.select();
          }
      });
      document.addEventListener('keydown', (e) => {
          if (e.key === 'Escape') {
              document.querySelectorAll('.modal-overlay').forEach(m => m.style.display = 'none');
          }
      });
      document.addEventListener('click', (e) => {
          if (e.target.classList.contains('modal-overlay')) {
              e.target.style.display = 'none';
          }
      });

      // Uso de un split local simple
      const fechaLocal = new Date();
      fechaLocal.setMinutes(fechaLocal.getMinutes() - fechaLocal.getTimezoneOffset());
      const hoy = fechaLocal.toISOString().split('T')[0];
      const mesActual = localStorage.getItem('mesOperativo') || hoy.slice(0, 7);
      
      const elFechaAsistencia = document.getElementById('fechaAsistencia');
      if (elFechaAsistencia) elFechaAsistencia.value = hoy;

      const elFechaCaja = document.getElementById('cajaFecha');
      if (elFechaCaja) elFechaCaja.value = hoy;

      const elMesCaja = document.getElementById('filtroMesCaja');
      if (elMesCaja && !elMesCaja.value) elMesCaja.value = mesActual;

      const btnLogin = document.getElementById('btnLogin');
      if (btnLogin) btnLogin.addEventListener('click', iniciarSesion);

      const btnRegister = document.getElementById('btnRegister');
      if (btnRegister) btnRegister.addEventListener('click', registrarCuenta);

      const passInput = document.getElementById('loginPassword');
      if (passInput) {
        passInput.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') iniciarSesion();
        });
      }

      verificarSesionActiva();
    });

    async function cargarConfiguracionReservas() {
      if (!window.esSuperAdminGlobal) return;
      const { data: cfgData } = await _supabase.from('configuracion').select('*').eq('id', 1).maybeSingle();
      if (cfgData) {
        if (document.getElementById('reservaARS')) document.getElementById('reservaARS').value = cfgData.reserva_ars || 0;
        if (document.getElementById('reservaUSD')) document.getElementById('reservaUSD').value = cfgData.reserva_usd || 0;
      }
    }

    async function verificarSesionActiva() {
      try {
        const { data: { session } } = await _supabase.auth.getSession();
        if (session) {
          document.getElementById('loggedUserEmail').innerText = session.user.email;
          
          // Fast-path: si ya tenemos rol en caché local, activamos permisos sin demora
          const cachedRole = localStorage.getItem('ftg_user_role');
          if (cachedRole) {
            aplicarPermisos(cachedRole);
          }

          const { data: perfil } = await _supabase
            .from('profiles')
            .select('role')
            .eq('id', session.user.id)
            .maybeSingle();
          
          const rol = perfil ? perfil.role : (cachedRole || 'limited');
          localStorage.setItem('ftg_user_role', rol);
          aplicarPermisos(rol);
        } else {
          localStorage.removeItem('ftg_user_role');
          const splash = document.getElementById('loginSplash');
          const card = document.getElementById('loginCard');
          if (splash) splash.style.display = 'none';
          if (card) card.style.display = 'block';
          const loginSection = document.getElementById('loginSection');
          if (loginSection) {
            loginSection.style.opacity = '1';
            loginSection.style.display = 'flex';
          }
        }
      } catch (err) {
        console.error('Error al verificar sesión:', err);
        const splash = document.getElementById('loginSplash');
        const card = document.getElementById('loginCard');
        if (splash) splash.style.display = 'none';
        if (card) card.style.display = 'block';
        const loginSection = document.getElementById('loginSection');
        if (loginSection) {
          loginSection.style.opacity = '1';
          loginSection.style.display = 'flex';
        }
      }
    }

    async function cerrarSesion() {
      const { error } = await _supabase.auth.signOut();
      if (error) {
        alert('Error al cerrar sesión: ' + error.message);
      } else {
        localStorage.removeItem('ftg_user_role');
        const splash = document.getElementById('loginSplash');
        const card = document.getElementById('loginCard');
        if (splash) splash.style.display = 'none';
        if (card) card.style.display = 'block';
        const loginSection = document.getElementById('loginSection');
        if (loginSection) {
          loginSection.style.opacity = '1';
          loginSection.style.display = 'flex';
        }
        document.querySelector('aside').style.setProperty('display', 'none', 'important');
        document.querySelector('main').style.setProperty('display', 'none', 'important');
        document.getElementById('loginEmail').value = '';
        document.getElementById('loginPassword').value = '';
      }
    }

    async function registrarUsuarioEnPerfiles(authData) {
      if (!authData || !authData.user) return;

      const { error } = await _supabase
        .from('profiles')
        .insert([
            { 
                id: authData.user.id, 
                email: authData.user.email, 
                role: 'limited'
            }
        ]);

      if (error && error.code !== '23505') {
        console.error('Error al registrar perfil:', error.message);
      }
    }

    async function iniciarSesion() {
      const email = document.getElementById('loginEmail').value;
      const password = document.getElementById('loginPassword').value;

      if (!email || !password) {
        alert('Por favor complete correo y contraseña.');
        return;
      }

      const { data: authData, error: authError } = await _supabase.auth.signInWithPassword({ email, password });
      
      if (authError) {
        alert('Credenciales incorrectas: ' + authError.message);
        return;
      }

      await registrarUsuarioEnPerfiles(authData);

      document.getElementById('loggedUserEmail').innerText = authData.user.email;

      const { data: perfil, error: perfilError } = await _supabase
        .from('profiles')
        .select('role')
        .eq('id', authData.user.id)
        .maybeSingle();

      const rol = (!perfilError && perfil) ? perfil.role : 'limited';
      localStorage.setItem('ftg_user_role', rol);
      aplicarPermisos(rol);
    }

    async function registrarCuenta() {
      const email = document.getElementById('loginEmail').value;
      const password = document.getElementById('loginPassword').value;

      if (!email || !password) {
        alert('Por favor complete correo y contraseña.');
        return;
      }

      const { data: authData, error: authError } = await _supabase.auth.signUp({ email, password });
      
      if (authError) {
        alert('Error al registrarse: ' + authError.message);
        return;
      }

      await registrarUsuarioEnPerfiles(authData);

      alert('¡Cuenta creada con éxito! Ya puedes iniciar sesión.');
    }

    function aplicarPermisos(rol) {
      const loginSection = document.getElementById('loginSection');
      const aside = document.querySelector('aside');
      const main = document.querySelector('main');

      if (loginSection) {
        loginSection.style.opacity = '0';
        setTimeout(() => {
          loginSection.style.setProperty('display', 'none', 'important');
        }, 150);
      }
      if (aside) aside.style.setProperty('display', 'flex', 'important');
      if (main) main.style.setProperty('display', 'block', 'important');

      // Control de accesos por email
      const emailActual = (document.getElementById('loggedUserEmail')?.innerText || '').trim().toLowerCase();
        const esSuperAdmin = (emailActual === 'ignaciozago7@gmail.com' || emailActual === 'leandrovilliani7@gmail.com');
        const esNutri = (emailActual === 'luciaperruzzaaa@gmail.com' || emailActual === 'santiagoruizzavala@gmail.com');
        const esProfClases = PROFESIONALES_CLASES.some(p => p.email === emailActual);
        window.esSuperAdminGlobal = esSuperAdmin;
        window.esNutriGlobal = esNutri;
        window.esProfClasesGlobal = esProfClases;
        window.emailActualGlobal = emailActual;

        const btnCierre = document.querySelector('button[onclick*="cierreMensualSection"]');
        const btnStaff = document.querySelector('button[onclick*="staffSection"]');
        const btnNutri = document.getElementById('btnNavNutricion');
        const btnBackup = document.getElementById('btnBackupExcelCompleto');
        
        if (btnCierre) btnCierre.style.display = esSuperAdmin ? 'block' : 'none';
        if (btnStaff) btnStaff.style.display = esSuperAdmin ? 'block' : 'none';
        if (btnNutri) btnNutri.style.display = (esSuperAdmin || esNutri) ? 'block' : 'none';
        const btnClasesProf = document.getElementById('btnNavClasesProf');
        if (btnClasesProf) btnClasesProf.style.display = (esSuperAdmin || esProfClases) ? 'block' : 'none';
        if (btnBackup) btnBackup.style.display = esSuperAdmin ? 'block' : 'none';

        if (esNutri) {
            document.querySelectorAll('.nav-btn').forEach(b => {
                if(b.id !== 'btnNavNutricion' && !b.classList.contains('nav-salir-mobile') && !b.innerText.includes('Cerrar Ses')) {
                    b.style.display = 'none';
                }
            });
        }
        if (esProfClases && !esSuperAdmin) {
            document.querySelectorAll('.nav-btn').forEach(b => {
                if(b.id !== 'btnNavClasesProf' && !b.classList.contains('nav-salir-mobile') && !b.innerText.includes('Cerrar Ses')) {
                    b.style.display = 'none';
                }
            });
        }

      const seccionActiva = document.querySelector('.section-page.active');
      if (window.esNutriGlobal) {
            cambiarSeccion('nutricionSection', document.getElementById('btnNavNutricion'));
            document.getElementById('nutriContextInfo').innerText = '👤 Hola, ' + window.emailActualGlobal;
        } else if (esProfClases && !esSuperAdmin) {
            cambiarSeccion('clasesProfSection', document.getElementById('btnNavClasesProf'));
        } else if (!window.esSuperAdminGlobal && seccionActiva && (seccionActiva.id === 'cierreMensualSection' || seccionActiva.id === 'staffSection' || seccionActiva.id === 'nutricionSection' || seccionActiva.id === 'clasesProfSection')) {
            cambiarSeccion('alumnosSection', document.querySelector('button[onclick*="alumnosSection"]'));
        }

      window._lazyLoaded = window._lazyLoaded || {};

      const promesasInicio = [];
      if (esNutri && !esSuperAdmin) {
        window._lazyLoaded.nutri = true;
        promesasInicio.push(cargarDatosNutricion());
      } else if (esProfClases && !esSuperAdmin) {
        window._lazyLoaded.clasesProf = true;
        promesasInicio.push(cargarDatosClasesProf());
      } else {
        // Carga mínima esencial para pintar Clientes al instante (el resto se carga bajo demanda al abrir cada pestaña)
        promesasInicio.push(
          cargarStaff(),
          cargarDatosAlumnos(),
          cargarFeriados()
        );
      }

      Promise.allSettled(promesasInicio).then(() => {
        activarTiempoReal();
      }).catch(err => console.error("Error al inicializar datos:", err));
    }

    function activarTiempoReal() {
      if (window.realtimeSuscrito) return;
      window.realtimeSuscrito = true;
      
      const seccionActivaId = () => document.querySelector('.section-page.active')?.id || '';
      const rtCargarAlumnos = debounce(() => cargarDatosAlumnos(), 300);
      const rtCargarLibroDiario = debounce(() => {
        const s = seccionActivaId();
        if (window._lazyLoaded?.caja || s === 'libroDiarioSection' || s === 'cierreMensualSection') {
          cargarLibroDiario();
        }
      }, 300);
      const rtCargarAsistencias = debounce(() => {
        cargarAsistencias();
        if (window._lazyLoaded?.crono || seccionActivaId() === 'cronogramaSection') {
          cargarAsistenciasCrono(true);
        }
      }, 300);
      const rtCargarTurnos = debounce(() => {
        const s = seccionActivaId();
        if (window._lazyLoaded?.crono || s === 'cronogramaSection' || s === 'asistenciasSection') {
          cargarTurnosSupabase();
        }
      }, 300);
      const rtCargarNutricion = debounce(() => {
        if (window._lazyLoaded?.nutri || seccionActivaId() === 'nutricionSection') {
          cargarDatosNutricion();
        }
      }, 300);

      _supabase.channel('schema-db-changes')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'alumnos' }, () => rtCargarAlumnos())
        .on('postgres_changes', { event: '*', schema: 'public', table: 'caja_diaria' }, () => rtCargarLibroDiario())
        .on('postgres_changes', { event: '*', schema: 'public', table: 'asistencias' }, () => rtCargarAsistencias())
        .on('postgres_changes', { event: '*', schema: 'public', table: 'clases' }, () => rtCargarTurnos())
        .on('postgres_changes', { event: '*', schema: 'public', table: 'reservas_clases' }, () => rtCargarTurnos())
        .on('postgres_changes', { event: '*', schema: 'public', table: 'avisos_cronograma' }, () => rtCargarTurnos())
        .on('postgres_changes', { event: '*', schema: 'public', table: 'nutricion_turnos' }, () => rtCargarNutricion())
        .on('postgres_changes', { event: '*', schema: 'public', table: 'nutricion_pacientes' }, () => rtCargarNutricion())
        .subscribe();
    }

    let timerGuardarReservas = null;
    function guardarReservas() {
      if (timerGuardarReservas) clearTimeout(timerGuardarReservas);
      timerGuardarReservas = setTimeout(async () => {
        const valARS = parseFloat(document.getElementById("reservaARS").value) || 0;
        const valUSD = parseFloat(document.getElementById("reservaUSD").value) || 0;
        await _supabase.from('configuracion').upsert({
            id: 1,
            reserva_ars: valARS,
            reserva_usd: valUSD
        });
      }, 500);
    }

    
      // --- LOGICA MODULO HORAS TRABAJADAS ---
      
      // --- LOGICA MODULO HORAS TRABAJADAS DINAMICO ---
      let datosHoras = {}; // key: YYYY-MM-DD_ProfID -> valor string

      function initHorasTrabajadas() { }

      function cambioPeriodoHoras() {
        datosHoras = {};
        cargarHorasMesDesdeDB().then(() => {
            renderizarGrillaHoras();
        });
      }

      function obtenerProfesoresActivos() {
          if (typeof staffData === 'undefined') return [];
          return staffData.filter(s => s.activo && (s.rol === 'profesor' || (s.tarifa_hora && s.tarifa_hora > 0)));
      }

      function renderizarGrillaHoras() {
        const mesLiq = document.getElementById('mesHorasFiltro').value;
        if (!mesLiq) return;
        const anio = parseInt(mesLiq.split('-')[0]);
        const mes = parseInt(mesLiq.split('-')[1]);
        const diasEnMes = new Date(anio, mes, 0).getDate();
        const profesActivos = obtenerProfesoresActivos();

        // Thead
        let theadHtml = `<th style="width: 85px; min-width: 85px; max-width: 85px; position: sticky; left: 0; background: var(--bg-card); z-index: 2;">Día</th><th style="width: 60px; min-width: 60px; max-width: 60px;">Fecha</th>`;
        profesActivos.forEach(p => {
            theadHtml += `<th style="width: 70px; min-width: 70px; max-width: 70px;">${p.nombre}</th>`;
        });
        document.getElementById('theadHorasRow').innerHTML = theadHtml;

        // Tbody
        let tbodyHtml = '';
        const diasSemana = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
        
        for (let d = 1; d <= diasEnMes; d++) {
            const fechaObj = new Date(anio, mes - 1, d);
            const numDia = fechaObj.getDay();
            const esDomingo = (numDia === 0);
            const strDiaSemana = diasSemana[numDia];
            const strFecha = `${d.toString().padStart(2, '0')}/${mes.toString().padStart(2, '0')}/${anio.toString().slice(-2)}`;
            const strFechaDB = `${anio}-${mes.toString().padStart(2, '0')}-${d.toString().padStart(2, '0')}`;

            let rowClass = esDomingo ? 'fila-domingo' : '';
            
            let rowHtml = `<tr class="${rowClass}">
                <td style="position: sticky; left: 0; background: ${esDomingo ? 'rgba(0,0,0,0.2)' : 'var(--bg-card)'}; z-index: 1; border-right: 1px solid var(--border-color); font-size: 0.75rem; font-weight: 600;">${strDiaSemana}</td>
                <td style="font-family: monospace; font-size: 0.7rem;">${strFecha}</td>`;

            profesActivos.forEach((p, index) => {
                const key = `${strFechaDB}_${p.id}`;
                const val = datosHoras[key] || '';
                const tabIndex = d + (index * 100);
                rowHtml += `<td>
                    <input type="text" class="input-horas" id="hora_${key}" data-prof="${p.id}" data-fecha="${strFechaDB}" value="${val}" 
                    ${esDomingo ? 'disabled' : ''} tabindex="${tabIndex}"
                    oninput="actualizarDatoHora(this)" onblur="formatearCeldaHora(this)" onkeydown="navHoras(event, this)">
                </td>`;
            });
            rowHtml += `</tr>`;
            tbodyHtml += rowHtml;
        }
        document.getElementById('tbodyHoras').innerHTML = tbodyHtml;

        calcularTotalesHoras();
        document.querySelectorAll('.input-horas').forEach(input => formatearCeldaHora(input));
      }

      function actualizarDatoHora(input) {
         const key = `${input.dataset.fecha}_${input.dataset.prof}`;
         datosHoras[key] = input.value;
         calcularTotalesHoras();
      }

      function formatearCeldaHora(input) {
         const val = input.value.trim().toLowerCase();
         input.classList.remove('horas-num');
         
         if (input.parentElement.querySelector('.badge-wrapper')) {
             input.parentElement.innerHTML = input.outerHTML; 
             input = document.getElementById(input.id);
         }

         if (!val) {
             input.style.display = 'block';
             return;
         }

         if (!isNaN(parseFloat(val.replace(',','.')))) {
             input.classList.add('horas-num');
             input.style.display = 'block';
         } else if (val.includes('feriado') || val.includes('cerrado') || val.includes('vacaciones')) {
             const originalVal = input.value.trim();
             const wrapper = document.createElement('div');
             wrapper.className = 'badge-wrapper';
             wrapper.style.display = 'flex';
             wrapper.style.justifyContent = 'center';
             wrapper.style.alignItems = 'center';
             wrapper.style.width = '100%';
             wrapper.style.height = '100%';
             wrapper.innerHTML = `<span class="horas-badge">${originalVal}</span>`;
             
             input.style.display = 'none';
             wrapper.onclick = () => {
                 input.style.display = 'block';
                 wrapper.remove();
                 input.focus();
             };
             input.parentNode.appendChild(wrapper);
         } else {
             input.style.display = 'block';
         }
      }

      function calcularTotalesHoras() {
            const profesActivos = obtenerProfesoresActivos();
            let totales = {};
            profesActivos.forEach(p => totales[p.id] = 0);
            const mesLiq = document.getElementById('mesHorasFiltro').value;
            const prefix = mesLiq ? `${mesLiq}-` : '';
            Object.keys(datosHoras).forEach(k => {
                if (prefix && !k.startsWith(prefix)) return;
              const parts = k.split('_');
              if(parts.length === 2) {
                  const pId = parts[1];
                  const num = parseFloat(datosHoras[k].replace(',','.'));
                  if(!isNaN(num) && totales[pId] !== undefined) {
                      totales[pId] += num;
                  }
              }
          });

          let row1 = `<td style="position: sticky; left: 0; background: var(--bg-card); z-index: 2; border-right: 1px solid var(--border-color); padding: 8px 6px; font-size: 0.75rem;">TOTAL HORAS</td><td></td>`;
          let row2 = `<td style="position: sticky; left: 0; background: var(--bg-card); z-index: 2; border-right: 1px solid var(--border-color); padding: 8px 6px; font-size: 0.75rem;">SUELDO EST.</td><td></td>`;

          profesActivos.forEach(p => {
              const hs = totales[p.id];
              const sueldo = hs * (p.tarifa_hora || 0);
              row1 += `<td style="color: var(--neon-green); font-family: monospace; font-size: 0.85rem;">${hs} hs</td>`;
              row2 += `<td style="color: var(--text-main); font-family: monospace; font-size: 0.85rem;">${sueldo.toLocaleString('es-AR')}</td>`;
          });
          
          document.getElementById('tfootHorasRow').innerHTML = row1;
          const r2 = document.getElementById('tfootSueldoRow');
          if(r2) r2.innerHTML = row2;
      }

      function navHoras(e, input) {
          if (e.key === 'Enter') {
              e.preventDefault();
              const currentTabIndex = parseInt(input.getAttribute('tabindex'));
              const nextEl = document.querySelector(`.input-horas[tabindex="${currentTabIndex + 1}"]`);
              if (nextEl && !nextEl.disabled) nextEl.focus();
          }
      }

      async function cargarHorasMesDesdeDB() {
          datosHoras = {}; // Reset state to avoid summing previous months
          const mesLiq = document.getElementById('mesHorasFiltro').value;
        if (!mesLiq) return;
        const prefix = `${mesLiq}-`;

        try {
            const { data, error } = await _supabase.from('horas_trabajadas').select('*').like('id', `${prefix}%`);
            if (error) throw error;
            if (data) {
                data.forEach(r => {
                    datosHoras[r.id] = r.valor;
                });
            }
        } catch(e) {
            console.error('No se pudieron cargar las horas', e);
        }
      }

      async function guardarCambiosHoras() {
        const btn = document.getElementById('btnGuardarHoras');
        const txtOrig = btn.innerText;
        btn.innerText = 'Guardando...';
        btn.disabled = true;

        try {
            const mesLiq = document.getElementById('mesHorasFiltro').value;
        if (!mesLiq) return;
        const prefix = `${mesLiq}-`;

            const inserts = [];
            Object.keys(datosHoras).forEach(k => {
                if (k.startsWith(prefix) && datosHoras[k] !== '') {
                    const profId = k.split('_')[1];
                    const fecha = k.split('_')[0];
                    inserts.push({
                        id: k,
                        fecha: fecha,
                        profesor: profId,
                        valor: datosHoras[k]
                    });
                }
                if (k.startsWith(prefix) && datosHoras[k] === '') {
                    inserts.push({
                        id: k,
                        fecha: k.split('_')[0],
                        profesor: k.split('_')[1],
                        valor: ''
                    });
                }
            });

            if(inserts.length > 0) {
                const { error } = await _supabase.from('horas_trabajadas').upsert(inserts);
                if (error) throw error;
            }
            alert('¡Horas guardadas con éxito!');
        } catch(e) {
            alert('Error al guardar horas: ' + e.message);
        } finally {
            btn.innerText = txtOrig;
            btn.disabled = false;
        }
      }

      // Add to initialization

      function cambiarSeccion(idSeccion, btn) {
      document.querySelectorAll('.section-page').forEach(s => s.classList.remove('active'));
      document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
      document.getElementById(idSeccion).classList.add('active');
      if (btn) btn.classList.add('active');

      // En celular: volver arriba y centrar la pestaña activa en la barra inferior
      if (window.matchMedia && window.matchMedia('(max-width: 768px)').matches) {
        window.scrollTo(0, 0);
        if (btn && btn.scrollIntoView) {
          try { btn.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); } catch (e) {}
        }
      }
      window._lazyLoaded = window._lazyLoaded || {};
      if (idSeccion === 'libroDiarioSection') {
        window._lazyLoaded.caja = true;
        renderizarLibroDiario();
        cargarLibroDiario();
      } else if (idSeccion === 'cierreMensualSection') {
        window._lazyLoaded.caja = true;
        if (!window._lazyLoaded.reservas) {
          window._lazyLoaded.reservas = true;
          cargarConfiguracionReservas();
        }
        cargarAuditoriaCierreMensual();
      } else if (idSeccion === 'staffSection') {
        if (!window._lazyLoaded.liq) {
          window._lazyLoaded.liq = true;
          cargarHistorialLiquidaciones();
        }
      } else if (idSeccion === 'asistenciasSection') {
        cargarAsistencias();
      } else if (idSeccion === 'planesSection') {
        inicializarFechasPlanes();
        poblarSelectsProfesorPlanes();
        if (planesData.length === 0) { cargarPlanesRenovacion(); } else { filtrarPlanes(); }
      } else if (idSeccion === 'cronogramaSection') {
        window._lazyLoaded.crono = true;
        cargarTurnosSupabase();
      } else if (idSeccion === 'nutricionSection') {
        window._lazyLoaded.nutri = true;
        if (typeof renderVistasNutricion === 'function') renderVistasNutricion();
        cargarDatosNutricion();
      } else if (idSeccion === 'clasesProfSection') {
        window._lazyLoaded.clasesProf = true;
        if (typeof renderVistasClasesProf === 'function') renderVistasClasesProf();
        cargarDatosClasesProf();
      }
    }

    
    function cambiarTabNutricion(tab, btn) {
      const p = btn.parentElement;
      p.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      document.getElementById('tabNutriAgenda').classList.remove('active');
      document.getElementById('tabNutriPacientes').classList.remove('active');
      document.getElementById('tabNutriRendicion').classList.remove('active');
      
      if(tab === 'agenda') {
        document.getElementById('tabNutriAgenda').classList.add('active');
        if (typeof renderizarAgendaNutri === 'function') renderizarAgendaNutri();
      }
      if(tab === 'pacientes') {
        document.getElementById('tabNutriPacientes').classList.add('active');
        if (typeof renderizarPacientesNutri === 'function') renderizarPacientesNutri();
      }
      if(tab === 'rendicion') {
        document.getElementById('tabNutriRendicion').classList.add('active');
        if (typeof renderizarRendicionNutri === 'function') renderizarRendicionNutri();
      }
    }

    function cambiarTabClientes(tab, btn) {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));

      if (btn) btn.classList.add('active');
      if (tab === 'todos') {
        document.getElementById('tabTodos').classList.add('active');
      } else if (tab === 'pendientes') {
        document.getElementById('tabPendientes').classList.add('active');
      } else if (tab === 'pagados') {
        document.getElementById('tabPagados').classList.add('active');
      } else if (tab === 'inactivos') {
        const selEstado = document.getElementById('filtroEstadoCliente');
        if (selEstado && (selEstado.value === 'activos' || selEstado.value === 'pagantes')) {
          selEstado.value = '';
        }
        document.getElementById('tabInactivos')?.classList.add('active');
        filtrarAlumnos();
      } else if (tab === 'riesgo') {
        document.getElementById('tabRiesgo').classList.add('active');
        cargarAlumnosEnRiesgo();
      } else if (tab === 'exalumnos') {
        document.getElementById('tabExAlumnos').classList.add('active');
        cargarExAlumnos();
      }
      actualizarResaltadoTarjetasClientes();
    }

    function aplicarFiltroRapidoTarjeta(tipo) {
      const selEstado = document.getElementById('filtroEstadoCliente');
      const tabTodosActiva = document.getElementById('tabTodos')?.classList.contains('active');
      const tabPagadosActiva = document.getElementById('tabPagados')?.classList.contains('active');
      const tabPendientesActiva = document.getElementById('tabPendientes')?.classList.contains('active');
      const tabInactivosActiva = document.getElementById('tabInactivos')?.classList.contains('active');

      if (tipo === 'todos') {
        if (selEstado) selEstado.value = '';
        cambiarTabClientes('todos', document.getElementById('btnTabTodos'));
        filtrarAlumnos();
      } else if (tipo === 'pagantes') {
        if (selEstado) {
          selEstado.value = (selEstado.value === 'pagantes' && tabTodosActiva) ? '' : 'pagantes';
        }
        cambiarTabClientes('todos', document.getElementById('btnTabTodos'));
        filtrarAlumnos();
      } else if (tipo === 'bonificados') {
        if (selEstado) {
          selEstado.value = (selEstado.value === 'bonificados' && tabTodosActiva) ? '' : 'bonificados';
        }
        cambiarTabClientes('todos', document.getElementById('btnTabTodos'));
        filtrarAlumnos();
      } else if (tipo === 'inactivos') {
        if (tabInactivosActiva) {
          cambiarTabClientes('todos', document.getElementById('btnTabTodos'));
        } else {
          if (selEstado && (selEstado.value === 'activos' || selEstado.value === 'pagantes')) {
            selEstado.value = '';
          }
          const fFecha = document.getElementById('filtroFechaAlumnos');
          if (fFecha) fFecha.value = '';
          cambiarTabClientes('inactivos', document.getElementById('btnTabInactivos'));
        }
      } else if (tipo === 'pagados') {
        if (selEstado && selEstado.value === 'bonificados') {
          selEstado.value = '';
          filtrarAlumnos();
        }
        if (tabPagadosActiva) {
          cambiarTabClientes('todos', document.getElementById('btnTabTodos'));
        } else {
          cambiarTabClientes('pagados', document.getElementById('btnTabPagados'));
        }
      } else if (tipo === 'pendientes') {
        if (selEstado && selEstado.value === 'bonificados') {
          selEstado.value = '';
          filtrarAlumnos();
        }
        if (tabPendientesActiva) {
          cambiarTabClientes('todos', document.getElementById('btnTabTodos'));
        } else {
          cambiarTabClientes('pendientes', document.getElementById('btnTabPendientes'));
        }
      }
      actualizarResaltadoTarjetasClientes();
    }

    function actualizarResaltadoTarjetasClientes() {
      const estado = document.getElementById('filtroEstadoCliente')?.value || '';
      const tabTodosActiva = document.getElementById('tabTodos')?.classList.contains('active');
      const tabPagadosActiva = document.getElementById('tabPagados')?.classList.contains('active');
      const tabPendientesActiva = document.getElementById('tabPendientes')?.classList.contains('active');
      const tabInactivosActiva = document.getElementById('tabInactivos')?.classList.contains('active');

      const blPagan = document.getElementById('bloqueMetricaPagan');
      const blBonif = document.getElementById('bloqueMetricaBonificados');
      const blInact = document.getElementById('bloqueMetricaInactivos');
      const cardPagados = document.getElementById('cardMetricaPagados');
      const cardPendientes = document.getElementById('cardMetricaPendientes');

      if (blPagan) {
        const activo = (estado === 'pagantes' && tabTodosActiva);
        blPagan.style.background = activo ? 'rgba(255, 255, 255, 0.08)' : 'transparent';
        blPagan.style.borderColor = activo ? 'rgba(255, 255, 255, 0.35)' : 'transparent';
      }
      if (blBonif) {
        const activo = (estado === 'bonificados' && tabTodosActiva);
        blBonif.style.background = activo ? 'rgba(192, 132, 252, 0.14)' : 'transparent';
        blBonif.style.borderColor = activo ? 'rgba(192, 132, 252, 0.5)' : 'transparent';
      }
      if (blInact) {
        const activo = tabInactivosActiva || (estado === 'inactivos' && tabTodosActiva);
        blInact.style.background = activo ? 'rgba(56, 189, 248, 0.14)' : 'transparent';
        blInact.style.borderColor = activo ? 'rgba(56, 189, 248, 0.5)' : 'transparent';
      }
      if (cardPagados) {
        cardPagados.style.borderColor = tabPagadosActiva ? 'var(--neon-green)' : '';
        cardPagados.style.boxShadow = tabPagadosActiva ? '0 0 12px rgba(149, 255, 83, 0.18)' : '';
      }
      if (cardPendientes) {
        cardPendientes.style.borderColor = tabPendientesActiva ? 'var(--danger-red)' : '';
        cardPendientes.style.boxShadow = tabPendientesActiva ? '0 0 12px rgba(255, 76, 76, 0.18)' : '';
      }
    }

    function formatearTitulo(texto) {
      if (!texto) return '';
      return texto.toLowerCase().split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    }

    
      async function cargarAlumnosEnRiesgo() {
        const listaRiesgo = document.getElementById('listaAlumnosRiesgo');
        if (listaRiesgo) {
          listaRiesgo.innerHTML = '<div style="text-align: center; color: var(--text-dim); padding: 15px;">Analizando asistencias recientes...</div>';
        }

        const limite = new Date();
        limite.setDate(limite.getDate() - 45);
        const strLimite = limite.toISOString().split('T')[0];

        // Traer asistencias paginadas para los últimos 45 días sin truncamiento
        const data = await traerAsistenciasPaginadas(strLimite, null);

        const ultimasAsistencias = {};

        // 1. Incorporar asistencias registradas recientemente en memoria (en Asistencias o en Cronograma)
        [...(asistenciasMesData || []), ...(asistenciasCronoData || [])].forEach(a => {
            if (!a || !a.alumno_id || !a.fecha) return;
            const aid = String(a.alumno_id);
            if (!ultimasAsistencias[aid] || a.fecha > ultimasAsistencias[aid]) {
                ultimasAsistencias[aid] = a.fecha;
            }
        });

        // 2. Incorporar asistencias de la base de datos
        if (data) {
            data.forEach(a => {
                if (!a || !a.alumno_id || !a.fecha) return;
                const aid = String(a.alumno_id);
                if (!ultimasAsistencias[aid] || a.fecha > ultimasAsistencias[aid]) {
                    ultimasAsistencias[aid] = a.fecha;
                }
            });
        }

        const hoy = new Date();
        hoy.setHours(0,0,0,0);

        let htmlRiesgo = '';

        const alumnosRiesgo = (alumnosData || [])
            .filter(a => !a.inactivo)
            .map(a => {
              const aid = String(a.id);
              const ultimaFechaStr = ultimasAsistencias[aid];
              let diasAusente = 999;
              if (ultimaFechaStr) {
                  const ultimaFecha = new Date(ultimaFechaStr + 'T12:00:00');
                  ultimaFecha.setHours(0,0,0,0);
                  const diffTime = Math.max(0, hoy - ultimaFecha);
                  diasAusente = Math.floor(diffTime / (1000 * 60 * 60 * 24));
              }
              return { ...a, diasAusente, ultimaFechaStr };
            })
            .filter(a => a.diasAusente >= 7)
            .sort((a, b) => b.diasAusente - a.diasAusente);

        const badgeRiesgo = document.getElementById('tabRiesgoBadge');
        if (badgeRiesgo) badgeRiesgo.innerText = alumnosRiesgo.length;

        if (!listaRiesgo) return;

        if (alumnosRiesgo.length === 0) {
            listaRiesgo.innerHTML = '<div style="text-align: center; color: var(--text-dim); padding: 20px;">¡Excelente! No hay alumnos en riesgo (todos tienen asistencias en los últimos 7 días).</div>';
            return;
        }

        alumnosRiesgo.forEach(a => {
            const isPeligro = a.diasAusente >= 14;
            const badgeColor = isPeligro ? 'var(--danger-red)' : '#f59e0b';
            const badgeBg = isPeligro ? 'rgba(255, 83, 83, 0.1)' : 'rgba(245, 158, 11, 0.1)';
            const textRiesgo = isPeligro ? 'Peligro' : 'Alerta';
            
            const txtDias = a.ultimaFechaStr 
              ? `Última asistencia: hace ${a.diasAusente} día${a.diasAusente === 1 ? '' : 's'} (${a.ultimaFechaStr.split('-').reverse().join('/')})` 
              : `Sin asistir en más de 45 días`;
            
            const msg = encodeURIComponent(`¡Hola ${a.nombre}! Acá los profes de FTG. Vimos que hace unas semanitas que no te pasás por el gym. ¿Todo bien? ¡Te guardamos el lugar para cuando quieras retomar!`);
            const wppLink = `https://wa.me/?text=${msg}`;

            htmlRiesgo += `
              <li style="padding: 14px 16px; background: rgba(255,255,255,0.01); border-radius: 12px; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 16px; border: 1px solid var(--border-color); border-left: 4px solid ${badgeColor};">
                <div style="flex: 1; min-width: 200px;">
                  <strong style="font-size: 1.05rem; cursor: pointer;" onclick="abrirModalEditCliente('${a.id}')" title="Ver ficha del cliente">${a.nombre}</strong>
                  <span style="color: ${badgeColor}; border: 1px solid ${badgeColor}; background-color: ${badgeBg}; font-size: 0.75rem; font-weight: bold; padding: 2px 6px; border-radius: 6px; margin-left: 8px;">${textRiesgo}</span>
                  <div style="margin-top: 6px; font-size: 0.85rem; color: var(--text-dim);">
                    ⏳ ${txtDias}
                  </div>
                </div>
                <div style="display: flex; gap: 8px; align-items: center;">
                  <button class="btn btn-outline" style="padding: 6px 12px; font-size: 0.82rem;" onclick="abrirModalEditCliente('${a.id}')">📋 Ficha</button>
                  <a href="${wppLink}" target="_blank" class="btn" style="background: #25D366; color: #000; font-weight: bold; text-decoration: none; display: flex; align-items: center; gap: 6px; padding: 6px 12px; font-size: 0.82rem;">
                    💬 WSP de faltas
                  </a>
                </div>
              </li>
            `;
        });

        listaRiesgo.innerHTML = htmlRiesgo;
      }

      let alumnosPorNombreMap = new Map();
      function reconstruirMapaAlumnos() {
        alumnosPorNombreMap = new Map();
        _cacheResolverNombre = new Map();
        (alumnosData || []).forEach(a => {
          if (a && a.nombre) {
            alumnosPorNombreMap.set(a.nombre.trim().toLowerCase(), a);
          }
        });
      }

      function obtenerAlumnoPorNombre(nombre) {
        if (!nombre) return undefined;
        const key = String(nombre).trim().toLowerCase();
        if (alumnosPorNombreMap && alumnosPorNombreMap.size === (alumnosData ? alumnosData.length : 0)) {
          return alumnosPorNombreMap.get(key);
        }
        reconstruirMapaAlumnos();
        return alumnosPorNombreMap.get(key);
      }
      
