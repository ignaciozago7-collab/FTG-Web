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
      
      async function cargarDatosAlumnos() {
      const { data: alumnos, error } = await _supabase.from('alumnos').select('*').eq('activo', true).order('nombre', { ascending: true });
      if (error) return;
      alumnosData = alumnos.map(a => {
        a.nombre = formatearTitulo(a.nombre);
        if (a.profesor_cargo) a.profesor_cargo = formatearTitulo(a.profesor_cargo.trim());
        return a;
      });
      reconstruirMapaAlumnos();
      actualizarFiltroProfesoresAlumnos();
      actualizarMetricasAlumnos();
      filtrarAlumnos();
      const secActiva = document.querySelector('.section-page.active')?.id;
      if (secActiva === 'asistenciasSection') {
        cargarAsistencias();
      } else {
        setTimeout(() => cargarAsistencias(), 150);
      }
      if (typeof renderizarCronogramaDinamico === 'function' && cronogramaData && cronogramaData.turnos && Object.keys(cronogramaData.turnos).length > 0) {
        renderizarCronogramaDinamico();
      }
      if (typeof renderizarLibroDiario === 'function' && Array.isArray(cajaData) && cajaData.length > 0) {
        renderizarLibroDiario();
      }
    }

    function actualizarFiltroProfesoresAlumnos() {
      const fProfesor = document.getElementById('filtroProfesorAlumnos');
      if (!fProfesor) return;
      const valorActual = fProfesor.value;
      const nombresProfes = new Set();

      if (Array.isArray(staffData)) {
        staffData.forEach(s => {
          if (s.rol && String(s.rol).toLowerCase().includes('profesor') && s.nombre) {
            nombresProfes.add(formatearTitulo(s.nombre.trim()));
          }
        });
      }
      if (Array.isArray(alumnosData)) {
        alumnosData.forEach(a => {
          if (a.profesor_cargo && a.profesor_cargo.trim()) {
            nombresProfes.add(formatearTitulo(a.profesor_cargo.trim()));
          }
        });
      }

      let optsProf = '<option value="">👨‍🏫 Todos los Profesores</option>';
      optsProf += '<option value="__SIN_ASIGNAR__">⚠️ Sin profesor asignado</option>';
      Array.from(nombresProfes).sort((a, b) => a.localeCompare(b, 'es')).forEach(nombre => {
        optsProf += `<option value="${nombre}">👨‍🏫 Prof: ${nombre}</option>`;
      });

      fProfesor.innerHTML = optsProf;
      if (valorActual) fProfesor.value = valorActual;
    }

    function togglePanelCobroAlumno(id) {
      const tabActivo = document.querySelector('.tab-content.active') || document;
      const panel = tabActivo.querySelector(`[id="panel-cobro-${id}"]`);
      if (!panel) return;
      const isHidden = panel.style.display === 'none' || !panel.style.display;
      panel.style.display = isHidden ? 'flex' : 'none';
    }

    function abrirModalAltaCliente() {
      const elNom = document.getElementById('altaClienteNombre');
      if (elNom) elNom.value = '';
      const elMonto = document.getElementById('altaClienteMonto');
      if (elMonto) elMonto.value = '';
      const elDias = document.getElementById('altaClienteDias');
      if (elDias) elDias.value = '3';
      const elNotas = document.getElementById('altaClienteNotas');
      if (elNotas) elNotas.value = '';

      const selectProf = document.getElementById('altaClienteProfesor');
      if (selectProf) {
        let opciones = '<option value="">Sin profesor asignado</option>';
        const profesSet = new Set();
        if (staffData) {
          staffData.forEach(s => {
            if (s.rol && String(s.rol).toLowerCase().includes('profesor') && !s.nombre.toLowerCase().includes('eugenio')) {
              profesSet.add(s.nombre);
            }
          });
        }
        Array.from(profesSet).sort((a, b) => a.localeCompare(b, 'es')).forEach(nombreProf => {
          opciones += `<option value="${nombreProf}">Prof. ${nombreProf}</option>`;
        });
        selectProf.innerHTML = opciones;
      }

      document.getElementById('modalAltaAlumno').style.display = 'flex';
      setTimeout(() => { if (elNom) elNom.focus(); }, 100);
    }

    function cerrarModalAltaCliente() {
      document.getElementById('modalAltaAlumno').style.display = 'none';
    }

    async function guardarNuevoCliente() {
      const btn = document.getElementById('btnGuardarAltaCliente');
      const nombreInput = document.getElementById('altaClienteNombre');
      const montoInput = document.getElementById('altaClienteMonto');
      const diasInput = document.getElementById('altaClienteDias');
      const profesorInput = document.getElementById('altaClienteProfesor');
      const notasInput = document.getElementById('altaClienteNotas');

      const nombre = nombreInput ? formatearTitulo(nombreInput.value.trim()) : '';
      const monto = montoInput && montoInput.value ? Number(montoInput.value) : 0;
      const dias = diasInput ? Number(diasInput.value) : 3;
      const profesor = profesorInput ? profesorInput.value.trim() : '';
      const notas = notasInput ? notasInput.value.trim() : '';

      if (!nombre) {
        alert("Por favor, ingrese el nombre del cliente.");
        if (nombreInput) nombreInput.focus();
        return;
      }

      if (btn) {
        btn.disabled = true;
        btn.innerText = 'Guardando...';
      }

      try {
        const payload = {
          nombre: nombre,
          monto: monto,
          dias_semana: dias,
          profesor_cargo: profesor || null,
          pago_confirmado: false
        };
        if (notas) {
          payload.notas = notas;
        }

        let { error } = await _supabase.from('alumnos').insert([payload]);

        // Fallback si la columna 'notas' no existe aún en la base de datos de Supabase
        if (error && error.message && error.message.includes("'notas'")) {
          delete payload.notas;
          const res = await _supabase.from('alumnos').insert([payload]);
          error = res.error;
        }

        if (error) {
          alert('Error al registrar el cliente: ' + error.message);
          return;
        }

        cerrarModalAltaCliente();
        await cargarDatosAlumnos();
      } catch (err) {
        console.error("Error al registrar nuevo cliente:", err);
        alert("Error inesperado: " + (err.message || err));
      } finally {
        if (btn) {
          btn.disabled = false;
          btn.innerText = '💾 Registrar Cliente';
        }
      }
    }

    // Alias retrocompatible
    function agregarCliente() {
      abrirModalAltaCliente();
    }

    // Resumen de los turnos fijos actuales de un cliente, ej: "Lunes 18:00, Miércoles 18:00"
    function resumenTurnosDeCliente(nombre) {
      const clave = String(nombre || '').trim().toLowerCase();
      if (!clave || !cronogramaData || !cronogramaData.turnos) return '';
      const lista = [];
      Object.entries(cronogramaData.turnos).forEach(([key, arr]) => {
        if ((arr || []).some(r => String(r.nombre_alumno || '').trim().toLowerCase() === clave)) {
          lista.push(key.replace('-', ' '));
        }
      });
      return lista.join(', ');
    }

    // BAJA: el cliente deja el gimnasio. No se borra: queda en 🚪 Ex-alumnos / Bajas con todo su historial.
    async function darDeBajaCliente(id) {
      try {
        if (!id) throw new Error("ID inválido");
        const cliente = (alumnosData || []).find(a => String(a.id) === String(id));
        if (!cliente) { alert('Error: no se encontró el cliente.'); return; }

        const ok = await confirmAsync(`¿Dar de baja a ${cliente.nombre}? Se quita de los turnos del cronograma y deja de figurar en cobros. No se borra: queda en "Ex-alumnos / Bajas" y lo podés reincorporar cuando vuelva.`);
        if (!ok) return;

        const hoy = hoyLocalISO();
        const usuario = document.getElementById('loggedUserEmail')?.innerText || null;
        const turnosPrevios = resumenTurnosDeCliente(cliente.nombre);

        const { error } = await _supabase.from('alumnos').update({
          activo: false,
          inactivo: false,
          inactivo_desde: null,
          inactivo_motivo: null,
          inactivo_pausa_cuota: false
        }).eq('id', id);
        if (error) { alert('Error al dar de baja al cliente: ' + error.message); return; }

        const fallos = [];
        const r1 = await _supabase.from('reservas_clases').delete().ilike('nombre_alumno', cliente.nombre.trim());
        if (r1.error) fallos.push(r1.error.message);
        if (cliente.inactivo) {
          const r2 = await _supabase.from('alumno_estado_historial').update({ fecha_hasta: hoy })
            .eq('alumno_id', String(id)).eq('tipo', 'inactivo').is('fecha_hasta', null);
          if (r2.error) fallos.push(r2.error.message);
        }
        const r3 = await _supabase.from('alumno_estado_historial').insert([{
          alumno_id: String(id), alumno_nombre: cliente.nombre, tipo: 'baja',
          motivo: turnosPrevios ? `Turnos que tenía: ${turnosPrevios}` : null,
          pausa_cuota: false, fecha_desde: hoy, registrado_por: usuario
        }]);
        if (r3.error) fallos.push(r3.error.message);
        if (fallos.length) console.error('Avisos al dar de baja:', fallos);

        if (typeof cargarTurnosSupabase === 'function') cargarTurnosSupabase();
        await cargarDatosAlumnos();
        mostrarToast(`${cliente.nombre} fue dado de baja. Lo encontrás en 🚪 Ex-alumnos / Bajas.`);
      } catch (error) {
        console.error("Error al dar de baja al cliente:", error);
        alert('Error al dar de baja al cliente.');
      }
    }

    let exAlumnosData = [];
    let exAlumnosBajaMap = {};

    async function cargarExAlumnos() {
      const lista = document.getElementById('listaExAlumnos');
      if (lista && !exAlumnosData.length) lista.innerHTML = '<div style="color: var(--text-dim);">Cargando...</div>';
      const [resAlumnos, resBajas] = await Promise.all([
        _supabase.from('alumnos').select('*').eq('activo', false).order('nombre', { ascending: true }),
        _supabase.from('alumno_estado_historial').select('alumno_id, fecha_desde, motivo, id').eq('tipo', 'baja').is('fecha_hasta', null).order('id', { ascending: true })
      ]);
      if (resAlumnos.error) {
        if (lista) lista.innerHTML = '<div style="color: var(--danger-red);">No se pudieron cargar los ex-alumnos.</div>';
        return;
      }

      // FILTRO DE SEGURIDAD: Quien ya esté como cliente activo NUNCA figura como ex-alumno
      const nombresActivos = new Set((alumnosData || []).map(a => normalizarTextoComparacion(a.nombre)));
      exAlumnosData = (resAlumnos.data || [])
        .map(a => { a.nombre = formatearTitulo(a.nombre); return a; })
        .filter(a => !nombresActivos.has(normalizarTextoComparacion(a.nombre)));

      exAlumnosBajaMap = {};
      (resBajas.data || []).forEach(b => { exAlumnosBajaMap[String(b.alumno_id)] = b; });
      renderizarExAlumnos();

      // Unificación automática en segundo plano de registros duplicados en Supabase
      unificarDuplicadosEnBase(resAlumnos.data || []);
    }

    async function unificarDuplicadosEnBase(inactivosDB) {
      if (!Array.isArray(inactivosDB) || inactivosDB.length === 0 || !Array.isArray(alumnosData) || alumnosData.length === 0) return;
      const mapaActivos = new Map();
      alumnosData.forEach(a => {
        const k = normalizarTextoComparacion(a.nombre);
        if (k && !mapaActivos.has(k)) mapaActivos.set(k, a);
      });

      const duplicados = inactivosDB.filter(ina => mapaActivos.has(normalizarTextoComparacion(ina.nombre)));
      if (duplicados.length === 0) return;

      for (const dup of duplicados) {
        const activo = mapaActivos.get(normalizarTextoComparacion(dup.nombre));
        if (!activo || String(activo.id) === String(dup.id)) continue;
        try {
          // Traspasar asistencias históricas del ID inactivo al ID activo evitando duplicados
          const { data: astViejas } = await _supabase.from('asistencias').select('id, fecha').eq('alumno_id', dup.id);
          if (Array.isArray(astViejas) && astViejas.length > 0) {
            const { data: astActivas } = await _supabase.from('asistencias').select('fecha').eq('alumno_id', activo.id);
            const fechasActivas = new Set((astActivas || []).map(x => x.fecha));
            for (const av of astViejas) {
              if (fechasActivas.has(av.fecha)) {
                await _supabase.from('asistencias').delete().eq('id', av.id);
              } else {
                await _supabase.from('asistencias').update({ alumno_id: activo.id }).eq('id', av.id);
              }
            }
          }
          // Traspasar historial de estados
          await _supabase.from('alumno_estado_historial').update({ alumno_id: String(activo.id) }).eq('alumno_id', String(dup.id));
          // Eliminar el registro viejo duplicado de alumnos
          await _supabase.from('alumnos').delete().eq('id', dup.id);
        } catch (e) {
          console.warn('Error al unificar registro duplicado:', dup.nombre, e);
        }
      }
    }

    function renderizarExAlumnos() {
      const lista = document.getElementById('listaExAlumnos');
      if (!lista) return;
      const texto = (document.getElementById('buscadorExAlumnos')?.value || '').trim().toLowerCase();
      const items = exAlumnosData.filter(a => !texto || String(a.nombre || '').toLowerCase().includes(texto));
      const contador = document.getElementById('contadorExAlumnos');
      if (contador) contador.innerText = `${items.length} ex-alumno(s)`;

      if (!items.length) {
        lista.innerHTML = `<div style="color: var(--text-dim); padding: 15px; text-align: center;">${exAlumnosData.length ? 'Sin resultados.' : 'No hay ex-alumnos. Cuando des de baja a un cliente, aparece acá.'}</div>`;
        return;
      }
      const fmt = (f) => f ? new Date(f + 'T12:00:00').toLocaleDateString('es-AR') : null;
      lista.innerHTML = items.map(a => {
        const baja = exAlumnosBajaMap[String(a.id)];
        const fechaBaja = baja ? fmt(baja.fecha_desde) : null;
        const idq = String(a.id).replace(/'/g, "\\'");
        return `
        <li style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; padding: 12px 14px; margin-bottom: 8px; background: rgba(255,255,255,0.03); border: 1px solid var(--border-color); border-left: 4px solid #f59e0b; border-radius: 10px; list-style: none;">
          <div>
            <strong style="color: #fff;">${escHtmlEstado(a.nombre)}</strong>
            <div style="font-size: 0.8rem; color: var(--text-dim);">
              🚪 ${fechaBaja ? 'Baja: ' + fechaBaja : 'Fecha de baja no registrada'}
              · ${a.dias_semana || '-'} día(s)/sem · Cuota: $${(parseFloat(a.monto) || 0).toLocaleString('es-AR')}
              ${a.profesor_cargo ? ' · Prof: ' + escHtmlEstado(a.profesor_cargo) : ''}
            </div>
            ${baja && baja.motivo ? `<div style="font-size: 0.78rem; color: #94a3b8;">${escHtmlEstado(baja.motivo)}</div>` : ''}
            ${a.notas ? `<div style="font-size: 0.78rem; color: #94a3b8;">📝 ${escHtmlEstado(a.notas)}</div>` : ''}
          </div>
          <div style="display: flex; gap: 8px;">
            <button class="btn btn-outline" style="padding: 7px 12px; font-size: 0.82rem;" onclick="abrirHistorialPagosAlumno('${idq}', '${encodeURIComponent(a.nombre)}')">📜 Pagos</button>
            <button class="btn" style="padding: 7px 14px; font-size: 0.85rem; font-weight: bold; background: var(--neon-green); color: #000; border: none;" onclick="reincorporarCliente('${idq}')">🔄 Reincorporar</button>
          </div>
        </li>`;
      }).join('');
    }

    async function reincorporarCliente(id) {
      const ex = exAlumnosData.find(a => String(a.id) === String(id));
      if (!ex) return;
      const clave = String(ex.nombre || '').trim().toLowerCase();
      if ((alumnosData || []).some(a => String(a.nombre || '').trim().toLowerCase() === clave)) {
        alert(`Error: ya existe un cliente activo llamado "${ex.nombre}". Renombralo o revisalo antes de reincorporar.`);
        return;
      }
      if (!(await confirmAsync(`¿Reincorporar a ${ex.nombre} como cliente activo? Vuelve con su historial y su cuota pendiente. Después le asignás sus turnos en el Cronograma.`))) return;

      const hoy = hoyLocalISO();
      const { error } = await _supabase.from('alumnos').update({
        activo: true,
        inactivo: false,
        inactivo_desde: null,
        inactivo_motivo: null,
        inactivo_pausa_cuota: false,
        pago_confirmado: false,
        ultimo_cobrador: null,
        fecha_pago: null
      }).eq('id', id);
      if (error) { alert('Error al reincorporar: ' + error.message); return; }

      const baja = exAlumnosBajaMap[String(id)];
      const rh = await _supabase.from('alumno_estado_historial').update({ fecha_hasta: hoy })
        .eq('alumno_id', String(id)).eq('tipo', 'baja').is('fecha_hasta', null);
      if (rh.error) console.error('No se pudo cerrar el período de baja:', rh.error);

      exAlumnosData = exAlumnosData.filter(a => String(a.id) !== String(id));
      renderizarExAlumnos();
      await cargarDatosAlumnos();
      const extra = baja && baja.motivo ? ` (${baja.motivo})` : '';
      mostrarToast(`${ex.nombre} fue reincorporado.${extra}`);
    }


    function estaExentoDeCuota(a) {
      if (!a) return false;
      if (a.bonificado) return true;
      if (a.inactivo && a.inactivo_pausa_cuota) return true;
      return false;
    }

    function actualizarMetricasAlumnos() {
      const total = alumnosData.length;
      const bonificados = alumnosData.filter(a => a.bonificado).length;
      const inactivos = alumnosData.filter(a => a.inactivo).length;
      const pagantes = total - bonificados;
      const cuotaPausada = alumnosData.filter(a => a.inactivo && a.inactivo_pausa_cuota).length;

      const aCobrar = alumnosData.filter(a => !estaExentoDeCuota(a));
      const totalACobrar = aCobrar.length;
      const pagados = aCobrar.filter(a => a.pago_confirmado).length;
      const pendientes = totalACobrar - pagados;
      const pctPagados = totalACobrar > 0 ? Math.round((pagados / totalACobrar) * 100) : 0;

      const elTotal = document.getElementById('metricaTotal');
      if (elTotal) elTotal.innerText = total;
      const elBadgeTotal = document.getElementById('metricaTotalBadge');
      if (elBadgeTotal) elBadgeTotal.innerText = `${total} total`;
      const elPagan = document.getElementById('metricaPagan');
      if (elPagan) elPagan.innerText = pagantes;
      const elBonif = document.getElementById('metricaBonificados');
      if (elBonif) elBonif.innerText = bonificados;
      const elInactCard = document.getElementById('metricaInactivosCard');
      if (elInactCard) elInactCard.innerText = inactivos;
      const elTabInactBadge = document.getElementById('tabInactivosBadge');
      if (elTabInactBadge) elTabInactBadge.innerText = inactivos;

      const elPagados = document.getElementById('metricaPagados');
      if (elPagados) elPagados.innerText = pagados;
      const elPendientes = document.getElementById('metricaPendientes');
      if (elPendientes) elPendientes.innerText = pendientes;
      const elPct = document.getElementById('metricaPorcentajePagados');
      if (elPct) {
        let detalleExentos = [];
        if (bonificados > 0) detalleExentos.push(`${bonificados} bonif.`);
        if (cuotaPausada > 0) detalleExentos.push(`${cuotaPausada} pausados`);

        const subtexto = detalleExentos.length > 0 ? ` · ${detalleExentos.join(' · ')}` : '';
        elPct.innerHTML = `${pctPagados}% <span style="font-size: 0.72rem; color: var(--text-dim); font-weight: normal;">(${pagados}/${totalACobrar}${subtexto})</span>`;
      }
    }

    function renderizarListaAlumnosHTML(items) {
        const hoy = new Date().toISOString().split('T')[0];
        
        if (!items || items.length === 0) {
          return '<li style="color: var(--text-dim);">No hay alumnos para mostrar.</li>';
        }
  
        return items.map(a => {
          const estaPagado = a.pago_confirmado;
          const fechaFormateada = a.fecha_pago ? new Date(a.fecha_pago + 'T12:00:00').toLocaleDateString('es-AR') : 'Sin fecha';
          const fechaInput = a.fecha_pago || hoy;
          const montoNum = parseFloat(a.monto) || 0;
          const tieneNotas = a.notas && String(a.notas).trim() !== '';
          const tieneProfe = a.profesor_cargo && String(a.profesor_cargo).trim() !== '';
          const diasInactivo = (a.inactivo && a.inactivo_desde)
            ? Math.max(0, Math.floor((new Date(hoy + 'T12:00:00') - new Date(a.inactivo_desde + 'T12:00:00')) / 86400000))
            : null;
          const fechaInactivoStr = (a.inactivo && a.inactivo_desde)
            ? new Date(a.inactivo_desde + 'T12:00:00').toLocaleDateString('es-AR')
            : '';

          const esBonif = !!a.bonificado;
          const esPausado = !!(a.inactivo && a.inactivo_pausa_cuota);
          const esExento = esBonif || esPausado;

          let colorBorde = 'var(--danger-red)';
          if (esBonif) colorBorde = '#c084fc';
          else if (a.inactivo) colorBorde = '#38bdf8';
          else if (estaPagado) colorBorde = 'var(--neon-green)';

          let tagEstado = '';
          if (esBonif) {
            tagEstado = `<span style="color: #c084fc; background: rgba(192, 132, 252, 0.15); border: 1px solid rgba(192, 132, 252, 0.5); font-size: 0.73rem; font-weight: 800; padding: 2px 8px; border-radius: 6px;">🎁 Bonificado</span>`;
          } else if (esPausado) {
            tagEstado = `<span style="color: #38bdf8; background: rgba(56, 189, 248, 0.15); border: 1px solid rgba(56, 189, 248, 0.5); font-size: 0.73rem; font-weight: 700; padding: 2px 8px; border-radius: 6px;">⏸️ Cuota Pausada</span>`;
          } else if (estaPagado) {
            tagEstado = `<span style="color: var(--bg-dark); background-color: var(--neon-green); font-size: 0.73rem; font-weight: 800; padding: 2px 8px; border-radius: 6px;">✔ Pagado</span>`;
          } else {
            tagEstado = `<span style="color: var(--danger-red); border: 1px solid var(--danger-red); background-color: rgba(255, 83, 83, 0.1); font-size: 0.73rem; font-weight: 700; padding: 2px 8px; border-radius: 6px;">⏳ Pendiente</span>`;
          }

          const deudaNum = parseFloat(a.deuda_acumulada) || 0;
          const tieneDeuda = deudaNum > 0;

          let botonesAccion = '';
          if (esExento) {
            // Bonificados y pausados no tienen cobro pendiente ni reclamo WSP
          } else if (estaPagado) {
            botonesAccion += `<button class="btn btn-outline" style="padding: 6px 11px; border-radius: 8px; font-size: 0.8rem;" onclick="actualizarPago(${a.id}, false)">↩ Pasar a Pendiente</button>`;
          } else {
            botonesAccion += `
              <button class="btn" style="padding: 6px 14px; border-radius: 8px; font-size: 0.83rem; font-weight: 700; box-shadow: 0 2px 8px rgba(149, 255, 83, 0.2);" onclick="togglePanelCobroAlumno('${a.id}')">💳 Cobrar</button>
              <button class="btn btn-outline" style="padding: 6px 10px; border-radius: 8px; font-size: 0.8rem; border-color: ${tieneDeuda ? '#f59e0b' : 'rgba(255,255,255,0.2)'}; color: ${tieneDeuda ? '#fbbf24' : 'var(--text-dim)'};" onclick="abrirModalTrasladarDeuda('${a.id}')" title="Anotar que no pagó este mes y trasladar la cuota al mes siguiente">⏳ ${tieneDeuda ? 'Editar Deuda' : 'Trasladar Deuda'}</button>
              <a href="https://wa.me/?text=${encodeURIComponent(`Hola ${a.nombre}, buenos dias 😊\nTe escribimos para consultarte ¿por casualidad realizaste el pago del mes? Puede que se nos haya pasado anotarlo o simplemente no tengamos el registro aún.\nNo hay ningún apuro, es solo para confirmar y organizar los controles. 🙌\n\n¡Muchas gracias y saludos! ✨`)}" target="_blank" class="btn" style="background: #25D366; color: #000; font-weight: bold; text-decoration: none; display: inline-flex; align-items: center; gap: 5px; padding: 6px 11px; border-radius: 8px; font-size: 0.82rem;" title="Reclamar Pago por WhatsApp">💬 WSP</a>
            `;
          }

          const mesActualFmt = (document.getElementById('fechaAsistencia')?.value || hoy).slice(0, 7);
          const cantPresentesMes = (asistenciasMesData || []).filter(ast => String(ast.alumno_id) === String(a.id) && String(ast.fecha).startsWith(mesActualFmt)).length;
          const badgePresentesMes = `<span onclick="abrirModalEditCliente('${a.id}')" style="cursor: pointer; font-size: 0.76rem; font-weight: 700; color: ${cantPresentesMes > 0 ? 'var(--neon-green)' : 'var(--text-dim)'}; background: ${cantPresentesMes > 0 ? 'rgba(149, 255, 83, 0.1)' : 'rgba(255, 255, 255, 0.04)'}; border: 1px solid ${cantPresentesMes > 0 ? 'rgba(149, 255, 83, 0.3)' : 'rgba(255, 255, 255, 0.08)'}; padding: 2px 7px; border-radius: 6px;" title="Asistencias registradas en el mes actual (${mesActualFmt}) — Clic para ver ficha">📅 ${cantPresentesMes} pres.</span>`;

          return `
            <li style="padding: 12px 16px; background: rgba(255,255,255,0.015); border-radius: 12px; margin-bottom: 8px; display: flex; flex-direction: column; gap: 10px; border: 1px solid var(--border-color); border-left: 3px solid ${colorBorde};">
              <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; width: 100%;">
                
                <div class="info-cliente" style="flex: 1; min-width: 240px;">
                  <div style="display: flex; align-items: center; flex-wrap: wrap; gap: 8px;">
                    <strong style="font-size: 1.05rem; color: #fff; cursor: pointer;" onclick="abrirModalEditCliente('${a.id}')" title="Ver o editar ficha del cliente">${a.nombre}</strong> 
                    <span style="font-size: 0.78rem; color: var(--text-dim); background: rgba(255,255,255,0.06); padding: 2px 7px; border-radius: 6px;">${a.dias_semana || 3} días/sem</span>
                    ${badgePresentesMes}
                    ${tagEstado}
                    <span style="font-size: 0.85rem; font-weight: 700; color: ${esBonif ? '#c084fc' : (estaPagado ? 'var(--neon-green)' : '#fff')}; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); padding: 2px 8px; border-radius: 6px;">
                      ${esBonif ? 'Bonificado' : `$${montoNum.toLocaleString('es-AR')}`}
                    </span>
                    ${tieneDeuda ? `<span onclick="abrirModalTrasladarDeuda('${a.id}')" style="cursor: pointer; color: #f59e0b; background: rgba(245, 158, 11, 0.15); border: 1px solid rgba(245, 158, 11, 0.5); font-size: 0.74rem; font-weight: 800; padding: 2px 8px; border-radius: 6px;" title="Arrastra deuda de mes anterior: $${deudaNum.toLocaleString('es-AR')}${a.deuda_motivo ? ' · Motivo: ' + escHtmlEstado(a.deuda_motivo) : ''}">⚠️ Debe mes ant: $${deudaNum.toLocaleString('es-AR')}</span>` : ''}
                    ${a.inactivo ? `<span onclick="abrirModalEditCliente('${a.id}')" style="cursor: pointer; color: #38bdf8; background: rgba(56, 189, 248, 0.12); border: 1px solid rgba(56, 189, 248, 0.4); font-size: 0.73rem; font-weight: 700; padding: 2px 8px; border-radius: 6px;" title="${a.inactivo_motivo ? escHtmlEstado(a.inactivo_motivo) : 'Inactivo temporal'} — clic para abrir la ficha">🌴 Inactivo${diasInactivo !== null ? ` hace ${diasInactivo} d` : ''}</span>` : ''}
                  </div>
                  
                  <div style="display: flex; align-items: center; flex-wrap: wrap; gap: 8px; margin-top: 6px; font-size: 0.8rem; color: var(--text-dim);">
                    <span onclick="abrirModalEditCliente('${a.id}')" style="cursor: pointer; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07); padding: 2px 8px; border-radius: 6px; color: ${tieneProfe ? '#cbd5e1' : 'var(--text-dim)'};" title="Clic para cambiar profesor">
                      👨‍🏫 ${tieneProfe ? `Prof: <strong style="color:#fff;">${a.profesor_cargo}</strong>` : 'Sin profe asignado'}
                    </span>
                    ${tieneDeuda ? `
                      <span onclick="abrirModalTrasladarDeuda('${a.id}')" style="cursor: pointer; background: rgba(245, 158, 11, 0.1); border: 1px solid rgba(245, 158, 11, 0.3); color: #fbbf24; padding: 2px 8px; border-radius: 6px;" title="Clic para ver o editar motivo de la deuda">
                        ⏳ Deuda acumulada: <strong>$${deudaNum.toLocaleString('es-AR')}</strong>${a.deuda_motivo ? ` · Motivo: <span style="color:#fff;">${escHtmlEstado(a.deuda_motivo)}</span>` : ''}
                      </span>
                    ` : ''}
                    ${a.inactivo ? `
                      <span onclick="abrirModalEditCliente('${a.id}')" style="cursor: pointer; background: rgba(56, 189, 248, 0.1); border: 1px solid rgba(56, 189, 248, 0.35); color: #38bdf8; padding: 2px 8px; border-radius: 6px;" title="Clic para ver o editar estado de inactividad">
                        🌴 ${a.inactivo_motivo ? `Motivo: <strong style="color:#fff;">${escHtmlEstado(a.inactivo_motivo)}</strong>` : 'Inactivo temporal'}${fechaInactivoStr ? ` · Desde: ${fechaInactivoStr}` : ''}
                      </span>
                    ` : ''}
                    ${tieneNotas ? `
                      <span onclick="abrirModalEditCliente('${a.id}')" style="cursor: pointer; background: rgba(245, 158, 11, 0.12); border: 1px solid rgba(245, 158, 11, 0.35); color: #fbbf24; padding: 2px 8px; border-radius: 6px;" title="Clic para editar nota">
                        📝 ${a.notas}
                      </span>
                    ` : ''}
                    ${esBonif && a.bonificado_motivo ? `
                      <span onclick="abrirModalEditCliente('${a.id}')" style="cursor: pointer; background: rgba(192, 132, 252, 0.12); border: 1px solid rgba(192, 132, 252, 0.35); color: #c084fc; padding: 2px 8px; border-radius: 6px;" title="Motivo de bonificación">
                        🎁 Motivo: ${escHtmlEstado(a.bonificado_motivo)}
                      </span>
                    ` : ''}
                    ${estaPagado && !esExento ? `
                      <span style="color: var(--text-dim);">
                        📅 Pagó: <strong style="color: var(--neon-green);">${fechaFormateada}</strong> · 👤 Cobró: <strong style="color: var(--neon-green);">${a.ultimo_cobrador || 'No especificado'}</strong>
                      </span>
                    ` : ''}
                  </div>
                </div>
                
                <div style="display: flex; gap: 6px; align-items: center; flex-wrap: wrap; justify-content: flex-end;">
                  ${botonesAccion}
                  ${a.inactivo ? `<button class="btn btn-outline" style="padding: 6px 10px; font-size: 0.82rem; border-radius: 8px; border-color: rgba(56, 189, 248, 0.45); color: #38bdf8; display: inline-flex; align-items: center; gap: 4px;" onclick="reactivarClienteRapido('${a.id}')" title="Volver a marcar como cliente activo">🔄 Reactivar</button>` : ''}
                  <button class="btn btn-outline" style="padding: 6px 10px; font-size: 0.82rem; border-radius: 8px; display: inline-flex; align-items: center; gap: 4px;" onclick="abrirHistorialPagosAlumno('${a.id}', '${encodeURIComponent(a.nombre)}')" title="Historial de Cuotas">📜 Historial</button>
                  <button class="btn btn-outline" style="padding: 6px 10px; font-size: 0.82rem; border-radius: 8px; display: inline-flex; align-items: center; gap: 4px;" onclick="abrirModalEditCliente('${a.id}')" title="Ficha del Cliente (Profe, Notas, Cuota, Borrar)">📋 Ficha</button>
                </div>
              </div>

              ${(!estaPagado && !esExento) ? `
                <div id="panel-cobro-${a.id}" style="display: none; width: 100%; background: rgba(149, 255, 83, 0.05); border: 1px solid rgba(149, 255, 83, 0.25); border-radius: 10px; padding: 10px 12px; flex-direction: column; gap: 8px;">
                  ${tieneDeuda ? `
                    <div style="width: 100%; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 6px; background: rgba(245, 158, 11, 0.12); border: 1px solid rgba(245, 158, 11, 0.3); border-radius: 7px; padding: 6px 10px;">
                      <div style="font-size: 0.8rem; color: #fbbf24;">
                        ⚠️ <strong>Arrastra deuda anterior: $${deudaNum.toLocaleString('es-AR')}</strong>
                        ${a.deuda_motivo ? `<span style="color: #cbd5e1;">(${escHtmlEstado(a.deuda_motivo)})</span>` : ''}
                        <span style="color: #fff; margin-left: 6px;">| Cuota mes: $${montoNum.toLocaleString('es-AR')} | <strong>Total: $${(montoNum + deudaNum).toLocaleString('es-AR')}</strong></span>
                      </div>
                      <div style="display: flex; gap: 6px;">
                        <button type="button" class="btn btn-outline" style="padding: 2px 8px; font-size: 0.74rem; border-color: #f59e0b; color: #fbbf24;" onclick="seleccionarMontoCobroDeuda('${a.id}', ${(montoNum + deudaNum)}, true)">Cobrar Todo ($${(montoNum + deudaNum).toLocaleString('es-AR')})</button>
                        <button type="button" class="btn btn-outline" style="padding: 2px 8px; font-size: 0.74rem; border-color: rgba(255,255,255,0.2); color: var(--text-dim);" onclick="seleccionarMontoCobroDeuda('${a.id}', ${montoNum}, false)">Solo Cuota ($${montoNum.toLocaleString('es-AR')})</button>
                      </div>
                    </div>
                  ` : ''}
                  <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; width: 100%;">
                    <span style="font-size: 0.82rem; color: var(--neon-green); font-weight: 700;">💳 Registrar cobro de cuota:</span>
                    <div style="display: flex; gap: 8px; align-items: center; flex-wrap: wrap;">
                      <input type="date" value="${fechaInput}" id="fecha-${a.id}" style="padding: 5px 8px; border-radius: 7px; font-size: 0.82rem;">
                      <input type="number" value="${tieneDeuda ? (montoNum + deudaNum) : (a.monto || 0)}" style="width: 105px; padding: 5px 8px; border-radius: 7px; font-size: 0.82rem; font-weight: 700;" id="monto-${a.id}" placeholder="Monto $">
                      <select id="cobrador-${a.id}" style="padding: 5px 8px; border-radius: 7px; font-size: 0.82rem;">
                        <option value="" disabled selected>¿Quién recibe?...</option>
                        ${staffData.filter(s => ['nacho','ignacio','zago','lea','leandro','villiani','ernesto','gomez','mariano','elias'].some(kw => String(s.nombre).toLowerCase().includes(kw))).map(s => `<option value="${s.nombre}">Recibe: ${s.nombre.split(' ')[0]}</option>`).join('')}
                      </select>
                      ${tieneDeuda ? `
                        <label style="font-size: 0.78rem; display: flex; align-items: center; gap: 5px; color: #fbbf24; cursor: pointer; user-select: none;" title="Si está marcado, al registrar este cobro se salda y borra la deuda del mes anterior">
                          <input type="checkbox" id="check-cancela-deuda-${a.id}" checked style="width: auto; margin: 0;"> Saldar deuda
                        </label>
                      ` : ''}
                      <button class="btn" style="padding: 5px 12px; border-radius: 7px; font-size: 0.82rem; font-weight: 700;" onclick="actualizarPago(${a.id}, true)">✔ Confirmar Cobro</button>
                      <button class="btn btn-outline" style="padding: 5px 10px; border-radius: 7px; font-size: 0.8rem;" onclick="togglePanelCobroAlumno('${a.id}')">Cancelar</button>
                    </div>
                  </div>
                </div>
              ` : ''}
            </li>
          `;
        }).join('');
      }
  
      function renderizarListaAlumnos(items) {
      const listaTodos = document.getElementById('listaAlumnos');
      const listaPendientes = document.getElementById('listaAlumnosPendientes');
      const listaPagados = document.getElementById('listaAlumnosPagados');
      const listaInactivos = document.getElementById('listaAlumnosInactivos');

      const pendientes = items.filter(a => !estaExentoDeCuota(a) && !a.pago_confirmado);
      const pagados = items.filter(a => !estaExentoDeCuota(a) && a.pago_confirmado);
      
      // En la pestaña de Inactivos, obtenemos los alumnos inactivos directamente desde alumnosData
      // aplicando únicamente los filtros relevantes (buscador de texto y profesor asignado si hay uno seleccionado).
      // Esto evita que filtros de fecha de pago o de estado de cobro los hagan desaparecer.
      const textoBuscador = document.getElementById('buscador')?.value.toLowerCase().trim() || '';
      const profFiltroActivo = document.getElementById('filtroProfesorAlumnos')?.value || '';
      const inactivos = (alumnosData || []).filter(a => {
        if (!a.inactivo) return false;
        if (textoBuscador && !(a.nombre && a.nombre.toLowerCase().includes(textoBuscador))) return false;
        if (profFiltroActivo === '__SIN_ASIGNAR__') {
          if (a.profesor_cargo && String(a.profesor_cargo).trim() !== '') return false;
        } else if (profFiltroActivo) {
          if ((a.profesor_cargo || '').trim().toLowerCase() !== profFiltroActivo.trim().toLowerCase()) return false;
        }
        return true;
      });

      if (listaTodos) {
          let html = renderizarListaAlumnosHTML(items.slice(0, limiteAlumnos));
          if (items.length > limiteAlumnos) {
              html += `<button class="btn btn-outline" style="width: 100%; margin-top: 10px;" onclick="cargarMasAlumnos()">Cargar más (${items.length - limiteAlumnos} restantes)</button>`;
          }
          listaTodos.innerHTML = html;
      }
      if (listaPendientes) {
          let htmlP = renderizarListaAlumnosHTML(pendientes.slice(0, limiteAlumnos));
          if (pendientes.length > limiteAlumnos) {
              htmlP += `<button class="btn btn-outline" style="width: 100%; margin-top: 10px;" onclick="cargarMasAlumnos()">Cargar más (${pendientes.length - limiteAlumnos} restantes)</button>`;
          }
          listaPendientes.innerHTML = htmlP;
      }
      if (listaPagados) {
          let htmlPag = renderizarListaAlumnosHTML(pagados.slice(0, limiteAlumnos));
          if (pagados.length > limiteAlumnos) {
              htmlPag += `<button class="btn btn-outline" style="width: 100%; margin-top: 10px;" onclick="cargarMasAlumnos()">Cargar más (${pagados.length - limiteAlumnos} restantes)</button>`;
          }
          listaPagados.innerHTML = htmlPag;
      }
      if (listaInactivos) {
          if (inactivos.length === 0) {
              listaInactivos.innerHTML = '<li style="color: var(--text-dim); padding: 14px; text-align: center;">No hay clientes inactivos para mostrar.</li>';
          } else {
              let htmlInac = renderizarListaAlumnosHTML(inactivos.slice(0, limiteAlumnos));
              if (inactivos.length > limiteAlumnos) {
                  htmlInac += `<button class="btn btn-outline" style="width: 100%; margin-top: 10px;" onclick="cargarMasAlumnos()">Cargar más (${inactivos.length - limiteAlumnos} restantes)</button>`;
              }
              listaInactivos.innerHTML = htmlInac;
          }
      }
    }

    async function reactivarClienteRapido(id) {
      const cliente = alumnosData.find(a => String(a.id) === String(id));
      if (!cliente) return;
      if (!(await confirmAsync(`¿Querés volver a marcar a ${cliente.nombre} como cliente activo?`))) return;

      const estadoAntes = {
        inactivo: !!cliente.inactivo,
        inactivo_desde: cliente.inactivo_desde || null,
        inactivo_motivo: cliente.inactivo_motivo || null,
        inactivo_pausa_cuota: !!cliente.inactivo_pausa_cuota,
        bonificado: !!cliente.bonificado,
        bonificado_motivo: cliente.bonificado_motivo || null
      };
      const estadoAhora = {
        inactivo: false,
        inactivo_desde: null,
        inactivo_motivo: null,
        inactivo_pausa_cuota: false,
        bonificado: !!cliente.bonificado,
        bonificado_motivo: cliente.bonificado_motivo || null
      };

      const { error } = await _supabase
        .from('alumnos')
        .update({
          inactivo: false,
          inactivo_desde: null,
          inactivo_motivo: null,
          inactivo_pausa_cuota: false
        })
        .eq('id', id);

      if (error) {
        alert('Error al reactivar cliente: ' + error.message);
        return;
      }

      Object.assign(cliente, estadoAhora);
      reconstruirMapaAlumnos();
      actualizarMetricasAlumnos();
      filtrarAlumnos();
      if (typeof renderizarCronogramaDinamico === 'function' && cronogramaData && cronogramaData.turnos) {
        renderizarCronogramaDinamico();
      }
      await sincronizarHistorialEstados(id, cliente.nombre, estadoAntes, estadoAhora);
    }

    async function actualizarPago(id, estado, opts = null) {
      const cliente = alumnosData.find(a => String(a.id) === String(id));
      const tabActivo = document.querySelector('.tab-content.active') || document;
      const montoEl = tabActivo.querySelector(`[id="monto-${id}"]`);
      const monto = (opts && opts.monto !== undefined)
        ? (parseFloat(opts.monto) || 0)
        : (montoEl ? parseFloat(montoEl.value) || 0 : (cliente ? cliente.monto : 0));
      
      const cobradorEl = tabActivo.querySelector(`[id="cobrador-${id}"]`);
      const cobrador = (opts && opts.cobrador !== undefined)
        ? opts.cobrador
        : (cobradorEl ? cobradorEl.value : null);
        
      const fechaEl = tabActivo.querySelector(`[id="fecha-${id}"]`);
      const fechaPagoSeleccionada = (opts && opts.fecha)
        ? opts.fecha
        : (fechaEl ? fechaEl.value : new Date().toISOString().split('T')[0]);

      if (estado && !cobrador) {
        alert('Por favor, seleccione quien recibe el pago.');
        return false;
      }

      if (estado && !fechaPagoSeleccionada) {
        alert('Por favor selecciona una fecha válida para el pago.');
        return false;
      }

      const fechaPagoPrevia = cliente ? cliente.fecha_pago : null;

      // Verificar si cancela deuda acumulada
      const checkCancelaDeuda = tabActivo.querySelector(`[id="check-cancela-deuda-${id}"]`);
      const deudaPrevia = parseFloat(cliente?.deuda_acumulada) || 0;
      const saldarDeuda = (opts && typeof opts.saldarDeuda === 'boolean')
        ? (estado && deudaPrevia > 0 && opts.saldarDeuda)
        : (estado && deudaPrevia > 0 && (!checkCancelaDeuda || checkCancelaDeuda.checked));

      // Si cancela deuda o pagó un total combinado, mantenemos el monto mensual base del cliente para que no se altere su tarifa fija
      const cuotaBase = (cliente && cliente.monto > 0) ? cliente.monto : monto;
      const montoParaAlumno = saldarDeuda ? cuotaBase : monto;

      const updatePayload = { 
        monto: montoParaAlumno, 
        pago_confirmado: estado,
        ultimo_cobrador: estado ? cobrador : null,
        fecha_pago: estado ? fechaPagoSeleccionada : null
      };

      if (saldarDeuda) {
        updatePayload.deuda_acumulada = 0;
        updatePayload.deuda_motivo = null;
        updatePayload.deuda_fecha = null;
      }

      let { error: errAlumno } = await _supabase.from('alumnos').update(updatePayload).eq('id', id);

      // Fallback si la columna deuda_acumulada no existe todavía en Supabase
      if (errAlumno && errAlumno.message && errAlumno.message.includes('deuda')) {
        delete updatePayload.deuda_acumulada;
        delete updatePayload.deuda_motivo;
        delete updatePayload.deuda_fecha;
        const resRetry = await _supabase.from('alumnos').update(updatePayload).eq('id', id);
        errAlumno = resRetry.error;
      }

      if (errAlumno) {
        alert('Error al actualizar cliente: ' + errAlumno.message);
        return false;
      }

      // Si se pasa a Pendiente (estado = false), eliminar el cobro de cuota de ese mes en Libro Diario para que no sume de más
      if (!estado && cliente) {
        const mesRef = (fechaPagoPrevia || new Date().toISOString().split('T')[0]).slice(0, 7);
        const detalleBuscado = (cliente.nombre || '').trim().toLowerCase();
        let listaCaja = cajaData || [];
        if (listaCaja.length === 0) {
          const { data: cajaMes } = await _supabase
            .from('caja_diaria')
            .select('id, tipo, detalle, fecha')
            .eq('tipo', 'ingreso')
            .gte('fecha', `${mesRef}-01`)
            .lte('fecha', `${mesRef}-31`);
          if (Array.isArray(cajaMes)) listaCaja = cajaMes;
        }
        const asientoMatch = listaCaja.find(c =>
          c.tipo === 'ingreso' &&
          (c.detalle || '').trim().toLowerCase().includes(detalleBuscado) &&
          (fechaPagoPrevia ? c.fecha === fechaPagoPrevia : (c.fecha || '').startsWith(mesRef))
        );
        if (asientoMatch && asientoMatch.id) {
          await _supabase.from('caja_diaria').delete().eq('id', asientoMatch.id);
        }
      }

      // Un cobro de $0 no genera asiento en el Libro Diario (no hubo ingreso real)
      if (estado && cliente && monto > 0) {
        const detalleAsiento = saldarDeuda 
          ? `Cobro Cuota Mensual + Deuda Anterior ($${deudaPrevia.toLocaleString('es-AR')}) - ${cliente.nombre}`
          : `Cobro Cuota Mensual - ${cliente.nombre}`;

        const nuevoAsiento = {
          fecha: fechaPagoSeleccionada,
          tipo: 'ingreso',
          detalle: detalleAsiento,
          categoria: 'Cuota',
          cobrador: cobrador,
          monto: monto
        };

        const { data: dataCaja, error: errCaja } = await _supabase
          .from('caja_diaria')
          .insert([nuevoAsiento])
          .select();

        if (errCaja) {
          alert('Error al registrar en Libro Diario: ' + errCaja.message);
        } else if (dataCaja && dataCaja.length > 0) {
          cajaData.unshift(dataCaja[0]);
          renderizarLibroDiario();
        } else {
          cajaData.unshift(nuevoAsiento);
          renderizarLibroDiario();
        }
      }

      await Promise.all([
        cargarDatosAlumnos(),
        cargarLibroDiario()
      ]);
      return true;
    }

    function filtrarAlumnos() {
      limiteAlumnos = 50;
      const texto = document.getElementById('buscador')?.value.toLowerCase() || '';
      const fechaFiltro = document.getElementById('filtroFechaAlumnos')?.value || '';
      const profFiltro = document.getElementById('filtroProfesorAlumnos')?.value || '';
      const cobradorFiltro = document.getElementById('filtroCobradorAlumnos')?.value || '';
      const montoFiltro = parseFloat(document.getElementById('filtroMontoAlumnos')?.value) || 0;
      const estadoFiltro = document.getElementById('filtroEstadoCliente')?.value || '';

      // Si el usuario eligió "Inactivos" en el desplegable y está parado en la pestaña Pendientes o Pagados,
      // lo cambiamos automáticamente a la pestaña Inactivos para que vea a los alumnos de inmediato
      if (estadoFiltro === 'inactivos') {
        const tabPendientes = document.getElementById('tabPendientes');
        const tabPagados = document.getElementById('tabPagados');
        if (tabPendientes?.classList.contains('active') || tabPagados?.classList.contains('active')) {
          cambiarTabClientes('inactivos', document.getElementById('btnTabInactivos'));
          return;
        }
      }

      alumnosFiltradosCache = alumnosData.filter(a => {
        let ok = true;
        if (texto && !a.nombre.toLowerCase().includes(texto)) ok = false;
        if (fechaFiltro && a.fecha_pago !== fechaFiltro) ok = false;
        if (profFiltro === '__SIN_ASIGNAR__') {
          if (a.profesor_cargo && String(a.profesor_cargo).trim() !== '') ok = false;
        } else if (profFiltro) {
          if ((a.profesor_cargo || '').trim().toLowerCase() !== profFiltro.trim().toLowerCase()) ok = false;
        }
        if (cobradorFiltro && a.ultimo_cobrador !== cobradorFiltro) ok = false;
        if (montoFiltro > 0 && parseFloat(a.monto) !== montoFiltro) ok = false;
        if (estadoFiltro === 'pagantes' && a.bonificado) ok = false;
        if (estadoFiltro === 'activos' && a.inactivo) ok = false;
        if (estadoFiltro === 'inactivos' && !a.inactivo) ok = false;
        if (estadoFiltro === 'bonificados' && !a.bonificado) ok = false;
        if (estadoFiltro === 'deuda' && !(parseFloat(a.deuda_acumulada) > 0)) ok = false;
        return ok;
      });
      renderizarListaAlumnos(alumnosFiltradosCache);
      actualizarResaltadoTarjetasClientes();
    }
    
    function cargarMasAlumnos() {
      limiteAlumnos += 50;
      renderizarListaAlumnos(alumnosFiltradosCache);
    }

    // Helper para traer la totalidad de asistencias superando el tope de 1000 filas de PostgREST
    async function traerAsistenciasPaginadas(fechaDesde, fechaHasta) {
      let todas = [];
      let desde = 0;
      const paso = 1000;
      let seguir = true;

      while (seguir) {
        let q = _supabase
          .from('asistencias')
          .select('id, alumno_id, fecha')
          .order('fecha', { ascending: false })
          .range(desde, desde + paso - 1);

        if (fechaDesde) q = q.gte('fecha', fechaDesde);
        if (fechaHasta) q = q.lte('fecha', fechaHasta);

        const { data, error } = await q;
        if (error) {
          console.error("Error al traer asistencias paginadas:", error);
          break;
        }
        if (data && data.length > 0) {
          todas.push(...data);
          if (data.length < paso) {
            seguir = false;
          } else {
            desde += paso;
          }
        } else {
          seguir = false;
        }
      }
      return todas;
    }

    async function cargarAsistencias() {
      const fechaSelInput = document.getElementById('fechaAsistencia');
      if (!fechaSelInput || !fechaSelInput.value) return;

      const fechaSel = fechaSelInput.value;
      
      const fObj = new Date(fechaSel + 'T12:00:00');
      const diaSemanaStr = fObj.toLocaleDateString('es-AR', { weekday: 'long' });
      const diaSemanaCap = diaSemanaStr.charAt(0).toUpperCase() + diaSemanaStr.slice(1);
      const fechaCortaStr = fObj.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' });

      const labelDia = document.getElementById('labelFechaAsistenciaDia');
      if (labelDia) labelDia.innerText = `(${diaSemanaCap})`;

      const subTit = document.getElementById('asistenciasFechaLegibleSubtitulo');
      if (subTit) subTit.innerText = `Presentes y asistencias para el ${diaSemanaCap}, ${fechaCortaStr}`;

      const [anioStr, mesStr] = fechaSel.split('-');
      const anioNum = parseInt(anioStr, 10);
      const mesNum = parseInt(mesStr, 10);

      // Extendemos 7 días hacia atrás del inicio del mes para cubrir la semana completa de fechas que caigan al inicio del mes
      const dInicio = new Date(anioNum, mesNum - 1, 1, 12, 0, 0);
      dInicio.setDate(dInicio.getDate() - 7);
      const [iy, im, id] = [dInicio.getFullYear(), String(dInicio.getMonth() + 1).padStart(2, '0'), String(dInicio.getDate()).padStart(2, '0')];
      const fechaInicio = `${iy}-${im}-${id}`;

      const ultimoDiaNum = new Date(anioNum, mesNum, 0).getDate();
      const fechaFin = `${anioNum}-${String(mesNum).padStart(2, '0')}-${String(ultimoDiaNum).padStart(2, '0')}`;

      // Asegurar que cronogramaData.turnos esté cargado para calcular alumnos esperados
      if (!cronogramaData.turnos || Object.keys(cronogramaData.turnos).length === 0) {
        try { await cargarTurnosSupabase(); } catch (e) { console.warn("Error cargando turnos:", e); }
      }

      // Consulta con paginación automática para nunca quedar limitado por el tope de 1000 filas de Supabase
      const data = await traerAsistenciasPaginadas(fechaInicio, fechaFin);
      asistenciasMesData = data || [];

      actualizarBotonFeriadoUI();
      poblarSelectProfesorAsistencias();
      filtrarAsistencias();
      if (typeof renderizarListaAlumnos === 'function' && Array.isArray(alumnosFiltradosCache) && alumnosFiltradosCache.length > 0) {
        renderizarListaAlumnos(alumnosFiltradosCache);
      }
      if (typeof cargarAlumnosEnRiesgo === 'function') {
        cargarAlumnosEnRiesgo();
      }
    }

    function cambiarFechaAsistenciaRelativa(offset) {
      const input = document.getElementById('fechaAsistencia');
      if (!input || !input.value) return;
      const d = new Date(input.value + 'T12:00:00');
      d.setDate(d.getDate() + offset);
      const [y, m, dia] = [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')];
      input.value = `${y}-${m}-${dia}`;
      cargarAsistencias();
    }

    function irAFechaHoyAsistencia() {
      const input = document.getElementById('fechaAsistencia');
      if (!input) return;
      const fechaLocal = new Date();
      fechaLocal.setMinutes(fechaLocal.getMinutes() - fechaLocal.getTimezoneOffset());
      input.value = fechaLocal.toISOString().split('T')[0];
      cargarAsistencias();
    }

    function poblarSelectProfesorAsistencias() {
      const select = document.getElementById('filtroProfesorAsistencia');
      if (!select || !staffData) return;
      const valorPrevio = select.value;
      const profes = staffData.filter(s => s.rol === 'profesor' && !s.nombre.toLowerCase().includes('eugenio'));
      
      let html = '<option value="">Todos los Profesores</option>';
      profes.forEach(p => {
        html += `<option value="${p.nombre}" ${p.nombre === valorPrevio ? 'selected' : ''}>Prof. ${p.nombre}</option>`;
      });
      select.innerHTML = html;
    }

    // ==========================================
    // GESTIÓN DE DÍAS FERIADOS / HORARIO ESPECIAL
    // ==========================================
    async function cargarFeriados() {
      try {
        const local = localStorage.getItem('ftg_feriados');
        if (local) {
          try { feriadosData = JSON.parse(local) || {}; } catch (e) { feriadosData = {}; }
        } else {
          feriadosData = {};
        }
      } catch (e) {}

      if (typeof _supabase !== 'undefined' && _supabase) {
        try {
          const { data, error } = await _supabase.from('feriados').select('*');
          if (!error && Array.isArray(data)) {
            const mapa = {};
            data.forEach(item => {
              if (item && item.fecha) {
                mapa[item.fecha] = item;
              }
            });
            feriadosData = { ...feriadosData, ...mapa };
            try { localStorage.setItem('ftg_feriados', JSON.stringify(feriadosData)); } catch (e) {}
          }
        } catch (e) {
          console.warn("Tabla feriados no disponible en Supabase aún (usando local):", e);
        }
      }
      actualizarBotonFeriadoUI();
    }

    function obtenerFeriadoDeFecha(fechaStr) {
      if (!fechaStr || !feriadosData) return null;
      return feriadosData[fechaStr] || null;
    }

    function parsearNombresFeriado(texto) {
      if (!texto) return [];
      if (Array.isArray(texto)) return texto;
      return String(texto)
        .split(/[\n,;]+/)
        .map(s => s.trim())
        .filter(s => s.length > 1);
    }

    function actualizarBotonFeriadoUI() {
      const inputFecha = document.getElementById('fechaAsistencia');
      const btn = document.getElementById('btnFeriadoAsistencia');
      if (!inputFecha || !btn) return;

      const fechaSel = inputFecha.value;
      const feriado = obtenerFeriadoDeFecha(fechaSel);

      if (feriado) {
        btn.innerHTML = `<span>🎉 Feriado Activo</span>`;
        btn.style.background = 'rgba(245, 158, 11, 0.2)';
        btn.style.borderColor = '#fbbf24';
        btn.style.color = '#fbbf24';
        btn.title = `Este día está configurado como Feriado (${feriado.modo === 'anotados' ? 'Lista de Google Sheet' : 'Solo presentes'}). Clic para modificar o desactivar.`;
      } else {
        btn.innerHTML = `<span>🎉 Marcar Feriado</span>`;
        btn.style.background = '';
        btn.style.borderColor = '';
        btn.style.color = '';
        btn.title = 'Declarar este día como Feriado o de horario reducido';
      }
    }

    function abrirModalFeriadoAsistencia() {
      const inputFecha = document.getElementById('fechaAsistencia');
      if (!inputFecha || !inputFecha.value) return;
      const fechaSel = inputFecha.value;

      const fObj = new Date(fechaSel + 'T12:00:00');
      const diaSemanaStr = fObj.toLocaleDateString('es-AR', { weekday: 'long' });
      const diaSemanaCap = diaSemanaStr.charAt(0).toUpperCase() + diaSemanaStr.slice(1);
      const fechaCortaStr = fObj.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' });

      const elTit = document.getElementById('feriadoFechaTitulo');
      if (elTit) elTit.innerText = `${diaSemanaCap} ${fechaCortaStr} (${fechaSel})`;

      const modal = document.getElementById('modalFeriadoAsistencia');
      if (!modal) return;

      const feriado = obtenerFeriadoDeFecha(fechaSel);
      const radioPresentes = document.getElementById('radioFeriadoPresentes');
      const radioAnotados = document.getElementById('radioFeriadoAnotados');
      const txtArea = document.getElementById('inputAnotadosFeriado');
      const btnEliminar = document.getElementById('btnEliminarFeriado');

      if (feriado) {
        if (feriado.modo === 'anotados') {
          if (radioAnotados) radioAnotados.checked = true;
        } else {
          if (radioPresentes) radioPresentes.checked = true;
        }
        if (txtArea) txtArea.value = feriado.alumnos || '';
        if (btnEliminar) btnEliminar.style.display = 'inline-block';
      } else {
        if (radioPresentes) radioPresentes.checked = true;
        if (txtArea) txtArea.value = '';
        if (btnEliminar) btnEliminar.style.display = 'none';
      }

      actualizarVisibilidadModoFeriado();
      actualizarContadorAnotadosFeriado();
      modal.style.display = 'flex';
    }

    function cerrarModalFeriadoAsistencia() {
      const modal = document.getElementById('modalFeriadoAsistencia');
      if (modal) modal.style.display = 'none';
    }

    function actualizarVisibilidadModoFeriado() {
      const radioAnotados = document.getElementById('radioFeriadoAnotados');
      const bloque = document.getElementById('bloqueAnotadosFeriado');
      const labelPresentes = document.getElementById('labelModoFeriadoPresentes');
      const labelAnotados = document.getElementById('labelModoFeriadoAnotados');

      const esAnotados = Boolean(radioAnotados && radioAnotados.checked);
      if (bloque) bloque.style.display = esAnotados ? 'flex' : 'none';

      if (labelPresentes) {
        labelPresentes.style.borderColor = !esAnotados ? 'var(--neon-green)' : 'var(--border-color)';
        labelPresentes.style.background = !esAnotados ? 'rgba(149, 255, 83, 0.08)' : 'rgba(255,255,255,0.02)';
      }
      if (labelAnotados) {
        labelAnotados.style.borderColor = esAnotados ? '#60a5fa' : 'var(--border-color)';
        labelAnotados.style.background = esAnotados ? 'rgba(96, 165, 250, 0.08)' : 'rgba(255,255,255,0.02)';
      }
    }

    function actualizarContadorAnotadosFeriado() {
      const txtArea = document.getElementById('inputAnotadosFeriado');
      const elCont = document.getElementById('contadorAnotadosFeriado');
      if (!txtArea || !elCont) return;

      const lista = parsearNombresFeriado(txtArea.value);
      if (lista.length === 0) {
        elCont.innerText = '0 alumnos reconocidos';
        elCont.style.color = 'var(--text-dim)';
        return;
      }

      let encontrados = 0;
      lista.forEach(nom => {
        const resuelto = resolverNombreAlumnoAviso(nom);
        const al = obtenerAlumnoPorNombre(resuelto);
        if (al) encontrados++;
      });

      elCont.innerText = `✓ ${lista.length} anotados (${encontrados} encontrados en la base de alumnos)`;
      elCont.style.color = '#60a5fa';
    }

    async function guardarFeriadoActual() {
      const inputFecha = document.getElementById('fechaAsistencia');
      if (!inputFecha || !inputFecha.value) return;
      const fecha = inputFecha.value;

      const modo = document.getElementById('radioFeriadoAnotados')?.checked ? 'anotados' : 'presentes';
      const textoAnotados = document.getElementById('inputAnotadosFeriado')?.value || '';

      const obj = {
        fecha: fecha,
        modo: modo,
        alumnos: textoAnotados.trim(),
        updated_at: new Date().toISOString()
      };

      feriadosData[fecha] = obj;
      try {
        localStorage.setItem('ftg_feriados', JSON.stringify(feriadosData));
      } catch (e) { console.error("Error guardando en localStorage:", e); }

      // Intentar guardar en Supabase (upsert)
      if (typeof _supabase !== 'undefined' && _supabase) {
        try {
          const { error } = await _supabase
            .from('feriados')
            .upsert(obj, { onConflict: 'fecha' });
          if (error) {
            console.warn("Supabase upsert feriados error (se mantiene en local):", error);
          }
        } catch (e) {
          console.warn("Error de conexión con Supabase:", e);
        }
      }

      cerrarModalFeriadoAsistencia();
      actualizarBotonFeriadoUI();
      filtrarAsistencias();
    }

    async function quitarFeriadoActual() {
      const inputFecha = document.getElementById('fechaAsistencia');
      if (!inputFecha || !inputFecha.value) return;
      const fecha = inputFecha.value;

      if (!(await confirmAsync(`¿Querés desactivar el día ${fecha} como feriado y volver al cronograma habitual?`))) {
        return;
      }

      delete feriadosData[fecha];
      try {
        localStorage.setItem('ftg_feriados', JSON.stringify(feriadosData));
      } catch (e) {}

      if (typeof _supabase !== 'undefined' && _supabase) {
        try {
          await _supabase.from('feriados').delete().eq('fecha', fecha);
        } catch (e) {}
      }

      cerrarModalFeriadoAsistencia();
      actualizarBotonFeriadoUI();
      filtrarAsistencias();
    }

    // Cachés de rendimiento: la resolución de nombres se repite miles de veces al calcular asistencias del mes
    function normalizarTextoComparacion(str) {
      const clave = String(str || '');
      const enCache = _cacheNormTexto.get(clave);
      if (enCache !== undefined) return enCache;
      const res = clave
        .trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/\s+/g, ' ');
      if (_cacheNormTexto.size > 5000) _cacheNormTexto.clear();
      _cacheNormTexto.set(clave, res);
      return res;
    }

    function resolverNombreAlumnoAviso(textoAviso) {
      const raw = String(textoAviso || '').trim();
      if (!raw) return '';
      const enCache = _cacheResolverNombre.get(raw);
      if (enCache !== undefined) return enCache;
      const resultado = _resolverNombreAlumnoAvisoSinCache(raw);
      _cacheResolverNombre.set(raw, resultado);
      return resultado;
    }

    function _resolverNombreAlumnoAvisoSinCache(raw) {
      const directo = obtenerAlumnoPorNombre(raw);
      if (directo && directo.nombre) return directo.nombre.trim().toLowerCase();

      const normTexto = normalizarTextoComparacion(raw);
      if (!normTexto) return raw.toLowerCase();

      let mejorMatch = null;
      let mejorLong = 0;
      const lista = Array.isArray(alumnosData) ? alumnosData : [];

      for (let i = 0; i < lista.length; i++) {
        const al = lista[i];
        if (!al || !al.nombre || al.activo === false) continue;
        const normAl = normalizarTextoComparacion(al.nombre);
        if (!normAl) continue;

        if (normAl === normTexto) {
          return al.nombre.trim().toLowerCase();
        }

        const idx = normTexto.indexOf(normAl);
        if (idx !== -1) {
          const endIdx = idx + normAl.length;
          const okInicio = (idx === 0 || !/[a-z0-9]/.test(normTexto[idx - 1]));
          const okFin = (endIdx === normTexto.length || !/[a-z0-9]/.test(normTexto[endIdx]));
          if (okInicio && okFin && normAl.length > mejorLong) {
            mejorLong = normAl.length;
            mejorMatch = al.nombre.trim().toLowerCase();
          }
        }
      }

      return mejorMatch || raw.toLowerCase();
    }

    function calcularFechaDeDiaSemana(diaNombre, fechaRefISO) {
      const mapaDias = {
        'domingo': 0,
        'lunes': 1,
        'martes': 2,
        'miercoles': 3,
        'miércoles': 3,
        'jueves': 4,
        'viernes': 5,
        'sabado': 6,
        'sábado': 6
      };
      const targetIdx = mapaDias[String(diaNombre || '').trim().toLowerCase()];
      if (targetIdx === undefined) return fechaRefISO || '';

      let dRef;
      if (fechaRefISO && /^\d{4}-\d{2}-\d{2}$/.test(fechaRefISO)) {
        dRef = new Date(fechaRefISO + 'T12:00:00');
      } else {
        dRef = new Date();
        dRef.setHours(12, 0, 0, 0);
      }
      if (isNaN(dRef.getTime())) return fechaRefISO || '';

      const currentIdx = dRef.getDay();
      const offsetToMon = currentIdx === 0 ? -6 : 1 - currentIdx;
      const dMon = new Date(dRef);
      dMon.setDate(dRef.getDate() + offsetToMon);

      const dTarget = new Date(dMon);
      if (targetIdx === 0) {
        dTarget.setDate(dMon.getDate() + 6);
      } else {
        dTarget.setDate(dMon.getDate() + (targetIdx - 1));
      }

      const y = dTarget.getFullYear();
      const m = String(dTarget.getMonth() + 1).padStart(2, '0');
      const d = String(dTarget.getDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    }

    function obtenerFechaEfectivaAviso(a) {
      if (!a) return '';
      if (a.fecha && a.dia) {
        return calcularFechaDeDiaSemana(a.dia, a.fecha);
      }
      return a.fecha || '';
    }

    // Fecha de referencia de la semana que muestra la grilla del Cronograma (domingo => semana que viene)
    function obtenerFechaRefSemanaCrono() {
      const hoyISO = hoyLocalISO();
      if (new Date().getDay() !== 0) return hoyISO;
      const dMan = new Date(hoyISO + 'T12:00:00');
      dMan.setDate(dMan.getDate() + 1);
      return `${dMan.getFullYear()}-${String(dMan.getMonth() + 1).padStart(2, '0')}-${String(dMan.getDate()).padStart(2, '0')}`;
    }

    // true si el aviso corresponde a la semana que muestra la grilla (los de semanas futuras NO van en las celdas)
    function avisoEsDeSemanaMostrada(a) {
      if (!a || !a.dia) return true;
      const fechaEf = obtenerFechaEfectivaAviso(a);
      if (!fechaEf) return true;
      return fechaEf === calcularFechaDeDiaSemana(a.dia, obtenerFechaRefSemanaCrono());
    }

    function obtenerAvisosParaFecha(diaNombre, fechaStr) {
      if (!cronogramaData) return [];
      const fuente = Array.isArray(cronogramaData.avisosHistoricos) && cronogramaData.avisosHistoricos.length > 0
        ? cronogramaData.avisosHistoricos
        : (Array.isArray(cronogramaData.avisos) ? cronogramaData.avisos : []);
      if (fuente.length === 0) return [];

      const diaNorm = normalizarTextoComparacion(diaNombre);
      return fuente.filter(a => {
        if (!a) return false;
        const aDiaNorm = normalizarTextoComparacion(a.dia);
        if (diaNorm && aDiaNorm && aDiaNorm !== diaNorm) return false;
        if (fechaStr) {
          const fechaEf = obtenerFechaEfectivaAviso(a);
          if (fechaEf) return fechaEf === fechaStr;
        }
        return aDiaNorm === diaNorm;
      });
    }

    function obtenerEstadoAvisosAlumnoEnFecha(nombreAlumno, diaNombre, fechaStr) {
      const resultado = {
        horariosHabituales: [],
        horariosEfectivos: [],
        tieneAusencia: false,
        horasAusencia: [],
        tieneCambio: false,
        horasCambio: []
      };
      if (!nombreAlumno || !diaNombre) return resultado;

      const nomBuscado = nombreAlumno.trim().toLowerCase();
      if (cronogramaData && cronogramaData.turnos) {
        Object.keys(cronogramaData.turnos).forEach(k => {
          if (k.startsWith(diaNombre + '-')) {
            const hora = k.split('-')[1];
            const arr = cronogramaData.turnos[k] || [];
            if (arr.some(r => r && r.nombre_alumno && r.nombre_alumno.trim().toLowerCase() === nomBuscado)) {
              if (hora && !resultado.horariosHabituales.includes(hora)) {
                resultado.horariosHabituales.push(hora);
              }
            }
          }
        });
      }
      resultado.horariosHabituales.sort();

      if (!fechaStr) {
        resultado.horariosEfectivos = [...resultado.horariosHabituales];
        return resultado;
      }

      const avisosDia = obtenerAvisosParaFecha(diaNombre, fechaStr);
      avisosDia.forEach(av => {
        if (av.tipo !== 'Ausencia' && av.tipo !== 'Cambio de horario') return;
        const nomResuelto = resolverNombreAlumnoAviso(av.nombre);
        if (nomResuelto !== nomBuscado) return;

        if (av.tipo === 'Ausencia') {
          resultado.tieneAusencia = true;
          if (av.hora && !resultado.horasAusencia.includes(av.hora)) {
            resultado.horasAusencia.push(av.hora);
          }
        } else if (av.tipo === 'Cambio de horario') {
          resultado.tieneCambio = true;
          if (av.hora && !resultado.horasCambio.includes(av.hora)) {
            resultado.horasCambio.push(av.hora);
          }
        }
      });

      let efectivos = [...resultado.horariosHabituales];
      if (resultado.tieneAusencia) {
        if (resultado.horasAusencia.length > 0) {
          efectivos = efectivos.filter(h => !resultado.horasAusencia.includes(h));
          // Si el aviso de ausencia se cargó en otro horario pero el alumno tenía un único turno habitual ese día, también lo cubre
          if (efectivos.length === resultado.horariosHabituales.length && resultado.horariosHabituales.length <= 1) {
            efectivos = [];
          }
        } else {
          efectivos = [];
        }
      }

      if (resultado.tieneCambio) {
        resultado.horasCambio.forEach(h => {
          if (h && !efectivos.includes(h)) efectivos.push(h);
        });
      }

      resultado.horariosEfectivos = efectivos.sort();
      return resultado;
    }

    function tieneTurnosCargadosEnCronograma() {
      if (!cronogramaData || !cronogramaData.turnos) return false;
      return Object.values(cronogramaData.turnos).some(arr => Array.isArray(arr) && arr.length > 0);
    }

    function obtenerAlumnosEsperadosDia(diaNombre, fechaStr) {
      const feriado = obtenerFeriadoDeFecha(fechaStr);
      if (feriado) {
        const setEsperados = new Set();
        if (feriado.modo === 'anotados') {
          const lista = parsearNombresFeriado(feriado.alumnos);
          lista.forEach(nom => {
            const nomLower = resolverNombreAlumnoAviso(nom);
            if (nomLower) {
              const alumnoObj = obtenerAlumnoPorNombre(nomLower);
              if (alumnoObj && (alumnoObj.activo === false || alumnoObj.inactivo)) return;
              setEsperados.add(nomLower);
            }
          });
        } else {
          // 'presentes': esperados son exactamente los que vinieron ese día
          if (Array.isArray(asistenciasMesData)) {
            asistenciasMesData.forEach(ast => {
              if (String(ast.fecha) === String(fechaStr)) {
                const al = (alumnosData || []).find(a => String(a.id) === String(ast.alumno_id));
                if (al && al.nombre) {
                  setEsperados.add(al.nombre.trim().toLowerCase());
                }
              }
            });
          }
        }
        return setEsperados;
      }

      const setNombres = new Set();
      if (cronogramaData && cronogramaData.turnos) {
        Object.keys(cronogramaData.turnos).forEach(k => {
          if (k.startsWith(diaNombre + '-')) {
            const arr = cronogramaData.turnos[k] || [];
            arr.forEach(r => {
              if (r && r.nombre_alumno && r.nombre_alumno.trim()) {
                const nomLower = r.nombre_alumno.trim().toLowerCase();
                const alumnoObj = obtenerAlumnoPorNombre(nomLower);
                if (alumnoObj && (alumnoObj.activo === false || alumnoObj.inactivo)) return; // Inactivos por vacaciones/viaje no se esperan
                setNombres.add(nomLower);
              }
            });
          }
        });
      }

      if (fechaStr) {
        const avisosDia = obtenerAvisosParaFecha(diaNombre, fechaStr);
        const nombresConCambio = new Set();

        // 1. Sumar quienes recuperan / cambian de horario a esta fecha específica
        avisosDia.forEach(av => {
          if (av.tipo === 'Cambio de horario') {
            const nomLower = resolverNombreAlumnoAviso(av.nombre);
            if (!nomLower) return;
            const alumnoObj = obtenerAlumnoPorNombre(nomLower);
            if (alumnoObj && (alumnoObj.activo === false || alumnoObj.inactivo)) return;
            nombresConCambio.add(nomLower);
            setNombres.add(nomLower);
          }
        });

        // 2. Descontar quienes avisaron ausencia para esta fecha específica
        avisosDia.forEach(av => {
          if (av.tipo === 'Ausencia') {
            const nomLower = resolverNombreAlumnoAviso(av.nombre);
            if (!nomLower) return;
            // Si en la misma fecha tiene un cambio de horario (ej. cambió de hora en el mismo día), sigue esperado
            if (nombresConCambio.has(nomLower)) return;
            // Verificar si le queda algún otro turno activo ese mismo día
            const estadoAl = obtenerEstadoAvisosAlumnoEnFecha(nomLower, diaNombre, fechaStr);
            if (estadoAl.horariosEfectivos.length > 0) return;

            // Si a pesar del aviso de ausencia asistió igual ese día, mantenerlo en esperados
            const alumnoObj = obtenerAlumnoPorNombre(nomLower);
            if (alumnoObj && Array.isArray(asistenciasMesData)) {
              const vinoIgual = asistenciasMesData.some(ast => String(ast.alumno_id) === String(alumnoObj.id) && String(ast.fecha) === String(fechaStr));
              if (vinoIgual) return;
            }
            setNombres.delete(nomLower);
          }
        });
      }

      return setNombres;
    }

    function obtenerCantidadEsperadosDia(diaNombre, totalDisponibles, fechaStr) {
      if (diaNombre === "Domingo") return 0;
      const feriado = obtenerFeriadoDeFecha(fechaStr);
      if (feriado) {
        const setNombres = obtenerAlumnosEsperadosDia(diaNombre, fechaStr);
        return setNombres.size;
      }
      const setNombres = obtenerAlumnosEsperadosDia(diaNombre, fechaStr);
      if (setNombres.size > 0 || tieneTurnosCargadosEnCronograma()) return setNombres.size;
      return Math.max(1, Math.round(((totalDisponibles || 10) * 3) / 6));
    }

    function filtrarAsistencias(profesorFiltroClick) {
      const buscador = document.getElementById('buscadorAsistencia');
      const texto = buscador ? buscador.value.toLowerCase().trim() : '';
      const clearBtn = document.getElementById('asistClearSearch');
      if (clearBtn) clearBtn.style.display = texto ? 'block' : 'none';

      const selectProf = document.getElementById('filtroProfesorAsistencia');
      if (profesorFiltroClick !== undefined && selectProf) {
        selectProf.value = profesorFiltroClick;
      }
      const profFiltro = selectProf ? selectProf.value : '';

      const estadoFiltro = document.getElementById('filtroEstadoAsistencia') 
        ? document.getElementById('filtroEstadoAsistencia').value 
        : 'todos';

      const fechaSel = document.getElementById('fechaAsistencia') ? document.getElementById('fechaAsistencia').value : '';

      // Alumnos activos base (no eliminados)
      const alumnosPadron = (alumnosData || []).filter(a => a.activo !== false);
      // Alumnos disponibles para concurrencia (excluye inactivos por vacaciones/viaje)
      const alumnosDisponibles = alumnosPadron.filter(a => !a.inactivo);
      const totalDisponibles = alumnosDisponibles.length;

      const dSel = new Date(fechaSel + 'T12:00:00');
      const nombresDias = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
      const diaSelNombre = nombresDias[dSel.getDay()];
      const esDomingo = (dSel.getDay() === 0);

      // Presentes del día seleccionado (índice por Set: evita recorrer todas las asistencias por cada alumno)
      const idsPresentesFecha = new Set();
      asistenciasMesData.forEach(ast => {
        if (String(ast.fecha) === String(fechaSel)) idsPresentesFecha.add(String(ast.alumno_id));
      });
      const presentesHoy = alumnosPadron.filter(a => idsPresentesFecha.has(String(a.id)));
      const cantPresentes = presentesHoy.length;

      // 1. Asistencia Día (en base al cronograma + avisos de ausencia/recupero de fechaSel)
      let cantEsperadosDia = 0;
      let pctDia = 0;
      if (esDomingo) {
        cantEsperadosDia = 0;
        pctDia = 0;
      } else {
        cantEsperadosDia = obtenerCantidadEsperadosDia(diaSelNombre, totalDisponibles, fechaSel);
        pctDia = cantEsperadosDia > 0 ? Math.round((cantPresentes / cantEsperadosDia) * 100) : 0;
      }

      // Contar avisos de ausencia y recupero en la fecha seleccionada para subtítulo informativo
      let cantAusenciasConAvisoHoy = 0;
      let cantRecuperosHoy = 0;
      if (!esDomingo && fechaSel) {
        const avisosHoy = obtenerAvisosParaFecha(diaSelNombre, fechaSel);
        const setAus = new Set();
        const setCam = new Set();
        avisosHoy.forEach(av => {
          const nom = resolverNombreAlumnoAviso(av.nombre);
          if (!nom) return;
          if (av.tipo === 'Ausencia') setAus.add(nom);
          if (av.tipo === 'Cambio de horario') setCam.add(nom);
        });
        cantAusenciasConAvisoHoy = setAus.size;
        cantRecuperosHoy = setCam.size;
      }

      // 2. Asistencia Semanal (Lunes a Sábado de la semana de fechaSel)
      const offsetToMon = dSel.getDay() === 0 ? -6 : 1 - dSel.getDay();
      const dMon = new Date(dSel);
      dMon.setDate(dSel.getDate() + offsetToMon);

      const hoyObj = new Date();
      hoyObj.setHours(12, 0, 0, 0);

      // Calcular inicio de semana actual
      const diffHoyMon = hoyObj.getDay() === 0 ? -6 : 1 - hoyObj.getDay();
      const dMonHoy = new Date(hoyObj);
      dMonHoy.setDate(hoyObj.getDate() + diffHoyMon);
      const esSemanaActual = (dMon.toDateString() === dMonHoy.toDateString());

      let totalPresSemana = 0;
      let totalEspSemana = 0;
      let diasComputadosSemana = 0;
      let ultimoDiaSemanaNombre = '';

      for (let i = 0; i < 6; i++) { // 0: Lun, 1: Mar, 2: Mié, 3: Jue, 4: Vie, 5: Sáb
        const dDia = new Date(dMon);
        dDia.setDate(dMon.getDate() + i);

        // Si es la semana actual y el día aún no transcurrió, no computarlo
        if (esSemanaActual && dDia > hoyObj && dDia > dSel) {
          continue;
        }

        const diaNom = nombresDias[dDia.getDay()];
        const yStr = dDia.getFullYear();
        const mStr = String(dDia.getMonth() + 1).padStart(2, '0');
        const dStr = String(dDia.getDate()).padStart(2, '0');
        const fechaDiaStr = `${yStr}-${mStr}-${dStr}`;

        const setPres = new Set();
        asistenciasMesData.forEach(ast => {
          if (ast.fecha === fechaDiaStr) {
            setPres.add(String(ast.alumno_id));
          }
        });

        const espDia = obtenerCantidadEsperadosDia(diaNom, totalDisponibles, fechaDiaStr);
        totalPresSemana += setPres.size;
        totalEspSemana += espDia;
        diasComputadosSemana++;
        ultimoDiaSemanaNombre = diaNom;
      }

      const pctSemanal = totalEspSemana > 0 ? Math.round((totalPresSemana / totalEspSemana) * 100) : 0;

      // 3. Asistencia Mensual (Lunes a Sábado del mes seleccionado)
      const [anioSel, mesSel] = fechaSel.split('-').map(Number);
      const ultimoDiaMesNum = new Date(anioSel, mesSel, 0).getDate();
      const anioActual = hoyObj.getFullYear();
      const mesActual = hoyObj.getMonth() + 1;
      const diaActual = hoyObj.getDate();

      const esMesActual = (anioSel === anioActual && mesSel === mesActual);
      const esMesFuturo = (anioSel > anioActual || (anioSel === anioActual && mesSel > mesActual));

      let totalPresMes = 0;
      let totalEspMes = 0;
      let diasComputadosMes = 0;

      if (!esMesFuturo) {
        const limiteDia = esMesActual ? Math.min(ultimoDiaMesNum, Math.max(diaActual, dSel.getDate())) : ultimoDiaMesNum;

        for (let diaN = 1; diaN <= limiteDia; diaN++) {
          const dFechaMes = new Date(anioSel, mesSel - 1, diaN, 12, 0, 0);
          const diaSemIdx = dFechaMes.getDay();
          if (diaSemIdx === 0) continue; // Domingos no se computan

          const diaNom = nombresDias[diaSemIdx];
          const yStr = dFechaMes.getFullYear();
          const mStr = String(dFechaMes.getMonth() + 1).padStart(2, '0');
          const dStr = String(dFechaMes.getDate()).padStart(2, '0');
          const fechaDiaStr = `${yStr}-${mStr}-${dStr}`;

          const setPres = new Set();
          asistenciasMesData.forEach(ast => {
            if (ast.fecha === fechaDiaStr) {
              setPres.add(String(ast.alumno_id));
            }
          });

          const espDia = obtenerCantidadEsperadosDia(diaNom, totalDisponibles, fechaDiaStr);
          totalPresMes += setPres.size;
          totalEspMes += espDia;
          diasComputadosMes++;
        }
      }

      const pctMensual = totalEspMes > 0 ? Math.round((totalPresMes / totalEspMes) * 100) : 0;

      // Actualizar tarjetas de métricas
      const elTotal = document.getElementById('asistMetricaTotalSocios');
      if (elTotal) elTotal.innerText = alumnosPadron.length;

      const elPres = document.getElementById('asistMetricaPresentes');
      if (elPres) elPres.innerText = cantPresentes;
      const elSubPres = document.getElementById('asistSubPresentes');
      if (elSubPres) {
        const cantInactivos = alumnosPadron.length - totalDisponibles;
        const textoInactivos = cantInactivos > 0 ? ` · ${cantInactivos} inactivos` : '';
        const pctPadron = totalDisponibles > 0 ? Math.round((cantPresentes / totalDisponibles) * 100) : 0;
        elSubPres.innerText = `${pctPadron}% de activos (${cantPresentes} de ${totalDisponibles}${textoInactivos})`;
      }

      const elPctDia = document.getElementById('asistMetricaPorcentaje');
      if (elPctDia) elPctDia.innerText = `${pctDia}%`;
      const feriadoActivo = obtenerFeriadoDeFecha(fechaSel);
      const elSubDia = document.getElementById('asistSubDia');
      if (elSubDia) {
        if (esDomingo) {
          elSubDia.innerText = 'Domingo sin actividades';
        } else if (feriadoActivo) {
          const descModo = feriadoActivo.modo === 'anotados' ? 'inscriptos en planilla' : 'asistencias directas';
          elSubDia.innerText = `🎉 Feriado / Horario Especial: ${cantPresentes} de ${cantEsperadosDia} esperados (${descModo})`;
        } else {
          const detallesAvisos = [];
          if (cantAusenciasConAvisoHoy > 0) detallesAvisos.push(`-${cantAusenciasConAvisoHoy} con aviso`);
          if (cantRecuperosHoy > 0) detallesAvisos.push(`+${cantRecuperosHoy} recupera${cantRecuperosHoy > 1 ? 'n' : ''}`);
          const sufijoAvisos = detallesAvisos.length > 0 ? ` (${detallesAvisos.join(' · ')})` : '';
          elSubDia.innerText = `${cantPresentes} de ${cantEsperadosDia} esperados hoy${sufijoAvisos}`;
        }
      }

      const elSemanal = document.getElementById('asistMetricaSemanal');
      if (elSemanal) elSemanal.innerText = `${pctSemanal}%`;
      const elSubSemanal = document.getElementById('asistSubSemanal');
      if (elSubSemanal) {
        if (diasComputadosSemana === 6) {
          elSubSemanal.innerText = `${totalPresSemana} de ${totalEspSemana} esperados (Lun - Sáb)`;
        } else if (diasComputadosSemana > 1) {
          elSubSemanal.innerText = `${totalPresSemana} de ${totalEspSemana} esperados (Lun - ${ultimoDiaSemanaNombre})`;
        } else {
          elSubSemanal.innerText = `${totalPresSemana} de ${totalEspSemana} esperados (Lunes)`;
        }
      }

      const elMensual = document.getElementById('asistMetricaMensual');
      if (elMensual) elMensual.innerText = `${pctMensual}%`;
      const elSubMensual = document.getElementById('asistSubMensual');
      if (elSubMensual) {
        if (esMesFuturo) {
          elSubMensual.innerText = 'Mes futuro';
        } else if (esMesActual) {
          elSubMensual.innerText = `${totalPresMes} de ${totalEspMes} esperados (${diasComputadosMes} días)`;
        } else {
          elSubMensual.innerText = `${totalPresMes} de ${totalEspMes} esperados (mes completo)`;
        }
      }

      const elBadgeHoy = document.getElementById('cantPresentesHoy');
      if (elBadgeHoy) elBadgeHoy.innerText = cantPresentes;

      const esperadosFeriadoSet = feriadoActivo ? obtenerAlumnosEsperadosDia(diaSelNombre, fechaSel) : null;

      // Asignar horarios efectivos y estado de avisos de este día a cada alumno
      alumnosPadron.forEach(a => {
        if (esDomingo) {
          a._estadoAvisoHoy = { horariosHabituales: [], horariosEfectivos: [], tieneAusencia: false, horasAusencia: [], tieneCambio: false, horasCambio: [] };
          a._horariosHoy = [];
        } else if (feriadoActivo) {
          const esEsperado = Boolean(a.nombre && esperadosFeriadoSet && esperadosFeriadoSet.has(a.nombre.trim().toLowerCase()));
          a._estadoAvisoHoy = { horariosHabituales: [], horariosEfectivos: esEsperado ? ['Feriado'] : [], tieneAusencia: false, horasAusencia: [], tieneCambio: false, horasCambio: [] };
          a._horariosHoy = esEsperado ? ['Feriado'] : [];
        } else {
          const est = obtenerEstadoAvisosAlumnoEnFecha(a.nombre, diaSelNombre, fechaSel);
          a._estadoAvisoHoy = est;
          a._horariosHoy = est.horariosEfectivos;
        }
      });

      // Filtrar alumnos para la tabla
      const filtrados = alumnosPadron.filter(a => {
        // Filtro texto
        if (texto && !(a.nombre && a.nombre.toLowerCase().includes(texto))) return false;
        // Filtro profesor
        if (profFiltro && a.profesor_cargo !== profFiltro) return false;
        // Filtro estado
        if (estadoFiltro !== 'todos') {
          const tienePresente = asistenciasMesData.some(ast => String(ast.alumno_id) === String(a.id) && String(ast.fecha) === String(fechaSel));
          const tieneTurnoHoy = a._horariosHoy && a._horariosHoy.length > 0;
          const faltaConAvisoHoy = Boolean(a._estadoAvisoHoy && a._estadoAvisoHoy.tieneAusencia && !tieneTurnoHoy && !tienePresente);
          if (estadoFiltro === 'cronograma' && (a.inactivo || !tieneTurnoHoy)) return false;
          if (estadoFiltro === 'cronograma_pendientes' && (tienePresente || a.inactivo || !tieneTurnoHoy)) return false;
          if (estadoFiltro === 'presentes' && !tienePresente) return false;
          if (estadoFiltro === 'pendientes' && (tienePresente || a.inactivo || faltaConAvisoHoy)) return false;
          if (estadoFiltro === 'inactivos' && !a.inactivo) return false;
        }
        return true;
      });

      renderizarTablaAsistencias(filtrados, diaSelNombre, cantEsperadosDia);
      actualizarResaltadoTarjetasAsistencias();
    }

    function aplicarFiltroTarjetaAsistencia(tipo) {
      const sel = document.getElementById('filtroEstadoAsistencia');
      if (!sel) return;
      if (tipo === 'todos') {
        sel.value = 'todos';
      } else {
        sel.value = (sel.value === tipo) ? 'todos' : tipo;
      }
      filtrarAsistencias();
    }

    function actualizarResaltadoTarjetasAsistencias() {
      const estado = document.getElementById('filtroEstadoAsistencia')?.value || 'todos';
      const cardSocios = document.getElementById('cardAsistSocios');
      const cardPresentes = document.getElementById('cardAsistPresentes');
      const cardDia = document.getElementById('cardAsistDia');
      const cardPendDia = document.getElementById('cardAsistPendientesDia');

      if (cardSocios) {
        const act = (estado === 'todos');
        cardSocios.style.borderColor = act ? 'rgba(255,255,255,0.4)' : 'var(--border-color)';
        cardSocios.style.boxShadow = act ? '0 0 10px rgba(255,255,255,0.08)' : '';
      }
      if (cardPresentes) {
        const act = (estado === 'presentes');
        cardPresentes.style.borderColor = act ? 'var(--neon-green)' : 'var(--border-color)';
        cardPresentes.style.boxShadow = act ? '0 0 12px rgba(149, 255, 83, 0.2)' : '';
      }
      if (cardDia) {
        const act = (estado === 'cronograma');
        cardDia.style.borderColor = act ? 'var(--neon-green)' : 'var(--border-color)';
        cardDia.style.boxShadow = act ? '0 0 12px rgba(149, 255, 83, 0.2)' : '';
      }
      if (cardPendDia) {
        const act = (estado === 'cronograma_pendientes');
        cardPendDia.style.borderColor = act ? '#60a5fa' : 'var(--border-color)';
        cardPendDia.style.boxShadow = act ? '0 0 12px rgba(96, 165, 250, 0.22)' : '';
      }
    }

    function obtenerHorariosAlumnoEnDia(nombreAlumno, diaNombre, fechaStr) {
      if (!nombreAlumno || !diaNombre) return [];
      const est = obtenerEstadoAvisosAlumnoEnFecha(nombreAlumno, diaNombre, fechaStr);
      return est.horariosEfectivos;
    }

    function alternarFiltroCronogramaAsistencias() {
      const sel = document.getElementById('filtroEstadoAsistencia');
      if (!sel) return;
      if (sel.value === 'cronograma' || sel.value === 'cronograma_pendientes') {
        sel.value = 'todos';
      } else {
        sel.value = 'cronograma';
      }
      filtrarAsistencias();
    }

    function limpiarBuscadorAsistencias() {
      const b = document.getElementById('buscadorAsistencia');
      if (b) b.value = '';
      filtrarAsistencias();
    }

    function capturarAsistencia(event, alumnoId) {
      if (event.key === 'Enter' || event.key === '1') {
        event.preventDefault();
        marcarAsistenciaFecha(alumnoId);
      }
    }

    function renderizarTablaAsistencias(items, diaSelNombre = '', cantEsperadosDia = 0) {
      const tbody = document.getElementById('tbodyAsistencias');
      if (!tbody) return;
      tbody.innerHTML = '';

      const contenedorResumen = document.getElementById('resumenProfesores');
      const selectProf = document.getElementById('filtroProfesorAsistencia');
      const profActivo = selectProf ? selectProf.value : '';
      const estadoFiltro = document.getElementById('filtroEstadoAsistencia')
        ? document.getElementById('filtroEstadoAsistencia').value
        : 'todos';
      const esModoCrono = (estadoFiltro === 'cronograma' || estadoFiltro === 'cronograma_pendientes');

      const fechaSel = document.getElementById('fechaAsistencia') ? document.getElementById('fechaAsistencia').value : '';
      const feriadoActivo = obtenerFeriadoDeFecha(fechaSel);

      if (contenedorResumen && staffData && alumnosData) {
        const labelDiaBtn = feriadoActivo
          ? '🎉 Turnos Feriado'
          : (diaSelNombre && diaSelNombre !== 'Domingo' ? `Turnos ${diaSelNombre}` : 'Turnos del día');
        let resumenHTML = `
          <button type="button" class="btn btn-outline" onclick="alternarFiltroCronogramaAsistencias()" style="padding: 4px 12px; font-size: 0.8rem; display: inline-flex; align-items: center; gap: 6px; ${esModoCrono ? 'background: rgba(149, 255, 83, 0.18); color: var(--neon-green); font-weight: 800; border-color: var(--neon-green); box-shadow: 0 0 10px rgba(149, 255, 83, 0.2);' : 'border-color: rgba(149, 255, 83, 0.4); color: var(--neon-green);'}" title="Mostrar solo los alumnos esperados en el Cronograma de este día (incluye recuperos y descuenta ausencias con aviso)">
            <span>📅 ${labelDiaBtn}</span>
            <span style="background: rgba(149, 255, 83, 0.2); padding: 1px 6px; border-radius: 10px; font-size: 0.72rem; color: #fff;">${cantEsperadosDia}</span>
          </button>
          <span style="width: 1px; height: 22px; background: rgba(255,255,255,0.1); margin: 0 2px; align-self: center;"></span>
          <button type="button" class="btn btn-outline" onclick="filtrarAsistencias('')" style="padding: 4px 10px; font-size: 0.8rem; ${!profActivo ? 'background: var(--neon-green); color: #000; font-weight: bold; border-color: var(--neon-green);' : ''}">
            Todos (${alumnosData.length})
          </button>
        `;
        const profesFiltrados = staffData.filter(s => s.rol === 'profesor' && !s.nombre.toLowerCase().includes('eugenio'));
        profesFiltrados.forEach(prof => {
          const cant = alumnosData.filter(a => a.profesor_cargo === prof.nombre).length;
          const esSeleccionado = profActivo === prof.nombre;
          resumenHTML += `
            <button type="button" class="btn btn-outline" onclick="filtrarAsistencias('${prof.nombre}')" style="padding: 4px 10px; font-size: 0.8rem; display: inline-flex; align-items: center; gap: 6px; ${esSeleccionado ? 'background: var(--neon-green); color: #000; font-weight: bold; border-color: var(--neon-green);' : ''}">
              <span>${prof.nombre}</span>
              <span style="background: rgba(255,255,255,0.15); padding: 1px 6px; border-radius: 10px; font-size: 0.72rem;">${cant}</span>
            </button>
          `;
        });
        contenedorResumen.innerHTML = resumenHTML;
      }

      if (!items || items.length === 0) {
        let msgVacio = 'No se encontraron alumnos con los filtros seleccionados.';
        if (esModoCrono) {
          msgVacio = `No hay alumnos esperados en el Cronograma para este día (${diaSelNombre || 'fecha seleccionada'}) con los filtros actuales.`;
        } else if (estadoFiltro === 'inactivos') {
          msgVacio = profActivo
            ? `No hay alumnos inactivos asignados al Prof. ${profActivo}. Podés tocar el botón "Todos" arriba para ver los inactivos de otros profesores.`
            : 'No hay alumnos inactivos registrados para mostrar.';
        }
        tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--text-dim); padding: 20px;">${msgVacio}</td></tr>`;
        return;
      }

      let listaParaRender = [...items];
      if (esModoCrono) {
        listaParaRender.sort((a, b) => {
          const hA = (a._horariosHoy && a._horariosHoy[0]) || '99:99';
          const hB = (b._horariosHoy && b._horariosHoy[0]) || '99:99';
          if (hA !== hB) return hA.localeCompare(hB);
          return (a.nombre || '').localeCompare(b.nombre || '', 'es');
        });
      }

      let horaGrupoActual = null;
      let filasHTML = '';

      listaParaRender.forEach(a => {
        const diasSemana = a.dias_semana || 3;
        const idAlumnoStr = String(a.id);
        const profActual = a.profesor_cargo || '';
        const horariosHoy = a._horariosHoy || [];
        const estAviso = a._estadoAvisoHoy || { tieneAusencia: false, horasAusencia: [], tieneCambio: false, horasCambio: [], horariosHabituales: [] };

        if (esModoCrono) {
          const horaPpal = horariosHoy[0] || 'Sin horario';
          if (horaPpal !== horaGrupoActual) {
            horaGrupoActual = horaPpal;
            const alumnosDelTurno = listaParaRender.filter(al => ((al._horariosHoy && al._horariosHoy[0]) || 'Sin horario') === horaPpal);
            const presDelTurno = alumnosDelTurno.filter(al =>
              asistenciasMesData.some(ast => String(ast.alumno_id) === String(al.id) && String(ast.fecha) === String(fechaSel))
            ).length;
            const etiquetaTurno = horaPpal === 'Feriado' ? '🎉 Horario Especial / Feriado' : `🕒 Turno ${horaPpal} hs`;
            filasHTML += `
              <tr style="background: rgba(149, 255, 83, 0.06); border-top: 1px solid rgba(149, 255, 83, 0.22); border-bottom: 1px solid rgba(149, 255, 83, 0.14);">
                <td colspan="7" style="padding: 7px 14px; font-weight: 800; color: var(--neon-green); font-size: 0.84rem; letter-spacing: 0.4px;">
                  <div style="display: flex; justify-content: space-between; align-items: center;">
                    <span>${etiquetaTurno}</span>
                    <span style="font-size: 0.76rem; color: var(--text-dim); font-weight: 600;">${presDelTurno} de ${alumnosDelTurno.length} presentes</span>
                  </div>
                </td>
              </tr>
            `;
          }
        }

        const asistenciasAlumnoMes = asistenciasMesData.filter(ast => String(ast.alumno_id) === idAlumnoStr);
        const presentesCantidad = asistenciasAlumnoMes.length;
        const yaVinoHoy = asistenciasAlumnoMes.some(ast => String(ast.fecha) === String(fechaSel));

        const opcionesProfesores = (staffData || []).map(s => 
          `<option value="${s.nombre}" ${s.nombre === profActual ? 'selected' : ''}>${s.nombre}</option>`
        ).join('');

        let badgeHorario = '';
        if (feriadoActivo && horariosHoy.includes('Feriado')) {
          badgeHorario = `<span style="font-size: 0.7rem; color: #fbbf24; background: rgba(245, 158, 11, 0.15); border: 1px solid rgba(245, 158, 11, 0.45); padding: 1px 6px; border-radius: 4px; font-weight: 700;" title="Esperado por horario especial de Feriado">🎉 Feriado</span>`;
        } else if (horariosHoy.length > 0) {
          if (estAviso.tieneCambio) {
            badgeHorario = `<span style="font-size: 0.7rem; color: #fbbf24; background: rgba(245, 158, 11, 0.15); border: 1px solid rgba(245, 158, 11, 0.45); padding: 1px 6px; border-radius: 4px; font-weight: 700;" title="Cambio de horario temporal / Recupera hoy (${diaSelNombre})">🟡 Recupera ${horariosHoy.join(' / ')} hs</span>`;
          } else {
            badgeHorario = `<span style="font-size: 0.7rem; color: var(--neon-green); background: rgba(149, 255, 83, 0.1); border: 1px solid rgba(149, 255, 83, 0.3); padding: 1px 6px; border-radius: 4px; font-weight: 700;" title="Horario en Cronograma (${diaSelNombre})">🕒 ${horariosHoy.join(' / ')} hs</span>`;
          }
        } else if (estAviso.tieneAusencia) {
          const detalleHoraAus = (estAviso.horariosHabituales && estAviso.horariosHabituales.length > 0)
            ? ` (${estAviso.horariosHabituales.join('/')} hs)`
            : (estAviso.horasAusencia.length > 0 ? ` (${estAviso.horasAusencia.join('/')} hs)` : '');
          badgeHorario = `<span style="font-size: 0.7rem; color: #f87171; background: rgba(239, 68, 68, 0.14); border: 1px solid rgba(239, 68, 68, 0.4); padding: 1px 6px; border-radius: 4px; font-weight: 700;" title="Avisó ausencia para esta fecha (no suma como esperado hoy)">🔴 Avisó falta${detalleHoraAus}</span>`;
        }

        filasHTML += `
          <tr style="transition: background 0.15s;">
            <td>
              <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
                <strong style="font-size: 0.95rem; color: #fff;">${a.nombre}</strong>
                ${badgeHorario}
                ${a.inactivo ? `<span style="font-size: 0.7rem; color: #38bdf8; background: rgba(56, 189, 248, 0.12); border: 1px solid rgba(56, 189, 248, 0.4); padding: 1px 6px; border-radius: 4px; font-weight: 700;" title="Inactivo temporal: ${escHtmlEstado(a.inactivo_motivo || 'Vacaciones')}">🌴 Inactivo</span>` : ''}
              </div>
            </td>
            <td style="text-align: center;">
              ${yaVinoHoy 
                ? `<button class="btn btn-danger" style="padding: 5px 10px; font-size: 0.82rem; white-space: nowrap;" onclick="quitarAsistenciaFecha('${a.id}')">✕ Quitar Presente</button>`
                : `<button class="btn" style="padding: 6px 12px; font-size: 0.85rem; font-weight: 700; background: var(--neon-green); color: #000; white-space: nowrap;" onclick="marcarAsistenciaFecha('${a.id}')">✓ Marcar Presente</button>`
              }
            </td>
            <td>
              ${yaVinoHoy 
                ? `<span class="badge-presente" style="display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px; border-radius: 6px; font-weight: 700; font-size: 0.82rem;">✓ Presente hoy</span>` 
                : (a.inactivo 
                    ? `<span style="color: #38bdf8; font-size: 0.82rem; padding: 4px 6px; font-weight: 600;">🌴 Inactivo</span>` 
                    : (estAviso.tieneAusencia && horariosHoy.length === 0
                        ? `<span style="color: #f87171; font-size: 0.82rem; padding: 4px 6px; font-weight: 600;" title="No se contabiliza como falta sin aviso en el esperado del día">🔴 Avisó falta</span>`
                        : `<span style="color: var(--text-dim); font-size: 0.85rem; padding: 4px 6px;">— Pendiente</span>`
                      )
                  )}
            </td>
            <td>
              <div style="display: flex; align-items: center; gap: 8px;">
                <span id="cant-presentes-${a.id}" style="font-weight: 800; color: var(--neon-green); font-size: 1.1rem;">
                  ${presentesCantidad}
                </span>
                <span style="font-size: 0.8rem; color: var(--text-dim);">asistencias</span>
              </div>
            </td>
            <td style="text-align: center;">
              <button class="btn btn-outline" style="padding: 4px 10px; font-size: 0.82rem; white-space: nowrap;" onclick="verHistorialAlumno('${a.id}', '${encodeURIComponent(a.nombre || '')}')">
                📅 Historial (${presentesCantidad})
              </button>
            </td>
            <td>
              <select onchange="actualizarDiasSemana(${a.id}, this.value)" style="padding: 5px 8px; font-size: 0.85rem; border-radius: 6px; border: 1px solid var(--border-color); background: #14141D; color: #fff;">
                ${[1, 2, 3, 4, 5].map(d => `<option value="${d}" ${d === diasSemana ? 'selected' : ''}>${d} días/sem</option>`).join('')}
              </select>
            </td>
            <td>
              <select onchange="actualizarProfesorCargo(${a.id}, this.value)" style="padding: 5px 8px; font-size: 0.85rem; border-radius: 6px; border: 1px solid var(--border-color); background: #14141D; color: #fff;">
                <option value="">Sin asignar</option>
                ${opcionesProfesores}
              </select>
            </td>
          </tr>
        `;
      });

      tbody.innerHTML = filasHTML;
    }

    function abrirModalAsistenciaMasiva() {
      const fechaSel = document.getElementById('fechaAsistencia').value;
      if (!fechaSel) return alert('Selecciona una fecha primero.');
      
      const fechaFormateada = new Date(fechaSel + 'T12:00:00').toLocaleDateString('es-AR', {
        day: '2-digit', month: '2-digit', year: 'numeric'
      });
      document.getElementById('fechaAsistenciaMasivaTitulo').innerText = fechaFormateada;
      
      document.getElementById('buscadorMasivoAsistencia').value = '';
      renderizarListaMasivaAsistencia();
      actualizarContadorMasivo();
      document.getElementById('modalAsistenciaMasiva').style.display = 'flex';
    }
    
    function cerrarModalAsistenciaMasiva() {
      document.getElementById('modalAsistenciaMasiva').style.display = 'none';
      document.getElementById('buscadorMasivoAsistencia').value = '';
    }
    
    function renderizarListaMasivaAsistencia() {
      const contenedor = document.getElementById('listaAsistenciaMasiva');
      const fechaSel = document.getElementById('fechaAsistencia').value;
      const soloCrono = document.getElementById('chkSoloCronoMasivo') && document.getElementById('chkSoloCronoMasivo').checked;

      const dSel = fechaSel ? new Date(fechaSel + 'T12:00:00') : new Date();
      const nombresDias = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
      const diaSelNombre = nombresDias[dSel.getDay()];
      const esDomingo = (dSel.getDay() === 0);
      
      let html = '';
      let activos = (alumnosData || []).filter(a => a.activo !== false);
      activos.forEach(a => {
        if (esDomingo) {
          a._estadoAvisoMasivo = { horariosEfectivos: [], tieneCambio: false, tieneAusencia: false };
          a._horariosHoyMasivo = [];
        } else {
          const est = obtenerEstadoAvisosAlumnoEnFecha(a.nombre, diaSelNombre, fechaSel);
          a._estadoAvisoMasivo = est;
          a._horariosHoyMasivo = est.horariosEfectivos;
        }
      });

      if (soloCrono) {
        activos = activos
          .filter(a => !a.inactivo && a._horariosHoyMasivo && a._horariosHoyMasivo.length > 0)
          .sort((a, b) => {
            const hA = a._horariosHoyMasivo[0] || '99:99';
            const hB = b._horariosHoyMasivo[0] || '99:99';
            if (hA !== hB) return hA.localeCompare(hB);
            return (a.nombre || '').localeCompare(b.nombre || '', 'es');
          });
      }

      let cantidadRenderizados = 0;
      
      activos.forEach(a => {
        const yaTiene = asistenciasMesData.some(as => String(as.alumno_id) === String(a.id) && as.fecha === fechaSel);
        if (yaTiene) return;
        
        cantidadRenderizados++;
        const esCambio = a._estadoAvisoMasivo && a._estadoAvisoMasivo.tieneCambio;
        const badgeHora = (a._horariosHoyMasivo && a._horariosHoyMasivo.length > 0)
          ? (esCambio
              ? `<span style="font-size: 0.7rem; color: #fbbf24; background: rgba(245, 158, 11, 0.15); border: 1px solid rgba(245, 158, 11, 0.4); padding: 1px 5px; border-radius: 4px; margin-left: auto; font-weight: 700;">🟡 ${a._horariosHoyMasivo[0]} hs</span>`
              : `<span style="font-size: 0.7rem; color: var(--neon-green); background: rgba(149, 255, 83, 0.1); padding: 1px 5px; border-radius: 4px; margin-left: auto; font-weight: 700;">${a._horariosHoyMasivo[0]} hs</span>`)
          : '';
        html += `
          <label class="item-masivo-asistencia" style="display: flex; align-items: center; gap: 8px; cursor: pointer; padding: 7px 10px; border-radius: 6px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.05); transition: background 0.15s;" data-nombre="${a.nombre.toLowerCase()}">
            <input type="checkbox" class="chk-masivo-asistencia" value="${a.id}" onchange="actualizarContadorMasivo()" style="cursor: pointer;">
            <span style="font-size: 0.9rem;">${a.nombre}</span>
            ${badgeHora}
          </label>
        `;
      });
      
      if (cantidadRenderizados === 0) {
        html = `<div style="color: var(--text-dim); grid-column: 1/-1; text-align: center; padding: 20px;">${soloCrono ? 'No quedan alumnos pendientes con turno en el Cronograma para esta fecha.' : 'Todos los alumnos activos ya tienen presente registrado para esta fecha.'}</div>`;
      }
      contenedor.innerHTML = html;
      filtrarListaMasivaAsistencia();
      actualizarContadorMasivo();
    }

    function filtrarListaMasivaAsistencia() {
      const filtro = document.getElementById('buscadorMasivoAsistencia').value.toLowerCase();
      const items = document.querySelectorAll('.item-masivo-asistencia');
      items.forEach(item => {
        const nombre = item.getAttribute('data-nombre');
        if (filtro && !nombre.includes(filtro)) {
          item.style.display = 'none';
        } else {
          item.style.display = 'flex';
        }
      });
    }

    function seleccionarTodosMasivo(marcar) {
      const chks = document.querySelectorAll('.chk-masivo-asistencia');
      chks.forEach(chk => {
        const item = chk.closest('.item-masivo-asistencia');
        if (item && item.style.display !== 'none') {
          chk.checked = marcar;
        }
      });
      actualizarContadorMasivo();
    }

    function actualizarContadorMasivo() {
      const cant = document.querySelectorAll('.chk-masivo-asistencia:checked').length;
      const el = document.getElementById('contadorSeleccionadosMasivo');
      if (el) el.innerText = `Seleccionados: ${cant} alumno${cant === 1 ? '' : 's'}`;
    }
    
    async function guardarAsistenciaMasiva() {
      const chks = document.querySelectorAll('.chk-masivo-asistencia:checked');
      if (chks.length === 0) return alert('Selecciona al menos un alumno.');
      
      const fechaSel = document.getElementById('fechaAsistencia').value;
      if (!fechaSel) return alert('Fecha inválida.');

      const btn = document.getElementById('btnGuardarMasivoAsistencia');
      if (btn) {
        btn.disabled = true;
        btn.innerText = 'Guardando...';
      }
      
      const inserts = Array.from(chks).map(chk => ({
        alumno_id: parseInt(chk.value, 10),
        fecha: fechaSel
      }));

      try {
        const { error } = await _supabase.from('asistencias').insert(inserts);
        if (error) {
          alert('Error al guardar asistencias: ' + error.message);
        } else {
          // Actualización optimista en memoria
          inserts.forEach(ins => {
            asistenciasMesData.push(ins);
          });
          cerrarModalAsistenciaMasiva();
          filtrarAsistencias();
          if (typeof renderizarListaAlumnos === 'function' && Array.isArray(alumnosFiltradosCache) && alumnosFiltradosCache.length > 0) {
            renderizarListaAlumnos(alumnosFiltradosCache);
          }
          if (typeof cargarAlumnosEnRiesgo === 'function') {
            cargarAlumnosEnRiesgo();
          }
          await cargarAsistencias();
        }
      } catch (err) {
        alert('Error de conexión: ' + err.message);
      } finally {
        if (btn) {
          btn.disabled = false;
          btn.innerText = 'Guardar Presentes';
        }
      }
    }

    function abrirModalPresentesHoy() {
      const fechaSel = document.getElementById('fechaAsistencia').value;
      const fObj = new Date(fechaSel + 'T12:00:00');
      const fechaFormateada = fObj.toLocaleDateString('es-AR', {
        weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric'
      });

      document.getElementById('modalPresentesTitulo').innerText = `Presentes: ${fechaFormateada}`;
      const contLista = document.getElementById('modalListaPresentes');

      const alumnosPresentes = (alumnosData || []).filter(a => 
        asistenciasMesData.some(ast => String(ast.alumno_id) === String(a.id) && String(ast.fecha) === String(fechaSel))
      );

      if (alumnosPresentes.length === 0) {
        contLista.innerHTML = `<p style="color: var(--text-dim); text-align: center; padding: 20px;">No hay asistencias registradas para esta fecha.</p>`;
      } else {
        contLista.innerHTML = alumnosPresentes.map((a, i) => `
          <div style="display: flex; justify-content: space-between; align-items: center; background: #14141D; padding: 10px 14px; border-radius: 8px; border: 1px solid var(--border-color);">
            <div>
              <strong style="color: #fff;">${i + 1}. ${a.nombre}</strong>
              ${a.profesor_cargo ? `<span style="font-size: 0.8rem; color: var(--text-dim); margin-left: 6px;">(Prof: ${a.profesor_cargo})</span>` : ''}
            </div>
            <span class="badge-presente" style="padding: 2px 8px; border-radius: 4px; font-size: 0.8rem;">✓ Presente</span>
          </div>
        `).join('');
      }

      document.getElementById('modalPresentesDia').style.display = 'flex';
    }

    function cerrarModalPresentesHoy() {
      document.getElementById('modalPresentesDia').style.display = 'none';
    }

    function copiarListadoPresentesWhatsApp() {
      const fechaSel = document.getElementById('fechaAsistencia').value;
      const fObj = new Date(fechaSel + 'T12:00:00');
      const fechaFormateada = fObj.toLocaleDateString('es-AR', {
        weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric'
      });

      const alumnosPresentes = (alumnosData || []).filter(a => 
        asistenciasMesData.some(ast => String(ast.alumno_id) === String(a.id) && String(ast.fecha) === String(fechaSel))
      );

      if (alumnosPresentes.length === 0) {
        alert('No hay alumnos presentes para copiar.');
        return;
      }

      let texto = `🏋️ FTG Fitness - Presentes\n📅 ${fechaFormateada}\n👥 Total: ${alumnosPresentes.length} alumnos\n\n`;
      alumnosPresentes.forEach((a, i) => {
        texto += `${i + 1}. ${a.nombre}${a.profesor_cargo ? ' (Prof: ' + a.profesor_cargo + ')' : ''}\n`;
      });

      navigator.clipboard.writeText(texto).then(() => {
        alert('¡Listado copiado al portapapeles! Listo para pegar en WhatsApp.');
      }).catch(err => {
        alert('No se pudo copiar automáticamente: ' + err.message);
      });
    }

    async function actualizarProfesorCargo(alumnoId, nombreProfesor) {
      const alumno = alumnosData.find(a => String(a.id) === String(alumnoId));
      if (alumno) alumno.profesor_cargo = nombreProfesor;

      const { error } = await _supabase
        .from('alumnos')
        .update({ profesor_cargo: nombreProfesor })
        .eq('id', alumnoId);

      if (error) {
        alert('Error al actualizar el profesor a cargo: ' + error.message);
      }
    }

    async function marcarAsistenciaFecha(alumnoId) {
      const fechaSel = document.getElementById('fechaAsistencia').value;
      if (!fechaSel) return alert('Seleccioná una fecha válida.');

      const alumno = alumnosData.find(a => String(a.id) === String(alumnoId));
      if (alumno && alumno.inactivo) {
        const motivo = alumno.inactivo_motivo ? ` (${alumno.inactivo_motivo})` : '';
        const confirmar = await confirmAsync(
          `El cliente "${alumno.nombre}" figura actualmente como INACTIVO${motivo}.\n\n¿Deseas reactivarlo como cliente activo a partir de hoy?`
        );
        if (confirmar) {
          const hoy = hoyLocalISO();
          const idTxt = String(alumno.id);
          await _supabase.from('alumnos').update({
            inactivo: false,
            inactivo_desde: null,
            inactivo_motivo: null,
            inactivo_pausa_cuota: false
          }).eq('id', alumno.id);

          await _supabase.from('alumno_estado_historial')
            .update({ fecha_hasta: hoy })
            .eq('alumno_id', idTxt)
            .eq('tipo', 'inactivo')
            .is('fecha_hasta', null);

          alumno.inactivo = false;
          alumno.inactivo_desde = null;
          alumno.inactivo_motivo = null;
          alumno.inactivo_pausa_cuota = false;

          actualizarMetricasAlumnos();
          filtrarAlumnos();
        }
      }

      // Actualización optimista en memoria para respuesta instantánea
      const nuevoRegistro = { alumno_id: alumnoId, fecha: fechaSel };
      asistenciasMesData.push(nuevoRegistro);
      filtrarAsistencias();

      const { error } = await _supabase
        .from('asistencias')
        .insert([{ alumno_id: alumnoId, fecha: fechaSel }]);

      if (error) {
        if (error.code === '23505') {
          // El presente ya existía en la base de datos: asegurar que quede en memoria y en pantalla como Presente
          if (!asistenciasMesData.some(ast => String(ast.alumno_id) === String(alumnoId) && String(ast.fecha) === String(fechaSel))) {
            asistenciasMesData.push(nuevoRegistro);
          }
          if (typeof asistenciasCronoData !== 'undefined' && Array.isArray(asistenciasCronoData)) {
            if (!asistenciasCronoData.some(ast => String(ast.alumno_id) === String(alumnoId) && String(ast.fecha) === String(fechaSel))) {
              asistenciasCronoData.push(nuevoRegistro);
            }
          }
          filtrarAsistencias();
          if (typeof renderizarCronogramaDinamico === 'function') renderizarCronogramaDinamico();
          if (typeof renderizarListaAlumnos === 'function' && Array.isArray(alumnosFiltradosCache) && alumnosFiltradosCache.length > 0) {
            renderizarListaAlumnos(alumnosFiltradosCache);
          }
          alert('El alumno ya tenía registrado el presente en la base de datos. Se actualizó la vista.');
          return;
        }

        // Revertir optimismo solo ante otros errores
        asistenciasMesData = asistenciasMesData.filter(ast => !(String(ast.alumno_id) === String(alumnoId) && String(ast.fecha) === String(fechaSel)));
        if (typeof asistenciasCronoData !== 'undefined' && Array.isArray(asistenciasCronoData)) {
          asistenciasCronoData = asistenciasCronoData.filter(ast => !(String(ast.alumno_id) === String(alumnoId) && String(ast.fecha) === String(fechaSel)));
        }
        filtrarAsistencias();
        alert('Error al registrar asistencia: ' + error.message);
      }
    }

    async function quitarAsistenciaFecha(alumnoId) {
      const fechaSel = document.getElementById('fechaAsistencia').value;

      // Actualización optimista en memoria para respuesta instantánea
      const backup = [...asistenciasMesData];
      asistenciasMesData = asistenciasMesData.filter(ast => !(String(ast.alumno_id) === String(alumnoId) && String(ast.fecha) === String(fechaSel)));
      filtrarAsistencias();

      const { error } = await _supabase
        .from('asistencias')
        .delete()
        .eq('alumno_id', alumnoId)
        .eq('fecha', fechaSel);

      if (error) {
        asistenciasMesData = backup;
        filtrarAsistencias();
        alert('Error al remover asistencia: ' + error.message);
      }
    }

    async function verHistorialAlumno(alumnoId, nombreAlumnoRaw) {
      let nombreAlumno = nombreAlumnoRaw || '';
      try {
        if (typeof nombreAlumno === 'string' && nombreAlumno.includes('%')) {
          nombreAlumno = decodeURIComponent(nombreAlumno);
        }
      } catch (e) {
        console.warn('Error al decodificar nombre:', e);
      }

      document.getElementById('modalAlumnoTitulo').innerText = `Historial: ${nombreAlumno}`;
      const divFechas = document.getElementById('modalListaFechas');
      divFechas.innerHTML = '<div class="skeleton skeleton-row" style="width: 100%; height: 38px;"></div>';
      document.getElementById('modalHistorialAsistencia').style.display = 'flex';

      const { data, error } = await _supabase
        .from('asistencias')
        .select('fecha')
        .eq('alumno_id', alumnoId)
        .order('fecha', { ascending: false });

      if (error) {
        console.error('Error al cargar historial de asistencias:', error);
        divFechas.innerHTML = `<span style="color: var(--danger-color);">Error al cargar historial: ${error.message}</span>`;
        return;
      }

      if (!data || data.length === 0) {
        divFechas.innerHTML = '<span style="color: var(--text-dim); padding: 8px 0;">No hay asistencias registradas aún para este alumno.</span>';
        return;
      }

      document.getElementById('modalAlumnoTitulo').innerText = `Historial: ${nombreAlumno} (${data.length} asistencia${data.length === 1 ? '' : 's'})`;

      divFechas.innerHTML = data.map(item => {
        const fStr = new Date(item.fecha + 'T12:00:00').toLocaleDateString('es-AR', {
          weekday: 'short',
          day: '2-digit',
          month: '2-digit',
          year: 'numeric'
        });
        return `<div class="tag-fecha">📅 <strong>${fStr}</strong></div>`;
      }).join('');
    }

    function cerrarModalHistorial() {
      document.getElementById('modalHistorialAsistencia').style.display = 'none';
    }

    async function actualizarDiasSemana(alumnoId, nuevosDias) {
      const diasNum = parseInt(nuevosDias, 10);
      const alumno = alumnosData.find(a => String(a.id) === String(alumnoId));
      if (alumno) alumno.dias_semana = diasNum;

      const { error } = await _supabase.from('alumnos').update({ dias_semana: diasNum }).eq('id', alumnoId);
      if (error) alert('Error al actualizar días semanales: ' + error.message);
    }

    async function cargarAuditoriaCierreMensual() {
      try {
        const elFiltro = document.getElementById('cierreMesFiltro');
        if (!elFiltro || !elFiltro.value) return;

        const periodo = elFiltro.value;
        const [anioStr, mesStr] = periodo.includes('-') ? periodo.split('-') : [new Date().getFullYear(), periodo];
        const anioNum = parseInt(anioStr, 10);
        const mesNum = parseInt(mesStr, 10);

        const fechaInicio = `${anioNum}-${String(mesNum).padStart(2, '0')}-01`;
        const ultimoDiaNum = new Date(anioNum, mesNum, 0).getDate();
        const fechaFin = `${anioNum}-${String(mesNum).padStart(2, '0')}-${String(ultimoDiaNum).padStart(2, '0')}`;

        const registros = cajaData.filter(r => r.fecha >= fechaInicio && r.fecha <= fechaFin);

        let totalIngresos = 0;
        let totalEgresosGeneral = 0;
        let cantCuotas = 0;
        let totalMontoCuotas = 0;
        let resumenIngresos = {};
        let resumenEgresos = {};
        let desgloseSueldosEgresos = { staff: 0, socios: 0 };

        const listadoSocios = ['Nacho', 'Lea', 'Mariano', 'Elias', 'Ernesto', 'Gym'];

        const mapearIntegrante = (...valores) => {
          for (let val of valores) {
            if (!val) continue;
            const txt = String(val).toLowerCase().trim();
            if (txt.includes('nacho') || txt.includes('ignacio') || txt.includes('zago')) return 'Nacho';
            if (txt.includes('lea') || txt.includes('leandro') || txt.includes('villiani')) return 'Lea';
            if (txt.includes('ernesto') || txt.includes('gomez')) return 'Ernesto';
            if (txt.includes('mariano')) return 'Mariano';
            if (txt.includes('elias')) return 'Elias';
          }
          return 'Gym';
        };

        let liquidacion = {};
        listadoSocios.forEach(nombre => {
          liquidacion[nombre] = { cobrado: 0, gastado: 0, sueldo: 0 };
        });

        (registros || []).forEach(r => {
          const monto = parseFloat(r.monto) || 0;
          const cat = r.categoria ? String(r.categoria).toLowerCase() : '';
          const desc = (r.descripcion || r.detalle) ? String(r.detalle || r.descripcion).toLowerCase() : '';
          const tipo = r.tipo ? String(r.tipo).toLowerCase() : '';

          const operador = mapearIntegrante(r.cobrador, r.persona, r.operador, r.usuario);

          const listadoStrs = ['nacho','lea','mariano','elias','ernesto'];
          const esSocioText = listadoStrs.some(s => desc.includes(s) || cat.includes(s));
          const pareceSueldo = tipo === 'sueldo' || cat.includes('sueldo') || cat.includes('honorario') || cat.includes('liquidac') || desc.includes('sueldo') || desc.includes('liquidac') || cat.includes('staff') || desc.includes('staff');
          const esSueldoSocio = cat === 'retiro' || cat === 'retiro socio' || cat.includes('retiro') || (pareceSueldo && esSocioText);
          const esStaffGeneral = !esSueldoSocio && (cat.includes('staff') || cat.includes('liquidac') || cat.includes('profesor') || pareceSueldo);

          const catNombre = r.categoria || 'Otros';
          if (esSueldoSocio) {
            liquidacion[operador].sueldo += monto;
            totalEgresosGeneral += monto;
            desgloseSueldosEgresos.socios += monto;
          } else if (tipo === 'ingreso') {
            totalIngresos += monto;
            const esCuota = (catNombre === 'Cuota') || cat.includes('cuota') || desc.includes('cuota');
            if (esCuota) {
              cantCuotas++;
              totalMontoCuotas += monto;
            }
            liquidacion[operador].cobrado += monto;
            resumenIngresos[catNombre] = (resumenIngresos[catNombre] || 0) + monto;
          } else if (tipo === 'egreso' || tipo === 'sueldo') {
            totalEgresosGeneral += monto;
            liquidacion[operador].gastado += monto;
            if (esStaffGeneral) {
              desgloseSueldosEgresos.staff += monto;
            } else {
              resumenEgresos[catNombre] = (resumenEgresos[catNombre] || 0) + monto;
            }
          }
        });

        // Unificar Pago de Staff y Retiro de Socios en los gráficos y resúmenes de egresos
        const totalSueldosStaffYSocios = desgloseSueldosEgresos.staff + desgloseSueldosEgresos.socios;
        const etiquetaSueldosConsolidada = 'Staff & Sueldos Socios';
        let subDetalleSueldos = '';

        if (totalSueldosStaffYSocios > 0) {
          delete resumenEgresos['Retiro'];
          delete resumenEgresos['retiro socio'];
          delete resumenEgresos['Retiro de Socios'];
          delete resumenEgresos['Liquidacion'];
          delete resumenEgresos['Liquidación Staff'];
          delete resumenEgresos['Staff'];
          delete resumenEgresos['Sueldos'];

          resumenEgresos[etiquetaSueldosConsolidada] = totalSueldosStaffYSocios;

          let partesSub = [];
          if (desgloseSueldosEgresos.staff > 0) partesSub.push(`Staff: $${desgloseSueldosEgresos.staff.toLocaleString('es-AR')}`);
          if (desgloseSueldosEgresos.socios > 0) partesSub.push(`Socios (profesores): $${desgloseSueldosEgresos.socios.toLocaleString('es-AR')}`);
          subDetalleSueldos = partesSub.join(' · ');
        }

        const resultadoNetoGlobal = totalIngresos - totalEgresosGeneral;
        const cuotaParteGanancia = resultadoNetoGlobal / listadoSocios.length;

        const elIngresos = document.getElementById('cierreTotalIngresos');
        if (elIngresos) elIngresos.innerText = `$${totalIngresos.toLocaleString('es-AR')}`;

        const elEgresos = document.getElementById('cierreTotalEgresos');
        if (elEgresos) elEgresos.innerText = `$${totalEgresosGeneral.toLocaleString('es-AR')}`;
        
        const elResultado = document.getElementById('cierreResultadoNeto');
        if (elResultado) {
          elResultado.innerText = `$${resultadoNetoGlobal.toLocaleString('es-AR')}`;
          elResultado.style.color = resultadoNetoGlobal >= 0 ? 'var(--neon-green)' : 'var(--danger-red)';
        }

        const elCuotas = document.getElementById('cierreCantCuotas');
        if (elCuotas) elCuotas.innerText = cantCuotas;

        const ticketPromedio = cantCuotas > 0 ? Math.round(totalMontoCuotas / cantCuotas) : 0;
        const elTicket = document.getElementById('cierreTicketPromedio');
        if (elTicket) elTicket.innerText = `$${ticketPromedio.toLocaleString('es-AR')}`;

        // CÁLCULO DE ACTIVIDADES ESPECIALES (Nutrición, Brenda y Ernesto)
        if (!clasesProfData || !clasesProfData.length || !clasesProfAlumnosData || !clasesProfAlumnosData.length) {
          try {
            const [resClases, resAlumnosCP] = await Promise.all([
              _supabase.from('clases_prof').select('*'),
              _supabase.from('clases_prof_alumnos').select('*')
            ]);
            if (resClases.data) clasesProfData = resClases.data;
            if (resAlumnosCP.data) clasesProfAlumnosData = resAlumnosCP.data;
          } catch(e) {
            console.warn('Error cargando clases prof para cierre:', e);
          }
        }

        if (!staffData || !staffData.length) {
          try {
            const { data: stf } = await _supabase.from('staff').select('*');
            if (stf) staffData = stf;
          } catch(e) {
            console.warn('Error cargando staff para auditoría:', e);
          }
        }

        if (!nutriTurnosData || !nutriTurnosData.length) {
          try {
            const { data: turnosNutri } = await _supabase.from('nutricion_turnos').select('*');
            if (turnosNutri) nutriTurnosData = turnosNutri;
          } catch(e) {
            console.warn('Error cargando turnos nutrición para cierre:', e);
          }
        }

        // Nutrición: porcentaje y ganancia neta individual de cada nutricionista según Staff
        const profesionalesNutri = typeof obtenerProfesionalesNutricion === 'function'
          ? obtenerProfesionalesNutricion()
          : [
              { id: 'def-lucia', nombre: 'Lucia Perruzza', porcentaje: 30 },
              { id: 'def-santiago', nombre: 'Santiago Ruiz Zavala', porcentaje: 15 }
            ];

        let gananciaGymNutri = 0;
        let cobradoNutri = 0;
        (nutriTurnosData || []).forEach(t => {
          if (t.estado !== 'asistio') return;
          const f = typeof parsearFechaHoraNutri === 'function' ? parsearFechaHoraNutri(t.fecha_hora) : null;
          const mesT = f ? `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}` : String(t.fecha_hora || '').substring(0, 7);
          if (mesT !== periodo) return;

          const profObj = profesionalesNutri.find(px => typeof esMismoProfesionalNutri === 'function' ? esMismoProfesionalNutri(px.nombre, t.nutricionista_nombre) : (t.nutricionista_nombre && px.nombre.toLowerCase().includes(t.nutricionista_nombre.toLowerCase())));
          const pct = profObj ? (parseFloat(profObj.porcentaje) || 30) : 30;
          const m = parseFloat(t.monto) || 0;
          cobradoNutri += m;
          gananciaGymNutri += (m * pct) / 100;
        });
        gananciaGymNutri = Math.round(gananciaGymNutri);

        // Helper para calcular ganancia del Gym por clases profesionales (con respaldo desde Caja / Liquidación Staff si su apartado está en $0)
        const calcularActividadProf = (keyword, nombreBase) => {
          const prof = PROFESIONALES_CLASES.find(p => p.keyword === keyword || (p.email || '').toLowerCase().includes(keyword));
          const pctGym = prof ? (typeof pctGymProfesionalClases === 'function' ? pctGymProfesionalClases(prof) : (prof.pctGymDefault || 40)) : 40;
          const clases = (clasesProfData || []).filter(c => (c.profesional_email || '').toLowerCase().includes(keyword));
          const ids = clases.map(c => c.id);
          const alumnos = (clasesProfAlumnosData || []).filter(a => ids.includes(a.clase_id) && a.mes === periodo && a.pagado && a.activo !== false);
          const cobrado = alumnos.reduce((s, a) => s + (parseFloat(a.monto) || 0), 0);
          let ganancia = Math.round((cobrado * pctGym) / 100);
          let subTexto = nombreBase;

          if (ganancia === 0) {
            const rendidoCaja = (registros || []).reduce((acc, r) => {
              if (!r || String(r.tipo || '').toLowerCase() !== 'ingreso') return acc;
              const catL = String(r.categoria || '').toLowerCase();
              const detL = String(r.detalle || r.descripcion || '').toLowerCase();
              const esDeProf = detL.includes(keyword) || catL.includes(keyword);
              const esIngresoProf = catL.includes('profesional') || detL.includes('comision profesional') || detL.includes('clases') || catL.includes(keyword);
              if (esDeProf && esIngresoProf) {
                return acc + (parseFloat(r.monto) || 0);
              }
              return acc;
            }, 0);
            if (rendidoCaja > 0) {
              ganancia = Math.round(rendidoCaja);
              subTexto = `${nombreBase} · vía Liquidación Staff`;
            }
          }
          return { pctGym, ganancia, subTexto };
        };

        const resBrenda = calcularActividadProf('brenda', 'Brenda Oliva');
        const resErnesto = calcularActividadProf('ernesto', 'Ernesto Gómez');

        const totalActividades = gananciaGymNutri + resBrenda.ganancia + resErnesto.ganancia;

        const elNutriPct = document.getElementById('cierreNutriPct');
        if (elNutriPct) {
          const resumenPcts = profesionalesNutri.map(p => `${p.nombre.split(' ')[0]} ${p.porcentaje}%`).join(' | ');
          elNutriPct.innerText = resumenPcts ? `${resumenPcts} Gym` : '30% Gym';
        }
        const elNutriGanancia = document.getElementById('cierreNutriGanancia');
        if (elNutriGanancia) elNutriGanancia.innerText = `$${gananciaGymNutri.toLocaleString('es-AR')}`;

        const elBrendaPct = document.getElementById('cierreBrendaPct');
        if (elBrendaPct) elBrendaPct.innerText = `${resBrenda.pctGym}% Gym`;
        const elBrendaGanancia = document.getElementById('cierreBrendaGanancia');
        if (elBrendaGanancia) elBrendaGanancia.innerText = `$${resBrenda.ganancia.toLocaleString('es-AR')}`;
        const elBrendaSub = document.getElementById('cierreBrendaSub');
        if (elBrendaSub) elBrendaSub.innerText = resBrenda.subTexto;

        const elErnestoPct = document.getElementById('cierreErnestoPct');
        if (elErnestoPct) elErnestoPct.innerText = `${resErnesto.pctGym}% Gym`;
        const elErnestoGanancia = document.getElementById('cierreErnestoGanancia');
        if (elErnestoGanancia) elErnestoGanancia.innerText = `$${resErnesto.ganancia.toLocaleString('es-AR')}`;
        const elErnestoSub = document.getElementById('cierreErnestoSub');
        if (elErnestoSub) elErnestoSub.innerText = resErnesto.subTexto;

        const elTotalAct = document.getElementById('cierreTotalActividades');
        if (elTotalAct) elTotalAct.innerText = `$${totalActividades.toLocaleString('es-AR')}`;

        // EVOLUCIÓN DE LA MATRÍCULA (Altas vs Bajas del Mes)
        let altasMes = 0;
        if (alumnosData && alumnosData.length) {
          altasMes = alumnosData.filter(a => {
            const f = a.created_at || a.fecha_alta || a.fecha_ingreso;
            return f && String(f).startsWith(periodo);
          }).length;
        }

        let bajasMes = 0;
        try {
          const { data: histBajas } = await _supabase
            .from('alumno_estado_historial')
            .select('id, tipo, fecha_desde')
            .gte('fecha_desde', fechaInicio)
            .lte('fecha_desde', fechaFin)
            .in('tipo', ['baja', 'inactivo']);
          if (histBajas) {
            bajasMes = histBajas.length;
          }
        } catch(e) {
          console.warn('Error obteniendo bajas para cierre:', e);
        }

        const balanceNeto = altasMes - bajasMes;

        const elAltas = document.getElementById('cierreAltasMes');
        if (elAltas) elAltas.innerText = `+${altasMes}`;

        const elBajas = document.getElementById('cierreBajasMes');
        if (elBajas) elBajas.innerText = `-${bajasMes}`;

        const elBalance = document.getElementById('cierreBalanceNeto');
        if (elBalance) {
          elBalance.innerText = `${balanceNeto >= 0 ? '+' : ''}${balanceNeto} ${balanceNeto >= 0 ? '📈' : '📉'}`;
          elBalance.style.color = balanceNeto >= 0 ? 'var(--neon-green)' : 'var(--danger-red)';
        }

        const tbodyIntegrantes = document.getElementById('tbodyCierreIntegrantes');
        if (tbodyIntegrantes) {
          tbodyIntegrantes.innerHTML = listadoSocios.map(nombre => {
            const item = liquidacion[nombre];
            const efectivoEnMano = item.cobrado - item.gastado;
            const gananciaSocio = cuotaParteGanancia;
            const saldoFinal = efectivoEnMano - item.sueldo - gananciaSocio;

            return `
              <tr>
                <td><strong>${nombre}</strong></td>
                <td style="color: var(--neon-green);">$${item.cobrado.toLocaleString('es-AR')}</td>
                <td style="color: var(--danger-red);">$${item.gastado.toLocaleString('es-AR')}</td>
                <td style="color: var(--neon-green); font-weight: 600;">$${item.sueldo.toLocaleString('es-AR')}</td>
                <td>$${efectivoEnMano.toLocaleString('es-AR')}</td>
                <td style="color: var(--accent-blue); font-weight: 600;">$${Math.round(gananciaSocio).toLocaleString('es-AR')}</td>
                <td style="font-weight: bold; color: ${saldoFinal <= 0 ? 'var(--neon-green)' : 'var(--danger-red)'};">
                  ${saldoFinal <= 0 ? 'Debe recibir (+): ' : 'Debe enviar (-): '}$${Math.round(Math.abs(saldoFinal)).toLocaleString('es-AR')}
                </td>
              </tr>
            `;
          }).join('');
        }

        const tbodyIngresos = document.getElementById('tbodyCierreCatIngresos');
        if (tbodyIngresos) {
          tbodyIngresos.innerHTML = '';
          const keysIng = Object.keys(resumenIngresos);
          if (keysIng.length === 0) {
            tbodyIngresos.innerHTML = '<tr><td colspan="2">No hay ingresos.</td></tr>';
          } else {
            tbodyIngresos.innerHTML = keysIng.map(cat => `<tr><td><strong>${cat}</strong></td><td style="color: var(--neon-green); font-weight:700;">+${resumenIngresos[cat].toLocaleString('es-AR')}</td></tr>`).join('');
          }
        }
        const tbodyEgresos = document.getElementById('tbodyCierreCatEgresos');
        if (tbodyEgresos) {
          tbodyEgresos.innerHTML = '';
          const keysEgr = Object.keys(resumenEgresos);
          if (keysEgr.length === 0) {
            tbodyEgresos.innerHTML = '<tr><td colspan="2">No hay egresos.</td></tr>';
          } else {
            tbodyEgresos.innerHTML = keysEgr.map(cat => {
              const esConsolidada = (cat === etiquetaSueldosConsolidada);
              return `
                <tr>
                  <td style="padding: 9px 10px;">
                    <strong>${cat}</strong>
                    ${(esConsolidada && subDetalleSueldos) ? `<div style="font-size: 0.74rem; color: var(--text-dim); margin-top: 3px;">${subDetalleSueldos}</div>` : ''}
                  </td>
                  <td style="padding: 9px 10px; color: var(--danger-red); font-weight:700;">-${resumenEgresos[cat].toLocaleString('es-AR')}</td>
                </tr>
              `;
            }).join('');
          }
        }

      // RENDERIZAR GRAFICOS
          if (typeof Chart !== 'undefined') {
            const canvasIngresos = document.getElementById('graficoIngresos');
            if (canvasIngresos) {
              if (chartIngresosInstance) chartIngresosInstance.destroy();
              const keysIng = Object.keys(resumenIngresos);
              const valsIng = keysIng.map(k => resumenIngresos[k]);
              if (keysIng.length > 0) {
                chartIngresosInstance = new Chart(canvasIngresos, {
                  type: 'doughnut',
                  data: {
                    labels: keysIng,
                    datasets: [{
                      data: valsIng,
                      backgroundColor: ['#95FF53', '#76cc41', '#b1ff80', '#56992d', '#35661b', '#d1ffb3'],
                      borderWidth: 1,
                      borderColor: '#14141D'
                    }]
                  },
                  options: { maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { color: '#ccc', font: {size: 10} } } } }
                });
              }
            }
  
            const canvasEgresos = document.getElementById('graficoEgresos');
            if (canvasEgresos) {
              if (chartEgresosInstance) chartEgresosInstance.destroy();
              const keysEgr = Object.keys(resumenEgresos);
              const valsEgr = keysEgr.map(k => resumenEgresos[k]);
              if (keysEgr.length > 0) {
                chartEgresosInstance = new Chart(canvasEgresos, {
                  type: 'doughnut',
                  data: {
                    labels: keysEgr,
                    datasets: [{
                      data: valsEgr,
                      backgroundColor: ['#ff4d4d', '#fb923c', '#f59e0b', '#ec4899', '#a855f7', '#6366f1', '#06b6d4', '#10b981'],
                      borderWidth: 1,
                      borderColor: '#14141D'
                    }]
                  },
                  options: {
                    maintainAspectRatio: false,
                    plugins: {
                      legend: { position: 'bottom', labels: { color: '#ccc', font: {size: 10} } },
                      tooltip: {
                        callbacks: {
                          afterLabel: function(context) {
                            if (context.label === etiquetaSueldosConsolidada && subDetalleSueldos) {
                              return subDetalleSueldos;
                            }
                            return '';
                          }
                        }
                      }
                    }
                  }
                });
              }
            }
  
            const canvasComp = document.getElementById('graficoComparativo');
            if (canvasComp) {
              if (chartComparativoInstance) chartComparativoInstance.destroy();
              
              let totalIngresos = Object.values(resumenIngresos).reduce((acc, val) => acc + val, 0);
              let totalEgresos = Object.values(resumenEgresos).reduce((acc, val) => acc + val, 0);
  
              if (totalIngresos > 0 || totalEgresos > 0) {
                chartComparativoInstance = new Chart(canvasComp, {
                  type: 'bar',
                  data: {
                    labels: [''],
                    datasets: [
                      {
                        label: 'Ingresos',
                        data: [totalIngresos],
                        backgroundColor: '#95FF53',
                        borderRadius: 4
                      },
                      {
                        label: 'Egresos',
                        data: [totalEgresos],
                        backgroundColor: '#ff4d4d',
                        borderRadius: 4
                      }
                    ]
                  },
                  options: { 
                    maintainAspectRatio: false, 
                    responsive: true,
                    plugins: { 
                      legend: { position: 'bottom', labels: { color: '#ccc' } } 
                    },
                    scales: {
                      y: { beginAtZero: true, ticks: { color: '#ccc' }, grid: { color: 'rgba(255,255,255,0.1)' } },
                      x: { ticks: { color: '#ccc' }, grid: { display: false } }
                    }
                  }
                });
              }
            }
          }

          renderizarEvolucionHistoricaMensual(anioNum, mesNum);
          renderizarGraficoMatricula6Meses(anioNum, mesNum);
  
        } catch (err) {
        console.error("ERROR CRÍTICO EN CIERRE MENSUAL:", err);
      }
    }

    
      function abrirModalCierre() {
          document.getElementById('inputConfirmarCierre').value = '';
          validarInputCierre();
          document.getElementById('modalConfirmarCierre').style.display = 'flex';
      }

      function cerrarModalCierre() {
          document.getElementById('modalConfirmarCierre').style.display = 'none';
      }

      function validarInputCierre() {
          const input = document.getElementById('inputConfirmarCierre').value;
          const btn = document.getElementById('btnEjecutarCierre');
          if (input === 'REINICIAR') {
              btn.style.opacity = '1';
              btn.style.pointerEvents = 'auto';
          } else {
              btn.style.opacity = '0.5';
              btn.style.pointerEvents = 'none';
          }
      }

      async function ejecutarCierreMensualConfirmado() {
          cerrarModalCierre();
          
          const { error } = await _supabase.from('alumnos').update({
            pago_confirmado: false,
            ultimo_cobrador: null,
            fecha_pago: null
          }).neq('id', 0);

          if (error) {
            alert('Error al realizar el blanqueo mensual: ' + error.message);
          } else {
            alert('Blanqueo ejecutado correctamente. Se resetearon todas las cuotas a pendientes.');
            cargarDatosAlumnos();
          }
      }

      function toggleCamposRol(esModal) {
        const idRol = esModal ? 'modalRolStaff' : 'rolStaff';
        const idTarifa = esModal ? 'modalTarifaHoraStaff' : 'tarifaHoraStaff';
        const idPct = esModal ? 'modalPorcentajeStaff' : 'porcentajeStaff';
        const rolEl = document.getElementById(idRol);
        if (!rolEl) return;
        const rol = rolEl.value;
        const tarifaEl = document.getElementById(idTarifa);
        const pctEl = document.getElementById(idPct);
        if (tarifaEl) tarifaEl.style.display = rol === 'profesor' ? 'block' : 'none';
        if (pctEl) pctEl.style.display = rol === 'profesional' ? 'block' : 'none';
      }

    async function guardarStaff(esModal) {
      const idNombre = esModal ? 'modalNombreStaff' : 'nombreStaff';
      const idRol = esModal ? 'modalRolStaff' : 'rolStaff';
      const idTarifa = esModal ? 'modalTarifaHoraStaff' : 'tarifaHoraStaff';
      const idPct = esModal ? 'modalPorcentajeStaff' : 'porcentajeStaff';

      const nombreInput = document.getElementById(idNombre)?.value || '';
      const rol = document.getElementById(idRol)?.value || 'profesor';
      const tarifa = parseFloat(document.getElementById(idTarifa)?.value) || 0;
      const porcentaje = parseFloat(document.getElementById(idPct)?.value) || 0;

      const nombre = formatearTitulo(nombreInput.trim());
      if (!nombre) return alert('Ingresá el nombre');

      await _supabase.from('staff').insert([{
        nombre,
        rol,
        tarifa_hora: rol === 'profesor' ? tarifa : 0,
        porcentaje: rol === 'profesional' ? porcentaje : 0
      }]);

      const elNom = document.getElementById(idNombre);
      if (elNom) elNom.value = '';
      if (esModal) {
        const modal = document.getElementById('modalAltaStaff');
        if (modal) modal.style.display = 'none';
      }
      cargarStaff();
    }

    async function cargarStaff() {
      const { data, error } = await _supabase.from('staff').select('*').eq('activo', true).order('nombre');
      if (!error && data) {
        staffData = data.map(s => {
          s.nombre = formatearTitulo(s.nombre);
          return s;
        });
        renderizarListaStaff(staffData);
        poblarSelectStaffLiquidacion();
        poblarSelectsProfesorPlanes();
        poblarSelectoresOperadores();
        if (typeof actualizarFiltroProfesoresAlumnos === 'function') actualizarFiltroProfesoresAlumnos();
        if (Array.isArray(alumnosData) && alumnosData.length > 0) filtrarAlumnos();
        if (typeof renderVistasNutricion === 'function' && Array.isArray(nutriTurnosData) && nutriTurnosData.length > 0) renderVistasNutricion();
        cargarHorasMesDesdeDB().then(() => renderizarGrillaHoras());
      }
    }

    
      function poblarSelectoresOperadores() {
          let opcionesFiltro = '<option value="">Cualquier Operador</option>';
          let opcionesOperador = '<option value="" disabled selected>Seleccione operador...</option>';
          let opcionesLiquidacion = '<option value="" disabled selected>Seleccionar pagador...</option>';
          let opcionesBasicas = '<option value="" disabled selected>Seleccione operador...</option>';

          const ownerKeywords = ['nacho','ignacio','zago','lea','leandro','villiani','ernesto','gomez','mariano','elias'];

          staffData.forEach(s => {
              const isSocio = ownerKeywords.some(kw => String(s.nombre).toLowerCase().includes(kw));
              if (isSocio) {
                  opcionesFiltro += `<option value="${s.nombre}">${s.nombre}</option>`;
                  opcionesOperador += `<option value="${s.nombre}">Operó: ${s.nombre.split(' ')[0]}</option>`;
                  opcionesLiquidacion += `<option value="${s.nombre}">Paga: ${s.nombre.split(' ')[0]}</option>`;
                  opcionesBasicas += `<option value="${s.nombre}">${s.nombre}</option>`;
              }
          });

          const fAlumnos = document.getElementById('filtroCobradorAlumnos');
          if (fAlumnos) fAlumnos.innerHTML = opcionesFiltro;

          if (typeof actualizarFiltroProfesoresAlumnos === 'function') {
              actualizarFiltroProfesoresAlumnos();
          }

          const fCaja = document.getElementById('filtroCobradorCaja');
          if (fCaja) fCaja.innerHTML = opcionesFiltro;

          const cManual = document.getElementById('cajaOperadorManual');
          if (cManual) cManual.innerHTML = opcionesOperador;

          const sLiq = document.getElementById('selectOperadorLiquidacion');
          if (sLiq) sLiq.innerHTML = opcionesLiquidacion;

          const eAsiento = document.getElementById('editAsientoCobrador');
          if (eAsiento) eAsiento.innerHTML = opcionesBasicas;
      }
        
      function renderizarItemStaffHTML(s, esProfesor) {
      return `
        <li>
          <div>
            <strong>${s.nombre}</strong> 
            <span style="font-size: 0.85em; color: var(--text-dim);">(${esProfesor ? 'Profesor' : 'Profesional'})</span>
          </div>
          <div style="display: flex; gap: 8px; align-items: center;">
            ${esProfesor 
              ? `<input type="number" id="tarifa-${s.id}" value="${s.tarifa_hora || 0}" style="width: 100px;" placeholder="$/hora">`
              : `<input type="number" id="pct-${s.id}" value="${s.porcentaje || 0}" style="width: 80px;" placeholder="%">`
            }
            <button class="btn btn-outline" onclick="actualizarConfigStaff(${s.id}, '${s.rol}')">Guardar</button>
            <button class="btn btn-danger" style="padding: 6px 10px; font-size: 1.1rem;" onclick="borrarStaff('${s.id}')">🗑️</button>
          </div>
        </li>
      `;
    }

    function renderizarListaStaff(items) {
      const ulProfesores = document.getElementById('listaStaffProfesores');
      const ulProfesionales = document.getElementById('listaStaffProfesionales');
      if (!ulProfesores || !ulProfesionales) return;

      ulProfesores.innerHTML = '';
      ulProfesionales.innerHTML = '';

      if (!items || items.length === 0) {
        ulProfesores.innerHTML = '<li>No hay profesores registrados.</li>';
        ulProfesionales.innerHTML = '<li>No hay profesionales registrados.</li>';
        return;
      }

      const profesores = items.filter(s => s.rol === 'profesor');
      const profesionales = items.filter(s => s.rol !== 'profesor');

      if (profesores.length === 0) {
        ulProfesores.innerHTML = '<li>No hay profesores registrados.</li>';
      } else {
        ulProfesores.innerHTML = profesores.map(s => renderizarItemStaffHTML(s, true)).join('');
      }

      if (profesionales.length === 0) {
        ulProfesionales.innerHTML = '<li>No hay profesionales registrados.</li>';
      } else {
        ulProfesionales.innerHTML = profesionales.map(s => renderizarItemStaffHTML(s, false)).join('');
      }
    }

    function poblarSelectStaffLiquidacion() {
      const select = document.getElementById('selectStaff');
      if (!select) return;

      let opciones = '<option value="">Seleccionar personal...</option>';
      staffData.forEach(s => {
        opciones += `<option value="${s.id}">${s.nombre} (${s.rol})</option>`;
      });
      select.innerHTML = opciones;
    }

    function poblarSelectsProfesorPlanes() {
      const selectAgregar = document.getElementById('planProfesor');
      const selectModalAgregar = document.getElementById('modalPlanProfesor');
      const selectFiltro = document.getElementById('filtroProfesorPlan');
      
      let opciones = '<option value="">Seleccionar Profesor...</option>';
      let opcionesFiltro = '<option value="">Todos los Profesores</option>';

      const profesores = staffData.filter(s => s.rol && s.rol.toLowerCase().includes('profesor'));

      profesores.forEach(s => {
        opciones += `<option value="${s.nombre}">${s.nombre}</option>`;
        opcionesFiltro += `<option value="${s.nombre}">${s.nombre}</option>`;
      });

      if (selectAgregar) selectAgregar.innerHTML = opciones;
      if (selectModalAgregar) selectModalAgregar.innerHTML = opciones;
      if (selectFiltro) selectFiltro.innerHTML = opcionesFiltro;
    }

    function filtrarAlumnosPorProfesor(esModal) {
      const idProf = esModal ? 'modalPlanProfesor' : 'planProfesor';
      const profesorSeleccionado = document.getElementById(idProf)?.value || '';
      const datalist = document.getElementById('listaAlumnosProfesor');
      if (!datalist) return;
      
      if (!profesorSeleccionado) {
        datalist.innerHTML = '';
        return;
      }
      
      const alumnosACargo = alumnosData.filter(a => a.profesor_cargo === profesorSeleccionado);
      datalist.innerHTML = alumnosACargo.map(a => `<option value="${a.nombre}">`).join('');
    }

    async function actualizarConfigStaff(id, rol) {
      let updateData = {};
      if (rol === 'profesor') {
        updateData.tarifa_hora = parseFloat(document.getElementById(`tarifa-${id}`).value) || 0;
      } else {
        updateData.porcentaje = parseFloat(document.getElementById(`pct-${id}`).value) || 0;
      }
      await _supabase.from('staff').update(updateData).eq('id', id);
      cargarStaff();
    }

    async function borrarStaff(id) {
      if (!(await confirmAsync('¿Eliminar a este integrante del personal?'))) return;
      const { error } = await _supabase.from('staff').update({ activo: false }).eq('id', id);
      if (error) alert('Error al borrar: ' + error.message);
      else cargarStaff();
    }

        function actualizarModoCalculo() {
      const staffId = document.getElementById('selectStaff').value;
      const integrante = staffData.find(s => s.id == staffId);
      if (!integrante) return;

      document.getElementById('wrapperHoras').style.display = integrante.rol === 'profesor' ? 'flex' : 'none';
      const wRec = document.getElementById('wrapperRecaudacion');
      wRec.style.display = integrante.rol === 'profesional' ? 'flex' : 'none';
      
      if (integrante.rol === 'profesional') {
          document.getElementById('inputRecaudacion').placeholder = `Monto a ingresar al Gym ($)`;
          let pctText = document.getElementById('infoPorcentaje');
          if (!pctText) {
             pctText = document.createElement('div');
             pctText.id = 'infoPorcentaje';
             pctText.style = 'font-size: 0.85rem; color: var(--neon-green); margin-top: 5px; width: 100%;';
             wRec.style.flexDirection = 'column';
             wRec.appendChild(pctText);
          }
          pctText.innerText = `Nos corresponde el ${integrante.porcentaje || 0}% de su recaudacion.`;
      }
    }

        async function calcularYGuardarLiquidacion() {
      const staffId = document.getElementById('selectStaff').value;
      const operadorPago = document.getElementById('selectOperadorLiquidacion').value;
      const integrante = staffData.find(s => s.id == staffId);

      if (!integrante) {
        alert('Selecciona un miembro del staff.');
        return;
      }

      let montoTotal = 0;
      let detalleTexto = '';
      let tipoCaja = 'egreso';
      let catCaja = 'Pago Staff';

      if (integrante.rol === 'profesor') {
        const horas = parseFloat(document.getElementById('inputHoras').value) || 0;
        if (horas <= 0) {
          alert('Ingresa las horas trabajadas.');
          return;
        }
        montoTotal = horas * (integrante.tarifa_hora || 0);
        detalleTexto = `Liquidacion Sueldo Profesor (${horas} hrs) - ${integrante.nombre}`;
        const isOwner = ['nacho','ignacio','zago','lea','leandro','villiani','ernesto','gomez','mariano','elias'].some(s => String(integrante.nombre).toLowerCase().trim().includes(s));
        catCaja = isOwner ? 'Retiro Socio' : 'Pago Staff';
        tipoCaja = 'egreso';
      } else {
        const ingresoDirecto = parseFloat(document.getElementById('inputRecaudacion').value) || 0;
        if (ingresoDirecto <= 0) {
          alert('Ingresa el monto que el profesional rinde al gym.');
          return;
        }
        montoTotal = ingresoDirecto;
        detalleTexto = `Ingreso Comision Profesional (${integrante.porcentaje}%) - ${integrante.nombre}`;
        tipoCaja = 'ingreso';
        catCaja = 'Ingreso Profesional';
      }

      const fechaHoy = new Date().toISOString().split('T')[0];

      const { data: dataCaja, error: errCaja } = await _supabase.from('caja_diaria').insert([{
        fecha: fechaHoy,
        tipo: tipoCaja,
        
        detalle: detalleTexto,
        categoria: catCaja,
        cobrador: operadorPago,
        monto: montoTotal
      }]).select();

      if (errCaja) {
        alert('Error al registrar pago en Caja: ' + errCaja.message);
        return;
      }

      const cajaIdObj = (dataCaja && dataCaja.length > 0) ? dataCaja[0].id : null;
      const { error: errLiq } = await _supabase.from('liquidaciones').insert([{
        fecha: fechaHoy,
        staff_nombre: integrante.nombre,
        operador: operadorPago,
        monto: montoTotal,
        total_a_pagar: montoTotal,
        detalle: detalleTexto,
        caja_id: cajaIdObj
      }]);

      if (errLiq) {
        alert('Error al registrar historial de liquidaciones: ' + errLiq.message);
      } else {
        document.getElementById('resultadoLiquidacion').innerText = `¡Pago registrado con éxito por $${montoTotal.toLocaleString('es-AR')}!`;
        cargarHistorialLiquidaciones();
        cargarLibroDiario();
        cargarAuditoriaCierreMensual();
      }
    }

    async function cargarHistorialLiquidaciones() {
      const { data, error } = await _supabase.from('liquidaciones').select('*').order('created_at', { ascending: false });
      const ul = document.getElementById('historialLiquidaciones');
      if (!ul) return;

      if (error) {
        ul.innerHTML = `<li>Error cargando historial: ${error.message}</li>`;
        console.error("Supabase Select Error:", error);
        return;
      }
      
      liquidacionesData = data || [];
      renderizarHistorialLiquidaciones();
    }

    function renderizarHistorialLiquidaciones() {
      const ul = document.getElementById('historialLiquidaciones');
      if (!ul) return;

      if (liquidacionesData.length === 0) {
        ul.innerHTML = '<li>No hay liquidaciones registradas.</li>';
        return;
      }

      const mesFiltro = document.getElementById('filtroMesLiq')?.value || '';
      const data = liquidacionesData.filter(l => {
         if (!mesFiltro) return true;
         const d = l.fecha || l.created_at;
         if (!d) return true;
         return d.startsWith(mesFiltro);
      });

      if (data.length === 0) {
        ul.innerHTML = '<li>No hay liquidaciones en este mes.</li>';
        return;
      }

      let totalSueldos = 0;
      let totalIngresosProf = 0;
      data.forEach(l => {
         const valorMonto = parseFloat(l.monto) || parseFloat(l.total_a_pagar) || 0;
         if (l.detalle && l.detalle.toLowerCase().includes('ingreso comision')) {
             totalIngresosProf += valorMonto;
         } else if (l.detalle && l.detalle.toLowerCase().includes('liquidaci')) {
             totalSueldos += valorMonto;
         }
      });
      
      const divTotales = document.getElementById('totalesLiquidaciones');
      if (divTotales) {
          divTotales.innerHTML = `
              <div style="color: var(--danger-red);">Total Sueldos (Profesores): $${totalSueldos.toLocaleString('es-AR')}</div>
              <div style="color: var(--neon-green);">Total Ingresos (Profesionales): $${totalIngresosProf.toLocaleString('es-AR')}</div>
          `;
      }
      
      ul.innerHTML = data.map(l => {
        let fStr = '-';
        try {
            if (l.fecha) fStr = new Date(l.fecha + 'T12:00:00').toLocaleDateString('es-AR');
            else if (l.created_at) fStr = new Date(l.created_at).toLocaleDateString('es-AR');
        } catch(e) {}
        const esIngreso = l.detalle && l.detalle.toLowerCase().includes('ingreso comision');
        const colorMonto = esIngreso ? 'var(--neon-green)' : 'var(--danger-red)';
        const signoMonto = esIngreso ? '+' : '-';
        const valorMonto = parseFloat(l.monto) || parseFloat(l.total_a_pagar) || 0;
        return `
          <li>
            <div>
              <strong>${l.staff_nombre || 'Desconocido'}</strong> - <span style="color: ${colorMonto};">${signoMonto}$${valorMonto.toLocaleString('es-AR')}</span>
              <div style="font-size: 0.8rem; color: var(--text-dim);">📅 ${fStr} | Pagó: <strong>${l.operador}</strong> | ${l.detalle || 'Sin detalle (Registro Antiguo)'}</div>
            </div>
                          <div style="display: flex; gap: 6px;">
                <button class="btn btn-outline" style="padding: 4px 8px; font-size: 1.1rem;" onclick="modificarLiquidacion('${l.id}')">✏️</button>
                  <button class="btn btn-danger" style="padding: 4px 8px; font-size: 1.1rem;" onclick="borrarLiquidacion('${l.id}')">🗑️</button>
              </div>
            </li>
        `;
      }).join('');
    }

        let currentEditLiqId = null;
    
    function modificarLiquidacion(id) {
      const liq = liquidacionesData.find(x => String(x.id) === String(id));
      if (!liq) return;
      const integrante = staffData.find(s => s.nombre === liq.staff_nombre);
      if (!integrante) return alert('No se encontró el staff en la BD.');

      currentEditLiqId = id;
      if (integrante.rol === 'profesor') {
          document.getElementById('modalEditLiqSubtitulo').innerText = `Tarifa actual: $${integrante.tarifa_hora || 0}/hr.\nIngresá las nuevas horas trabajadas:`;
          document.getElementById('inputEditLiqValor').placeholder = 'Ej: 10';
      } else {
          document.getElementById('modalEditLiqSubtitulo').innerText = `Porcentaje actual: ${integrante.porcentaje || 0}%.\nIngresá la nueva recaudación total:`;
          document.getElementById('inputEditLiqValor').placeholder = 'Ej: 150000';
      }
      document.getElementById('inputEditLiqValor').value = '';
      document.getElementById('modalEditLiquidacion').style.display = 'flex';
    }

    async function confirmarModificarLiquidacion() {
      const val = parseFloat(document.getElementById('inputEditLiqValor').value);
      if (isNaN(val)) return alert('Ingresá un valor numérico válido.');

      const liq = liquidacionesData.find(x => String(x.id) === String(currentEditLiqId));
      const integrante = staffData.find(s => s.nombre === liq.staff_nombre);
      
      let monto, detalle;
      if (integrante.rol === 'profesor') {
          monto = val * (integrante.tarifa_hora || 0);
          detalle = `Liquidacion Sueldo Profesor (${val} hrs) - ${integrante.nombre}`;
      } else {
          monto = val * ((integrante.porcentaje || 0) / 100);
          detalle = `Liquidacion Comision Profesional (${integrante.porcentaje}%) - ${integrante.nombre}`;
      }

      document.getElementById('modalEditLiquidacion').style.display = 'none';
      await actualizarLiquidacion(liq, monto, detalle);
    }

    async function actualizarLiquidacion(liq, nuevoMonto, nuevoDetalle) {
      const { error: errLiq } = await _supabase.from('liquidaciones')
          .update({ monto: nuevoMonto, total_a_pagar: nuevoMonto, detalle: nuevoDetalle })
          .eq('id', liq.id);
      if (errLiq) return alert('Error al actualizar: ' + errLiq.message);

      // Actualizar también en caja_diaria
      if (liq.caja_id) {
          await _supabase.from('caja_diaria')
            .update({ monto: nuevoMonto, detalle: nuevoDetalle })
            .eq('id', liq.caja_id);
      } else {
          await _supabase.from('caja_diaria')
            .update({ monto: nuevoMonto, detalle: nuevoDetalle })
            .match({ fecha: liq.fecha, monto: liq.monto, detalle: liq.detalle });
      }
          
      alert('Liquidacion modificada con exito.');
      cargarHistorialLiquidaciones();
      renderizarLibroDiario();
    }

    async function borrarLiquidacion(id) {
      if (!(await confirmAsync('Seguro que deseas eliminar esta liquidacion?'))) return;
      const liq = liquidacionesData.find(x => String(x.id) === String(id));
      if (liq) {
         // Borrar también de caja_diaria
         await _supabase.from('caja_diaria').delete().match({ fecha: liq.fecha, monto: liq.monto, detalle: liq.detalle });
      }
      const { error } = await _supabase.from('liquidaciones').delete().eq('id', id);
      if (error) {
         alert('Error al borrar: ' + error.message);
      } else {
         cargarHistorialLiquidaciones();
         cargarLibroDiario();
      }
    }

    async function traerCajaPaginada() {
      let todas = [];
      let desde = 0;
      const paso = 1000;
      let seguir = true;

      while (seguir) {
        const { data, error } = await _supabase
          .from('caja_diaria')
          .select('*')
          .order('fecha', { ascending: false })
          .order('id', { ascending: false })
          .range(desde, desde + paso - 1);

        if (error) {
          return { data: null, error };
        }
        if (data && data.length > 0) {
          todas.push(...data);
          if (data.length < paso) {
            seguir = false;
          } else {
            desde += paso;
          }
        } else {
          seguir = false;
        }
      }
      return { data: todas, error: null };
    }

    async function cargarLibroDiario() {
      const { data: asientos, error } = await traerCajaPaginada();
      if (error) {
        alert('Error al cargar Libro Diario: ' + error.message);
        return;
      }
      cajaData = asientos || [];
      renderizarLibroDiario();
    }

    
function descargarExcelLibroDiario() {
    const filtro = document.getElementById('buscadorCaja')?.value.toLowerCase() || '';
    const filtroMesCaja = document.getElementById('filtroMesCaja')?.value || '';
    const filtroFecha = document.getElementById('filtroFechaCaja')?.value || '';
    const filtroCobrador = document.getElementById('filtroCobradorCaja')?.value || '';
    const filtroMonto = parseFloat(document.getElementById('filtroMontoCaja')?.value) || 0;

    const filtrados = cajaData.filter(c => {
         let ok = true;
         if (filtro && !(
           (c.detalle||'').toLowerCase().includes(filtro) ||
           (c.categoria||'').toLowerCase().includes(filtro) ||
           (c.cobrador||'').toLowerCase().includes(filtro)
         )) {
             ok = false;
         }
         if(filtroMesCaja && c.fecha && !c.fecha.startsWith(filtroMesCaja)) ok = false;
         if(filtroFecha && c.fecha && !c.fecha.startsWith(filtroFecha)) ok = false;
         if(filtroCobrador && (c.cobrador||'').toLowerCase() !== filtroCobrador.toLowerCase()) ok = false;
         if(filtroMonto > 0 && Math.abs(parseFloat(c.monto)||0) !== filtroMonto) ok = false;
         return ok;
    });

    if (filtrados.length === 0) {
        alert('No hay datos para exportar con los filtros actuales.');
        return;
    }

    let csvContent = "Fecha,Hora,Tipo,Detalle/Concepto,Categoria,Cobrador,Monto\n";

    filtrados.sort((a,b) => new Date(b.created_at) - new Date(a.created_at)).forEach(c => {
        let horaStr = '';
        if (c.created_at) {
            const fechaObj = new Date(c.created_at);
            horaStr = fechaObj.toTimeString().split(' ')[0];
        }
        
        const monto = parseFloat(c.monto) || 0;
        
        const escapeCSV = (val) => {
            if (val === null || val === undefined) return '""';
            let str = String(val).replace(/"/g, '""');
            return `"${str}"`;
        };

        const row = [
            escapeCSV(c.fecha),
            escapeCSV(horaStr),
            escapeCSV(c.tipo),
            escapeCSV(c.detalle),
            escapeCSV(c.categoria),
            escapeCSV(c.cobrador),
            escapeCSV(monto)
        ];
        
        csvContent += row.join(",") + "\n";
    });

    const bom = new Uint8Array([0xEF, 0xBB, 0xBF]);
    const blob = new Blob([bom, csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Libro_Diario_${filtroMesCaja || 'Completo'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
}

function renderizarLibroDiario(esCargarMas) {
      if (esCargarMas !== true) {
        limiteLibroDiario = 50;
      }
      const tbody = document.getElementById('tbodyCaja');
      if (!tbody) return;
      const filtro = document.getElementById('buscadorCaja')?.value.toLowerCase() || '';
      const filtroMesCaja = document.getElementById('filtroMesCaja')?.value || '';
      const filtroFecha = document.getElementById('filtroFechaCaja')?.value || '';
      const filtroCobrador = document.getElementById('filtroCobradorCaja')?.value || '';
      const filtroMonto = parseFloat(document.getElementById('filtroMontoCaja')?.value) || 0;
      
      tbody.innerHTML = '';

      let totalIngresos = 0;
      let totalEgresos = 0;

      const filtrados = cajaData.filter(c => {
         let ok = true;
         if (filtro && !(
                         (c.detalle && c.detalle.toLowerCase().includes(filtro)) ||
                         (c.categoria && c.categoria.toLowerCase().includes(filtro)) ||
                         (c.cobrador && c.cobrador.toLowerCase().includes(filtro)))) {
             ok = false;
         }
         if (filtroFecha && c.fecha !== filtroFecha) ok = false;
         if (filtroCobrador && (c.cobrador || '').trim().toLowerCase() !== filtroCobrador.trim().toLowerCase()) ok = false;
         if (filtroMonto > 0 && parseFloat(c.monto) !== filtroMonto) ok = false;
         if (filtroMesCaja && c.fecha && !c.fecha.startsWith(filtroMesCaja)) ok = false;
         return ok;
      });

      filtrados.forEach(c => {
          const monto = parseFloat(c.monto) || 0;
          const esIngreso = c.tipo === 'ingreso';
          const esRetiroSocio = c.categoria === 'Retiro Socio';

          if (esIngreso) totalIngresos += monto;
          else totalEgresos += monto;
      });

      if (filtrados.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8">No hay registros para mostrar.</td></tr>';
      } else {
        const aMostrar = filtrados.slice(0, limiteLibroDiario);
        let htmlStr = aMostrar.map(c => {
          const monto = parseFloat(c.monto) || 0;
          const esIngreso = c.tipo === 'ingreso';
          const fechaFormateada = new Date(c.fecha + 'T12:00:00').toLocaleDateString('es-AR');

          return `
            <tr>
              <td>${fechaFormateada}</td>
              <td><span style="color: ${esIngreso ? 'var(--neon-green)' : 'var(--danger-red)'}; font-weight:700;">${c.tipo ? c.tipo.toUpperCase() : 'INGRESO'}</span></td>
              
              <td>${c.detalle || c.descripcion || '-'}</td>
              <td>${c.cobrador || '-'}</td>
              <td><span style="font-size:0.8rem; padding:4px 8px; border-radius:4px; background:rgba(255,255,255,0.05);">${c.categoria || 'Otros'}</span></td>
              <td style="color: ${esIngreso ? 'var(--neon-green)' : 'var(--danger-red)'}; font-weight:700;">
                ${esIngreso ? '+' : '-'}$${monto.toLocaleString('es-AR')}
              </td>
              <td>
                <div style="display: flex; gap: 6px;">
                  <button class="btn btn-outline" style="padding: 4px 8px;" onclick="abrirModalAsiento('${c.id}')">✏️</button>
                  <button class="btn btn-danger" style="padding: 4px 8px;" onclick="borrarAsiento('${c.id}')">🗑️</button>
                </div>
              </td>
            </tr>
          `;
        }).join('');
        
        if (filtrados.length > limiteLibroDiario) {
            htmlStr += `<tr><td colspan="8"><button class="btn btn-outline" style="width: 100%;" onclick="cargarMasLibroDiario()">Cargar más (${filtrados.length - limiteLibroDiario} restantes)</button></td></tr>`;
        }
        tbody.innerHTML = htmlStr;
      }

      const balanceNeto = totalIngresos - totalEgresos;
      const elRecaudacion = document.getElementById('metricaRecaudacionCaja');
      const elIngresos = document.getElementById('metricaTotalIngresos');
      const elEgresos = document.getElementById('metricaTotalEgresos');
      const elBalance = document.getElementById('metricaBalanceNeto');

      if (elRecaudacion) {
        const recEst = (alumnosData || []).filter(a => !estaExentoDeCuota(a)).reduce((acc, a) => acc + (parseFloat(a.monto) || 0), 0);
        elRecaudacion.innerText = `$${recEst.toLocaleString('es-AR')}`;
      }
      if (elIngresos) elIngresos.innerText = `$${totalIngresos.toLocaleString('es-AR')}`;
      if (elEgresos) elEgresos.innerText = `$${totalEgresos.toLocaleString('es-AR')}`;
      if (elBalance) {
        elBalance.innerText = `$${balanceNeto.toLocaleString('es-AR')}`;
        elBalance.style.color = balanceNeto >= 0 ? 'var(--neon-green)' : 'var(--danger-red)';
      }

      actualizarEstadisticasCobradoresLibroDiario();
      actualizarAuditoriaCajaVsPadron();
    }

    function actualizarAuditoriaCajaVsPadron() {
      const cont = document.getElementById('alertaAuditoriaCaja');
      if (!cont) return;

      const filtroMesCaja = document.getElementById('filtroMesCaja')?.value || '';
      const hoyISO = typeof hoyLocalISO === 'function' ? hoyLocalISO() : new Date().toISOString().split('T')[0];
      const mesActualISO = hoyISO.slice(0, 7);

      let bloquesHTML = '';

      // 1. Aviso si está viendo TODOS los meses juntos (sin filtro de mes)
      if (!filtroMesCaja && Array.isArray(cajaData) && cajaData.length > 0) {
        const mesesDistintos = new Set(cajaData.map(c => (c.fecha || '').slice(0, 7)).filter(Boolean));
        if (mesesDistintos.size > 1) {
          bloquesHTML += `
            <div style="background: rgba(245, 158, 11, 0.1); border: 1px solid rgba(245, 158, 11, 0.4); border-radius: 10px; padding: 12px 16px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; margin-bottom: 12px;">
              <div style="color: #fbbf24; font-size: 0.88rem;">
                ⚠️ <strong>Atención:</strong> El filtro de mes está en <strong>"Todos"</strong>, por lo que las tarjetas de arriba están sumando <strong>todos los meses históricos juntos</strong> (${Array.from(mesesDistintos).sort().join(' + ')}).
              </div>
              <button class="btn" style="background: #f59e0b; color: #000; font-weight: 700; padding: 6px 14px; font-size: 0.82rem;" onclick="document.getElementById('filtroMesCaja').value='${mesActualISO}'; document.getElementById('filtroMesCaja').dispatchEvent(new Event('change')); renderizarLibroDiario();">
                📅 Filtrar solo ${mesActualISO}
              </button>
            </div>
          `;
        }
      }

      // 2. Cruce en modo lectura entre cuotas del mes actual en Caja vs Padrón de Clientes
      const mesAuditado = filtroMesCaja || mesActualISO;
      if (mesAuditado === mesActualISO && Array.isArray(alumnosData) && alumnosData.length > 0 && Array.isArray(cajaData)) {
        const cuotasCajaMes = cajaData.filter(c => {
          if (c.tipo !== 'ingreso') return false;
          if (!c.fecha || !c.fecha.startsWith(mesActualISO)) return false;
          const cat = (c.categoria || '').toLowerCase();
          const det = (c.detalle || c.descripcion || '').toLowerCase();
          const esCuota = cat.includes('cuota') || det.includes('cuota') || det.includes('cobro cuota');
          return esCuota && (parseFloat(c.monto) || 0) > 0;
        });

        const pagadosPadron = alumnosData.filter(a => !estaExentoDeCuota(a) && a.pago_confirmado && (parseFloat(a.monto) || 0) > 0);
        const sumaCuotasCaja = cuotasCajaMes.reduce((acc, c) => acc + (parseFloat(c.monto) || 0), 0);
        const sumaPagadosPadron = pagadosPadron.reduce((acc, a) => acc + (parseFloat(a.monto) || 0), 0);

        const conteoNombresCaja = {};
        cuotasCajaMes.forEach(c => {
          const nom = (c.detalle || '').replace(/^Cobro Cuota Mensual\s*-\s*/i, '').trim().toLowerCase();
          if (nom) conteoNombresCaja[nom] = (conteoNombresCaja[nom] || 0) + 1;
        });

        const asientosConDiferencia = [];

        cuotasCajaMes.forEach(c => {
          const nombreEnCaja = (c.detalle || '').replace(/^Cobro Cuota Mensual\s*-\s*/i, '').trim();
          const nomLower = nombreEnCaja.toLowerCase();
          const al = obtenerAlumnoPorNombre(nomLower);
          const montoCaja = parseFloat(c.monto) || 0;

          if (!al) {
            asientosConDiferencia.push({
              asiento: c,
              nombre: nombreEnCaja,
              tipoAlerta: 'sobrante',
              motivo: '🗑️ Cliente borrado del padrón (o con nombre modificado), pero su cobro sigue sumando en Caja'
            });
          } else if (al.bonificado) {
            asientosConDiferencia.push({
              asiento: c,
              nombre: nombreEnCaja,
              tipoAlerta: 'sobrante',
              motivo: '🎁 El cliente figura como Bonificado, pero este cobro sigue sumando en Caja'
            });
          } else if (al.inactivo && al.inactivo_pausa_cuota) {
            asientosConDiferencia.push({
              asiento: c,
              nombre: nombreEnCaja,
              tipoAlerta: 'sobrante',
              motivo: '⏸️ El cliente está Inactivo con cuota pausada, pero este cobro sigue sumando en Caja'
            });
          } else if (!al.pago_confirmado) {
            asientosConDiferencia.push({
              asiento: c,
              nombre: nombreEnCaja,
              tipoAlerta: 'sobrante',
              motivo: '⏳ El cliente figura como PENDIENTE en la lista de clientes, pero el cobro quedó cargado en Caja'
            });
          } else if (conteoNombresCaja[nomLower] > 1) {
            asientosConDiferencia.push({
              asiento: c,
              nombre: nombreEnCaja,
              tipoAlerta: 'duplicado',
              motivo: `⚠️ Cobro de cuota repetido (${conteoNombresCaja[nomLower]} veces en el mismo mes)`
            });
          } else if (Math.abs((parseFloat(al.monto) || 0) - montoCaja) > 0.01) {
            asientosConDiferencia.push({
              asiento: c,
              nombre: nombreEnCaja,
              tipoAlerta: 'diferencia_monto',
              motivo: `💲 En Caja suma $${montoCaja.toLocaleString('es-AR')}, pero en la ficha del cliente figura $${(parseFloat(al.monto) || 0).toLocaleString('es-AR')}`
            });
          }
        });

        const faltantesEnCaja = [];
        pagadosPadron.forEach(a => {
          const nomLower = (a.nombre || '').trim().toLowerCase();
          if (!conteoNombresCaja[nomLower]) {
            faltantesEnCaja.push(a);
          }
        });

        if (asientosConDiferencia.length > 0 || faltantesEnCaja.length > 0) {
          const diffMonto = sumaCuotasCaja - sumaPagadosPadron;
          const textoDiff = diffMonto > 0
            ? `Caja marca +$${diffMonto.toLocaleString('es-AR')} de más en cuotas`
            : (diffMonto < 0 ? `Caja marca -$${Math.abs(diffMonto).toLocaleString('es-AR')} menos que el padrón` : 'Diferencia compensada entre registros');

          bloquesHTML += `
            <div class="card" style="padding: 16px 20px; border: 1px solid rgba(255, 76, 76, 0.45); background: rgba(255, 76, 76, 0.05); margin-bottom: 0;">
              <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; margin-bottom: 12px;">
                <div>
                  <h4 style="margin: 0; color: #ff6b6b; font-size: 1rem; display: flex; align-items: center; gap: 8px;">
                    <span>🔍 Auditoría de Caja vs. Lista de Clientes (${mesActualISO})</span>
                  </h4>
                  <p style="margin: 4px 0 0 0; font-size: 0.82rem; color: var(--text-dim);">
                    Cuotas en Libro Diario: <strong style="color:#fff;">${cuotasCajaMes.length} ($${sumaCuotasCaja.toLocaleString('es-AR')})</strong> · 
                    Marcados "Pagado" en Clientes: <strong style="color:#fff;">${pagadosPadron.length} ($${sumaPagadosPadron.toLocaleString('es-AR')})</strong> · 
                    <strong style="color: #fbbf24;">${textoDiff}</strong>
                  </p>
                </div>
              </div>

              <div style="display: flex; flex-direction: column; gap: 8px;">
                ${asientosConDiferencia.map(item => {
                  const c = item.asiento;
                  const fStr = c.fecha ? new Date(c.fecha + 'T12:00:00').toLocaleDateString('es-AR') : '-';
                  const montoNum = parseFloat(c.monto) || 0;
                  return `
                    <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; background: rgba(0,0,0,0.35); border: 1px solid rgba(255,255,255,0.08); border-left: 3px solid var(--danger-red); padding: 10px 14px; border-radius: 8px;">
                      <div style="flex: 1; min-width: 240px;">
                        <div style="font-size: 0.92rem; color: #fff; font-weight: 700;">
                          ${c.detalle} — <span style="color: var(--neon-green);">+$${montoNum.toLocaleString('es-AR')}</span>
                          <span style="font-size: 0.78rem; color: var(--text-dim); font-weight: normal; margin-left: 6px;">(📅 ${fStr} · Cobró: ${c.cobrador || '-'})</span>
                        </div>
                        <div style="font-size: 0.8rem; color: #fca5a5; margin-top: 3px;">
                          ${item.motivo}
                        </div>
                      </div>
                      <div style="display: flex; gap: 6px; align-items: center;">
                        <button class="btn btn-outline" style="padding: 5px 10px; font-size: 0.78rem;" onclick="abrirModalAsiento('${c.id}')">✏️ Editar</button>
                        <button class="btn btn-danger" style="padding: 5px 10px; font-size: 0.78rem; font-weight: 700;" onclick="borrarAsiento('${c.id}')">🗑️ Quitar de Caja</button>
                      </div>
                    </div>
                  `;
                }).join('')}

                ${faltantesEnCaja.map(a => {
                  const montoAl = parseFloat(a.monto) || 0;
                  const fStr = a.fecha_pago ? new Date(a.fecha_pago + 'T12:00:00').toLocaleDateString('es-AR') : 'Sin fecha';
                  return `
                    <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; background: rgba(0,0,0,0.35); border: 1px solid rgba(255,255,255,0.08); border-left: 3px solid #fbbf24; padding: 10px 14px; border-radius: 8px;">
                      <div style="flex: 1; min-width: 240px;">
                        <div style="font-size: 0.92rem; color: #fff; font-weight: 700;">
                          ${a.nombre} — <span style="color: #fbbf24;">$${montoAl.toLocaleString('es-AR')}</span>
                          <span style="font-size: 0.78rem; color: var(--text-dim); font-weight: normal; margin-left: 6px;">(📅 ${fStr} · Cobró: ${a.ultimo_cobrador || '-'})</span>
                        </div>
                        <div style="font-size: 0.8rem; color: #fde68a; margin-top: 3px;">
                          ❓ Figura como PAGADO en la lista de Clientes, pero no tiene asiento de cuota en el Libro Diario de ${mesActualISO}.
                        </div>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          `;
        }
      }

      if (bloquesHTML) {
        cont.innerHTML = bloquesHTML;
        cont.style.display = 'block';
      } else {
        cont.innerHTML = '';
        cont.style.display = 'none';
      }
    }

    function actualizarEstadisticasCobradoresLibroDiario() {
      const grid = document.getElementById('gridCobrosOperadores');
      if (!grid) return;

      const filtroMesCaja = document.getElementById('filtroMesCaja')?.value || '';
      const cobradorActivo = (document.getElementById('filtroCobradorCaja')?.value || '').trim();

      const btnLimpiar = document.getElementById('btnLimpiarFiltroOperador');
      if (btnLimpiar) {
        btnLimpiar.style.display = cobradorActivo ? 'inline-block' : 'none';
      }

      // Filtrar exclusivamente cuotas de clientes
      const cuotas = (cajaData || []).filter(c => {
        if (c.tipo !== 'ingreso') return false;
        const cat = (c.categoria || '').toLowerCase();
        const det = (c.detalle || c.descripcion || '').toLowerCase();
        const esCuota = cat.includes('cuota') || det.includes('cuota') || det.includes('cobro cuota');
        if (!esCuota) return false;
        // Los cobros de $0 (bonificados cargados como "pagó $0") no son cuotas cobradas reales
        if ((parseFloat(c.monto) || 0) <= 0) return false;
        if (filtroMesCaja && c.fecha && !c.fecha.startsWith(filtroMesCaja)) return false;
        return true;
      });

      const totalCuotasCantidad = cuotas.length;
      const totalCuotasMonto = cuotas.reduce((acc, c) => acc + (parseFloat(c.monto) || 0), 0);

      const elBadgeTotal = document.getElementById('badgeTotalCuotasMes');
      if (elBadgeTotal) {
        elBadgeTotal.innerText = `Total: ${totalCuotasCantidad} cuotas ($${totalCuotasMonto.toLocaleString('es-AR')})`;
      }

      const elSubtitulo = document.getElementById('subtituloCobrosOperador');
      if (elSubtitulo) {
        if (filtroMesCaja) {
          const partes = filtroMesCaja.split('-');
          const anio = partes[0];
          const mes = partes[1];
          const nombresMeses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
          const nombreMes = nombresMeses[parseInt(mes, 10) - 1] || mes;
          elSubtitulo.innerText = `Distribución de cuotas en ${nombreMes} ${anio}`;
        } else {
          elSubtitulo.innerText = 'Distribución histórica de cuotas (Todos los meses)';
        }
      }

      if (cuotas.length === 0) {
        grid.innerHTML = '<div style="grid-column: 1 / -1; text-align: center; color: var(--text-dim); padding: 24px 0; font-size: 0.9rem;">No hay cobros de cuotas registrados para el período seleccionado.</div>';
        return;
      }

      const mapaOperadores = {};
      cuotas.forEach(c => {
        let cobrador = (c.cobrador || '').trim();
        if (!cobrador) cobrador = 'Sin especificar';
        else cobrador = typeof formatearTitulo === 'function' ? formatearTitulo(cobrador) : cobrador;

        if (!mapaOperadores[cobrador]) {
          mapaOperadores[cobrador] = {
            nombre: cobrador,
            cantidad: 0,
            monto: 0
          };
        }
        mapaOperadores[cobrador].cantidad += 1;
        mapaOperadores[cobrador].monto += (parseFloat(c.monto) || 0);
      });

      const lista = Object.values(mapaOperadores).sort((a, b) => b.monto - a.monto);

      grid.innerHTML = lista.map(op => {
        const pctCantidad = totalCuotasCantidad > 0 ? Math.round((op.cantidad / totalCuotasCantidad) * 100) : 0;
        const pctMonto = totalCuotasMonto > 0 ? Math.round((op.monto / totalCuotasMonto) * 100) : 0;
        const estaSeleccionado = cobradorActivo && (cobradorActivo.toLowerCase() === op.nombre.toLowerCase());
        const opNombreEscaped = op.nombre.replace(/'/g, "\\'");

        return `
          <div class="card-cobrador" 
               onclick="filtrarPorOperadorLibroDiario('${opNombreEscaped}')"
               title="Hacé clic para filtrar los movimientos de ${opNombreEscaped}"
               style="background: #14141D; border: 1px solid ${estaSeleccionado ? 'var(--neon-green)' : 'var(--border-color)'}; border-radius: 10px; padding: 14px 16px; cursor: pointer; transition: all 0.2s ease; ${estaSeleccionado ? 'box-shadow: 0 0 10px rgba(149, 255, 83, 0.25); background: #191c24;' : ''}">
            
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
              <div style="display: flex; align-items: center; gap: 8px;">
                <span style="font-size: 1.1rem;">👤</span>
                <strong style="font-size: 0.95rem; color: #fff;">${op.nombre}</strong>
              </div>
              ${estaSeleccionado ? '<span style="font-size: 0.72rem; background: var(--neon-green); color: #000; padding: 2px 8px; border-radius: 10px; font-weight: bold;">Filtrado</span>' : ''}
            </div>

            <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 6px;">
              <span style="font-size: 0.8rem; color: var(--text-dim);">Cuotas cobradas:</span>
              <span style="font-size: 0.95rem; font-weight: 700; color: #fff;">
                ${op.cantidad} <span style="font-size: 0.8rem; color: var(--neon-blue);">(${pctCantidad}%)</span>
              </span>
            </div>

            <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 10px;">
              <span style="font-size: 0.8rem; color: var(--text-dim);">Total recaudado:</span>
              <span style="font-size: 1rem; font-weight: 700; color: var(--neon-green);">
                $${op.monto.toLocaleString('es-AR')} <span style="font-size: 0.8rem; color: var(--text-dim);">(${pctMonto}%)</span>
              </span>
            </div>

            <div style="width: 100%; height: 6px; background: rgba(255, 255, 255, 0.08); border-radius: 3px; overflow: hidden;">
              <div style="width: ${pctCantidad}%; height: 100%; background: var(--neon-green); border-radius: 3px;"></div>
            </div>
          </div>
        `;
      }).join('');
    }

    function filtrarPorOperadorLibroDiario(operador) {
      const sel = document.getElementById('filtroCobradorCaja');
      if (!sel) return;

      if (!operador || (sel.value && sel.value.trim().toLowerCase() === operador.trim().toLowerCase())) {
        sel.value = '';
      } else {
        let encontrada = false;
        for (let i = 0; i < sel.options.length; i++) {
          if (sel.options[i].value.trim().toLowerCase() === operador.trim().toLowerCase()) {
            sel.selectedIndex = i;
            encontrada = true;
            break;
          }
        }
        if (!encontrada && operador) {
          const opt = document.createElement('option');
          opt.value = operador;
          opt.text = operador;
          sel.appendChild(opt);
          sel.value = operador;
        }
      }
      renderizarLibroDiario();
    }

    function cargarMasLibroDiario() {
      limiteLibroDiario += 50;
      renderizarLibroDiario(true);
    }

    async function guardarMovimientoCaja() {
      const fecha = document.getElementById('cajaFecha').value;
      const tipo = document.getElementById('cajaTipo').value;
      
      const detalle = document.getElementById('cajaDetalle').value;
      const categoria = document.getElementById('cajaCategoria').value;
      const cobrador = document.getElementById('cajaOperadorManual').value;
      const monto = parseFloat(document.getElementById('cajaMonto').value) || 0;

      if (!fecha || !detalle || monto <= 0 || !cobrador) {
        alert('Por favor completá todos los campos requeridos correctamente.');
        return;
      }

      const { error } = await _supabase.from('caja_diaria').insert([{
        fecha, tipo, detalle, categoria, cobrador, monto
      }]);

      if (error) {
        alert('Error al registrar movimiento: ' + error.message);
      } else {
        // Alerta de éxito para feedback del usuario
        alert('Movimiento registrado con éxito.');
        
        document.getElementById('cajaDetalle').value = '';
        document.getElementById('cajaMonto').value = '';
        cargarLibroDiario();
        cargarAuditoriaCierreMensual();
      }
    }

    function abrirModalAsiento(id) {
      const asiento = cajaData.find(c => String(c.id) === String(id));
      if (!asiento) return;

      document.getElementById('editAsientoId').value = asiento.id;
      document.getElementById('editAsientoTipo').value = asiento.tipo || 'ingreso';
      document.getElementById('editAsientoFecha').value = asiento.fecha;
      
      document.getElementById('editAsientoDetalle').value = asiento.detalle || asiento.descripcion || '';
      document.getElementById('editAsientoCobrador').value = asiento.cobrador || 'Nacho';
      document.getElementById('editAsientoCategoria').value = asiento.categoria || 'Cuota';
      document.getElementById('editAsientoMonto').value = asiento.monto || 0;

      document.getElementById('modalEditAsiento').style.display = 'flex';
    }

    function cerrarModalAsiento() {
      document.getElementById('modalEditAsiento').style.display = 'none';
    }

    async function guardarEdicionAsiento() {
      const id = document.getElementById('editAsientoId').value;
      const tipo = document.getElementById('editAsientoTipo').value;
      const fecha = document.getElementById('editAsientoFecha').value;
      
      const detalle = document.getElementById('editAsientoDetalle').value;
      const cobrador = document.getElementById('editAsientoCobrador').value;
      const categoria = document.getElementById('editAsientoCategoria').value;
      const monto = parseFloat(document.getElementById('editAsientoMonto').value) || 0;

      if (!id || !fecha || monto <= 0) {
        alert('Por favor, ingresá valores válidos.');
        return;
      }

      const { error } = await _supabase.from('caja_diaria').update({
        tipo, fecha, detalle, cobrador, categoria, monto
      }).eq('id', id);

      if (error) {
        alert('Error al guardar cambios: ' + error.message);
      } else {
        cerrarModalAsiento();
        cargarLibroDiario();
        cargarAuditoriaCierreMensual();
      }
    }

    async function borrarAsiento(id) {
      if (!(await confirmAsync('¿Desea eliminar este registro contable?'))) return;
      const { error } = await _supabase.from('caja_diaria').delete().eq('id', id);
      if (error) {
        alert('Error al borrar el asiento: ' + error.message);
      } else {
        cargarLibroDiario();
        cargarAuditoriaCierreMensual();
      }
    }

    function formatearFechaPlanSemana(val) {
      const str = String(val || '').trim();
      if (!str) return '';
      const mIso = str.match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if (mIso) {
        const dia = parseInt(mIso[3], 10);
        const mes = parseInt(mIso[2], 10);
        return `${dia}/${mes}`;
      }
      const mSlash = str.match(/^(\d{1,2})\/(\d{1,2})(?:\/\d{2,4})?$/);
      if (mSlash) {
        return `${parseInt(mSlash[1], 10)}/${parseInt(mSlash[2], 10)}`;
      }
      return str;
    }

    function inicializarFechasPlanes() {
      const hoy = typeof hoyLocalISO === 'function' ? hoyLocalISO() : new Date().toISOString().split('T')[0];
      const inpSem = document.getElementById('planSemana');
      if (inpSem && !inpSem.value) inpSem.value = hoy;
      const inpModalSem = document.getElementById('modalPlanSemana');
      if (inpModalSem && !inpModalSem.value) inpModalSem.value = hoy;
    }

    function abrirModalAltaPlan() {
      inicializarFechasPlanes();
      const modal = document.getElementById('modalAltaPlan');
      if (modal) modal.style.display = 'flex';
    }

    async function cargarPlanesRenovacion() {
      inicializarFechasPlanes();
      const { data, error } = await _supabase.from('planes').select('*').order('id', { ascending: false });
      if (error) {
        console.error('Error al cargar planes:', error.message);
        return;
      }
      planesData = data || [];
      filtrarPlanes();
    }

    async function guardarPlanRenovacion(esModal) {
      const idProf = esModal ? 'modalPlanProfesor' : 'planProfesor';
      const idSem = esModal ? 'modalPlanSemana' : 'planSemana';
      const idAlum = esModal ? 'modalPlanAlumno' : 'planAlumno';
      const idDias = esModal ? 'modalPlanDias' : 'planDias';
      const idDet = esModal ? 'modalPlanDetalles' : 'planDetalles';

      const profesor = document.getElementById(idProf)?.value || '';
      const rawSemana = (document.getElementById(idSem)?.value || '').trim();
      const semana = formatearFechaPlanSemana(rawSemana);
      const alumno = formatearTitulo((document.getElementById(idAlum)?.value || '').trim());
      const dias = parseInt(document.getElementById(idDias)?.value, 10) || 3;
      const detalles = (document.getElementById(idDet)?.value || '').trim();

      if (!profesor || !semana || !alumno) {
        alert('Por favor completá los campos obligatorios (Profesor, Fecha/Semana y Alumno).');
        return;
      }

      const { error } = await _supabase.from('planes').insert([{
        profesor, semana, alumno, dias_semana: dias, detalles
      }]);

      if (error) {
        alert('Error al guardar el plan: ' + error.message);
      } else {
        const elAlum = document.getElementById(idAlum);
        const elDet = document.getElementById(idDet);
        if (elAlum) elAlum.value = '';
        if (elDet) elDet.value = '';
        if (esModal) {
          const modal = document.getElementById('modalAltaPlan');
          if (modal) modal.style.display = 'none';
        }
        await cargarPlanesRenovacion();
      }
    }

    function parsearFechaSemana(str) {
      if (!str) return 0;
      const s = String(str).trim();
      const mIso = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if (mIso) {
        return new Date(parseInt(mIso[1], 10), parseInt(mIso[2], 10) - 1, parseInt(mIso[3], 10)).getTime();
      }
      const match = s.match(/(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?/);
      if (match) {
        const d = parseInt(match[1], 10);
        const m = parseInt(match[2], 10);
        let y = match[3] ? parseInt(match[3], 10) : new Date().getFullYear();
        if (y < 100) y += 2000;
        const date = new Date(y, m - 1, d);
        return date.getTime();
      }
      return 0;
    }

        async function actualizarEstadoPlan(id, estado) {
      const { error } = await _supabase.from('planes').update({ estado }).eq('id', id);
      if (error) {
        alert('Error al actualizar estado: ' + error.message);
      } else {
        const plan = planesData.find(p => String(p.id) === String(id));
        if (plan) plan.estado = estado;
        filtrarPlanes();
      }
    }

        function filtrarPlanes() {
      const cont = document.getElementById('tbodyPlanes');
      if (!cont) return;

      const profFiltro = document.getElementById('filtroProfesorPlan')?.value || '';
      const textoBuscador = document.getElementById('buscadorPlan')?.value.toLowerCase().trim() || '';

      const filtrados = planesData.filter(p => {
        const estado = p.estado || 'Sin hacer';
        if (estado === 'Hecho') return false; 
        
        const semFmt = formatearFechaPlanSemana(p.semana).toLowerCase();
        const coincideProf = !profFiltro || p.profesor === profFiltro;
        const coincideTexto = !textoBuscador || 
          (p.alumno && p.alumno.toLowerCase().includes(textoBuscador)) || 
          (p.semana && p.semana.toLowerCase().includes(textoBuscador)) ||
          semFmt.includes(textoBuscador);
        return coincideProf && coincideTexto;
      });

      if (filtrados.length === 0) {
        cont.innerHTML = '<p style="color: var(--text-dim); padding: 12px 0;">No hay planes pendientes o coincidentes con la busqueda.</p>';
        return;
      }

      filtrados.sort((a, b) => {
         const timeA = parsearFechaSemana(a.semana);
         const timeB = parsearFechaSemana(b.semana);
         if (timeA === 0 && timeB !== 0) return 1;
         if (timeB === 0 && timeA !== 0) return -1;
         return timeA - timeB;
      });

      const agrupados = {};
      filtrados.forEach(p => {
        const semKey = formatearFechaPlanSemana(p.semana) || p.semana || 'Sin fecha';
        if (!agrupados[p.profesor]) agrupados[p.profesor] = {};
        if (!agrupados[p.profesor][semKey]) agrupados[p.profesor][semKey] = [];
        agrupados[p.profesor][semKey].push(p);
      });

      let htmlContent = '<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px; align-items: start;">';
      
      for (const prof in agrupados) {
        htmlContent += `<div style="background: rgba(255,255,255,0.02); border: 1px solid var(--border-color); border-radius: 8px; padding: 15px;">`;
        htmlContent += `<h4 style="margin-top: 0; margin-bottom: 16px; color: var(--neon-green); font-size: 1.2rem; border-bottom: 1px solid var(--border-color); padding-bottom: 8px;">&#x1F468;&#x200D;&#x1F3EB; Prof: ${prof}</h4>`;
        
        for (const sem in agrupados[prof]) {
           htmlContent += `<div style="margin-bottom: 16px;">`;
           htmlContent += `<h5 style="color: #fff; margin-bottom: 10px; font-size: 1rem; background: rgba(0,0,0,0.2); padding: 4px 8px; border-radius: 4px; display: inline-block;">📅 Semana: ${sem}</h5>`;
           
           agrupados[prof][sem].forEach(p => {
             const estado = p.estado || 'Sin hacer';
             
             const esSinHacer = estado.includes('Sin hacer') ? 'selected' : '';
             const esFalta1 = estado.includes('Falta 1') ? 'selected' : '';
             const esFalta2 = estado.includes('Faltan 2') ? 'selected' : '';
             const esFalta3 = estado.includes('Faltan 3') ? 'selected' : '';
             const esFalta4 = estado.includes('Faltan 4') ? 'selected' : '';
             const esFalta5 = estado.includes('Faltan 5') ? 'selected' : '';
             
             htmlContent += `
               <div style="background: #14141D; border: 1px solid var(--border-color); border-radius: 6px; padding: 12px; margin-bottom: 8px;">
                 <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; margin-bottom: 8px;">
                   <strong style="font-size: 1.05rem; color: #fff;">${p.alumno}</strong>
                   <span class="badge-presente" style="font-size: 0.75rem;">${p.dias_semana || 3} d/s</span>
                 </div>
                 
                 <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 8px;">
                   <select onchange="actualizarEstadoPlan('${p.id}', this.value)" style="padding: 4px; font-size: 0.8rem; background: var(--bg-dark); border: 1px solid var(--border-color); color: #fff; border-radius: 4px; flex: 1;">
                     <option value="Sin hacer" ${esSinHacer}>Sin hacer</option>
                     <option value="Falta 1 dia" ${esFalta1}>Falta 1 dia</option>
                     <option value="Faltan 2 dias" ${esFalta2}>Faltan 2 dias</option>
                     <option value="Faltan 3 dias" ${esFalta3}>Faltan 3 dias</option>
                     <option value="Faltan 4 dias" ${esFalta4}>Faltan 4 dias</option>
                     <option value="Faltan 5 dias" ${esFalta5}>Faltan 5 dias</option>
                     <option value="Hecho">&#x2714; Marcar Hecho</option>
                   </select>
                   <button class="btn btn-danger" style="padding: 4px 8px; font-size: 0.8rem;" onclick="borrarPlan('${p.id}')">&#x1F5D1; Borrar</button>
                 </div>
                 
                 ${p.detalles ? `<div style="font-size: 0.85rem; color: #aaa; background: rgba(255,255,255,0.03); padding: 6px; border-radius: 4px;">&#x1F4DD; ${p.detalles}</div>` : ''}
               </div>
             `;
           });
           htmlContent += `</div>`;
        }
        
        htmlContent += `</div>`;
      }
      
      htmlContent += '</div>';
      cont.innerHTML = htmlContent;
    }

    async function borrarPlan(id) {
      if (!(await confirmAsync('Seguro que deseas eliminar esta planificacion?'))) return;
      const { error } = await _supabase.from('planes').delete().eq('id', id);
      if (error) {
        alert('Error al borrar plan: ' + error.message);
      } else {
        planesData = (planesData || []).filter(p => String(p.id) !== String(id));
        filtrarPlanes();
      }
    }


      // --- EXPORTAR REPORTES ---
      function exportarCierrePDF() {
          window.print();
      }

      async function exportarCierreExcel() {
          const mesFiltro = document.getElementById('cierreMesFiltro').value;
          if (!mesFiltro) return alert('Seleccioná un mes válido.');
          
          const btn = document.querySelector('button[onclick="exportarCierreExcel()"]');
          const txtOrig = btn.innerText;
          btn.innerText = '⏳ Generando...';
          btn.disabled = true;

          try {
              const [y, m] = mesFiltro.split('-');
              const startDate = `${y}-${m}-01`;
              const endDate = new Date(y, m, 0).toISOString().split('T')[0];

              const { data, error } = await _supabase
                  .from('caja_diaria')
                  .select('*')
                  .gte('fecha', startDate)
                  .lte('fecha', endDate)
                  .order('fecha', { ascending: true });

              if (error) throw error;
              if (!data || data.length === 0) {
                  alert('No hay movimientos registrados en este mes.');
                  return;
              }

              let csvContent = "data:text/csv;charset=utf-8,\uFEFF";
              csvContent += "Fecha;Tipo;Detalle;Monto;Metodo_Pago;Operador\n";

              data.forEach(row => {
                  const tipo = row.tipo === 'ingreso' ? 'Ingreso' : 'Egreso';
                  const detalle = `""${(row.detalle || '').replace(/"/g, '""')}""`;
                  const monto = row.monto;
                  const metodo = row.metodo_pago || '';
                  const op = row.operador || '';
                  csvContent += `${row.fecha};${tipo};${detalle};${monto};${metodo};${op}\n`;
              });

              const encodedUri = encodeURI(csvContent);
              const link = document.createElement("a");
              link.setAttribute("href", encodedUri);
              link.setAttribute("download", `Cierre_FTG_${mesFiltro}.csv`);
              document.body.appendChild(link);
              link.click();
              link.remove();
          } catch(e) {
              alert('Error al exportar: ' + e.message);
          } finally {
              btn.innerText = txtOrig;
              btn.disabled = false;
          }
      }

    // FUNCIONES DEL CRONOGRAMA DINÁMICO
    let cronoDiaSeleccionado = 'todos'; // 'todos', 'hoy', o nombre del día

    function obtenerLimiteExpiracionVisualAviso(a) {
      if (!a) return null;
      const fechaBase = obtenerFechaEfectivaAviso(a) || a.fecha;
      if (!fechaBase) return null;
      const [y, m, d] = fechaBase.split('-').map(Number);
      if (!y || !m || !d) return null;

      let hh = 23, mm = 0;
      if (a.hora && /^\d{1,2}:\d{2}/.test(String(a.hora).trim())) {
        const partes = String(a.hora).trim().split(':').map(Number);
        hh = !isNaN(partes[0]) ? partes[0] : 23;
        mm = !isNaN(partes[1]) ? partes[1] : 0;
      }
      // Expira exactamente 1 hora después de la fecha y hora del turno del aviso
      const limite = new Date(y, m - 1, d, hh, mm, 0, 0);
      limite.setTime(limite.getTime() + 60 * 60 * 1000);
      return limite;
    }

    function iniciarMonitorExpiracionAvisosCrono() {
      if (window._timerExpiracionAvisosCrono) return;
      window._timerExpiracionAvisosCrono = setInterval(() => {
        if (!cronogramaData || !Array.isArray(cronogramaData.avisos) || cronogramaData.avisos.length === 0) return;
        const ahora = new Date();
        const vigentes = cronogramaData.avisos.filter(a => {
          const lim = obtenerLimiteExpiracionVisualAviso(a);
          return !lim || ahora <= lim;
        });
        if (vigentes.length !== cronogramaData.avisos.length) {
          cronogramaData.avisos = vigentes;
          renderizarCronogramaDinamico();
        }
      }, 60000);
    }

    async function cargarTurnosSupabase() {
      iniciarMonitorExpiracionAvisosCrono();
      try {
        const [
          { data: clases, error: errClases },
          { data: reservas, error: errReservas },
          { data: avisosData, error: errAvisos }
        ] = await Promise.all([
          _supabase.from('clases').select('*'),
          _supabase.from('reservas_clases').select('*'),
          _supabase.from('avisos_cronograma').select('*')
        ]);

        if (errClases) console.warn("Error cargando clases:", errClases);
        if (errReservas) console.warn("Error cargando reservas:", errReservas);
        if (errAvisos) console.warn("Error cargando avisos:", errAvisos);

        if (avisosData) {
          const ahora = new Date();
          const validos = [];
          const historicos = [];
          for (let a of avisosData) {
            const fechaBase = obtenerFechaEfectivaAviso(a) || a.fecha;
            if (fechaBase) {
              const [y, m, d] = fechaBase.split('-').map(Number);
              // Expiración en el Cronograma: 1 hora después de la fecha y hora del turno
              const limiteVisual = obtenerLimiteExpiracionVisualAviso(a);

              // Para Ausencia y Cambio de horario, se conserva en base de datos por 65 días para no alterar las métricas de Asistencia de ese día/semana/mes.
              // Los demás avisos (Persona nueva, Aviso General) se eliminan de la base apenas pasa 1 hora del turno.
              const afectaAsistencia = (a.tipo === 'Ausencia' || a.tipo === 'Cambio de horario');
              const limitePurga = new Date(y, m - 1, d, 1, 0, 0);
              limitePurga.setDate(limitePurga.getDate() + 65);

              if ((afectaAsistencia && ahora > limitePurga) || (!afectaAsistencia && limiteVisual && ahora > limiteVisual)) {
                _supabase.from('avisos_cronograma').delete().eq('id', a.id).then();
                continue;
              }
              historicos.push(a);
              if (!limiteVisual || ahora <= limiteVisual) {
                validos.push(a);
              }
            } else {
              historicos.push(a);
              validos.push(a);
            }
          }
          cronogramaData.avisos = validos;
          cronogramaData.avisosHistoricos = historicos;
        } else {
          cronogramaData.avisos = [];
          cronogramaData.avisosHistoricos = [];
        }

        cronogramaData.turnos = {};
        cronogramaData.clasesMap = {};
        
        if (clases) {
          const reservasPorClase = {};
          if (Array.isArray(reservas)) {
            for (let i = 0; i < reservas.length; i++) {
              const r = reservas[i];
              if (!reservasPorClase[r.clase_id]) reservasPorClase[r.clase_id] = [];
              reservasPorClase[r.clase_id].push(r);
            }
          }

          for (let i = 0; i < clases.length; i++) {
            const c = clases[i];
            const key = `${c.dia}-${c.hora}`;
            cronogramaData.clasesMap[key] = c.id;
            cronogramaData.turnos[key] = reservasPorClase[c.id] || [];
          }
        }

        await cargarAsistenciasCrono(false);
      } catch (err) {
        console.error("Error al cargar turnos del cronograma:", err);
      }
      renderizarCronogramaDinamico();
      if (typeof filtrarAsistencias === 'function' && document.getElementById('tbodyAsistencias')) {
        filtrarAsistencias();
      }
    }

    // Asistencias propias del Cronograma y del Buscador: independientes de la fecha/mes elegido en la pestaña Asistencias.
    // Cubre desde el 1° del mes actual (o 10 días atrás) hasta 10 días adelante.
    let asistenciasCronoData = [];
    async function cargarAsistenciasCrono(renderizar = true) {
      try {
        const hoyStr = hoyLocalISO();
        const hoyD = new Date(hoyStr + 'T12:00:00');
        const dIni = new Date(hoyD.getFullYear(), hoyD.getMonth(), 1, 12, 0, 0);
        const dHace10 = new Date(hoyD);
        dHace10.setDate(dHace10.getDate() - 10);
        const desde = dHace10 < dIni ? dHace10 : dIni;
        const dFin = new Date(hoyD);
        dFin.setDate(dFin.getDate() + 10);
        const fmt = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        const data = await traerAsistenciasPaginadas(fmt(desde), fmt(dFin));
        if (data) asistenciasCronoData = data;
      } catch (e) {
        console.warn('No se pudieron cargar las asistencias del cronograma:', e);
      }
      if (renderizar && typeof renderizarCronogramaDinamico === 'function') renderizarCronogramaDinamico();
    }

    function filtrarCronoDia(dia, btn) {
      cronoDiaSeleccionado = dia;
      document.querySelectorAll('.crono-filtro-dia').forEach(b => b.classList.remove('active'));
      if (btn) btn.classList.add('active');
      renderizarCronogramaDinamico();
    }

    function obtenerCupoEfectivoTurno(key) {
      const [dia, hora] = (key || '').split('-');
      const maxCap = (hora === "08:00" || hora === "14:00") ? 8 : 7;
      const inscriptos = (cronogramaData && cronogramaData.turnos && cronogramaData.turnos[key]) ? cronogramaData.turnos[key] : [];
      let cantInactivos = 0;
      inscriptos.forEach(r => {
        const alumnoObj = obtenerAlumnoPorNombre(r.nombre_alumno);
        if (alumnoObj && alumnoObj.inactivo) {
          cantInactivos++;
        }
      });
      const cantTotal = inscriptos.length;
      const cantActivos = Math.max(0, cantTotal - cantInactivos);
      const cuposDisponibles = Math.max(0, maxCap - cantActivos);
      return { maxCap, inscriptos, cantTotal, cantActivos, cantInactivos, cuposDisponibles };
    }

    let cronoFiltroTarjeta = 'todos';

    function aplicarFiltroTarjetaCrono(tipo) {
      if (tipo === 'todos' || cronoFiltroTarjeta === tipo) {
        cronoFiltroTarjeta = 'todos';
      } else {
        cronoFiltroTarjeta = tipo;
      }
      renderizarCronogramaDinamico();
    }

    function actualizarResaltadoTarjetasCrono() {
      const cInsc = document.getElementById('cardCronoInscriptos');
      const cDisp = document.getElementById('cardCronoDisponibles');
      const cLlen = document.getElementById('cardCronoLlenos');
      const cAvis = document.getElementById('cardCronoAvisos');

      if (cInsc) {
        const act = (cronoFiltroTarjeta === 'todos');
        cInsc.style.borderColor = act ? 'rgba(255,255,255,0.35)' : 'var(--border-color)';
        cInsc.style.boxShadow = act ? '0 0 10px rgba(255,255,255,0.06)' : '';
      }
      if (cDisp) {
        const act = (cronoFiltroTarjeta === 'disponibles');
        cDisp.style.borderColor = act ? 'var(--neon-green)' : 'var(--border-color)';
        cDisp.style.boxShadow = act ? '0 0 12px rgba(149, 255, 83, 0.22)' : '';
      }
      if (cLlen) {
        const act = (cronoFiltroTarjeta === 'llenos');
        cLlen.style.borderColor = act ? 'var(--danger-red)' : 'var(--border-color)';
        cLlen.style.boxShadow = act ? '0 0 12px rgba(255, 83, 83, 0.22)' : '';
      }
      if (cAvis) {
        const act = (cronoFiltroTarjeta === 'avisos');
        cAvis.style.borderColor = act ? '#ffea00' : 'var(--border-color)';
        cAvis.style.boxShadow = act ? '0 0 12px rgba(255, 234, 0, 0.22)' : '';
      }
    }

    async function toggleAsistenciaDesdeCronograma(alumnoId, fechaISO, diaNombre) {
      if (!alumnoId || !fechaISO) return;
      const mismoReg = (ast) => String(ast.alumno_id) === String(alumnoId) && String(ast.fecha) === String(fechaISO);
      const yaTiene = asistenciasCronoData.some(mismoReg);

      // Mantiene sincronizada la pestaña Asistencias (su propio listado) sin depender de ella
      const quitarLocal = () => {
        asistenciasCronoData = asistenciasCronoData.filter(ast => !mismoReg(ast));
        asistenciasMesData = asistenciasMesData.filter(ast => !mismoReg(ast));
      };
      const agregarLocal = () => {
        if (!asistenciasCronoData.some(mismoReg)) asistenciasCronoData.push({ alumno_id: alumnoId, fecha: fechaISO });
        if (!asistenciasMesData.some(mismoReg)) asistenciasMesData.push({ alumno_id: alumnoId, fecha: fechaISO });
      };
      const refrescar = () => {
        renderizarCronogramaDinamico();
        if (typeof filtrarAsistencias === 'function') filtrarAsistencias();
        if (typeof renderizarListaAlumnos === 'function' && Array.isArray(alumnosFiltradosCache) && alumnosFiltradosCache.length > 0) {
          renderizarListaAlumnos(alumnosFiltradosCache);
        }
        if (typeof cargarAlumnosEnRiesgo === 'function') {
          cargarAlumnosEnRiesgo();
        }
      };

      if (yaTiene) {
        quitarLocal();
        refrescar();

        const { error } = await _supabase
          .from('asistencias')
          .delete()
          .eq('alumno_id', alumnoId)
          .eq('fecha', fechaISO);

        if (error) {
          agregarLocal();
          refrescar();
          alert('Error al quitar presente: ' + error.message);
        }
      } else {
        const alumno = alumnosData.find(a => String(a.id) === String(alumnoId));
        if (alumno && alumno.inactivo) {
          const motivo = alumno.inactivo_motivo ? ` (${alumno.inactivo_motivo})` : '';
          const confirmar = await confirmAsync(
            `El cliente "${alumno.nombre}" figura actualmente como INACTIVO${motivo}.\n\n¿Deseas reactivarlo como cliente activo a partir de hoy?`
          );
          if (confirmar) {
            const hoy = hoyLocalISO();
            const idTxt = String(alumno.id);
            await _supabase.from('alumnos').update({
              inactivo: false,
              inactivo_desde: null,
              inactivo_motivo: null,
              inactivo_pausa_cuota: false
            }).eq('id', alumno.id);

            await _supabase.from('alumno_estado_historial')
              .update({ fecha_hasta: hoy })
              .eq('alumno_id', idTxt)
              .eq('tipo', 'inactivo')
              .is('fecha_hasta', null);

            alumno.inactivo = false;
            alumno.inactivo_desde = null;
            alumno.inactivo_motivo = null;
            alumno.inactivo_pausa_cuota = false;
            reconstruirMapaAlumnos();
            actualizarMetricasAlumnos();
            filtrarAlumnos();
          }
        }

        agregarLocal();
        refrescar();

        const { error } = await _supabase
          .from('asistencias')
          .insert([{ alumno_id: alumnoId, fecha: fechaISO }]);

        if (error) {
          if (error.code === '23505') {
            // El presente ya existía en la base de datos: asegurar que quede como Presente
            agregarLocal();
            refrescar();
          } else {
            quitarLocal();
            refrescar();
            alert('Error al marcar presente: ' + error.message);
          }
        }
      }
    }

    function renderizarCronogramaDinamico() {
      const container = document.getElementById('cronogramaGridContainer');
      if (!container) return;

      const nombresDias = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
      const diaHoyIdx = new Date().getDay();
      let diaHoyNombre = nombresDias[diaHoyIdx];
      if (diaHoyNombre === "Domingo") diaHoyNombre = "Lunes";

      const btnHoy = document.getElementById('btnCronoFiltroHoy');
      if (btnHoy) btnHoy.innerText = `📅 Hoy (${diaHoyNombre.slice(0, 3)})`;

      const diasAMostrar = cronoDiaSeleccionado === 'todos'
        ? cronogramaData.dias
        : (cronoDiaSeleccionado === 'hoy' ? [diaHoyNombre] : [cronoDiaSeleccionado]);

      const franja = document.getElementById('cronoFiltroFranja') ? document.getElementById('cronoFiltroFranja').value : 'todas';
      let horasAMostrar = cronogramaData.horas;
      if (franja === 'manana') {
        horasAMostrar = horasAMostrar.filter(h => h < "12:00");
      } else if (franja === 'mediodia') {
        horasAMostrar = horasAMostrar.filter(h => h >= "12:00" && h < "16:00");
      } else if (franja === 'tarde') {
        horasAMostrar = horasAMostrar.filter(h => h >= "16:00");
      }

      const cumpleFiltroTarjetaCelda = (dia, hora) => {
        if (!cronoFiltroTarjeta || cronoFiltroTarjeta === 'todos') return true;
        if (dia === "Sábado" && !["09:00", "09:30", "10:00", "10:30"].includes(hora)) return false;
        const key = `${dia}-${hora}`;
        const { maxCap, cantActivos } = obtenerCupoEfectivoTurno(key);
        if (cronoFiltroTarjeta === 'disponibles') return cantActivos < maxCap;
        if (cronoFiltroTarjeta === 'llenos') return cantActivos >= maxCap;
        if (cronoFiltroTarjeta === 'avisos') {
          return (cronogramaData.avisos || []).some(a => a.dia === dia && a.hora === hora && avisoEsDeSemanaMostrada(a));
        }
        return true;
      };

      if (cronoFiltroTarjeta && cronoFiltroTarjeta !== 'todos') {
        horasAMostrar = horasAMostrar.filter(hora => diasAMostrar.some(dia => cumpleFiltroTarjetaCelda(dia, hora)));
      }

      // Configuración de columnas adaptable
      const esColumnaUnica = diasAMostrar.length === 1;
      if (esColumnaUnica) {
        container.classList.add('single-col');
        container.style.gridTemplateColumns = '60px 1fr';
        container.style.minWidth = 'auto';
      } else {
        container.classList.remove('single-col');
        container.style.gridTemplateColumns = '60px repeat(6, minmax(135px, 1fr))';
        container.style.minWidth = '920px';
      }

      // Actualizar métricas globales
      let totalInscriptos = 0;
      let turnosConCupo = 0;
      let turnosLlenos = 0;

      cronogramaData.horas.forEach(hora => {
        cronogramaData.dias.forEach(dia => {
          if (dia === "Sábado" && !["09:00", "09:30", "10:00", "10:30"].includes(hora)) return;
          const key = `${dia}-${hora}`;
          const { maxCap, cantActivos } = obtenerCupoEfectivoTurno(key);
          totalInscriptos += cantActivos;
          if (cantActivos >= maxCap) {
            turnosLlenos++;
          } else {
            turnosConCupo++;
          }
        });
      });

      const elInsc = document.getElementById('cronoMetricaInscriptos');
      if (elInsc) elInsc.innerText = totalInscriptos;
      const elDisp = document.getElementById('cronoMetricaDisponibles');
      if (elDisp) elDisp.innerText = turnosConCupo;
      const elLlen = document.getElementById('cronoMetricaLlenos');
      if (elLlen) elLlen.innerText = turnosLlenos;
      const elAvisos = document.getElementById('cronoMetricaAvisos');
      if (elAvisos) elAvisos.innerText = (cronogramaData.avisos || []).filter(avisoEsDeSemanaMostrada).length;
      actualizarResaltadoTarjetasCrono();

      const hoyRefISO = hoyLocalISO();
      // Domingo no hay turnos: se toma el día siguiente como referencia para mostrar la semana que viene (no la que pasó)
      let fechaRefSemanaISO = hoyRefISO;
      if (new Date().getDay() === 0) {
        const dMan = new Date(hoyRefISO + 'T12:00:00');
        dMan.setDate(dMan.getDate() + 1);
        fechaRefSemanaISO = `${dMan.getFullYear()}-${String(dMan.getMonth() + 1).padStart(2, '0')}-${String(dMan.getDate()).padStart(2, '0')}`;
      }
      const fechasPorDiaSemana = {};
      diasAMostrar.forEach(d => {
        fechasPorDiaSemana[d] = calcularFechaDeDiaSemana(d, fechaRefSemanaISO);
      });
      // Set de presentes (alumno_id|fecha) para consultas O(1) por cada chip de la grilla
      const setPresentesCrono = new Set((Array.isArray(asistenciasCronoData) ? asistenciasCronoData : []).map(ast => `${ast.alumno_id}|${ast.fecha}`));

      // Generación del HTML de la cuadrícula
      let html = '<div class="crono-hora" style="background: transparent; border: none; font-size: 0.75rem; color: var(--text-dim);">HORA</div>';
      diasAMostrar.forEach(d => {
        const esHoy = (d === diaHoyNombre);
        html += `<div class="crono-header ${esHoy ? 'crono-header-hoy' : ''}">
          ${d} ${esHoy ? '<span style="font-size: 0.7rem; display: block; opacity: 0.9;">(Hoy)</span>' : ''}
        </div>`;
      });

      if (horasAMostrar.length === 0) {
        html += `<div style="grid-column: 1 / -1; text-align: center; padding: 24px; color: var(--text-dim); font-size: 0.9rem;">
          No hay turnos para mostrar con el filtro seleccionado. <button class="btn btn-outline" style="margin-left: 8px; padding: 4px 10px; font-size: 0.8rem;" onclick="aplicarFiltroTarjetaCrono('todos')">Ver todos los turnos</button>
        </div>`;
      }

      horasAMostrar.forEach(hora => {
        if (hora === "08:00") {
          html += `<div class="crono-divider">🌅 Turno Mañana (08:00 - 11:30)</div>`;
        } else if (hora === "14:00") {
          html += `<div class="crono-divider">☀️ Turno Mediodía (14:00 - 15:30)</div>`;
        } else if (hora === "16:00") {
          html += `<div class="crono-divider">🌆 Turno Tarde (16:00 - 19:30)</div>`;
        }

        html += `<div class="crono-hora">${hora}</div>`;

        diasAMostrar.forEach(dia => {
          if (dia === "Sábado" && !["09:00", "09:30", "10:00", "10:30"].includes(hora)) {
            html += `
              <div class="crono-cell" style="background: rgba(255,255,255,0.01); border: 1px dashed rgba(255,255,255,0.04); display: flex; align-items: center; justify-content: center; min-height: 50px;">
                <span style="font-size: 0.65rem; color: rgba(255,255,255,0.2); letter-spacing: 0.5px; text-transform: uppercase;">Sin turno</span>
              </div>`;
            return;
          }

          const key = `${dia}-${hora}`;
          const { maxCap, inscriptos, cantTotal, cantActivos, cantInactivos } = obtenerCupoEfectivoTurno(key);
          const coincideFiltroTarjeta = cumpleFiltroTarjetaCelda(dia, hora);
          const estiloAtenuado = (!coincideFiltroTarjeta && cronoFiltroTarjeta !== 'todos') ? 'opacity: 0.25;' : '';
          const fechaTurnoISO = fechasPorDiaSemana[dia] || hoyRefISO;

          let pct = Math.min(100, Math.round((cantActivos / maxCap) * 100));
          const sufijoInactivos = cantInactivos > 0 ? ` (+${cantInactivos} 🌴)` : '';
          const tooltipCupo = cantInactivos > 0 
            ? `${cantActivos} activo(s) ocupando lugar físico + ${cantInactivos} inactivo(s) temporal(es) que liberan su cupo` 
            : `${cantActivos} de ${maxCap} cupos ocupados`;

          let badgeClase = 'cupo-disponible';
          let badgeColor = 'var(--neon-green)';
          let badgeTexto = `${cantActivos} / ${maxCap}${sufijoInactivos}`;

          if (cantActivos >= maxCap) {
            badgeClase = 'cupo-lleno';
            badgeColor = 'var(--danger-red)';
            badgeTexto = `${cantActivos} / ${maxCap}${sufijoInactivos} (Lleno)`;
          } else if (cantActivos >= maxCap - 1) {
            badgeClase = 'cupo-alerta';
            badgeColor = '#ffea00';
            badgeTexto = `${cantActivos} / ${maxCap}${sufijoInactivos} (Último)`;
          }

          const avisosCelda = (cronogramaData.avisos || []).filter(a => a.dia === dia && a.hora === hora && avisoEsDeSemanaMostrada(a));
          let contenidoAvisos = avisosCelda.map(a => {
            const tLow = (a.tipo || '').toLowerCase();
            let colorBase = tLow.includes('persona') ? 'var(--neon-green)' : (tLow.includes('cambio') ? '#ffea00' : (tLow.includes('ausencia') ? '#ff5353' : '#4cc9f0'));
            return `
              <div style="font-size: 0.68rem; background: rgba(0,0,0,0.4); border-left: 3px solid ${colorBase}; padding: 3px 5px; margin-bottom: 3px; border-radius: 3px; line-height: 1.15;">
                <strong style="color: ${colorBase};">${a.tipo}</strong>: ${a.nombre}
              </div>`;
          }).join('');

          html += `
            <div class="crono-cell" data-key="${key}" style="position: relative; ${estiloAtenuado}">
              <!-- Cabecera del turno con cupo y acceso a avisos -->
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
                <span class="cupo-tag ${badgeClase}" title="${tooltipCupo}">
                  ${badgeTexto}
                </span>
                <button title="Registrar aviso en este turno" onclick="abrirModalAvisoCronoRapido('${dia}', '${hora}')" style="background: transparent; border: none; cursor: pointer; font-size: 0.75rem; opacity: 0.45; padding: 0 2px; transition: opacity 0.2s;" onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.45'">
                  🔔
                </button>
              </div>

              <!-- Mini barra de progreso de ocupación -->
              <div style="height: 3px; width: 100%; background: rgba(255,255,255,0.06); border-radius: 2px; overflow: hidden; margin-bottom: 4px;">
                <div style="height: 100%; width: ${pct}%; background: ${badgeColor}; transition: width 0.3s;"></div>
              </div>

              <!-- Avisos de última hora en el slot -->
              ${contenidoAvisos}

              <!-- Lista de Alumnos Inscriptos -->
              <div style="display: flex; flex-direction: column; gap: 3px; flex: 1;">
                ${inscriptos.map(r => {
                  const alumnoObj = obtenerAlumnoPorNombre(r.nombre_alumno);
                  const esInactivo = alumnoObj && alumnoObj.inactivo;
                  const motivoInactivo = esInactivo ? (alumnoObj.inactivo_motivo || 'Vacaciones') : '';
                  const yaPresente = Boolean(alumnoObj && fechaTurnoISO && setPresentesCrono.has(`${alumnoObj.id}|${fechaTurnoISO}`));
                  const esExento = Boolean(alumnoObj && typeof estaExentoDeCuota === 'function' && estaExentoDeCuota(alumnoObj));
                  const debeCuotaCrono = Boolean(alumnoObj && !esExento && !alumnoObj.pago_confirmado);
                  const deudaAntCrono = parseFloat(alumnoObj?.deuda_acumulada) || 0;
                  const estiloChip = esInactivo
                    ? 'background: rgba(56, 189, 248, 0.12); border-left: 2px solid #38bdf8;'
                    : (yaPresente ? 'background: rgba(149, 255, 83, 0.1); border-left: 2px solid var(--neon-green);' : '');

                  return `
                    <div class="crono-alumno-chip" data-nombre="${r.nombre_alumno || ''}" style="${estiloChip}" title="${esInactivo ? `Inactivo temporal (${motivoInactivo}) — No ocupa cupo físico` : (yaPresente ? `Presente registrado el ${dia}` : '')}">
                      ${alumnoObj ? `
                        <button type="button" class="crono-btn-presente" onclick="toggleAsistenciaDesdeCronograma('${alumnoObj.id}', '${fechaTurnoISO}', '${dia}')" title="${yaPresente ? `Presente registrado (${dia}) — Clic para quitar presente` : `Dar Presente a ${r.nombre_alumno} (${dia})`}" style="width: 17px; height: 17px; min-width: 17px; border-radius: 4px; display: inline-flex; align-items: center; justify-content: center; font-size: 0.65rem; font-weight: 900; cursor: pointer; padding: 0; margin-right: 4px; transition: all 0.15s; ${yaPresente ? 'background: var(--neon-green); color: #000; border: 1px solid var(--neon-green); box-shadow: 0 0 6px rgba(149, 255, 83, 0.35);' : 'background: rgba(255,255,255,0.03); color: rgba(255,255,255,0.4); border: 1px solid rgba(255,255,255,0.18);'}">✓</button>
                      ` : ''}
                      <span ${alumnoObj ? `onclick="abrirModalEditCliente('${alumnoObj.id}')" title="Ver ficha de ${r.nombre_alumno}"` : ''} style="word-break: break-word; line-height: 1.2; flex: 1; padding-right: 4px; ${alumnoObj ? 'cursor: pointer;' : ''} ${yaPresente ? 'color: #e2fbe8; font-weight: 600;' : ''}">
                        ${esInactivo ? '<span style="font-size: 0.75rem; margin-right: 2px;" title="Inactivo por vacaciones/viaje">🌴</span>' : ''}${r.nombre_alumno}
                      </span>
                      ${debeCuotaCrono ? `
                        <button type="button" class="crono-btn-cobrar" onclick="event.stopPropagation(); abrirModalCobroRapido('${alumnoObj.id}')" title="Cuota pendiente ($${(parseFloat(alumnoObj.monto) || 0).toLocaleString('es-AR')})${deudaAntCrono > 0 ? ` + Deuda ant: $${deudaAntCrono.toLocaleString('es-AR')}` : ''} — Clic para cobrar rápido" style="background: ${deudaAntCrono > 0 ? 'rgba(245, 158, 11, 0.2)' : 'rgba(255, 83, 83, 0.18)'}; color: ${deudaAntCrono > 0 ? '#fbbf24' : '#ff6b6b'}; border: 1px solid ${deudaAntCrono > 0 ? 'rgba(245, 158, 11, 0.5)' : 'rgba(255, 83, 83, 0.45)'}; border-radius: 4px; padding: 0 4px; height: 17px; font-size: 0.65rem; font-weight: 800; cursor: pointer; margin-right: 2px; display: inline-flex; align-items: center; justify-content: center;">💳</button>
                      ` : ''}
                      <span style="cursor: pointer; color: var(--danger-red); opacity: 0.5; padding: 0 2px; font-size: 0.75rem; transition: opacity 0.2s;" onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.5'" onclick="quitarAlumnoTurno('${r.id}', '${encodeURIComponent(r.nombre_alumno || '')}')" title="Quitar alumno">✕</span>
                    </div>
                  `;
                }).join('')}
              </div>

              <!-- Botón de agregar alumno o estado lleno -->
              ${cantActivos < maxCap ? `
                <button class="crono-btn-agregar" onclick="inscribirAlumnoTurno('${key}')" title="${cantInactivos > 0 && cantTotal >= maxCap ? 'Lugar disponible temporalmente por alumno inactivo (🌴)' : 'Agregar alumno'}">
                  + Agregar${cantInactivos > 0 && cantTotal >= maxCap ? ' (cupo 🌴)' : ''}
                </button>
              ` : `
                <div style="text-align: center; font-size: 0.68rem; color: var(--danger-red); padding: 3px 0; font-weight: 800; letter-spacing: 0.5px; opacity: 0.85;">COMPLETO</div>
              `}
            </div>
          `;
        });
      });

      container.innerHTML = html;
      renderizarAvisosDiarios();
      buscarAlumnoEnGrilla(); // Preservar resaltado de búsqueda si hay texto activo
    }

    function buscarAlumnoEnGrilla() {
      const input = document.getElementById('cronoBuscadorAlumno');
      const texto = (input ? input.value : '').trim().toLowerCase();
      const clearBtn = document.getElementById('cronoClearSearch');
      const resultadosDiv = document.getElementById('cronoResultadosBusqueda');

      if (clearBtn) clearBtn.style.display = texto ? 'block' : 'none';

      const celdas = document.querySelectorAll('.crono-cell');
      const chips = document.querySelectorAll('.crono-alumno-chip');

      if (!texto) {
        celdas.forEach(c => {
          c.classList.remove('crono-cell-highlight');
          c.style.borderColor = '';
          c.style.background = '';
        });
        chips.forEach(ch => {
          ch.classList.remove('crono-chip-highlight');
        });
        if (resultadosDiv) {
          resultadosDiv.style.display = 'none';
          resultadosDiv.innerHTML = '';
        }
        return;
      }

      let matches = [];
      celdas.forEach(c => {
        const key = c.getAttribute('data-key');
        if (!key) return;
        const inscriptos = cronogramaData.turnos[key] || [];
        const coincidencias = inscriptos.filter(ins => (ins.nombre_alumno || '').toLowerCase().includes(texto));

        if (coincidencias.length > 0) {
          c.classList.add('crono-cell-highlight');
          matches.push({ key, nombres: coincidencias.map(co => co.nombre_alumno) });
        } else {
          c.classList.remove('crono-cell-highlight');
        }
      });

      chips.forEach(ch => {
        const nombre = ch.getAttribute('data-nombre') || '';
        if (nombre.toLowerCase().includes(texto)) {
          ch.classList.add('crono-chip-highlight');
        } else {
          ch.classList.remove('crono-chip-highlight');
        }
      });

      if (resultadosDiv) {
        if (matches.length > 0) {
          resultadosDiv.style.display = 'block';
          const turnosStr = matches.map(m => `<strong>${m.key.replace('-', ' ')} hs</strong>`).join(', ');
          resultadosDiv.innerHTML = `🎯 Coincidencias encontradas (${matches.length} turnos): ${turnosStr}`;
        } else {
          resultadosDiv.style.display = 'block';
          resultadosDiv.innerHTML = `🔍 No se encontraron alumnos en la grilla que coincidan con "<strong>${texto}</strong>"`;
        }
      }
    }

    function limpiarBusquedaCrono() {
      const input = document.getElementById('cronoBuscadorAlumno');
      if (input) input.value = '';
      buscarAlumnoEnGrilla();
    }

    function imprimirCronograma() {
      document.body.classList.add('printing-crono');
      window.print();
      setTimeout(() => document.body.classList.remove('printing-crono'), 1000);
    }

    function alternarTabInscripcion(tab) {
      const btnLista = document.getElementById('tabInscribirLista');
      const btnManual = document.getElementById('tabInscribirManual');
      const vistaLista = document.getElementById('cronoVistaInscripcionLista');
      const vistaManual = document.getElementById('cronoVistaInscripcionManual');
      const btnConfirmar = document.getElementById('btnConfirmarInscribirCrono');

      if (tab === 'lista') {
        if (btnLista) {
          btnLista.style.background = 'rgba(149, 255, 83, 0.1)';
          btnLista.style.borderColor = 'var(--neon-green)';
        }
        if (btnManual) {
          btnManual.style.background = 'transparent';
          btnManual.style.borderColor = 'var(--border-color)';
        }
        if (vistaLista) vistaLista.style.display = 'block';
        if (vistaManual) vistaManual.style.display = 'none';
        if (btnConfirmar) btnConfirmar.innerText = 'Agregar Seleccionados';
      } else {
        if (btnManual) {
          btnManual.style.background = 'rgba(149, 255, 83, 0.1)';
          btnManual.style.borderColor = 'var(--neon-green)';
        }
        if (btnLista) {
          btnLista.style.background = 'transparent';
          btnLista.style.borderColor = 'var(--border-color)';
        }
        if (vistaLista) vistaLista.style.display = 'none';
        if (vistaManual) vistaManual.style.display = 'block';
        if (btnConfirmar) btnConfirmar.innerText = 'Inscribir Alumno';
        setTimeout(() => {
          const input = document.getElementById('cronoInputNombreManual');
          if (input) input.focus();
        }, 50);
      }
    }

    function inscribirAlumnoTurno(key) {
      window.cronoClaveActual = key;
      document.getElementById('modalInscribirTitulo').innerText = `Agregar a ${key.replace('-', ' ')} hs`;
      
      const { inscriptos: inscriptosActuales, cantInactivos, cuposDisponibles } = obtenerCupoEfectivoTurno(key);
      const notaInactivos = cantInactivos > 0 ? ` — incluye ${cantInactivos} liberado${cantInactivos > 1 ? 's' : ''} por 🌴 inactivo` : '';
      
      document.getElementById('modalInscribirSubtitulo').innerText = `Seleccioná o escribí alumnos (cupos disponibles: ${cuposDisponibles}${notaInactivos}):`;
      
      alternarTabInscripcion('lista');
      const inputManual = document.getElementById('cronoInputNombreManual');
      if (inputManual) inputManual.value = '';

      const listaDiv = document.getElementById('listaCheckboxesCrono');
      if (listaDiv) {
        if (!alumnosData || alumnosData.length === 0) {
          listaDiv.innerHTML = '<div style="color: var(--text-dim); padding: 8px;">No hay alumnos registrados. Usá la pestaña "Manual / Invitado".</div>';
        } else {
          const alumnosNoInscriptos = alumnosData
            .filter(a => a && a.nombre && !inscriptosActuales.some(ins => (ins.nombre_alumno || '').trim().toLowerCase() === (a.nombre || '').trim().toLowerCase()))
            .sort((a, b) => (a.nombre || '').localeCompare(b.nombre || '', 'es'));

          if (alumnosNoInscriptos.length === 0) {
            listaDiv.innerHTML = '<div style="color: var(--text-dim); padding: 8px;">Todos los alumnos registrados ya se encuentran en este turno o no hay cupos.</div>';
          } else {
            listaDiv.innerHTML = alumnosNoInscriptos.map(a => `
              <label class="crono-checkbox-item" style="display: flex; align-items: center; gap: 10px; padding: 6px 8px; border-radius: 4px; cursor: pointer; transition: background 0.15s;" onmouseover="this.style.background='rgba(255,255,255,0.05)'" onmouseout="this.style.background='transparent'">
                <input type="checkbox" name="alumnosCronoSel" value="${a.nombre}" onchange="validarCuposCrono(${cuposDisponibles}, this)" style="cursor: pointer;">
                <span style="font-size: 0.9rem;">${a.nombre} ${a.inactivo ? '<span style="font-size: 0.75rem; color: #38bdf8;">(🌴 Inactivo)</span>' : ''}</span>
              </label>
            `).join('');
          }
        }
      }
      
      document.getElementById('buscadorModalCrono').value = '';
      filtrarListaCrono();
      document.getElementById('modalInscribirCrono').style.display = 'flex';
    }

    function validarCuposCrono(maximos, checkboxElement) {
      const checkboxes = document.querySelectorAll('input[name="alumnosCronoSel"]:checked');
      if (checkboxes.length > maximos) {
        alert(`Solo quedan ${maximos} cupos disponibles para este horario.`);
        checkboxElement.checked = false;
      }
    }

    function filtrarListaCrono() {
      const texto = document.getElementById('buscadorModalCrono').value.toLowerCase();
      const labels = document.querySelectorAll('.crono-checkbox-item');
      labels.forEach(lbl => {
        const nombre = lbl.innerText.toLowerCase();
        if (nombre.includes(texto)) {
          lbl.style.display = 'flex';
        } else {
          lbl.style.display = 'none';
        }
      });
    }

    function cerrarModalInscribirCrono() {
      document.getElementById('modalInscribirCrono').style.display = 'none';
      window.cronoClaveActual = null;
    }

    async function confirmarInscribirCrono() {
      const key = window.cronoClaveActual;
      if (!key) return;
      
      const btn = document.getElementById('btnConfirmarInscribirCrono');
      const vistaManual = document.getElementById('cronoVistaInscripcionManual');
      const esModoManual = vistaManual && vistaManual.style.display !== 'none';

      let nombresAInscribir = [];

      if (esModoManual) {
        const inputNombre = document.getElementById('cronoInputNombreManual');
        const nombreManual = inputNombre ? inputNombre.value.trim() : '';
        if (!nombreManual) {
          alert("Ingresá el nombre del alumno o invitado.");
          if (inputNombre) inputNombre.focus();
          return;
        }
        nombresAInscribir = [nombreManual];
      } else {
        nombresAInscribir = Array.from(document.querySelectorAll('input[name="alumnosCronoSel"]:checked')).map(cb => cb.value);
        if (nombresAInscribir.length === 0) {
          alert("Seleccioná al menos un alumno.");
          return;
        }
      }

      const [dia, hora] = key.split('-');
      let claseId = cronogramaData.clasesMap[key];
      const { maxCap, cuposDisponibles } = obtenerCupoEfectivoTurno(key);

      if (nombresAInscribir.length > cuposDisponibles) {
        alert(`No hay suficientes cupos disponibles. Intentás agregar ${nombresAInscribir.length} pero quedan ${cuposDisponibles}.`);
        return;
      }

      if (btn) {
        btn.disabled = true;
        btn.innerText = 'Guardando...';
      }

      try {
        if (!claseId) {
          const { data: nuevaClase, error: errC } = await _supabase.from('clases').insert([{ dia, hora, cupo_maximo: maxCap }]).select().single();
          if (errC) { 
            alert("Error al crear clase: " + errC.message); 
            if (btn) { btn.disabled = false; btn.innerText = 'Agregar Seleccionados'; }
            return; 
          }
          claseId = nuevaClase.id;
          cronogramaData.clasesMap[key] = claseId;
        }
        
        const inserts = nombresAInscribir.map(nombre => ({ clase_id: claseId, nombre_alumno: nombre }));
        const { error } = await _supabase.from('reservas_clases').insert(inserts);
        
        if (error) {
          alert("Error al inscribir: " + error.message);
        } else {
          cerrarModalInscribirCrono();
          await cargarTurnosSupabase();
        }
      } catch (err) {
        alert("Error de conexión: " + err.message);
      } finally {
        if (btn) {
          btn.disabled = false;
          btn.innerText = 'Agregar Seleccionados';
        }
      }
    }

    async function quitarAlumnoTurno(idReserva, nombreAlumnoRaw) {
      let nombreAlumno = nombreAlumnoRaw || '';
      try {
        if (typeof nombreAlumno === 'string' && nombreAlumno.includes('%')) {
          nombreAlumno = decodeURIComponent(nombreAlumno);
        }
      } catch (e) {}

      const msg = nombreAlumno 
        ? `¿Quitar a "${nombreAlumno}" de este turno?`
        : '¿Quitar alumno del turno?';

      if (await confirmAsync(msg)) {
        const { error } = await _supabase.from('reservas_clases').delete().eq('id', idReserva);
        if (error) alert("Error: " + error.message);
        else await cargarTurnosSupabase();
      }
    }

    function renderizarAvisosDiarios() {
      const ul = document.getElementById('listaAvisosDiarios');
      if (!ul) return;
      const avisos = (cronogramaData.avisos || []).slice().sort((x, y) => {
        const fx = obtenerFechaEfectivaAviso(x) || '9999-99-99';
        const fy = obtenerFechaEfectivaAviso(y) || '9999-99-99';
        return fx.localeCompare(fy) || String(x.hora || '').localeCompare(String(y.hora || ''));
      });
      if (avisos.length === 0) {
        ul.innerHTML = '<li style="color: var(--text-dim); padding: 8px 0;">No hay avisos registrados.</li>';
        return;
      }
      ul.innerHTML = avisos.map(a => {
        let colorBase = '#4cc9f0';
        let icono = '📢';
        const tipoNorm = (a.tipo || '').toLowerCase();
        if (tipoNorm.includes('ausencia')) { colorBase = '#ff5353'; icono = '🔴'; }
        else if (tipoNorm.includes('cambio')) { colorBase = '#ffea00'; icono = '🟡'; }
        else if (tipoNorm.includes('persona') || tipoNorm.includes('prueba')) { colorBase = 'var(--neon-green)'; icono = '🟢'; }

        const fechaEf = obtenerFechaEfectivaAviso(a) || a.fecha;
        const esFuturo = !avisoEsDeSemanaMostrada(a);
        const badgeFuturo = esFuturo
          ? '<span style="margin-left: 8px; font-size: 0.68rem; font-weight: 800; letter-spacing: 0.5px; color: #38bdf8; background: rgba(56,189,248,0.12); border: 1px solid rgba(56,189,248,0.45); padding: 2px 7px; border-radius: 10px; white-space: nowrap;">📅 PRÓXIMA SEMANA</span>'
          : '';
        return `
          <li style="padding: 10px 14px; background: rgba(255,255,255,0.03); border: 1px solid var(--border-color); ${esFuturo ? 'border-left: 3px solid #38bdf8;' : ''} border-radius: 8px; display: flex; justify-content: space-between; align-items: center; gap: 10px;">
            <div>
              <span style="margin-right: 6px;">${icono}</span><strong style="color: ${colorBase};">${a.tipo}</strong>: <span style="font-weight: 600; color: #fff;">${a.nombre}</span>
              <span style="font-size: 0.85rem; color: var(--text-dim); margin-left: 8px;">→ ${a.dia} ${a.hora} hs ${fechaEf ? '(' + fechaEf.split('-').reverse().join('/') + ')' : ''}</span>${badgeFuturo}
            </div>
            <button class="btn btn-outline" style="padding: 3px 8px; font-size: 0.85rem;" onclick="borrarAviso('${a.id}')" title="Eliminar aviso">🗑️</button>
          </li>
        `;
      }).join('');
    }

    function sincronizarFechaDesdeDiaAviso() {
      const elDia = document.getElementById('avisoCronoDia');
      const elFecha = document.getElementById('avisoCronoFecha');
      if (!elDia || !elFecha || !elDia.value) return;
      const nuevaFecha = calcularFechaDeDiaSemana(elDia.value, elFecha.value);
      if (nuevaFecha) elFecha.value = nuevaFecha;
      actualizarTurnosOrigenCambio();
    }

    function sincronizarDiaDesdeFechaAviso() {
      const elDia = document.getElementById('avisoCronoDia');
      const elFecha = document.getElementById('avisoCronoFecha');
      if (!elDia || !elFecha || !elFecha.value) return;
      const d = new Date(elFecha.value + 'T12:00:00');
      if (isNaN(d.getTime())) return;
      const nombresDias = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
      const diaNom = nombresDias[d.getDay()];
      if (diaNom && diaNom !== "Domingo") {
        elDia.value = diaNom;
      }
      actualizarTurnosOrigenCambio();
    }

    function actualizarTurnosOrigenCambio() {
      const tipo = document.getElementById('avisoCronoTipo')?.value;
      const bloque = document.getElementById('bloqueCambioAusenciaOrigen');
      const selOrigen = document.getElementById('avisoCronoOrigenTurno');
      const bloqueFechaOrig = document.getElementById('bloqueFechaOrigenCambio');
      if (!bloque || !selOrigen) return;

      if (tipo !== 'Cambio de horario') {
        bloque.style.display = 'none';
        selOrigen.value = '';
        if (bloqueFechaOrig) bloqueFechaOrig.style.display = 'none';
        return;
      }

      bloque.style.display = 'block';
      const valorPrevio = selOrigen.value;
      const textoNombre = document.getElementById('avisoCronoNombre')?.value || '';
      const nomLower = resolverNombreAlumnoAviso(textoNombre);
      const diaRecupero = document.getElementById('avisoCronoDia')?.value || '';
      const fechaRef = document.getElementById('avisoCronoFecha')?.value || '';

      let opcionesHTML = `<option value="">No descontar otro día (o ya se cargó la ausencia aparte)</option>`;
      const turnosAlumno = [];

      if (nomLower && cronogramaData && cronogramaData.turnos) {
        Object.keys(cronogramaData.turnos).forEach(k => {
          const [d, h] = k.split('-');
          const arr = cronogramaData.turnos[k] || [];
          if (arr.some(r => r && r.nombre_alumno && r.nombre_alumno.trim().toLowerCase() === nomLower)) {
            turnosAlumno.push({ dia: d, hora: h });
          }
        });
      }

      if (turnosAlumno.length > 0) {
        turnosAlumno.forEach(t => {
          const fechaTurno = calcularFechaDeDiaSemana(t.dia, fechaRef);
          const fechaFmt = fechaTurno ? fechaTurno.split('-').reverse().join('/') : '';
          const val = `${t.dia}|${t.hora}`;
          opcionesHTML += `<option value="${val}">🔴 Falta a su turno habitual: ${t.dia} ${t.hora} hs${fechaFmt ? ' (' + fechaFmt + ')' : ''}</option>`;
        });
      } else {
        const diasHab = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
        diasHab.forEach(d => {
          if (d === diaRecupero) return;
          const fechaTurno = calcularFechaDeDiaSemana(d, fechaRef);
          const fechaFmt = fechaTurno ? fechaTurno.split('-').reverse().join('/') : '';
          opcionesHTML += `<option value="${d}|08:00">🔴 Descontar asistencia del ${d}${fechaFmt ? ' (' + fechaFmt + ')' : ''}</option>`;
        });
      }

      selOrigen.innerHTML = opcionesHTML;
      if (valorPrevio && Array.from(selOrigen.options).some(o => o.value === valorPrevio)) {
        selOrigen.value = valorPrevio;
      }
      alCambiarTurnoOrigenAviso();
    }

    function alCambiarTurnoOrigenAviso() {
      const selOrigen = document.getElementById('avisoCronoOrigenTurno');
      const bloqueFechaOrig = document.getElementById('bloqueFechaOrigenCambio');
      const inpFechaOrig = document.getElementById('avisoCronoFechaOrigen');
      const fechaRef = document.getElementById('avisoCronoFecha')?.value || '';
      if (!selOrigen || !bloqueFechaOrig || !inpFechaOrig) return;

      if (!selOrigen.value) {
        bloqueFechaOrig.style.display = 'none';
        inpFechaOrig.value = '';
        return;
      }

      const [diaOrig] = selOrigen.value.split('|');
      inpFechaOrig.value = calcularFechaDeDiaSemana(diaOrig, fechaRef);
      bloqueFechaOrig.style.display = 'block';
    }

    function abrirModalAvisoCronoRapido(diaPrefiltrado, horaPrefiltrada) {
      const modal = document.getElementById('modalAltaAvisoCrono');
      if (!modal) return;

      const fechaLocal = new Date();
      fechaLocal.setMinutes(fechaLocal.getMinutes() - fechaLocal.getTimezoneOffset());
      const hoyStr = fechaLocal.toISOString().split('T')[0];

      const nombresDias = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
      const diaHoy = nombresDias[new Date().getDay()];
      const diaElegido = diaPrefiltrado || (diaHoy === "Domingo" ? "Lunes" : diaHoy);

      const elDia = document.getElementById('avisoCronoDia');
      if (elDia) {
        elDia.value = diaElegido;
      }

      const elFecha = document.getElementById('avisoCronoFecha');
      if (elFecha) {
        elFecha.value = calcularFechaDeDiaSemana(diaElegido, hoyStr) || hoyStr;
      }

      const elHora = document.getElementById('avisoCronoHora');
      if (elHora && horaPrefiltrada) {
        elHora.value = horaPrefiltrada;
      }

      const elNombre = document.getElementById('avisoCronoNombre');
      if (elNombre) elNombre.value = '';

      // Poblar datalist con clientes activos
      const datalist = document.getElementById('listaAlumnosAvisosAutocomplete');
      if (datalist && Array.isArray(alumnosData)) {
        datalist.innerHTML = alumnosData
          .filter(a => a && a.nombre && a.activo !== false)
          .map(a => `<option value="${a.nombre}">`)
          .join('');
      }

      actualizarPlaceholderAvisoCrono();

      modal.style.display = 'flex';
      setTimeout(() => {
        if (elNombre) elNombre.focus();
      }, 50);
    }

    function actualizarPlaceholderAvisoCrono() {
      const tipo = document.getElementById('avisoCronoTipo')?.value;
      const inp = document.getElementById('avisoCronoNombre');
      const lblFecha = document.getElementById('lblAvisoCronoFecha');
      if (inp) {
        if (tipo === 'Ausencia') {
          inp.placeholder = 'Seleccionar cliente que avisa falta...';
        } else if (tipo === 'Cambio de horario') {
          inp.placeholder = 'Cliente que recupera/cambia (ej: Juan Pérez)...';
        } else if (tipo === 'Persona nueva') {
          inp.placeholder = 'Nombre de persona nueva o de prueba...';
        } else {
          inp.placeholder = 'Buscar cliente o escribir aviso...';
        }
      }
      if (lblFecha) {
        if (tipo === 'Ausencia') {
          lblFecha.innerText = 'Fecha del día que falta (no contará como esperado ese día):';
        } else if (tipo === 'Cambio de horario') {
          lblFecha.innerText = 'Fecha del día en que viene a recuperar (sumará como esperado ese día):';
        } else {
          lblFecha.innerText = 'Fecha del turno / aviso:';
        }
      }
      actualizarTurnosOrigenCambio();
    }

    async function guardarAvisoCrono() {
      const tipo = document.getElementById('avisoCronoTipo').value;
      const nombre = document.getElementById('avisoCronoNombre').value.trim();
      const dia = document.getElementById('avisoCronoDia').value;
      const hora = document.getElementById('avisoCronoHora').value;
      const fechaInput = document.getElementById('avisoCronoFecha').value;
      
      if (!tipo || !nombre || !dia || !hora || !fechaInput) {
        alert('Por favor completá todos los campos.');
        return;
      }

      const fecha = calcularFechaDeDiaSemana(dia, fechaInput) || fechaInput;
      const filasInsertar = [{ tipo, nombre, dia, hora, fecha }];

      // Si es un Cambio de horario y seleccionó también el turno habitual al que falta, registrar la Ausencia automáticamente
      if (tipo === 'Cambio de horario') {
        const selOrigen = document.getElementById('avisoCronoOrigenTurno')?.value || '';
        if (selOrigen) {
          const [diaOrig, horaOrig] = selOrigen.split('|');
          const fechaOrig = document.getElementById('avisoCronoFechaOrigen')?.value || calcularFechaDeDiaSemana(diaOrig, fecha);
          const nomResuelto = resolverNombreAlumnoAviso(nombre);
          const alumnoObj = obtenerAlumnoPorNombre(nomResuelto);
          const nombreLimpio = alumnoObj && alumnoObj.nombre ? alumnoObj.nombre : nombre;

          if (diaOrig && horaOrig && fechaOrig) {
            const avisosExistentes = obtenerAvisosParaFecha(diaOrig, fechaOrig);
            const yaTieneAusencia = avisosExistentes.some(av => av.tipo === 'Ausencia' && resolverNombreAlumnoAviso(av.nombre) === nomResuelto);
            if (!yaTieneAusencia) {
              filasInsertar.push({
                tipo: 'Ausencia',
                nombre: nombreLimpio,
                dia: diaOrig,
                hora: horaOrig,
                fecha: fechaOrig
              });
            }
          }
        }
      }

      const btn = document.getElementById('btnGuardarAvisoCrono');
      if (btn) {
        btn.disabled = true;
        btn.innerText = 'Guardando...';
      }

      try {
        const { error } = await _supabase.from('avisos_cronograma').insert(filasInsertar);
        if (error) {
          alert('Error al guardar el aviso: ' + error.message);
        } else {
          document.getElementById('modalAltaAvisoCrono').style.display = 'none';
          document.getElementById('avisoCronoNombre').value = '';
          document.getElementById('avisoCronoFecha').value = '';
          const selOrigen = document.getElementById('avisoCronoOrigenTurno');
          if (selOrigen) selOrigen.value = '';
          // Avisar si el turno ya venció visualmente (pasó más de 1 hora): se guarda y cuenta en Asistencias, pero no se dibuja en la grilla
          const filasVencidas = filasInsertar.filter(f => {
            const lim = obtenerLimiteExpiracionVisualAviso(f);
            return lim && new Date() > lim;
          });
          await cargarTurnosSupabase();
          if (typeof filtrarAsistencias === 'function') filtrarAsistencias();
          if (filasVencidas.length > 0) {
            alert(`Aviso guardado (cuenta en Asistencias), pero ${filasVencidas.length === 1 ? 'ese turno ya pasó' : 'esos turnos ya pasaron'} hace más de 1 hora, por eso no se muestra en la grilla del Cronograma.`);
          }
        }
      } catch (err) {
        alert('Error: ' + err.message);
      } finally {
        if (btn) {
          btn.disabled = false;
          btn.innerText = 'Guardar Aviso';
        }
      }
    }

    async function borrarAviso(id) {
      if (!(await confirmAsync('¿Seguro que deseas eliminar este aviso?'))) return;
      const { error } = await _supabase.from('avisos_cronograma').delete().eq('id', id);
      if (error) {
        alert('Error al borrar aviso: ' + error.message);
      } else {
        await cargarTurnosSupabase();
        if (typeof filtrarAsistencias === 'function') filtrarAsistencias();
      }
    }

    async function guardarNotaAlumno(id, nota) {
      let { error } = await _supabase.from('alumnos').update({ notas: nota }).eq('id', id);
      if (error && error.message && error.message.includes("'notas'")) {
         console.warn("Columna 'notas' no creada en Supabase aún.");
      } else if (error) {
         alert('Error al guardar nota: ' + error.message);
      } else {
         const idx = alumnosData.findIndex(a => a.id == id);
         if(idx !== -1) alumnosData[idx].notas = nota;
      }
    }

    function abrirModalEditCliente(id) {
        const cliente = alumnosData.find(a => String(a.id) === String(id));
        if (!cliente) return;
        
        document.getElementById('editClienteId').value = cliente.id;
        document.getElementById('editClienteNombre').value = cliente.nombre || '';
        const montoInput = document.getElementById('editClienteMonto');
        if (montoInput) montoInput.value = cliente.monto || 0;
        document.getElementById('editClienteDias').value = cliente.dias_semana || 3;
        const notasInput = document.getElementById('editClienteNotas');
        if (notasInput) notasInput.value = cliente.notas || '';
        
        const selectProfesor = document.getElementById('editClienteProfesor');
        let opciones = '<option value="">Sin asignar</option>';
        const profesSet = new Set();
        staffData.forEach(s => {
            if (s.rol && String(s.rol).toLowerCase().includes('profesor')) {
                profesSet.add(s.nombre);
            }
        });
        if (cliente.profesor_cargo && cliente.profesor_cargo.trim()) {
            profesSet.add(cliente.profesor_cargo.trim());
        }
        Array.from(profesSet).sort((a, b) => a.localeCompare(b, 'es')).forEach(nombreProf => {
            const isSel = cliente.profesor_cargo && nombreProf.toLowerCase() === cliente.profesor_cargo.toLowerCase();
            opciones += `<option value="${nombreProf}" ${isSel ? 'selected' : ''}>${nombreProf}</option>`;
        });
        selectProfesor.innerHTML = opciones;

        // Estado del cliente (inactivo temporal / bonificado)
        document.getElementById('editClienteInactivo').checked = !!cliente.inactivo;
        document.getElementById('editClienteInactivoDesde').value = cliente.inactivo_desde || hoyLocalISO();
        document.getElementById('editClienteInactivoMotivo').value = cliente.inactivo_motivo || 'Vacaciones';
        document.getElementById('editClientePausaCuota').value = cliente.inactivo_pausa_cuota ? 'pausa' : 'mantiene';
        document.getElementById('editClienteBonificado').checked = !!cliente.bonificado;
        document.getElementById('editClienteBonificadoMotivo').value = cliente.bonificado_motivo || '';
        actualizarCamposEstadoFicha();
        cargarHistorialEstadosFicha(cliente.id);
        renderizarTurnosFichaCliente(cliente.nombre);
        cargarPresentesMesFichaCliente(cliente.id);

        // Deuda acumulada en la ficha
        const deudaNumFicha = parseFloat(cliente.deuda_acumulada || 0);
        const infoDeudaEl = document.getElementById('infoDeudaFicha');
        if (infoDeudaEl) {
            if (deudaNumFicha > 0) {
                infoDeudaEl.innerHTML = `<span style="color: #fbbf24; font-weight: 700;">$${deudaNumFicha.toLocaleString('es-AR')}</span> adeudado${cliente.deuda_motivo ? ` · Motivo: <strong style="color: #fff;">${escHtmlEstado(cliente.deuda_motivo)}</strong>` : ''}${cliente.deuda_fecha ? ` · Registrado: ${cliente.deuda_fecha}` : ''}`;
            } else {
                infoDeudaEl.innerHTML = `<span style="color: var(--neon-green);">✔ Al día (sin deuda acumulada)</span>`;
            }
        }
        
        document.getElementById('modalEditCliente').style.display = 'flex';
    }

    function abrirModalTrasladarDeudaDesdeFicha() {
        const id = document.getElementById('editClienteId')?.value;
        if (!id) return;
        abrirModalTrasladarDeuda(id);
    }

    function abrirModalTrasladarDeuda(id) {
        const cliente = (alumnosData || []).find(a => String(a.id) === String(id));
        if (!cliente) return;

        document.getElementById('deudaAlumnoId').value = cliente.id;
        const descNombre = document.getElementById('deudaAlumnoNombreDesc');
        if (descNombre) descNombre.innerText = cliente.nombre;

        const cuotaBase = parseFloat(cliente.monto) || 0;
        const deudaActual = parseFloat(cliente.deuda_acumulada) || 0;

        const descSub = document.getElementById('deudaAlumnoSubDesc');
        if (descSub) {
            descSub.innerText = `Cuota base mensual: $${cuotaBase.toLocaleString('es-AR')}${deudaActual > 0 ? ` · Deuda acumulada actual: $${deudaActual.toLocaleString('es-AR')}` : ''}`;
        }

        const montoInput = document.getElementById('deudaMontoInput');
        if (montoInput) {
            montoInput.value = deudaActual > 0 ? deudaActual : (cuotaBase > 0 ? cuotaBase : '');
        }

        const motivoInput = document.getElementById('deudaMotivoInput');
        if (motivoInput) {
            motivoInput.value = cliente.deuda_motivo || '';
        }

        const btnLimpiar = document.getElementById('btnLimpiarDeuda');
        if (btnLimpiar) {
            btnLimpiar.style.display = deudaActual > 0 ? 'inline-block' : 'none';
        }

        document.getElementById('modalTrasladarDeuda').style.display = 'flex';
        setTimeout(() => { if (montoInput) montoInput.focus(); }, 100);
    }

    function cerrarModalTrasladarDeuda() {
        const modal = document.getElementById('modalTrasladarDeuda');
        if (modal) modal.style.display = 'none';
    }

    function setMotivoDeudaRapido(motivo) {
        const inp = document.getElementById('deudaMotivoInput');
        if (inp) {
            inp.value = motivo;
            inp.focus();
        }
    }

    async function guardarTrasladoDeuda() {
        const id = document.getElementById('deudaAlumnoId')?.value;
        if (!id) return;
        const cliente = (alumnosData || []).find(a => String(a.id) === String(id));
        if (!cliente) return;

        const monto = parseFloat(document.getElementById('deudaMontoInput')?.value) || 0;
        if (monto <= 0) {
            alert('Por favor ingresa un monto válido mayor a 0 para la deuda.');
            return;
        }

        const motivo = (document.getElementById('deudaMotivoInput')?.value || '').trim() || 'Paga doble el mes que viene';
        const fechaHoy = hoyLocalISO();

        const payload = {
            deuda_acumulada: monto,
            deuda_motivo: motivo,
            deuda_fecha: fechaHoy
        };

        let { error } = await _supabase.from('alumnos').update(payload).eq('id', id);

        if (error && error.message && (error.message.includes("'deuda_acumulada'") || error.message.includes('column'))) {
            alert('Atención: La columna "deuda_acumulada" aún no existe en Supabase. Debes ejecutar el script SQL en Supabase SQL Editor primero.');
            return;
        }

        if (error) {
            alert('Error al guardar deuda: ' + error.message);
            return;
        }

        // Actualizamos localmente en alumnosData
        const idx = (alumnosData || []).findIndex(a => String(a.id) === String(id));
        if (idx !== -1) {
            alumnosData[idx].deuda_acumulada = monto;
            alumnosData[idx].deuda_motivo = motivo;
            alumnosData[idx].deuda_fecha = fechaHoy;
        }

        cerrarModalTrasladarDeuda();
        filtrarAlumnos();
        if (document.getElementById('modalEditCliente')?.style.display === 'flex') {
            abrirModalEditCliente(id);
        }
        alert(`Deuda de $${monto.toLocaleString('es-AR')} registrada correctamente para ${cliente.nombre}.`);
    }

    async function limpiarDeudaAlumno() {
        const id = document.getElementById('deudaAlumnoId')?.value;
        if (!id) return;
        const cliente = (alumnosData || []).find(a => String(a.id) === String(id));
        if (!cliente) return;

        if (!(await confirmAsync(`¿Estás seguro de que deseas eliminar la deuda de $${(parseFloat(cliente.deuda_acumulada) || 0).toLocaleString('es-AR')} para ${cliente.nombre}?`))) {
            return;
        }

        const payload = {
            deuda_acumulada: 0,
            deuda_motivo: null,
            deuda_fecha: null
        };

        const { error } = await _supabase.from('alumnos').update(payload).eq('id', id);
        if (error) {
            alert('Error al quitar deuda: ' + error.message);
            return;
        }

        const idx = (alumnosData || []).findIndex(a => String(a.id) === String(id));
        if (idx !== -1) {
            alumnosData[idx].deuda_acumulada = 0;
            alumnosData[idx].deuda_motivo = null;
            alumnosData[idx].deuda_fecha = null;
        }

        cerrarModalTrasladarDeuda();
        filtrarAlumnos();
        if (document.getElementById('modalEditCliente')?.style.display === 'flex') {
            abrirModalEditCliente(id);
        }
        alert(`Deuda quitada correctamente para ${cliente.nombre}.`);
    }

    function seleccionarMontoCobroDeuda(alumnoId, monto, saldarDeuda) {
        const tabActivo = document.querySelector('.tab-content.active') || document;
        const montoEl = tabActivo.querySelector(`[id="monto-${alumnoId}"]`);
        if (montoEl) montoEl.value = monto;
        const checkEl = tabActivo.querySelector(`[id="check-cancela-deuda-${alumnoId}"]`);
        if (checkEl) checkEl.checked = !!saldarDeuda;
    }

    async function cargarPresentesMesFichaCliente(alumnoId) {
        const badge = document.getElementById('fichaClienteBadgePresentes');
        const cont = document.getElementById('fichaClienteFechasPresentes');
        if (!badge || !cont) return;

        badge.innerText = 'Cargando...';
        badge.style.color = 'var(--text-dim)';
        badge.style.borderColor = 'rgba(255, 255, 255, 0.1)';
        cont.innerHTML = '<span style="font-size: 0.78rem; color: var(--text-dim);">Buscando asistencias...</span>';

        const hoyStr = hoyLocalISO();
        const mesActualFmt = hoyStr.slice(0, 7);
        const dIni = `${mesActualFmt}-01`;
        const dFin = `${mesActualFmt}-31`;

        const setFechas = new Set();
        [...(asistenciasMesData || []), ...(asistenciasCronoData || [])].forEach(a => {
            if (a && String(a.alumno_id) === String(alumnoId) && a.fecha && String(a.fecha).startsWith(mesActualFmt)) {
                setFechas.add(a.fecha);
            }
        });

        try {
            const { data, error } = await _supabase
                .from('asistencias')
                .select('id, fecha')
                .eq('alumno_id', alumnoId)
                .gte('fecha', dIni)
                .lte('fecha', dFin)
                .order('fecha', { ascending: false });

            if (!error && Array.isArray(data)) {
                data.forEach(item => {
                    if (item && item.fecha) setFechas.add(item.fecha);
                });
            }
        } catch (err) {
            console.warn('Error cargando presentes del mes para la ficha:', err);
        }

        if (String(document.getElementById('editClienteId')?.value) !== String(alumnoId)) return;

        const listaFechas = Array.from(setFechas).sort((a, b) => b.localeCompare(a));
        const total = listaFechas.length;

        badge.innerText = `${total} presente${total === 1 ? '' : 's'}`;
        badge.style.color = total > 0 ? 'var(--neon-green)' : 'var(--text-dim)';
        badge.style.borderColor = total > 0 ? 'rgba(149, 255, 83, 0.35)' : 'rgba(255, 255, 255, 0.1)';

        if (total === 0) {
            cont.innerHTML = '<span style="font-size: 0.78rem; color: var(--text-dim);">Sin presentes registrados en este mes.</span>';
            return;
        }

        cont.innerHTML = listaFechas.map(fStr => {
            const dObj = new Date(fStr + 'T12:00:00');
            const diaSem = dObj.toLocaleDateString('es-AR', { weekday: 'short' });
            const diaMes = dObj.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit' });
            return `<span style="display: inline-flex; align-items: center; gap: 4px; font-size: 0.75rem; font-weight: 700; color: #e2fbe8; background: rgba(149, 255, 83, 0.12); border: 1px solid rgba(149, 255, 83, 0.3); padding: 2px 7px; border-radius: 6px;" title="${fStr}">✔ ${diaSem} ${diaMes}</span>`;
        }).join('');
    }

    async function renderizarTurnosFichaCliente(nombreExplicito) {
        const cont = document.getElementById('fichaClienteTurnosCrono');
        const alerta = document.getElementById('fichaClienteAlertaTurnos');
        if (!cont) return;

        const id = document.getElementById('editClienteId')?.value;
        const cliente = alumnosData.find(a => String(a.id) === String(id));
        const nombre = (nombreExplicito || cliente?.nombre || document.getElementById('editClienteNombre')?.value || '').trim();
        const diasPlan = parseInt(document.getElementById('editClienteDias')?.value, 10) || (cliente?.dias_semana || 3);

        if (!cronogramaData || !cronogramaData.turnos || Object.keys(cronogramaData.turnos).length === 0) {
            cont.innerHTML = '<span style="font-size: 0.78rem; color: var(--text-dim);">Cargando horarios del cronograma...</span>';
            try { await cargarTurnosSupabase(); } catch (e) {}
        }

        const ordenDias = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
        const turnosAlumno = [];
        const nomLower = nombre.toLowerCase();

        if (nomLower && cronogramaData && cronogramaData.turnos) {
            ordenDias.forEach(dia => {
                (cronogramaData.horas || []).forEach(hora => {
                    const key = `${dia}-${hora}`;
                    const inscriptos = cronogramaData.turnos[key] || [];
                    if (inscriptos.some(r => (r.nombre_alumno || '').trim().toLowerCase() === nomLower)) {
                        turnosAlumno.push({ dia, hora, key });
                    }
                });
            });
        }

        if (turnosAlumno.length === 0) {
            cont.innerHTML = '<span style="font-size: 0.8rem; color: var(--text-dim);">Sin turnos fijos asignados en el Cronograma.</span>';
            if (alerta) {
                alerta.style.color = '#fbbf24';
                alerta.innerHTML = `⚠️ 0 de ${diasPlan} días asignados`;
            }
            return;
        }

        cont.innerHTML = turnosAlumno.map(t => `
          <span style="background: rgba(149, 255, 83, 0.1); border: 1px solid rgba(149, 255, 83, 0.35); color: var(--neon-green); padding: 3px 9px; border-radius: 6px; font-size: 0.78rem; font-weight: 700; display: inline-flex; align-items: center; gap: 5px;">
            📅 ${t.dia} ${t.hora} hs
          </span>
        `).join('');

        if (alerta) {
            if (turnosAlumno.length === diasPlan) {
                alerta.style.color = 'var(--neon-green)';
                alerta.innerHTML = `✔ Coincide (${turnosAlumno.length}/${diasPlan} días/sem)`;
            } else if (turnosAlumno.length > diasPlan) {
                alerta.style.color = 'var(--danger-red)';
                alerta.innerHTML = `🚨 Anotado en ${turnosAlumno.length} turnos (paga por ${diasPlan} días/sem)`;
            } else {
                alerta.style.color = '#fbbf24';
                alerta.innerHTML = `⚠️ Anotado en ${turnosAlumno.length} de ${diasPlan} días/sem`;
            }
        }
    }

    function abrirModalActualizarTarifas() {
        const cont = document.getElementById('contenedorFilasTarifasPlanes');
        if (!cont) return;

        const planesDias = [1, 2, 3, 4, 5, 6, 7];
        const planesConClientes = planesDias.filter(d =>
            d <= 5 || alumnosData.some(a => !a.bonificado && (parseInt(a.dias_semana, 10) || 3) === d)
        );

        cont.innerHTML = planesConClientes.map(dias => {
            const clientesPlan = alumnosData.filter(a => !a.bonificado && (parseInt(a.dias_semana, 10) || 3) === dias);
            const cant = clientesPlan.length;

            // Calcular el valor actual más frecuente en este plan
            const frec = {};
            let montoMasFrecuente = 0;
            let maxCount = 0;
            clientesPlan.forEach(c => {
                const m = parseFloat(c.monto) || 0;
                if (m > 0) {
                    frec[m] = (frec[m] || 0) + 1;
                    if (frec[m] > maxCount) {
                        maxCount = frec[m];
                        montoMasFrecuente = m;
                    }
                }
            });

            const etiquetaPlan = dias === 7 ? 'Pase Libre (7 días/sem)' : `${dias} ${dias === 1 ? 'día' : 'días'} / semana`;
            const refActual = montoMasFrecuente > 0 ? `Actual más común: $${montoMasFrecuente.toLocaleString('es-AR')}` : 'Sin tarifa base';

            return `
              <div style="display: flex; justify-content: space-between; align-items: center; gap: 12px; background: rgba(255,255,255,0.03); border: 1px solid var(--border-color); padding: 10px 14px; border-radius: 10px; flex-wrap: wrap;">
                <div style="flex: 1; min-width: 170px;">
                  <div style="font-weight: 700; color: #fff; font-size: 0.92rem;">🏋️ ${etiquetaPlan}</div>
                  <div style="font-size: 0.76rem; color: var(--text-dim); margin-top: 2px;">
                    <strong>${cant}</strong> cliente${cant === 1 ? '' : 's'} · ${refActual}
                  </div>
                </div>
                <div style="display: flex; align-items: center; gap: 6px;">
                  <span style="color: var(--neon-green); font-weight: 800;">$</span>
                  <input type="number" class="input-tarifa-plan" data-dias="${dias}" data-actual="${montoMasFrecuente}" placeholder="${montoMasFrecuente > 0 ? montoMasFrecuente : 'Nuevo valor'}" oninput="actualizarResumenCambioTarifas()" style="width: 135px; padding: 7px 10px; border-radius: 8px; font-weight: 700; font-size: 0.9rem;">
                </div>
              </div>
            `;
        }).join('');

        actualizarResumenCambioTarifas();
        document.getElementById('modalActualizarTarifas').style.display = 'flex';
    }

    function cerrarModalActualizarTarifas() {
        document.getElementById('modalActualizarTarifas').style.display = 'none';
    }

    function actualizarResumenCambioTarifas() {
        const resEl = document.getElementById('resumenActualizacionTarifas');
        if (!resEl) return;
        const incluirPagados = !!document.getElementById('chkTarifasIncluirPagados')?.checked;
        const inputs = document.querySelectorAll('.input-tarifa-plan');

        let totalClientesAfectados = 0;
        let planesAfectados = 0;

        inputs.forEach(inp => {
            const val = parseFloat(inp.value);
            const dias = parseInt(inp.getAttribute('data-dias'), 10);
            if (!isNaN(val) && val > 0) {
                planesAfectados++;
                const clientesPlan = alumnosData.filter(a => {
                    if (a.bonificado) return false;
                    if (!incluirPagados && a.pago_confirmado) return false;
                    return (parseInt(a.dias_semana, 10) || 3) === dias;
                });
                totalClientesAfectados += clientesPlan.length;
            }
        });

        if (planesAfectados === 0) {
            resEl.style.color = 'var(--text-dim)';
            resEl.innerText = 'Escribí el nuevo monto en al menos un plan para previsualizar el cambio.';
        } else {
            resEl.style.color = 'var(--neon-green)';
            resEl.innerText = `✔ Se actualizará la cuota de ${totalClientesAfectados} cliente(s) en ${planesAfectados} plan(es).`;
        }
    }

    async function aplicarActualizacionTarifasMasiva() {
        const incluirPagados = !!document.getElementById('chkTarifasIncluirPagados')?.checked;
        const inputs = document.querySelectorAll('.input-tarifa-plan');
        const cambios = [];

        inputs.forEach(inp => {
            const val = parseFloat(inp.value);
            const dias = parseInt(inp.getAttribute('data-dias'), 10);
            if (!isNaN(val) && val > 0) {
                cambios.push({ dias, nuevoMonto: val });
            }
        });

        if (cambios.length === 0) {
            alert('Ingresá al menos un nuevo valor de tarifa para aplicar.');
            return;
        }

        const resumenTxt = cambios.map(c => `• ${c.dias} día(s)/sem: $${c.nuevoMonto.toLocaleString('es-AR')}`).join('\n');
        const ok = await confirmAsync(`¿Confirmás actualizar las cuotas con estos nuevos valores?\n\n${resumenTxt}`);
        if (!ok) return;

        const btn = document.getElementById('btnConfirmarActualizarTarifas');
        if (btn) {
            btn.disabled = true;
            btn.innerText = 'Actualizando...';
        }

        let totalActualizados = 0;
        let huboError = null;

        try {
            for (const c of cambios) {
                const clientesPlan = alumnosData.filter(a => {
                    if (a.bonificado) return false;
                    if (!incluirPagados && a.pago_confirmado) return false;
                    return (parseInt(a.dias_semana, 10) || 3) === c.dias;
                });

                const ids = clientesPlan.map(a => a.id);
                if (ids.length === 0) continue;

                const { error } = await _supabase
                    .from('alumnos')
                    .update({ monto: c.nuevoMonto })
                    .in('id', ids);

                if (error) {
                    huboError = error.message;
                    break;
                }

                clientesPlan.forEach(a => {
                    a.monto = c.nuevoMonto;
                });
                totalActualizados += ids.length;
            }
        } finally {
            if (btn) {
                btn.disabled = false;
                btn.innerText = '💾 Aplicar Nuevas Tarifas';
            }
        }

        if (huboError) {
            alert('Error al actualizar tarifas: ' + huboError);
            return;
        }

        cerrarModalActualizarTarifas();
        actualizarMetricasAlumnos();
        filtrarAlumnos();
        alert(`Tarifas actualizadas con éxito en ${totalActualizados} cliente(s).`);
    }

    function cerrarModalEditCliente() {
        document.getElementById('modalEditCliente').style.display = 'none';
    }

    function abrirHistorialDesdeFicha() {
        const id = document.getElementById('editClienteId').value;
        const cliente = alumnosData.find(a => String(a.id) === String(id));
        const nombre = cliente ? cliente.nombre : (document.getElementById('editClienteNombre').value || '');
        cerrarModalEditCliente();
        abrirHistorialPagosAlumno(id, encodeURIComponent(nombre));
    }

    function darDeBajaDesdeFicha() {
        const id = document.getElementById('editClienteId').value;
        cerrarModalEditCliente();
        darDeBajaCliente(id);
    }

    function hoyLocalISO() {
        const f = new Date();
        f.setMinutes(f.getMinutes() - f.getTimezoneOffset());
        return f.toISOString().split('T')[0];
    }

    function escHtmlEstado(texto) {
        return String(texto == null ? '' : texto)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    function actualizarCamposEstadoFicha() {
        const inactivo = document.getElementById('editClienteInactivo')?.checked;
        const bonificado = document.getElementById('editClienteBonificado')?.checked;
        const bloqueIna = document.getElementById('bloqueInactivoFicha');
        const bloqueBon = document.getElementById('bloqueBonificadoFicha');
        if (bloqueIna) bloqueIna.style.display = inactivo ? 'grid' : 'none';
        if (bloqueBon) bloqueBon.style.display = bonificado ? 'flex' : 'none';
    }

    async function cargarHistorialEstadosFicha(id) {
        const cont = document.getElementById('historialEstadosFicha');
        if (!cont) return;
        cont.innerHTML = '<span style="color: var(--text-dim); font-size: 0.78rem;">Cargando historial...</span>';

        const { data, error } = await _supabase
            .from('alumno_estado_historial')
            .select('*')
            .eq('alumno_id', String(id))
            .order('fecha_desde', { ascending: false })
            .order('id', { ascending: false });

        // Evita pisar el contenido si el usuario abrió la ficha de otro cliente mientras cargaba
        if (String(document.getElementById('editClienteId')?.value) !== String(id)) return;

        if (error) {
            cont.innerHTML = '<span style="color: var(--text-dim); font-size: 0.78rem;">No se pudo cargar el historial.</span>';
            return;
        }
        if (!data || data.length === 0) {
            cont.innerHTML = '<span style="color: var(--text-dim); font-size: 0.78rem;">Sin períodos registrados.</span>';
            return;
        }

        const fmt = (f) => f ? new Date(f + 'T12:00:00').toLocaleDateString('es-AR') : '';
        cont.innerHTML = data.map(h => {
            const esIna = h.tipo === 'inactivo';
            const esBaja = h.tipo === 'baja';
            const icono = esBaja ? '🚪' : (esIna ? '🌴' : '🎁');
            const etiqueta = esBaja ? 'Baja' : (esIna ? 'Inactivo' : 'Bonificado');
            const rango = h.fecha_hasta
                ? `${fmt(h.fecha_desde)} → ${fmt(h.fecha_hasta)}`
                : `${fmt(h.fecha_desde)} → <strong style="color: var(--neon-green);">en curso</strong>`;
            const extra = [
                h.motivo ? escHtmlEstado(h.motivo) : '',
                esIna && h.pausa_cuota ? 'cuota pausada' : ''
            ].filter(Boolean).join(' · ');
            return `<div style="font-size: 0.78rem; padding: 4px 0; border-bottom: 1px solid rgba(255,255,255,0.05); color: #cbd5e1;">
                ${icono} <strong>${etiqueta}</strong> · ${rango}${extra ? ` <span style="color: var(--text-dim);">(${extra})</span>` : ''}
            </div>`;
        }).join('');
    }

    // Abre/cierra/actualiza períodos del historial según cómo cambió el estado del cliente
    async function sincronizarHistorialEstados(id, nombre, antes, ahora) {
        const hoy = hoyLocalISO();
        const usuario = document.getElementById('loggedUserEmail')?.innerText || null;
        const idTxt = String(id);
        const fallos = [];

        const abrirPeriodo = async (tipo, motivo, pausa, desde) => {
            const { error } = await _supabase.from('alumno_estado_historial').insert([{
                alumno_id: idTxt, alumno_nombre: nombre, tipo, motivo: motivo || null,
                pausa_cuota: !!pausa, fecha_desde: desde || hoy, registrado_por: usuario
            }]);
            if (error) fallos.push(error.message);
        };
        const cerrarPeriodo = async (tipo) => {
            const { error } = await _supabase.from('alumno_estado_historial')
                .update({ fecha_hasta: hoy })
                .eq('alumno_id', idTxt).eq('tipo', tipo).is('fecha_hasta', null);
            if (error) fallos.push(error.message);
        };
        const actualizarPeriodoAbierto = async (tipo, campos) => {
            const { error } = await _supabase.from('alumno_estado_historial')
                .update(campos)
                .eq('alumno_id', idTxt).eq('tipo', tipo).is('fecha_hasta', null);
            if (error) fallos.push(error.message);
        };

        // Inactivo temporal
        if (!antes.inactivo && ahora.inactivo) {
            await abrirPeriodo('inactivo', ahora.inactivo_motivo, ahora.inactivo_pausa_cuota, ahora.inactivo_desde);
        } else if (antes.inactivo && !ahora.inactivo) {
            await cerrarPeriodo('inactivo');
        } else if (antes.inactivo && ahora.inactivo) {
            const cambio = (antes.inactivo_motivo || '') !== (ahora.inactivo_motivo || '')
                || !!antes.inactivo_pausa_cuota !== !!ahora.inactivo_pausa_cuota
                || (antes.inactivo_desde || '') !== (ahora.inactivo_desde || '');
            if (cambio) {
                await actualizarPeriodoAbierto('inactivo', {
                    motivo: ahora.inactivo_motivo || null,
                    pausa_cuota: !!ahora.inactivo_pausa_cuota,
                    fecha_desde: ahora.inactivo_desde || hoy
                });
            }
        }

        // Bonificado
        if (!antes.bonificado && ahora.bonificado) {
            await abrirPeriodo('bonificado', ahora.bonificado_motivo, false, hoy);
        } else if (antes.bonificado && !ahora.bonificado) {
            await cerrarPeriodo('bonificado');
        } else if (antes.bonificado && ahora.bonificado
                   && (antes.bonificado_motivo || '') !== (ahora.bonificado_motivo || '')) {
            await actualizarPeriodoAbierto('bonificado', { motivo: ahora.bonificado_motivo || null });
        }

        if (fallos.length > 0) {
            console.error('Error al sincronizar historial de estados:', fallos);
            alert('El cliente se guardó, pero no se pudo registrar el historial de estados: ' + fallos[0]);
        }
    }

    async function guardarEdicionCliente() {
        const id = document.getElementById('editClienteId').value;
        const nombre = document.getElementById('editClienteNombre').value.trim();
        const monto = parseFloat(document.getElementById('editClienteMonto')?.value) || 0;
        const dias = document.getElementById('editClienteDias').value;
        const profesor = document.getElementById('editClienteProfesor').value;
        const notas = (document.getElementById('editClienteNotas')?.value || '').trim();

        if (!nombre) {
            alert("El nombre no puede estar vacío.");
            return;
        }

        // Estado del cliente (inactivo temporal / bonificado)
        const clienteAnterior = alumnosData.find(a => String(a.id) === String(id)) || {};
        const estadoAntes = {
            inactivo: !!clienteAnterior.inactivo,
            inactivo_desde: clienteAnterior.inactivo_desde || null,
            inactivo_motivo: clienteAnterior.inactivo_motivo || null,
            inactivo_pausa_cuota: !!clienteAnterior.inactivo_pausa_cuota,
            bonificado: !!clienteAnterior.bonificado,
            bonificado_motivo: clienteAnterior.bonificado_motivo || null
        };
        const esInactivo = !!document.getElementById('editClienteInactivo')?.checked;
        const esBonificado = !!document.getElementById('editClienteBonificado')?.checked;
        const estadoAhora = {
            inactivo: esInactivo,
            inactivo_desde: esInactivo ? (document.getElementById('editClienteInactivoDesde')?.value || hoyLocalISO()) : null,
            inactivo_motivo: esInactivo ? (document.getElementById('editClienteInactivoMotivo')?.value || null) : null,
            inactivo_pausa_cuota: esInactivo ? document.getElementById('editClientePausaCuota')?.value === 'pausa' : false,
            bonificado: esBonificado,
            bonificado_motivo: esBonificado ? ((document.getElementById('editClienteBonificadoMotivo')?.value || '').trim() || null) : null
        };

        const payload = { 
            nombre: formatearTitulo(nombre),
            monto: monto,
            dias_semana: parseInt(dias) || 3,
            profesor_cargo: profesor,
            ...estadoAhora
        };
        if (notas !== undefined) {
            payload.notas = notas;
        }

        let { error } = await _supabase.from('alumnos').update(payload).eq('id', id);

        // Fallback automático si la columna 'notas' no existe aún en Supabase
        if (error && error.message && error.message.includes("'notas'")) {
            delete payload.notas;
            const res = await _supabase.from('alumnos').update(payload).eq('id', id);
            error = res.error;
        }

        if (error) {
            alert("Error al actualizar cliente: " + error.message);
        } else {
            cerrarModalEditCliente();
            const nombreNuevo = formatearTitulo(nombre);
            const nombreAnt = (clienteAnterior.nombre || '').trim();
            const idx = alumnosData.findIndex(a => String(a.id) === String(id));
            if (idx !== -1) {
                alumnosData[idx].nombre = nombreNuevo;
                alumnosData[idx].monto = monto;
                alumnosData[idx].dias_semana = parseInt(dias) || 3;
                alumnosData[idx].profesor_cargo = profesor;
                alumnosData[idx].notas = notas;
                Object.assign(alumnosData[idx], estadoAhora);
                reconstruirMapaAlumnos();
                actualizarFiltroProfesoresAlumnos();
                actualizarMetricasAlumnos();
                filtrarAlumnos();
            }
            if (nombreAnt && nombreAnt.toLowerCase() !== nombreNuevo.toLowerCase()) {
                await _supabase.from('reservas_clases').update({ nombre_alumno: nombreNuevo }).ilike('nombre_alumno', nombreAnt);
                if (typeof cargarTurnosSupabase === 'function') cargarTurnosSupabase();
            } else if (typeof renderizarCronogramaDinamico === 'function' && cronogramaData && cronogramaData.turnos) {
                renderizarCronogramaDinamico();
            }
            if (typeof renderizarLibroDiario === 'function' && Array.isArray(cajaData) && cajaData.length > 0) {
                renderizarLibroDiario();
            }
            await sincronizarHistorialEstados(id, nombreNuevo, estadoAntes, estadoAhora);
            alert("Cliente actualizado con éxito");
        }
    }
  

// ==========================================
// MÓDULO DE NUTRICIÓN (Optimizado con caché local instantáneo)
// ==========================================
let nutriPacientesData = [];
try { nutriPacientesData = JSON.parse(localStorage.getItem('ftg_cache_nutri_pacientes') || '[]'); } catch(e){}
let nutriTurnosData = [];
try { nutriTurnosData = JSON.parse(localStorage.getItem('ftg_cache_nutri_turnos') || '[]'); } catch(e){}
let nutricionMedicionesData = [];
try { nutricionMedicionesData = JSON.parse(localStorage.getItem('ftg_cache_nutri_mediciones') || '[]'); } catch(e){}
let _cargandoNutriEnProgreso = false;

// ==========================================
// HELPERS DEL MÓDULO DE NUTRICIÓN
// ==========================================
function normalizarTextoNutri(str) {
    return (str || '').toString().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
}

function esMismoProfesionalNutri(nomA, nomB) {
    if (!nomA || !nomB) return false;
    const a = normalizarTextoNutri(nomA);
    const b = normalizarTextoNutri(nomB);
    if (a === b) return true;
    if (a.includes('lucia') && b.includes('lucia')) return true;
    if (a.includes('santiago') && b.includes('santiago')) return true;
    return false;
}

function obtenerProfesionalesNutricion() {
    const baseNutris = [
        { id: 'def-lucia', nombre: 'Lucia Perruzza', rol: 'nutricionista', porcentaje: 30 },
        { id: 'def-santiago', nombre: 'Santiago Ruiz Zavala', rol: 'nutricionista', porcentaje: 30 }
    ];

    let encontrados = [];
    if (Array.isArray(staffData) && staffData.length > 0) {
        encontrados = staffData.filter(s => {
            const nom = normalizarTextoNutri(s.nombre);
            return nom.includes('lucia') || nom.includes('santiago');
        });
    }

    const resultado = [];
    baseNutris.forEach(base => {
        const match = encontrados.find(e => normalizarTextoNutri(e.nombre).includes(base.nombre.split(' ')[0].toLowerCase()));
        if (match) {
            resultado.push({
                ...match,
                porcentaje: (match.porcentaje !== undefined && match.porcentaje !== null && !isNaN(parseFloat(match.porcentaje))) ? parseFloat(match.porcentaje) : base.porcentaje
            });
        } else {
            resultado.push(base);
        }
    });

    if (Array.isArray(staffData)) {
        staffData.forEach(s => {
            const nom = normalizarTextoNutri(s.nombre);
            const rolStr = normalizarTextoNutri(s.rol || '');
            if (rolStr.includes('nutri') && !nom.includes('lucia') && !nom.includes('santiago')) {
                if (!resultado.some(r => normalizarTextoNutri(r.nombre) === nom)) {
                    resultado.push(s);
                }
            }
        });
    }

    return resultado;
}

function parsearFechaHoraNutri(fh) {
    if (!fh) return null;
    const s = String(fh).replace(' ', 'T');
    const d = new Date(s);
    return isNaN(d.getTime()) ? null : d;
}

function sonMismoHorarioNutri(fhA, fhB) {
    if (!fhA || !fhB) return false;
    const normA = String(fhA).replace(' ', 'T').substring(0, 16);
    const normB = String(fhB).replace(' ', 'T').substring(0, 16);
    if (normA === normB) return true;
    const da = parsearFechaHoraNutri(fhA);
    const db = parsearFechaHoraNutri(fhB);
    if (da && db) {
        return Math.abs(da.getTime() - db.getTime()) < 60000;
    }
    return false;
}

// ==========================================
// MÓDULO CLASES PROFESIONALES (Brenda / Ernesto)
// ==========================================
const PROFESIONALES_CLASES = [
    { email: 'brenda.oliiiva@gmail.com', nombre: 'Brenda Oliva', keyword: 'brenda', pctGymDefault: 40 },
    { email: 'erneesgomez@gmail.com', nombre: 'Ernesto Gómez', keyword: 'ernesto', pctGymDefault: 40 }
];
let clasesProfData = [];
let clasesProfAlumnosData = [];

function escCP(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function fmtMontoCP(n) {
    return '$' + (parseFloat(n) || 0).toLocaleString('es-AR', { maximumFractionDigits: 2 });
}
function hoyISOCP() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function mesFiltroClasesProf() {
    const el = document.getElementById('mesFiltroClasesProf');
    return (el && el.value) ? el.value : hoyISOCP().substring(0, 7);
}
function mesAnteriorCP(mes) {
    let [y, m] = mes.split('-').map(Number);
    m -= 1;
    if (m === 0) { m = 12; y -= 1; }
    return y + '-' + String(m).padStart(2, '0');
}
function pctGymProfesionalClases(prof) {
    const staff = (Array.isArray(staffData) ? staffData : []).find(s => normalizarTextoNutri(s.nombre).includes(prof.keyword));
    const pct = staff ? parseFloat(staff.porcentaje) : NaN;
    return (!isNaN(pct) && pct > 0) ? pct : prof.pctGymDefault;
}
function profesionalesVisiblesClasesProf() {
    if (window.esSuperAdminGlobal) {
        const sel = document.getElementById('filtroProfClases');
        const v = sel ? sel.value : 'todos';
        if (v && v !== 'todos') return PROFESIONALES_CLASES.filter(p => p.email === v);
        return PROFESIONALES_CLASES;
    }
    const mail = (window.emailActualGlobal || '').toLowerCase();
    return PROFESIONALES_CLASES.filter(p => p.email === mail);
}

function cambiarTabClasesProf(tab, btn) {
    btn.parentElement.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('tabClasesProfAlumnos').classList.toggle('active', tab === 'alumnos');
    document.getElementById('tabClasesProfRendicion').classList.toggle('active', tab === 'rendicion');
}

async function cargarDatosClasesProf() {
    const inputMes = document.getElementById('mesFiltroClasesProf');
    if (inputMes && !inputMes.value) inputMes.value = hoyISOCP().substring(0, 7);

    const sel = document.getElementById('filtroProfClases');
    if (sel) {
        if (window.esSuperAdminGlobal) {
            if (!sel.options.length) {
                sel.innerHTML = '<option value="todos">👥 Todos los profesionales</option>' +
                    PROFESIONALES_CLASES.map(p => `<option value="${p.email}">${escCP(p.nombre)}</option>`).join('');
            }
            sel.style.display = 'block';
        } else {
            sel.style.display = 'none';
        }
    }
    const info = document.getElementById('clasesProfContextInfo');
    if (info && !window.esSuperAdminGlobal) {
        const p = PROFESIONALES_CLASES.find(x => x.email === (window.emailActualGlobal || '').toLowerCase());
        info.innerText = p ? '👋 Hola, ' + p.nombre : '';
    }

    try {
        const [resClases, resAlumnos] = await Promise.all([
            _supabase.from('clases_prof').select('*').order('id', { ascending: true }),
            _supabase.from('clases_prof_alumnos').select('*').order('nombre_alumno', { ascending: true })
        ]);
        if (resClases.error || resAlumnos.error) {
            console.error('Error cargando clases_prof:', resClases.error || resAlumnos.error);
            const lista = document.getElementById('listaClasesProf');
            if (lista) lista.innerHTML = '<div class="card" style="color: var(--danger-red);">⚠️ No se pudieron cargar las clases. Verificá que se haya ejecutado el script SQL de "Clases Profesionales" en Supabase.</div>';
            return;
        }
        clasesProfData = resClases.data || [];
        clasesProfAlumnosData = resAlumnos.data || [];
        renderVistasClasesProf();
    } catch (e) { console.error('Error cargando clases profesionales', e); }
}

function renderVistasClasesProf() {
    renderizarClasesProf();
    renderizarRendicionClasesProf();
}

function alumnosDeClaseMes(claseId, mes) {
    return clasesProfAlumnosData.filter(a => String(a.clase_id) === String(claseId) && a.mes === mes);
}

function renderizarClasesProf() {
    const cont = document.getElementById('listaClasesProf');
    if (!cont) return;
    const mes = mesFiltroClasesProf();
    const profs = profesionalesVisiblesClasesProf();
    if (!profs.length) { cont.innerHTML = '<div style="color: var(--text-dim);">Sin acceso.</div>'; return; }

    let html = '';
    profs.forEach(prof => {
        const clases = clasesProfData.filter(c => (c.profesional_email || '').toLowerCase() === prof.email);
        if (window.esSuperAdminGlobal) {
            html += `<h3 style="color: var(--neon-green); margin: 25px 0 12px 0;">👤 ${escCP(prof.nombre)}</h3>`;
        }
        if (!clases.length) {
            html += '<div class="card" style="color: var(--text-dim);">Todavía no hay clases cargadas. Usá <strong>+ Nueva Clase</strong> para empezar.</div>';
            return;
        }
        clases.forEach(c => {
            const alumnos = alumnosDeClaseMes(c.id, mes);
            const activos = alumnos.filter(a => a.activo !== false);
            const cobrado = activos.filter(a => a.pagado).reduce((s, a) => s + (parseFloat(a.monto) || 0), 0);
            const pendiente = activos.filter(a => !a.pagado).reduce((s, a) => s + (parseFloat(a.monto) || 0), 0);

            let filas = '';
            if (!alumnos.length) {
                filas = '<tr><td colspan="6" style="padding: 15px 8px; text-align: center; color: var(--text-dim);">Sin alumnos este mes. Agregá uno o copiá los del mes anterior.</td></tr>';
            } else {
                alumnos.forEach(a => {
                    const activo = a.activo !== false;
                    const pagado = !!a.pagado;
                    filas += `
                    <tr style="border-bottom: 1px solid rgba(255,255,255,0.05); ${activo ? '' : 'opacity: 0.45;'}">
                        <td style="padding: 10px 8px; font-weight: bold; color: #fff;">${escCP(a.nombre_alumno)}${a.notas ? `<div style="font-weight: normal; font-size: 0.78rem; color: var(--text-dim);">${escCP(a.notas)}</div>` : ''}</td>
                        <td style="padding: 10px 8px;"><input type="number" min="0" value="${parseFloat(a.monto) || 0}" onchange="editarMontoAlumnoCP(${a.id}, this.value)" style="width: 110px; padding: 6px; border-radius: 6px; background: #14141D; border: 1px solid var(--border-color); color: #fff;"></td>
                        <td style="padding: 10px 8px;"><button class="btn" onclick="togglePagadoAlumnoCP(${a.id})" style="padding: 6px 12px; font-size: 0.82rem; font-weight: bold; border: none; ${pagado ? 'background: var(--neon-green); color: #000;' : 'background: #f59e0b; color: #000;'}">${pagado ? '✔ Pagado' : '⏳ Pendiente'}</button></td>
                        <td style="padding: 10px 8px;"><input type="date" value="${a.fecha_pago || ''}" ${pagado ? '' : 'disabled'} onchange="cambiarFechaPagoAlumnoCP(${a.id}, this.value)" style="padding: 5px; border-radius: 6px; background: #14141D; border: 1px solid var(--border-color); color: #fff;"></td>
                        <td style="padding: 10px 8px;"><button class="btn btn-outline" onclick="toggleActivoAlumnoCP(${a.id})" style="padding: 6px 10px; font-size: 0.8rem; ${activo ? 'color: var(--neon-green); border-color: var(--neon-green);' : 'color: var(--text-dim);'}">${activo ? 'Activo' : 'Inactivo'}</button></td>
                        <td style="padding: 10px 8px; text-align: right;"><button class="btn btn-danger" onclick="eliminarAlumnoCP(${a.id})" style="padding: 5px 9px; font-size: 0.8rem; border: none;" title="Eliminar alumno">🗑️</button></td>
                    </tr>`;
                });
            }

            html += `
            <div class="card" style="margin-bottom: 18px; border-left: 4px solid var(--neon-green);">
                <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; margin-bottom: 12px;">
                    <div>
                        <h3 style="margin: 0;">${escCP(c.nombre)}</h3>
                        ${c.dias_horarios ? `<div style="color: var(--text-dim); font-size: 0.85rem;">🕒 ${escCP(c.dias_horarios)}</div>` : ''}
                    </div>
                    <div style="display: flex; gap: 8px; flex-wrap: wrap;">
                        <button class="btn" style="background: var(--neon-green); color: #000; font-weight: bold; padding: 7px 14px;" onclick="abrirModalAlumnoCP(${c.id})">+ Alumno</button>
                        <button class="btn btn-outline" style="padding: 7px 12px;" onclick="abrirModalClaseProf(${c.id})" title="Editar clase">✏️</button>
                        <button class="btn btn-danger" style="padding: 7px 12px; border: none;" onclick="eliminarClaseProf(${c.id})" title="Eliminar clase">🗑️</button>
                    </div>
                </div>
                <div style="overflow-x: auto;">
                    <table style="width: 100%; border-collapse: collapse; font-size: 0.93rem; text-align: left;">
                        <thead><tr style="border-bottom: 1px solid rgba(255,255,255,0.2); color: var(--text-dim);">
                            <th style="padding: 8px;">Alumno</th><th style="padding: 8px;">Cuota</th><th style="padding: 8px;">Pago</th><th style="padding: 8px;">Fecha de pago</th><th style="padding: 8px;">Mes</th><th></th>
                        </tr></thead>
                        <tbody>${filas}</tbody>
                    </table>
                </div>
                <div style="display: flex; gap: 20px; flex-wrap: wrap; margin-top: 12px; padding-top: 10px; border-top: 1px solid rgba(255,255,255,0.08); font-size: 0.9rem;">
                    <span>👥 Activos: <strong>${activos.length}</strong></span>
                    <span style="color: var(--neon-green);">💵 Cobrado: <strong>${fmtMontoCP(cobrado)}</strong></span>
                    <span style="color: #f59e0b;">⏳ Pendiente: <strong>${fmtMontoCP(pendiente)}</strong></span>
                </div>
            </div>`;
        });
    });
    cont.innerHTML = html;
}

function renderizarRendicionClasesProf() {
    const cont = document.getElementById('resumenClasesProf');
    if (!cont) return;
    const mes = mesFiltroClasesProf();
    const profs = profesionalesVisiblesClasesProf();

    let totalGymGlobal = 0;
    let html = '<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(420px, 1fr)); gap: 20px;">';

    profs.forEach(prof => {
        const pctGym = pctGymProfesionalClases(prof);
        const clases = clasesProfData.filter(c => (c.profesional_email || '').toLowerCase() === prof.email);
        let cobrado = 0, pendiente = 0;
        let filasClases = '', filasPagos = '';
        const pagos = [];

        clases.forEach(c => {
            const activos = alumnosDeClaseMes(c.id, mes).filter(a => a.activo !== false);
            const cob = activos.filter(a => a.pagado).reduce((s, a) => s + (parseFloat(a.monto) || 0), 0);
            const pen = activos.filter(a => !a.pagado).reduce((s, a) => s + (parseFloat(a.monto) || 0), 0);
            cobrado += cob; pendiente += pen;
            activos.filter(a => a.pagado).forEach(a => pagos.push({ ...a, claseNombre: c.nombre }));
            filasClases += `<tr style="border-bottom: 1px solid rgba(255,255,255,0.05);">
                <td style="padding: 8px; color: #fff; font-weight: bold;">${escCP(c.nombre)}</td>
                <td style="padding: 8px;">${activos.length}</td>
                <td style="padding: 8px; color: var(--neon-green);">${fmtMontoCP(cob)}</td>
                <td style="padding: 8px; color: #f59e0b;">${fmtMontoCP(pen)}</td></tr>`;
        });

        const gym = cobrado * pctGym / 100;
        const gananciaProf = cobrado - gym;
        totalGymGlobal += gym;

        pagos.sort((a, b) => String(b.fecha_pago || '').localeCompare(String(a.fecha_pago || '')));
        pagos.forEach(a => {
            const m = parseFloat(a.monto) || 0;
            const fp = a.fecha_pago ? a.fecha_pago.split('-').reverse().join('/') : '-';
            filasPagos += `<tr style="border-bottom: 1px solid rgba(255,255,255,0.05);">
                <td style="padding: 8px;">${fp}</td>
                <td style="padding: 8px; color: #fff; font-weight: bold;">${escCP(a.nombre_alumno)}</td>
                <td style="padding: 8px; color: var(--text-dim);">${escCP(a.claseNombre)}</td>
                <td style="padding: 8px; color: var(--neon-green);">${fmtMontoCP(m)}</td>
                <td style="padding: 8px; color: var(--danger-red);">${fmtMontoCP(m * pctGym / 100)}</td></tr>`;
        });

        html += `
        <div class="card" style="padding: 25px; border-top: 4px solid var(--neon-green);">
            <h4 style="margin: 0 0 20px 0; color: var(--neon-green); font-size: 1.4rem;">💰 Resumen de ${escCP(prof.nombre)}</h4>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 15px; background: rgba(0,0,0,0.3); padding: 20px; border-radius: 12px;">
                <div><div style="color: var(--text-dim); font-size: 0.85rem;">Total Cobrado</div><div style="font-size: 1.5rem; font-weight: 800; color: var(--neon-green);">${fmtMontoCP(cobrado)}</div></div>
                <div><div style="color: var(--text-dim); font-size: 0.85rem;">Pendiente de cobro</div><div style="font-size: 1.5rem; font-weight: 800; color: #f59e0b;">${fmtMontoCP(pendiente)}</div></div>
                <div><div style="color: var(--text-dim); font-size: 0.85rem;">Ganancia Profesional (${100 - pctGym}%)</div><div style="font-size: 1.5rem; font-weight: 800; color: #3b82f6;">${fmtMontoCP(gananciaProf)}</div></div>
                <div><div style="color: var(--text-dim); font-size: 0.85rem;">A rendir al Gym (${pctGym}%)</div><div style="font-size: 1.5rem; font-weight: 800; color: var(--danger-red);">${fmtMontoCP(gym)}</div></div>
            </div>
            <h5 style="color: #fff; margin: 20px 0 8px 0;">Por clase</h5>
            <div style="overflow-x: auto;"><table style="width: 100%; border-collapse: collapse; font-size: 0.92rem; text-align: left;">
                <thead><tr style="border-bottom: 1px solid rgba(255,255,255,0.2); color: var(--text-dim);"><th style="padding: 8px;">Clase</th><th style="padding: 8px;">Activos</th><th style="padding: 8px;">Cobrado</th><th style="padding: 8px;">Pendiente</th></tr></thead>
                <tbody>${filasClases || '<tr><td colspan="4" style="padding: 12px; text-align: center; color: var(--text-dim);">Sin clases.</td></tr>'}</tbody>
            </table></div>
            <h5 style="color: #fff; margin: 20px 0 8px 0;">Lista de pagos del mes</h5>
            <div style="overflow-x: auto;"><table style="width: 100%; border-collapse: collapse; font-size: 0.92rem; text-align: left;">
                <thead><tr style="border-bottom: 1px solid rgba(255,255,255,0.2); color: var(--text-dim);"><th style="padding: 8px;">Fecha</th><th style="padding: 8px;">Alumno</th><th style="padding: 8px;">Clase</th><th style="padding: 8px;">Monto</th><th style="padding: 8px; color: var(--danger-red);">Gym (${pctGym}%)</th></tr></thead>
                <tbody>${filasPagos || '<tr><td colspan="5" style="padding: 12px; text-align: center; color: var(--text-dim);">No hay pagos registrados este mes.</td></tr>'}</tbody>
            </table></div>
        </div>`;
    });
    html += '</div>';

    if (window.esSuperAdminGlobal && profs.length > 1) {
        html = `<div style="background: rgba(239,68,68,0.08); border: 1px solid var(--danger-red); border-radius: 12px; padding: 16px; margin-bottom: 20px; font-size: 1.1rem;">🏢 Total a recibir por el Gym este mes: <strong style="color: var(--danger-red);">${fmtMontoCP(totalGymGlobal)}</strong></div>` + html;
    }
    cont.innerHTML = html;
}

// ---- Clases ----
function abrirModalClaseProf(id) {
    const sel = document.getElementById('claseProfEmail');
    const esAdmin = !!window.esSuperAdminGlobal;
    const disponibles = esAdmin ? PROFESIONALES_CLASES : PROFESIONALES_CLASES.filter(p => p.email === (window.emailActualGlobal || '').toLowerCase());
    sel.innerHTML = disponibles.map(p => `<option value="${p.email}">${escCP(p.nombre)}</option>`).join('');
    sel.disabled = !esAdmin;

    document.getElementById('claseProfIdEdit').value = id || '';
    if (id) {
        const c = clasesProfData.find(x => String(x.id) === String(id));
        if (!c) return;
        document.getElementById('tituloModalClaseProf').innerText = 'Editar Clase';
        document.getElementById('claseProfNombre').value = c.nombre || '';
        document.getElementById('claseProfHorarios').value = c.dias_horarios || '';
        sel.value = (c.profesional_email || '').toLowerCase();
        sel.disabled = true;
    } else {
        document.getElementById('tituloModalClaseProf').innerText = 'Nueva Clase';
        document.getElementById('claseProfNombre').value = '';
        document.getElementById('claseProfHorarios').value = '';
        const filtro = document.getElementById('filtroProfClases');
        if (esAdmin && filtro && filtro.value && filtro.value !== 'todos') sel.value = filtro.value;
    }
    document.getElementById('modalClaseProf').style.display = 'flex';
    setTimeout(() => document.getElementById('claseProfNombre').focus(), 50);
}
function cerrarModalClaseProf() {
    document.getElementById('modalClaseProf').style.display = 'none';
}
async function guardarClaseProf() {
    const id = document.getElementById('claseProfIdEdit').value;
    const nombre = document.getElementById('claseProfNombre').value.trim();
    const horarios = document.getElementById('claseProfHorarios').value.trim();
    const email = document.getElementById('claseProfEmail').value;
    if (!nombre) { mostrarToast('Por favor, ingresá el nombre de la clase', 'error'); return; }
    if (!email) { mostrarToast('Error: no se pudo determinar el profesional', 'error'); return; }

    let res;
    if (id) {
        res = await _supabase.from('clases_prof').update({ nombre, dias_horarios: horarios || null }).eq('id', id);
    } else {
        res = await _supabase.from('clases_prof').insert([{ profesional_email: email, nombre, dias_horarios: horarios || null }]);
    }
    if (res.error) { console.error(res.error); mostrarToast('Error al guardar la clase: ' + res.error.message, 'error'); return; }
    cerrarModalClaseProf();
    mostrarToast(id ? 'Clase actualizada' : 'Clase creada');
    await cargarDatosClasesProf();
}
async function eliminarClaseProf(id) {
    const c = clasesProfData.find(x => String(x.id) === String(id));
    if (!c) return;
    if (!(await confirmAsync(`¿Eliminar la clase "${c.nombre}" y TODOS sus alumnos y pagos (todos los meses)?`))) return;
    const { error } = await _supabase.from('clases_prof').delete().eq('id', id);
    if (error) { mostrarToast('Error al eliminar: ' + error.message, 'error'); return; }
    mostrarToast('Clase eliminada');
    await cargarDatosClasesProf();
}

// ---- Alumnos ----
function abrirModalAlumnoCP(claseId) {
    const c = clasesProfData.find(x => String(x.id) === String(claseId));
    if (!c) return;
    document.getElementById('alumnoClaseProfClaseId').value = claseId;
    document.getElementById('tituloModalAlumnoClaseProf').innerText = `Nuevo Alumno - ${c.nombre}`;
    document.getElementById('alumnoClaseProfNombre').value = '';
    document.getElementById('alumnoClaseProfNotas').value = '';
    // sugerir la cuota del último alumno cargado en esta clase
    const ult = clasesProfAlumnosData.filter(a => String(a.clase_id) === String(claseId)).slice(-1)[0];
    document.getElementById('alumnoClaseProfMonto').value = ult ? (parseFloat(ult.monto) || '') : '';
    document.getElementById('modalAlumnoClaseProf').style.display = 'flex';
    setTimeout(() => document.getElementById('alumnoClaseProfNombre').focus(), 50);
}
function cerrarModalAlumnoClaseProf() {
    document.getElementById('modalAlumnoClaseProf').style.display = 'none';
}
async function guardarAlumnoClaseProf() {
    const claseId = document.getElementById('alumnoClaseProfClaseId').value;
    const nombre = document.getElementById('alumnoClaseProfNombre').value.trim();
    const monto = parseFloat(document.getElementById('alumnoClaseProfMonto').value);
    const notas = document.getElementById('alumnoClaseProfNotas').value.trim();
    const c = clasesProfData.find(x => String(x.id) === String(claseId));
    if (!c) return;
    if (!nombre) { mostrarToast('Por favor, ingresá el nombre del alumno', 'error'); return; }
    if (isNaN(monto) || monto < 0) { mostrarToast('Por favor, ingresá una cuota válida', 'error'); return; }
    const mes = mesFiltroClasesProf();
    const dup = alumnosDeClaseMes(claseId, mes).some(a => normalizarTextoNutri(a.nombre_alumno) === normalizarTextoNutri(nombre));
    if (dup) { mostrarToast('Ese alumno ya está cargado en esta clase este mes', 'error'); return; }

    const { error } = await _supabase.from('clases_prof_alumnos').insert([{
        clase_id: c.id, profesional_email: c.profesional_email, mes, nombre_alumno: nombre,
        monto, pagado: false, activo: true, notas: notas || null
    }]);
    if (error) { mostrarToast('Error al agregar alumno: ' + error.message, 'error'); return; }
    cerrarModalAlumnoClaseProf();
    mostrarToast('Alumno agregado');
    await cargarDatosClasesProf();
}

async function actualizarAlumnoCP(id, cambios) {
    const a = clasesProfAlumnosData.find(x => String(x.id) === String(id));
    if (!a) return;
    const previo = { ...a };
    Object.assign(a, cambios);
    renderVistasClasesProf();
    const { error } = await _supabase.from('clases_prof_alumnos').update(cambios).eq('id', id);
    if (error) {
        Object.assign(a, previo);
        renderVistasClasesProf();
        mostrarToast('Error al guardar el cambio: ' + error.message, 'error');
    }
}
function editarMontoAlumnoCP(id, valor) {
    const m = parseFloat(valor);
    if (isNaN(m) || m < 0) { mostrarToast('Por favor, ingresá un monto válido', 'error'); renderVistasClasesProf(); return; }
    actualizarAlumnoCP(id, { monto: m });
}
function togglePagadoAlumnoCP(id) {
    const a = clasesProfAlumnosData.find(x => String(x.id) === String(id));
    if (!a) return;
    if (a.pagado) actualizarAlumnoCP(id, { pagado: false, fecha_pago: null });
    else actualizarAlumnoCP(id, { pagado: true, fecha_pago: hoyISOCP() });
}
function cambiarFechaPagoAlumnoCP(id, valor) {
    actualizarAlumnoCP(id, { fecha_pago: valor || null });
}
function toggleActivoAlumnoCP(id) {
    const a = clasesProfAlumnosData.find(x => String(x.id) === String(id));
    if (!a) return;
    actualizarAlumnoCP(id, { activo: a.activo === false });
}
async function eliminarAlumnoCP(id) {
    const a = clasesProfAlumnosData.find(x => String(x.id) === String(id));
    if (!a) return;
    if (!(await confirmAsync(`¿Eliminar a "${a.nombre_alumno}" de este mes?`))) return;
    const { error } = await _supabase.from('clases_prof_alumnos').delete().eq('id', id);
    if (error) { mostrarToast('Error al eliminar: ' + error.message, 'error'); return; }
    clasesProfAlumnosData = clasesProfAlumnosData.filter(x => String(x.id) !== String(id));
    renderVistasClasesProf();
    mostrarToast('Alumno eliminado');
}

async function copiarAlumnosMesAnteriorClasesProf() {
    const mes = mesFiltroClasesProf();
    const prev = mesAnteriorCP(mes);
    const emails = profesionalesVisiblesClasesProf().map(p => p.email);
    const clasesIds = clasesProfData.filter(c => emails.includes((c.profesional_email || '').toLowerCase())).map(c => String(c.id));

    const nuevos = [];
    clasesProfAlumnosData.filter(a => a.mes === prev && a.activo !== false && clasesIds.includes(String(a.clase_id))).forEach(a => {
        const existe = alumnosDeClaseMes(a.clase_id, mes).some(x => normalizarTextoNutri(x.nombre_alumno) === normalizarTextoNutri(a.nombre_alumno));
        if (!existe) {
            nuevos.push({
                clase_id: a.clase_id, profesional_email: a.profesional_email, mes,
                nombre_alumno: a.nombre_alumno, monto: a.monto, pagado: false, fecha_pago: null, activo: true, notas: a.notas || null
            });
        }
    });
    if (!nuevos.length) { mostrarToast('No hay alumnos nuevos para copiar desde ' + prev, 'error'); return; }
    if (!(await confirmAsync(`Se copiarán ${nuevos.length} alumno(s) de ${prev} a ${mes} como Pendientes. ¿Continuar?`))) return;
    const { error } = await _supabase.from('clases_prof_alumnos').insert(nuevos);
    if (error) { mostrarToast('Error al copiar alumnos: ' + error.message, 'error'); return; }
    mostrarToast(`${nuevos.length} alumno(s) copiados`);
    await cargarDatosClasesProf();
}

async function cargarDatosNutricion(forzar = false) {
    if (_cargandoNutriEnProgreso && !forzar) return;
    _cargandoNutriEnProgreso = true;

    const inputMes = document.getElementById('mesFiltroNutricion');
    if(inputMes && !inputMes.value) {
        const d = new Date();
        inputMes.value = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
    }

    // Render inmediato si ya hay datos en memoria o caché para eliminar pantallas en blanco
    if ((nutriTurnosData && nutriTurnosData.length > 0) || (nutriPacientesData && nutriPacientesData.length > 0)) {
        renderVistasNutricion();
    } else {
        const listaTurnos = document.getElementById('listaTurnosNutri');
        if (listaTurnos && !listaTurnos.innerHTML.includes('card')) {
            listaTurnos.innerHTML = '<div style="text-align: center; color: var(--text-dim); padding: 35px 20px;"><div style="width: 24px; height: 24px; border: 2.5px solid rgba(149, 255, 83, 0.2); border-top-color: var(--neon-green); border-radius: 50%; animation: ftgSpin 0.8s linear infinite; margin: 0 auto 12px;"></div>Iniciando consultorio de nutrición...</div>';
        }
    }

    const fetchConTimeout = (prom, ms = 8000) => Promise.race([
        prom,
        new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout de red Supabase')), ms))
    ]);

    try {
        const [resPacientes, resTurnos, resMediciones] = await Promise.allSettled([
            fetchConTimeout(_supabase.from('nutricion_pacientes').select('*').order('nombre', {ascending: true})),
            fetchConTimeout(_supabase.from('nutricion_turnos').select('*').order('fecha_hora', {ascending: true})),
            fetchConTimeout(_supabase.from('nutricion_mediciones').select('*'))
        ]);

        let errorTurnos = false;

        if (resPacientes.status === 'fulfilled' && resPacientes.value && !resPacientes.value.error && resPacientes.value.data) {
            nutriPacientesData = resPacientes.value.data;
            try { localStorage.setItem('ftg_cache_nutri_pacientes', JSON.stringify(nutriPacientesData)); } catch(e){}
        }

        if (resTurnos.status === 'fulfilled' && resTurnos.value && !resTurnos.value.error && resTurnos.value.data) {
            nutriTurnosData = resTurnos.value.data;
            try { localStorage.setItem('ftg_cache_nutri_turnos', JSON.stringify(nutriTurnosData)); } catch(e){}
        } else {
            errorTurnos = true;
            if (resTurnos.status === 'rejected') console.warn('Turnos nutrición timeout:', resTurnos.reason);
            else if (resTurnos.value?.error) console.warn('Turnos nutrición error:', resTurnos.value.error);
        }

        if (resMediciones.status === 'fulfilled' && resMediciones.value && !resMediciones.value.error && resMediciones.value.data) {
            nutricionMedicionesData = resMediciones.value.data;
            try { localStorage.setItem('ftg_cache_nutri_mediciones', JSON.stringify(nutricionMedicionesData)); } catch(e){}
        }

        renderVistasNutricion();
        actualizarDatalistPacientes();

        if (errorTurnos && (!nutriTurnosData || nutriTurnosData.length === 0)) {
            const listaTurnos = document.getElementById('listaTurnosNutri');
            if (listaTurnos) {
                listaTurnos.innerHTML = `
                    <div style="text-align: center; padding: 30px 20px; color: var(--text-dim); background: rgba(255,255,255,0.015); border-radius: 12px; border: 1px dashed rgba(255,83,83,0.3);">
                        <p style="color: #ff6b6b; font-weight: 700; margin-bottom: 8px;">⚠️ Hubo una demora al conectar con el servidor de nutrición.</p>
                        <p style="font-size: 0.85rem; margin-bottom: 14px;">Puedes reintentar cargar la agenda sin necesidad de actualizar toda la página.</p>
                        <button class="btn btn-outline" onclick="cargarDatosNutricion(true)" style="padding: 7px 18px; font-size: 0.85rem; border-color: var(--neon-green); color: var(--neon-green); font-weight: bold;">🔄 Reintentar conexión</button>
                    </div>`;
            }
        }
    } catch(e) { 
        console.error('Error cargando nutricion', e);
        renderVistasNutricion();
    } finally {
        _cargandoNutriEnProgreso = false;
    }
}

function actualizarDatalistPacientes() {
    const datalist = document.getElementById('listaAlumnosNutriAutocomplete');
    if(!datalist) return;
    
    let opciones = [];
    nutriPacientesData.forEach(p => opciones.push(p.nombre));
    alumnosData.forEach(a => {
        if(a && a.nombre && !opciones.includes(a.nombre)) opciones.push(a.nombre);
    });
    
    datalist.innerHTML = opciones.map(n => `<option value="${n}">`).join('');
}

function abrirModalNuevoTurnoNutri() {
    const tit = document.getElementById('tituloModalTurnoNutri');
    if (tit) tit.innerText = 'Nuevo Turno - Nutrición';

    const btn = document.getElementById('btnGuardarTurnoNutri');
    if (btn) {
        btn.innerText = 'Agendar Turno';
        btn.disabled = false;
    }
    const inpPac = document.getElementById('inputPacienteNutri');
    if (inpPac) {
        inpPac.disabled = false;
        inpPac.value = '';
    }
    const hiddenId = document.getElementById('turnoIdNutriEdit');
    if(hiddenId) hiddenId.value = '';
    
    const selPac = document.getElementById('pacienteIdNutriSelec');
    if(selPac) selPac.value = '';
    const montoEl = document.getElementById('montoTurnoNutri');
    if(montoEl) montoEl.value = '';
    
    // Sugerir fecha de hoy por defecto si está vacía
    const fechaEl = document.getElementById('fechaTurnoNutri');
    if(fechaEl && !fechaEl.value) {
        const d = new Date();
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const dia = String(d.getDate()).padStart(2, '0');
        fechaEl.value = `${y}-${m}-${dia}`;
    }
    const horaEl = document.getElementById('horaTurnoNutri');
    if(horaEl) horaEl.value = '';

    actualizarDatalistPacientes();
    
    const selectNutri = document.getElementById('selectNutricionistaTurno');
    const profesionales = obtenerProfesionalesNutricion();
    selectNutri.innerHTML = profesionales.map(s => `<option value="${s.nombre}">${s.nombre}</option>`).join('');
    
    const emailNorm = (window.emailActualGlobal || '').toLowerCase();
    if(emailNorm.includes('lucia')) {
        const op = Array.from(selectNutri.options).find(o => normalizarTextoNutri(o.value).includes('lucia'));
        if(op) op.selected = true;
    } else if (emailNorm.includes('santiago')) {
        const op = Array.from(selectNutri.options).find(o => normalizarTextoNutri(o.value).includes('santiago'));
        if(op) op.selected = true;
    }

    document.getElementById('modalNuevoTurnoNutri').style.display = 'flex';
}

function cerrarModalNuevoTurnoNutri() {
    const modal = document.getElementById('modalNuevoTurnoNutri');
    if (modal) modal.style.display = 'none';
    const hiddenId = document.getElementById('turnoIdNutriEdit');
    if (hiddenId) hiddenId.value = '';
    const selPac = document.getElementById('pacienteIdNutriSelec');
    if (selPac) selPac.value = '';
    const inpPac = document.getElementById('inputPacienteNutri');
    if (inpPac) {
        inpPac.disabled = false;
        inpPac.value = '';
    }
    const montoEl = document.getElementById('montoTurnoNutri');
    if (montoEl) montoEl.value = '';
    const horaEl = document.getElementById('horaTurnoNutri');
    if (horaEl) horaEl.value = '';
    const btn = document.getElementById('btnGuardarTurnoNutri');
    if (btn) {
        btn.disabled = false;
        btn.innerText = 'Agendar Turno';
    }
    const tit = document.getElementById('tituloModalTurnoNutri');
    if (tit) tit.innerText = 'Nuevo Turno - Nutrición';
}

async function guardarTurnoNutri() {
  const btn = document.getElementById('btnGuardarTurnoNutri');
  const editTurnoIdRaw = document.getElementById('turnoIdNutriEdit')?.value;
  const editTurnoId = editTurnoIdRaw ? String(editTurnoIdRaw).trim() : '';
  const textoOriginalBtn = btn ? btn.innerText : (editTurnoId ? 'Guardar Cambios' : 'Agendar Turno');
  
  try {
    const nombreInput = (document.getElementById('inputPacienteNutri')?.value || '').trim();
    const fechaVal = document.getElementById('fechaTurnoNutri')?.value || '';
    const horaVal = document.getElementById('horaTurnoNutri')?.value || '';
    const montoRaw = document.getElementById('montoTurnoNutri')?.value || 0;
    const monto = !isNaN(parseFloat(montoRaw)) ? parseFloat(montoRaw) : 0;
    const nutriNombre = document.getElementById('selectNutricionistaTurno')?.value || '';

    if(!nombreInput) {
        alert('Por favor completá el nombre del paciente.');
        document.getElementById('inputPacienteNutri')?.focus();
        return;
    }
    if(!fechaVal || !horaVal) {
        alert('Por favor seleccioná fecha y hora para el turno.');
        return;
    }
    if(!nutriNombre) {
        alert('Por favor seleccioná el profesional de nutrición.');
        return;
    }

    const horaClean = horaVal.length === 5 ? horaVal : horaVal.substring(0, 5);
    const fechaHora = `${fechaVal}T${horaClean}:00`;

    if(btn) {
        btn.disabled = true;
        btn.innerText = 'Guardando...';
    }

    // 1. Obtener o crear paciente con normalización de caracteres
    let pacienteId = null;
    const nombreClean = formatearTitulo(nombreInput);
    
    // Buscar primero en memoria
    let paciente = nutriPacientesData.find(p => normalizarTextoNutri(p?.nombre) === normalizarTextoNutri(nombreClean));
    
    // Si no está en memoria, buscar en la base de datos por nombre
    if (!paciente) {
        const { data: dbPac } = await _supabase.from('nutricion_pacientes')
            .select('*')
            .ilike('nombre', nombreClean)
            .limit(1);
        if (dbPac && dbPac.length > 0) {
            paciente = dbPac[0];
            if (!nutriPacientesData.some(p => String(p.id) === String(paciente.id))) {
                nutriPacientesData.push(paciente);
            }
        }
    }

    if (paciente) {
        pacienteId = paciente.id;
    } else {
        // Alumno nuevo para nutrición
        const alumnoGym = alumnosData.find(a => normalizarTextoNutri(a?.nombre) === normalizarTextoNutri(nombreClean));
        const gymId = alumnoGym && !isNaN(parseInt(alumnoGym.id, 10)) ? parseInt(alumnoGym.id, 10) : null;
        
        let insertData = { nombre: nombreClean };
        if (gymId) insertData.alumno_id = gymId;
        
        let nuevoPac = null;
        const resIns = await _supabase.from('nutricion_pacientes').insert([insertData]).select();
        if (resIns.data && resIns.data.length > 0) {
            nuevoPac = resIns.data[0];
        } else if (!resIns.error) {
            const { data: refetch } = await _supabase.from('nutricion_pacientes')
                .select('*')
                .eq('nombre', nombreClean)
                .order('id', { ascending: false })
                .limit(1);
            if (refetch && refetch.length > 0) nuevoPac = refetch[0];
        } else {
            const resFallback = await _supabase.from('nutricion_pacientes').insert([insertData]);
            if (!resFallback.error) {
                const { data: refetch } = await _supabase.from('nutricion_pacientes')
                    .select('*')
                    .eq('nombre', nombreClean)
                    .order('id', { ascending: false })
                    .limit(1);
                if (refetch && refetch.length > 0) nuevoPac = refetch[0];
            } else {
                if(btn) { btn.disabled = false; btn.innerText = textoOriginalBtn; }
                alert('Error creando paciente en la base de datos: ' + (resIns.error?.message || resFallback.error?.message));
                return;
            }
        }
        
        if (nuevoPac) {
            pacienteId = nuevoPac.id;
            nutriPacientesData.push(nuevoPac);
        } else {
            if(btn) { btn.disabled = false; btn.innerText = textoOriginalBtn; }
            alert('No se pudo registrar el nuevo paciente. Por favor intentá nuevamente.');
            return;
        }
    }

    // 2. Validación de superposición horaria no destructiva
    const idPacNum = !isNaN(parseInt(pacienteId, 10)) ? parseInt(pacienteId, 10) : pacienteId;
    const cleanEditTurnoId = editTurnoId ? String(editTurnoId).trim() : null;

    // Superposición con el profesional
    const conflictoNutri = nutriTurnosData.find(t => {
        if (!esMismoProfesionalNutri(t.nutricionista_nombre, nutriNombre)) return false;
        if (t.estado && t.estado.toLowerCase().startsWith('cancel')) return false;
        if (cleanEditTurnoId && (String(t.id) === cleanEditTurnoId || parseInt(t.id, 10) === parseInt(cleanEditTurnoId, 10))) return false;
        return sonMismoHorarioNutri(t.fecha_hora, fechaHora);
    });

    if (conflictoNutri) {
        if(btn) { btn.disabled = false; btn.innerText = textoOriginalBtn; }
        const pacConflicto = nutriPacientesData.find(p => String(p.id) === String(conflictoNutri.paciente_id));
        const nombreConflicto = pacConflicto ? pacConflicto.nombre : 'un paciente';
        alert(`⚠️ Horario no disponible: ${nutriNombre} ya tiene un turno agendado para el día ${fechaVal} a las ${horaClean}hs con ${nombreConflicto}.`);
        return;
    }

    // Superposición con el mismo paciente
    const conflictoPac = nutriTurnosData.find(t => {
        if (!idPacNum || !t.paciente_id) return false;
        if (String(t.paciente_id) !== String(idPacNum) && parseInt(t.paciente_id, 10) !== parseInt(idPacNum, 10)) return false;
        if (t.estado && t.estado.toLowerCase().startsWith('cancel')) return false;
        if (cleanEditTurnoId && (String(t.id) === cleanEditTurnoId || parseInt(t.id, 10) === parseInt(cleanEditTurnoId, 10))) return false;
        return sonMismoHorarioNutri(t.fecha_hora, fechaHora);
    });

    if (conflictoPac) {
        if(btn) { btn.disabled = false; btn.innerText = textoOriginalBtn; }
        alert(`⚠️ Horario duplicado: El paciente ${nombreClean} ya tiene un turno agendado para ese mismo día y horario.`);
        return;
    }

    // 3. Inserción o actualización en Supabase
    if (cleanEditTurnoId) {
        const idTurnoNum = !isNaN(parseInt(cleanEditTurnoId, 10)) ? parseInt(cleanEditTurnoId, 10) : cleanEditTurnoId;
        const updatePayload = {
            paciente_id: idPacNum,
            nutricionista_nombre: nutriNombre,
            fecha_hora: fechaHora,
            monto: monto
        };

        const { error: errUpdate } = await _supabase
            .from('nutricion_turnos')
            .update(updatePayload)
            .eq('id', idTurnoNum);

        if (errUpdate) {
            if(btn) { btn.disabled = false; btn.innerText = textoOriginalBtn; }
            alert('Error actualizando turno: ' + errUpdate.message);
            return;
        }

        const idx = nutriTurnosData.findIndex(t => String(t.id) === String(cleanEditTurnoId) || parseInt(t.id, 10) === parseInt(cleanEditTurnoId, 10));
        if (idx !== -1) {
            nutriTurnosData[idx].paciente_id = idPacNum;
            nutriTurnosData[idx].nutricionista_nombre = nutriNombre;
            nutriTurnosData[idx].fecha_hora = fechaHora;
            nutriTurnosData[idx].monto = monto;
        }
        alert('Turno modificado con éxito');
    } else {
        const insertPayload = {
            paciente_id: idPacNum,
            nutricionista_nombre: nutriNombre,
            fecha_hora: fechaHora,
            monto: monto,
            estado: 'pendiente'
        };

        let errTurno = null;
        let createdTurno = null;
        const resIns = await _supabase.from('nutricion_turnos').insert([insertPayload]).select();
        if (resIns.data && resIns.data.length > 0) {
            createdTurno = resIns.data[0];
        } else if (resIns.error) {
            const resFallback = await _supabase.from('nutricion_turnos').insert([insertPayload]);
            if (resFallback.error) {
                errTurno = resFallback.error;
            }
        }

        if (errTurno) {
            if(btn) { btn.disabled = false; btn.innerText = textoOriginalBtn; }
            alert('Error agendando turno: ' + errTurno.message);
            return;
        }

        if (createdTurno) {
            nutriTurnosData.push(createdTurno);
        }
        alert('¡Turno agendado con éxito!');
    }

    // Sincronizar filtro de mes para asegurar que el nuevo turno aparezca inmediatamente
    const mesTurno = fechaVal.substring(0, 7);
    const inputMes = document.getElementById('mesFiltroNutricion');
    if (inputMes && inputMes.value !== mesTurno) {
        inputMes.value = mesTurno;
    }

    cerrarModalNuevoTurnoNutri();
    renderizarAgendaNutri();
    renderizarRendicionNutri();
    await cargarDatosNutricion();
  } catch(e) {
      alert('ERROR AL REGISTRAR TURNO: ' + e.message);
  } finally {
      if (btn) {
          btn.disabled = false;
          btn.innerText = document.getElementById('turnoIdNutriEdit')?.value ? 'Guardar Cambios' : 'Agendar Turno';
      }
  }
}

async function actualizarEstadoTurnoNutri(turnoId, estadoNuevo) {
    const t = nutriTurnosData.find(x => String(x.id) === String(turnoId));
    const estadoPrevio = t ? t.estado : null;
    if(t) t.estado = estadoNuevo;
    renderizarAgendaNutri();
    renderizarRendicionNutri();

    const idTurnoNum = !isNaN(parseInt(turnoId, 10)) ? parseInt(turnoId, 10) : turnoId;
    const { error } = await _supabase.from('nutricion_turnos').update({ estado: estadoNuevo }).eq('id', idTurnoNum);
    if(error) {
        if(t && estadoPrevio) t.estado = estadoPrevio;
        renderizarAgendaNutri();
        renderizarRendicionNutri();
        alert('Error al actualizar estado del turno: ' + error.message);
    } else {
        await cargarDatosNutricion();
    }
}


function renderVistasNutricion() {
    try {
        renderizarAgendaNutri();
    } catch(e) {
        console.error('Error renderizarAgendaNutri:', e);
    }
    try {
        renderizarPacientesNutri();
    } catch(e) {
        console.error('Error renderizarPacientesNutri:', e);
    }
    try {
        renderizarRendicionNutri();
    } catch(e) {
        console.error('Error renderizarRendicionNutri:', e);
    }
}

function renderizarAgendaNutri() {
    const lista = document.getElementById('listaTurnosNutri');
    if(!lista) return;

    const profesionales = obtenerProfesionalesNutricion();
    
    // Capturar si hay turnos con profesionales que no estén en staff
    (nutriTurnosData || []).forEach(t => {
        if (t.nutricionista_nombre && !profesionales.some(p => esMismoProfesionalNutri(p.nombre, t.nutricionista_nombre))) {
            profesionales.push({ id: 'ext-' + t.nutricionista_nombre, nombre: formatearTitulo(t.nutricionista_nombre), porcentaje: 30 });
        }
    });

    let colsHtml = '<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(350px, 1fr)); gap: 20px;">';

    const dHoy = new Date();
    const mesActual = dHoy.getFullYear() + '-' + String(dHoy.getMonth() + 1).padStart(2, '0');
    const mesFiltro = document.getElementById('mesFiltroNutricion')?.value || mesActual;

    profesionales.forEach(prof => {
        const turnosProf = (nutriTurnosData || []).filter(t => esMismoProfesionalNutri(t.nutricionista_nombre, prof.nombre));
        
        colsHtml += `
        <div style="background: rgba(0,0,0,0.2); border: 1px solid rgba(255,255,255,0.05); border-radius: 12px; padding: 15px;">
            <h4 style="color: var(--neon-green); text-align: center; margin-top: 0; margin-bottom: 15px; font-size: 1.2rem; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 10px;">📅 Agenda: ${prof.nombre}</h4>
            <div style="display: flex; flex-direction: column; gap: 15px;">
        `;

        const renderCard = (t) => {
            let pac = (nutriPacientesData || []).find(p => String(p.id) === String(t.paciente_id) || parseInt(p.id, 10) === parseInt(t.paciente_id, 10));
            if (!pac && Array.isArray(alumnosData)) {
                pac = alumnosData.find(a => String(a.id) === String(t.paciente_id));
            }
            const pacNombre = pac?.nombre || t.paciente_nombre || 'Paciente';
            const pacIdParam = pac?.id || t.paciente_id || '';
            const fecha = parsearFechaHoraNutri(t.fecha_hora);
            const strFecha = fecha 
                ? fecha.toLocaleString('es-AR', {day: '2-digit', month: '2-digit', hour: '2-digit', minute:'2-digit', hour12: false})
                : String(t.fecha_hora || '');
            
            let badgeEstado = '';
            if(t.estado === 'pendiente') badgeEstado = '<span style="color: #f59e0b; font-size: 0.8rem; font-weight: bold; text-transform: uppercase;">⏱ Pendiente</span>';
            if(t.estado === 'asistio') badgeEstado = '<span style="color: var(--neon-green); font-size: 0.8rem; font-weight: bold; text-transform: uppercase;">✅ Asistió</span>';
            if(t.estado === 'cancelo') badgeEstado = '<span style="color: var(--danger-red); font-size: 0.8rem; font-weight: bold; text-transform: uppercase;">❌ Canceló</span>';

            const msgWpp = encodeURIComponent(`Hola ${pacNombre}! Te escribo de FTG para recordarte tu turno de nutrición el ${strFecha}hs. ¡Confirmame asistencia por favor!`);
            
            return `
                <div class="card" style="padding: 15px; display: flex; flex-direction: column; gap: 12px; border-left: 4px solid var(--neon-green); margin: 0; transition: transform 0.2s;">
                    <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                        <div>
                            <div style="font-size: 1.15rem; color: #fff; font-weight: 500; margin-bottom: 4px;">👤 ${pacNombre}</div>
                            <div style="font-size: 0.95rem; color: var(--neon-green); font-weight: bold;">${strFecha}hs</div>
                        </div>
                        <div style="text-align: right;">
                            ${badgeEstado}
                            <div style="font-size: 1.05rem; color: #fff; margin-top: 4px; font-weight: bold;">$${parseFloat(t.monto || 0).toLocaleString('es-AR')}</div>
                        </div>
                    </div>

                    <div style="display: flex; flex-direction: column; gap: 8px; margin-top: 5px;">
                        <select onchange="actualizarEstadoTurnoNutri('${t.id}', this.value)" style="padding: 6px; border-radius: 6px; background: #1a1a24; color: #fff; border: 1px solid var(--border-color); width: 100%; font-size: 0.9rem; cursor: pointer;">
                            <option value="pendiente" ${t.estado==='pendiente'?'selected':''}>⏱ Pendiente</option>
                            <option value="asistio" ${t.estado==='asistio'?'selected':''}>✅ Asistió / Pagó</option>
                            <option value="cancelo" ${t.estado==='cancelo'?'selected':''}>❌ Canceló</option>
                        </select>
                        <div style="display: flex; gap: 6px; flex-wrap: wrap;">
                            <a href="https://wa.me/?text=${msgWpp}" target="_blank" class="btn btn-outline" style="flex: 1; padding: 5px 0; font-size: 0.85rem; text-align: center; color: #25D366; border-color: #25D366;">📱 Wpp</a>
                            <button class="btn btn-outline" style="flex: 1; padding: 5px 0; font-size: 0.85rem;" onclick="abrirFichaPacienteNutri('${pacIdParam}')">📋 Ficha</button>
                            <button class="btn btn-outline" style="padding: 5px 10px; font-size: 0.85rem;" onclick="editarTurnoNutri('${t.id}')">✏️</button>
                            <button class="btn btn-danger" style="padding: 5px 10px; font-size: 0.85rem;" onclick="borrarTurnoNutri('${t.id}')">🗑️</button>
                        </div>
                    </div>
                </div>
            `;
        };

        const ahora = new Date();
        const turnosFuturos = [];
        const turnosPasados = [];

        turnosProf.forEach(t => {
            const f = parsearFechaHoraNutri(t.fecha_hora);
            const mesT = f ? `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}` : String(t.fecha_hora || '').substring(0, 7);
            if (mesFiltro && mesT && mesT !== mesFiltro) return;
            if (!f || f >= ahora) {
                turnosFuturos.push(t);
            } else {
                turnosPasados.push(t);
            }
        });
        
        if (turnosFuturos.length === 0 && turnosPasados.length === 0) {
            colsHtml += `<div style="text-align: center; color: var(--text-dim); padding: 20px;">Sin turnos agendados</div>`;
        } else {
            if (turnosFuturos.length > 0) {
                colsHtml += `<h5 style="color: #fff; margin: 5px 0 10px 0; font-size: 1rem;">Próximos Turnos (${turnosFuturos.length})</h5>`;
                turnosFuturos.sort((a, b) => {
                    const fa = parsearFechaHoraNutri(a.fecha_hora) || 0;
                    const fb = parsearFechaHoraNutri(b.fecha_hora) || 0;
                    return fa - fb;
                }).forEach(t => {
                    colsHtml += renderCard(t);
                });
            }
            
            if (turnosPasados.length > 0) {
                colsHtml += `<h5 style="color: var(--text-dim); margin: 20px 0 10px 0; border-top: 1px solid rgba(255,255,255,0.1); padding-top: 10px; font-size: 1rem;">Historial de Turnos (${turnosPasados.length})</h5>`;
                turnosPasados.sort((a, b) => {
                    const fa = parsearFechaHoraNutri(a.fecha_hora) || 0;
                    const fb = parsearFechaHoraNutri(b.fecha_hora) || 0;
                    return fb - fa;
                }).forEach(t => {
                    colsHtml += renderCard(t);
                });
            }
        }

        colsHtml += `
            </div>
        </div>`;
    });

    colsHtml += '</div>';
    lista.innerHTML = colsHtml;
}

function renderizarPacientesNutri(filtroTexto = '') {
    const lista = document.getElementById('listaPacientesNutri');
    if(!lista) return;
    
    let pacientesAMostrar = [...nutriPacientesData];
    if (window.esNutriGlobal && !window.esSuperAdminGlobal) {
        const emailNorm = (window.emailActualGlobal || '').toLowerCase();
        const esLucia = emailNorm.includes('lucia');
        const esSantiago = emailNorm.includes('santiago');
        
        pacientesAMostrar = nutriPacientesData.filter(p => {
            const turnosDelPac = nutriTurnosData.filter(t => String(t.paciente_id) === String(p.id));
            if (turnosDelPac.length === 0) return true;
            return turnosDelPac.some(t => {
                const nomT = normalizarTextoNutri(t.nutricionista_nombre);
                if (esLucia && nomT.includes('lucia')) return true;
                if (esSantiago && nomT.includes('santiago')) return true;
                return false;
            });
        });
    }

    const q = normalizarTextoNutri(filtroTexto || (document.getElementById('buscadorPacientesNutri')?.value || ''));
    if (q) {
        pacientesAMostrar = pacientesAMostrar.filter(p => normalizarTextoNutri(p.nombre).includes(q));
    }
    
    if (pacientesAMostrar.length === 0) {
        lista.innerHTML = `<div style="color: var(--text-dim); padding: 30px; text-align: center; background: rgba(255,255,255,0.01); border-radius: 8px;">No se encontraron pacientes${q ? ' para "' + q + '"' : ''}.</div>`;
        return;
    }
    
    const turnosCountPorPac = {};
    if (Array.isArray(nutriTurnosData)) {
        for (let i = 0; i < nutriTurnosData.length; i++) {
            const pid = String(nutriTurnosData[i].paciente_id);
            turnosCountPorPac[pid] = (turnosCountPorPac[pid] || 0) + 1;
        }
    }
    const manualesCountPorPac = {};
    if (Array.isArray(nutricionMedicionesData)) {
        for (let i = 0; i < nutricionMedicionesData.length; i++) {
            const pid = String(nutricionMedicionesData[i].paciente_id);
            manualesCountPorPac[pid] = (manualesCountPorPac[pid] || 0) + 1;
        }
    }

    lista.innerHTML = pacientesAMostrar.map(p => {
        const pid = String(p.id);
        const cantConsultas = (turnosCountPorPac[pid] || 0) + (manualesCountPorPac[pid] || 0);
        const tieneFichaBase = (p.objetivo && p.objetivo.trim()) || (p.actividad_fisica && p.actividad_fisica.trim()) || (p.observaciones && p.observaciones.trim());
        return `
            <div class="card" style="padding: 16px 20px; margin-bottom: 12px; display: flex; justify-content: space-between; align-items: center; border-left: 3px solid #3b82f6; transition: transform 0.15s, border-color 0.15s;">
                <div>
                    <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                        <strong style="font-size: 1.1rem; color: #fff;">${p.nombre}</strong>
                        ${tieneFichaBase ? `<span style="font-size: 0.72rem; background: rgba(149, 255, 83, 0.12); color: var(--neon-green); border: 1px solid rgba(149, 255, 83, 0.3); padding: 2px 7px; border-radius: 6px; font-weight: 600;">📌 Ficha Base activa</span>` : ''}
                    </div>
                    <div style="font-size: 0.9rem; color: var(--text-dim); margin-top: 4px;">
                        Consultas registradas: <strong style="color: #3b82f6;">${cantConsultas}</strong>
                        ${p.objetivo ? ` &nbsp;·&nbsp; 🎯 <span style="color: #cbd5e1;">${p.objetivo}</span>` : ''}
                    </div>
                </div>
                <button class="btn btn-outline" style="font-size: 0.9rem;" onclick="abrirFichaPacienteNutri('${p.id}')">📋 Abrir Ficha Clínica</button>
            </div>
        `;
    }).join('');
}

function filtrarPacientesNutri() {
    const q = (document.getElementById('buscadorPacientesNutri')?.value || '').toLowerCase().trim();
    renderizarPacientesNutri(q);
}




let chartEvoObj = null;
function renderizarGraficoEvolucion() {
    const ctx = document.getElementById('graficoEvolucion');
    if (!ctx) return;
    
    if (chartEvoObj) {
        chartEvoObj.destroy();
    }

    // Combinar Mediciones Manuales + Turnos para el grafico
    const medicionesManuales = nutricionMedicionesData.filter(m => String(m.paciente_id) === String(evoPacienteActualId)).map(m => ({
        id: m.id,
        fecha: m.fecha,
        peso: m.peso,
        porcentaje_grasa: m.porcentaje_grasa,
        masa_muscular: m.masa_muscular,
        observaciones: m.observaciones || '',
        esManual: true
    }));
    
    const medicionesTurnos = nutriTurnosData.filter(t => String(t.paciente_id) === String(evoPacienteActualId) && t.estado !== 'cancelado').map(t => ({
        id: t.id,
        fecha: t.fecha_hora.split('T')[0],
        peso: t.peso,
        porcentaje_grasa: t.porcentaje_grasa,
        masa_muscular: t.masa_muscular,
        observaciones: t.notas || '',
        esManual: false
    }));

    const medicionesPaciente = [...medicionesManuales, ...medicionesTurnos]
        .filter(m => m.peso || m.porcentaje_grasa || m.masa_muscular) // solo mostrar si hay datos
        .sort((a, b) => new Date(a.fecha) - new Date(b.fecha));
    
    const labels = medicionesPaciente.map(m => {
        const parts = m.fecha.split('-');
        return `${parts[2]}/${parts[1]}/${parts[0].substring(2)}`;
    });
    
    const pesos = medicionesPaciente.map(m => parseFloat(m.peso) || null);
    const grasas = medicionesPaciente.map(m => parseFloat(m.porcentaje_grasa) || null);
    const musculos = medicionesPaciente.map(m => parseFloat(m.masa_muscular) || null);

    chartEvoObj = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Peso (kg)',
                    data: pesos,
                    borderColor: '#3b82f6',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    tension: 0.3,
                    fill: false
                },
                {
                    label: 'Masa Adiposa (kg)',
                    data: grasas,
                    borderColor: '#ef4444',
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    tension: 0.3,
                    yAxisID: 'y1',
                    
                },
                {
                    label: 'Masa Muscular (kg)',
                    data: musculos,
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    tension: 0.3,
                    yAxisID: 'y1',
                    
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: {
                    ticks: { color: '#333' },
                    grid: { color: 'rgba(0,0,0,0.1)' }
                },
                y: {
                    type: 'linear',
                    display: true,
                    position: 'left',
                    title: { display: true, text: 'Peso Total (kg)' },
                    ticks: { color: '#333' }
                },
                y1: {
                    type: 'linear',
                    display: true,
                    position: 'right',
                    title: { display: true, text: 'Masa Musc/Adip. (kg)' },
                    grid: { drawOnChartArea: false },
                    ticks: { color: '#333' }
                }
            },
            plugins: {
                legend: { labels: { color: '#333' } }
            }
        }
    });

    // Actualizar la tablita
    const tbody = document.getElementById('tablaHistorialMediciones');
    if (tbody) {
        tbody.innerHTML = medicionesPaciente.map(m => {
            const parts = m.fecha.split('-');
            const fFormat = `${parts[2]}/${parts[1]}/${parts[0]}`;
            return `
              <tr style="border-bottom: 1px solid rgba(255,255,255,0.1);">
                <td style="padding: 5px 0;">${fFormat}</td>
                <td>${m.peso || '-'}</td>
                <td>${m.porcentaje_grasa || '-'}</td>
                <td>${m.masa_muscular || '-'}</td>
                <td><small>${m.observaciones || '-'}</small></td>
                <td style="text-align: right;">
                  ${m.esManual ? `<button class="btn" style="background: var(--danger-red); border:none; padding: 2px 6px; font-size:0.75rem;" onclick="borrarMedicionNutri('${m.id}')">🗑️</button>` : '<span style="font-size: 0.75rem; color: var(--text-dim);">Turno</span>'}
                </td>
              </tr>
            `;
        }).join('');
    }
}

async function borrarMedicionNutri(id) {
    if (!(await confirmAsync('¿Seguro que deseas eliminar esta medición del historial?'))) return;
    
    const { error } = await _supabase.from('nutricion_mediciones').delete().eq('id', id);
    if (error) {
        alert('Error al borrar: ' + error.message);
        return;
    }
    
    nutricionMedicionesData = nutricionMedicionesData.filter(m => String(m.id) !== String(id));
    renderizarPacientesNutri();
    if (fichaActualPacienteId) abrirFichaPacienteNutri(fichaActualPacienteId);
    renderizarGraficoEvolucion();
}

async function guardarMedicionNutri() {
    if (!evoPacienteActualId) return;
    
    const fecha = document.getElementById('evoFecha').value;
    const peso = parseFloat(document.getElementById('evoPeso').value) || null;
    const grasa = parseFloat(document.getElementById('evoGrasa').value) || null;
    const musculo = parseFloat(document.getElementById('evoMusculo').value) || null;
    
    if (!fecha) {
        alert('La fecha es obligatoria.');
        return;
    }

    const nuevaMedicion = {
        paciente_id: evoPacienteActualId,
        fecha: fecha,
        peso: peso,
        porcentaje_grasa: grasa,
        masa_muscular: musculo,
        observaciones: document.getElementById('evoObservaciones').value
    };

    const { data, error } = await _supabase.from('nutricion_mediciones').insert([nuevaMedicion]).select();
    
    if (error) {
        alert('Error al guardar medición: ' + error.message);
        return;
    }

    // Update local data
    if (data && data.length > 0) {
        nutricionMedicionesData.push(data[0]);
    }
    
    // Al guardar una nueva medición, actualizamos también el perfil del paciente con el último valor
    if (peso || grasa || musculo) {
        const updatePayload = {};
        if (peso) updatePayload.peso_actual = peso;
        if (grasa) updatePayload.porcentaje_grasa = grasa;
        if (musculo) updatePayload.masa_muscular = musculo;
        
        await _supabase.from('nutricion_pacientes').update(updatePayload).eq('id', evoPacienteActualId);
        
        const index = nutriPacientesData.findIndex(p => String(p.id) === String(evoPacienteActualId));
        if (index !== -1) {
            if (peso) nutriPacientesData[index].peso_actual = peso;
            if (grasa) nutriPacientesData[index].porcentaje_grasa = grasa;
            if (musculo) nutriPacientesData[index].masa_muscular = musculo;
        }
    }

    document.getElementById('evoPeso').value = '';
    document.getElementById('evoGrasa').value = '';
    document.getElementById('evoMusculo').value = '';
    document.getElementById('evoObservaciones').value = '';
    
    renderizarPacientesNutri();
    abrirFichaPacienteNutri(evoPacienteActualId);
    renderizarGraficoEvolucion();
}

async function borrarTurnoNutri(id) {
    if(await confirmAsync('¿Seguro que querés eliminar este turno?')) {
        const idTurnoNum = !isNaN(parseInt(id, 10)) ? parseInt(id, 10) : id;
        const { error } = await _supabase.from('nutricion_turnos').delete().eq('id', idTurnoNum);
        if(error) {
            alert('Error borrando el turno: ' + error.message);
        } else {
            nutriTurnosData = nutriTurnosData.filter(t => String(t.id) !== String(id) && parseInt(t.id, 10) !== parseInt(id, 10));
            renderizarAgendaNutri();
            renderizarRendicionNutri();
            await cargarDatosNutricion();
        }
    }
}

function editarTurnoNutri(id) {
    const t = (nutriTurnosData || []).find(x => String(x.id) === String(id) || parseInt(x.id, 10) === parseInt(id, 10));
    if(!t) {
        alert("No se encontró el turno seleccionado.");
        return;
    }
    
    const tit = document.getElementById('tituloModalTurnoNutri');
    if (tit) tit.innerText = 'Modificar Turno - Nutrición';

    let pac = (nutriPacientesData || []).find(p => String(p.id) === String(t.paciente_id) || parseInt(p.id, 10) === parseInt(t.paciente_id, 10));
    if (!pac && alumnosData) {
        pac = alumnosData.find(a => String(a.id) === String(t.paciente_id));
    }
    
    const inpPac = document.getElementById('inputPacienteNutri');
    if (inpPac) {
        inpPac.value = pac ? pac.nombre : '';
        inpPac.disabled = false;
    }
    
    const selPac = document.getElementById('pacienteIdNutriSelec');
    if (selPac) selPac.value = pac ? pac.id : (t.paciente_id || '');
    
    // Parseo robusto de fecha y hora local
    const d = parsearFechaHoraNutri(t.fecha_hora);
    if (d) {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const dia = String(d.getDate()).padStart(2, '0');
        const h = String(d.getHours()).padStart(2, '0');
        const min = String(d.getMinutes()).padStart(2, '0');
        document.getElementById('fechaTurnoNutri').value = `${y}-${m}-${dia}`;
        document.getElementById('horaTurnoNutri').value = `${h}:${min}`;
    } else {
        const parts = String(t.fecha_hora || '').replace(' ', 'T').split('T');
        if (parts[0]) document.getElementById('fechaTurnoNutri').value = parts[0];
        if (parts[1]) document.getElementById('horaTurnoNutri').value = parts[1].substring(0, 5);
    }
    
    document.getElementById('montoTurnoNutri').value = (t.monto !== undefined && t.monto !== null) ? t.monto : '';
    
    const selectNutri = document.getElementById('selectNutricionistaTurno');
    const profesionales = obtenerProfesionalesNutricion();
    selectNutri.innerHTML = profesionales.map(s => `<option value="${s.nombre}">${s.nombre}</option>`).join('');
    const op = Array.from(selectNutri.options).find(o => esMismoProfesionalNutri(o.value, t.nutricionista_nombre));
    if(op) op.selected = true;

    let hiddenId = document.getElementById('turnoIdNutriEdit');
    if(!hiddenId) {
        hiddenId = document.createElement('input');
        hiddenId.type = 'hidden';
        hiddenId.id = 'turnoIdNutriEdit';
        document.getElementById('modalNuevoTurnoNutri').appendChild(hiddenId);
    }
    hiddenId.value = String(id);
    
    const btn = document.getElementById('btnGuardarTurnoNutri');
    if (btn) {
        btn.innerText = 'Guardar Cambios';
        btn.disabled = false;
    }
    
    actualizarDatalistPacientes();
    document.getElementById('modalNuevoTurnoNutri').style.display = 'flex';
}


function abrirModalEvolucionFicha() {
    document.getElementById('modalFichaPacienteNutri').style.display='none';
    abrirModalEvolucion(fichaActualPacienteId);
}
let fichaActualPacienteId = null;


async function borrarPacienteNutriTotal() {
    if(!(await confirmAsync('¿Seguro que querés borrar toda la ficha de este paciente? Se borrará todo su historial.'))) return;
    const { error } = await _supabase.from('nutricion_pacientes').delete().eq('id', fichaActualPacienteId);
    if(error) alert('Error: ' + error.message);
    else {
        document.getElementById('modalFichaPacienteNutri').style.display = 'none';
        cargarDatosNutricion();
    }
}


async function agregarPacienteNutriManual() {
    const buscadorEl = document.getElementById('buscadorPacientesNutri');
    const sugerencia = buscadorEl && buscadorEl.value ? buscadorEl.value.trim() : '';
    const nombreInput = prompt("Ingresá el nombre completo del nuevo paciente:", sugerencia);
    if (!nombreInput || !nombreInput.trim()) return;
    
    const nombreClean = formatearTitulo(nombreInput.trim());
    if (buscadorEl) buscadorEl.value = '';
    
    const existente = nutriPacientesData.find(p => (p?.nombre || '').toLowerCase() === nombreClean.toLowerCase());
    if (existente) {
        alert('Este paciente ya existe en el directorio.');
        renderizarPacientesNutri();
        abrirFichaPacienteNutri(existente.id);
        return;
    }
    
    const alumnoGym = alumnosData.find(a => (a?.nombre || '').toLowerCase() === nombreClean.toLowerCase());
    const gymId = alumnoGym ? alumnoGym.id : null;
    
    const { data: newPac, error: errPac } = await _supabase.from('nutricion_pacientes').insert([{
        nombre: nombreClean,
        alumno_id: gymId
    }]).select();
    
    if (errPac) {
        alert('Error creando paciente: ' + errPac.message);
        return;
    }
    
    if (newPac && newPac.length > 0) {
        // Asegurar que esté en memoria inmediatamente aunque cargarDatosNutricion tarde
        if (!nutriPacientesData.some(p => String(p.id) === String(newPac[0].id))) {
            nutriPacientesData.push(newPac[0]);
        }
    }
    await cargarDatosNutricion();
    if (newPac && newPac.length > 0) {
        abrirFichaPacienteNutri(newPac[0].id);
    }
}

function toggleDetalleConsulta(id) {
    const el = document.getElementById('detalle-consulta-' + id);
    const arr = document.getElementById('arrow-consulta-' + id);
    if (!el) return;
    const oculto = el.style.display === 'none';
    el.style.display = oculto ? 'block' : 'none';
    if (arr) {
        arr.innerHTML = oculto ? 'Ocultar ▲' : 'Ver detalles ▼';
    }
}

async function guardarPerfilBasePacienteNutri() {
    if (!fichaActualPacienteId) return;
    const obj = document.getElementById('perfilNutriObjetivo').value.trim();
    const act = document.getElementById('perfilNutriActividad').value.trim();
    const obs = document.getElementById('perfilNutriObservaciones').value.trim();

    const { error } = await _supabase.from('nutricion_pacientes').update({
        objetivo: obj,
        actividad_fisica: act,
        observaciones: obs
    }).eq('id', fichaActualPacienteId);

    if (error) {
        alert('Error al guardar datos de base: ' + error.message);
        return;
    }

    // Actualizar cache local
    const p = nutriPacientesData.find(x => String(x.id) === String(fichaActualPacienteId));
    if (p) {
        p.objetivo = obj;
        p.actividad_fisica = act;
        p.observaciones = obs;
    }

    renderizarPacientesNutri();
    alert('Ficha base guardada con éxito');
}

function abrirFichaPacienteNutri(pacienteId) {
    if (!pacienteId || pacienteId === 'null' || pacienteId === 'undefined') {
        alert("El turno no tiene un paciente vinculado para ver su ficha.");
        return;
    }

    let pac = (nutriPacientesData || []).find(p => String(p.id) === String(pacienteId) || parseInt(p.id, 10) === parseInt(pacienteId, 10));
    if (!pac && alumnosData) {
        const alumno = alumnosData.find(a => String(a.id) === String(pacienteId));
        if (alumno) {
            pac = (nutriPacientesData || []).find(p => normalizarTextoNutri(p.nombre) === normalizarTextoNutri(alumno.nombre));
        }
    }
    if (!pac) {
        alert("No se encontró la ficha del paciente seleccionado en el sistema.");
        return;
    }

    fichaActualPacienteId = pac.id;
    evoPacienteActualId = pac.id; // para reusar las funciones de evolucion
    
    // Mostrar modal inmediatamente para que no se quede trabado
    const modalEl = document.getElementById('modalFichaPacienteNutri');
    if (modalEl) modalEl.style.display = 'flex';

    const tituloEl = document.getElementById('tituloFichaPaciente');
    if (tituloEl) tituloEl.innerText = 'Ficha Médica: ' + pac.nombre;
    
    // Cargar datos de la Ficha Base del paciente con guards seguros
    const inpObj = document.getElementById('perfilNutriObjetivo');
    if (inpObj) inpObj.value = pac.objetivo || '';
    const inpAct = document.getElementById('perfilNutriActividad');
    if (inpAct) inpAct.value = pac.actividad_fisica || '';
    const inpObs = document.getElementById('perfilNutriObservaciones');
    if (inpObs) inpObs.value = pac.observaciones || '';
    
    const historialCont = document.getElementById('historialConsultasPaciente');
    
    // Combinar Turnos y Mediciones
    const medsDelPac = nutricionMedicionesData.filter(m => String(m.paciente_id) === String(pacienteId)).map(m => ({
        id: m.id,
        fecha_hora: m.fecha + 'T00:00:00',
        peso: m.peso,
        porcentaje_grasa: m.porcentaje_grasa,
        masa_muscular: m.masa_muscular,
        notas: m.observaciones || '',
        estado: 'manual',
        esManual: true
    }));
    const turnosP = nutriTurnosData.filter(t => String(t.paciente_id) === String(pacienteId)).map(t => ({
        ...t, esManual: false
    }));
    
    const historialTotal = [...turnosP, ...medsDelPac].sort((a,b) => new Date(b.fecha_hora) - new Date(a.fecha_hora));

    if(historialTotal.length === 0) {
        historialCont.innerHTML = '<div style="color: var(--text-dim);">No hay historial registrado.</div>';
    } else {
        historialCont.innerHTML = historialTotal.map((t, idx) => {
            const f = new Date(t.fecha_hora).toLocaleDateString('es-AR', {day: '2-digit', month: '2-digit', year:'numeric'});
            const isMan = t.esManual;
            const domKey = (isMan ? 'man-' : 'tur-') + t.id;
            const btnSave = `<button class="btn" style="padding: 3px 10px; font-size: 0.75rem; background: var(--neon-green); color: #000; font-weight: bold;" onclick="guardarFichaConsultaNutri('${t.id}', ${isMan ? 'true' : 'false'})">Guardar Cambios</button>`;
            const btnDel = isMan ? `<button class="btn" style="background: var(--danger-red); padding: 3px 8px; font-size: 0.75rem; border:none;" onclick="borrarMedicionNutri('${t.id}')">🗑️ Borrar</button>` : '';

            // 1. LA ÚLTIMA CONSULTA (Destacada en Verde Neón FTG, completamente abierta)
            if (idx === 0) {
                return `
                    <div style="background: rgba(149, 255, 83, 0.03); border: 2px solid var(--neon-green); border-radius: 10px; padding: 14px; box-shadow: 0 4px 15px rgba(149, 255, 83, 0.08);">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; border-bottom: 1px solid rgba(149, 255, 83, 0.2); padding-bottom: 8px;">
                            <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                                <span style="background: var(--neon-green); color: #000; font-weight: 900; font-size: 0.75rem; padding: 3px 8px; border-radius: 4px; letter-spacing: 0.5px;">⭐ ÚLTIMA CONSULTA</span>
                                <span style="color: #fff; font-weight: bold; font-size: 0.95rem;">${f}</span>
                                <span style="color: var(--text-dim); font-size: 0.75rem;">(${isMan ? 'Carga manual' : 'Turno ' + t.estado})</span>
                            </div>
                            <div style="display:flex; gap:6px;">${btnSave}${btnDel}</div>
                        </div>
                        <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; margin-bottom: 10px;">
                            <div>
                                <label style="font-size: 0.75rem; color: var(--text-dim);">Peso (kg):</label>
                                <input type="number" step="0.1" id="peso-${domKey}" value="${t.peso || ''}" style="width: 100%; padding: 6px; border-radius: 6px; background: #14141D; border: 1px solid var(--border-color); color: #fff; font-size: 1rem; font-weight: bold;">
                            </div>
                            <div>
                                <label style="font-size: 0.75rem; color: var(--neon-green);">Masa Muscular (kg):</label>
                                <input type="number" step="0.1" id="musculo-${domKey}" value="${t.masa_muscular || ''}" style="width: 100%; padding: 6px; border-radius: 6px; background: #14141D; border: 1px solid var(--neon-green); color: var(--neon-green); font-size: 1rem; font-weight: bold;">
                            </div>
                            <div>
                                <label style="font-size: 0.75rem; color: #f59e0b;">Masa Adiposa (kg):</label>
                                <input type="number" step="0.1" id="grasa-${domKey}" value="${t.porcentaje_grasa || ''}" style="width: 100%; padding: 6px; border-radius: 6px; background: #14141D; border: 1px solid #f59e0b; color: #f59e0b; font-size: 1rem; font-weight: bold;">
                            </div>
                        </div>
                        <label style="font-size: 0.75rem; color: var(--text-dim);">Notas / Plan de alimentación de esta consulta:</label>
                        <textarea id="notas-${domKey}" style="width: 100%; padding: 8px; border-radius: 6px; background: #14141D; color: #fff; border: 1px solid var(--border-color); min-height: 65px; margin-top: 3px;">${t.notas || ''}</textarea>
                    </div>
                `;
            }

            // 2. CONSULTAS ANTERIORES (Acordeón compacto, tono neutro/oscuro)
            const resumenChip = [
                t.peso ? `Peso: <strong>${t.peso} kg</strong>` : '',
                t.masa_muscular ? `Músc: <strong>${t.masa_muscular} kg</strong>` : '',
                t.porcentaje_grasa ? `Grasa: <strong>${t.porcentaje_grasa} kg</strong>` : ''
            ].filter(Boolean).join(' | ');

            return `
                <div style="background: rgba(255,255,255,0.02); border: 1px solid var(--border-color); border-radius: 8px; overflow: hidden; transition: border-color 0.2s;">
                    <!-- Cabecera de la consulta anterior (Clickeable) -->
                    <div onclick="toggleDetalleConsulta('${domKey}')" style="display: flex; justify-content: space-between; align-items: center; padding: 10px 14px; cursor: pointer; background: rgba(255,255,255,0.025); user-select: none;">
                        <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
                            <span style="color: #fff; font-weight: 600; font-size: 0.85rem;">Consulta anterior - ${f}</span>
                            ${resumenChip ? `<span style="color: var(--text-dim); font-size: 0.78rem; background: rgba(255,255,255,0.04); padding: 2px 8px; border-radius: 4px;">${resumenChip}</span>` : ''}
                        </div>
                        <div style="display: flex; align-items: center; gap: 8px;">
                            <span id="arrow-consulta-${domKey}" style="color: var(--neon-green); font-size: 0.75rem; font-weight: bold; background: rgba(149,255,83,0.1); padding: 2px 8px; border-radius: 4px;">Ver detalles ▼</span>
                        </div>
                    </div>

                    <!-- Cuerpo colapsable (Oculto por defecto) -->
                    <div id="detalle-consulta-${domKey}" style="display: none; padding: 12px 14px; border-top: 1px solid rgba(255,255,255,0.06); background: rgba(0,0,0,0.25);">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                            <span style="color: var(--text-dim); font-size: 0.75rem;">Modalidad: ${isMan ? 'Carga manual' : 'Turno (' + t.estado + ')'}</span>
                            <div style="display:flex; gap:6px;">${btnSave}${btnDel}</div>
                        </div>
                        <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; margin-bottom: 10px;">
                            <div>
                                <label style="font-size: 0.75rem; color: var(--text-dim);">Peso (kg):</label>
                                <input type="number" step="0.1" id="peso-${domKey}" value="${t.peso || ''}" style="width: 100%; padding: 4px 6px; border-radius: 4px; background: #14141D; border: 1px solid var(--border-color); color: #fff;">
                            </div>
                            <div>
                                <label style="font-size: 0.75rem; color: var(--text-dim);">Masa Muscular (kg):</label>
                                <input type="number" step="0.1" id="musculo-${domKey}" value="${t.masa_muscular || ''}" style="width: 100%; padding: 4px 6px; border-radius: 4px; background: #14141D; border: 1px solid var(--border-color); color: #fff;">
                            </div>
                            <div>
                                <label style="font-size: 0.75rem; color: var(--text-dim);">Masa Adiposa (kg):</label>
                                <input type="number" step="0.1" id="grasa-${domKey}" value="${t.porcentaje_grasa || ''}" style="width: 100%; padding: 4px 6px; border-radius: 4px; background: #14141D; border: 1px solid var(--border-color); color: #fff;">
                            </div>
                        </div>
                        <label style="font-size: 0.75rem; color: var(--text-dim);">Notas / Plan de alimentación:</label>
                        <textarea id="notas-${domKey}" style="width: 100%; padding: 8px; border-radius: 6px; background: #14141D; color: #fff; border: 1px solid var(--border-color); min-height: 55px; margin-top: 3px;">${t.notas || ''}</textarea>
                    </div>
                </div>
            `;
        }).join('');
    }
    
    // --- RENDERIZAR BARRITA DE PROGRESO (ÚLTIMA MEDICIÓN VS INICIAL) ---
    const resumenCont = document.getElementById('resumenProgresoNutri');
    if (resumenCont) {
        // Filtrar consultas o mediciones que tengan cargados peso, masa adiposa y muscular
        const medicionesCompletas = historialTotal
            .filter(t => t.peso != null && t.peso !== '' && 
                         t.porcentaje_grasa != null && t.porcentaje_grasa !== '' && 
                         t.masa_muscular != null && t.masa_muscular !== '')
            .map(t => ({
                fecha: t.fecha_hora,
                peso: parseFloat(t.peso),
                grasa: parseFloat(t.porcentaje_grasa),
                musculo: parseFloat(t.masa_muscular)
            }))
            .sort((a, b) => new Date(a.fecha) - new Date(b.fecha)); // De más antigua a más reciente

        if (medicionesCompletas.length === 0) {
            resumenCont.innerHTML = `
                <div style="background: rgba(255,255,255,0.02); border: 1px dashed rgba(255,255,255,0.12); border-radius: 8px; padding: 12px; margin-top: 15px; text-align: center; color: var(--text-dim); font-size: 0.85rem;">
                    ℹ️ Aún no hay registros con los 3 componentes cargados (Peso, Masa Adiposa y Masa Muscular) para calcular evolución.
                </div>
            `;
        } else {
            const primera = medicionesCompletas[0];
            const ultima = medicionesCompletas[medicionesCompletas.length - 1];
            const esUnica = medicionesCompletas.length === 1;

            const diffPeso = esUnica ? null : (ultima.peso - primera.peso);
            const diffGrasa = esUnica ? null : (ultima.grasa - primera.grasa);
            const diffMusculo = esUnica ? null : (ultima.musculo - primera.musculo);

            const formatDelta = (val, tipo) => {
                if (val === null) {
                    return '<span style="color: var(--neon-green); font-size: 0.75rem; background: rgba(0,255,102,0.1); padding: 2px 7px; border-radius: 4px; font-weight: bold;">Punto de partida</span>';
                }
                const rounded = Math.round(val * 10) / 10;
                if (rounded === 0) {
                    return '<span style="color: var(--text-dim); font-size: 0.75rem;">Sin cambios (0.0 kg)</span>';
                }
                const sign = rounded > 0 ? '+' : '';
                
                // Colores funcionales:
                // Músculo: subir es verde (+), bajar es rojo (-)
                // Grasa: bajar es verde (-), subir es naranja (+)
                // Peso: neutro/informativo
                let color = '#fff';
                if (tipo === 'musculo') {
                    color = rounded > 0 ? 'var(--neon-green)' : 'var(--danger-red)';
                } else if (tipo === 'grasa') {
                    color = rounded < 0 ? 'var(--neon-green)' : '#f59e0b';
                } else {
                    color = rounded < 0 ? '#60a5fa' : '#f59e0b';
                }
                return `<strong style="color: ${color}; font-size: 0.85rem;">${sign}${rounded.toFixed(1)} kg</strong> <span style="color: var(--text-dim); font-size: 0.75rem;">vs inicio</span>`;
            };

            const fUltima = new Date(ultima.fecha).toLocaleDateString('es-AR', {day: '2-digit', month: '2-digit', year: 'numeric'});

            resumenCont.innerHTML = `
                <div style="background: rgba(255, 255, 255, 0.03); border: 1px solid var(--border-color); border-radius: 10px; padding: 14px; margin-top: 15px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; font-size: 0.85rem; border-bottom: 1px solid rgba(255,255,255,0.06); padding-bottom: 8px;">
                        <span style="color: #fff;">📊 <strong>Última Medición Completa:</strong> <span style="color: var(--neon-green);">${fUltima}</span></span>
                        <span style="color: var(--text-dim); font-size: 0.75rem; background: rgba(255,255,255,0.05); padding: 3px 8px; border-radius: 12px;">${medicionesCompletas.length} ${medicionesCompletas.length === 1 ? 'medición cargada' : 'mediciones históricas'}</span>
                    </div>
                    
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px;">
                        <!-- PESO TOTAL -->
                        <div style="background: rgba(0,0,0,0.35); border-radius: 8px; padding: 10px 14px; border-left: 3px solid #3b82f6;">
                            <div style="font-size: 0.75rem; color: var(--text-dim); text-transform: uppercase; font-weight: bold; letter-spacing: 0.5px;">Peso Total</div>
                            <div style="font-size: 1.5rem; color: #fff; font-weight: bold; margin: 2px 0;">${ultima.peso} <span style="font-size: 0.85rem; font-weight: normal; color: var(--text-dim);">kg</span></div>
                            <div>${formatDelta(diffPeso, 'peso')}</div>
                        </div>

                        <!-- MASA MUSCULAR -->
                        <div style="background: rgba(0,0,0,0.35); border-radius: 8px; padding: 10px 14px; border-left: 3px solid var(--neon-green);">
                            <div style="font-size: 0.75rem; color: var(--text-dim); text-transform: uppercase; font-weight: bold; letter-spacing: 0.5px;">Masa Muscular</div>
                            <div style="font-size: 1.5rem; color: var(--neon-green); font-weight: bold; margin: 2px 0;">${ultima.musculo} <span style="font-size: 0.85rem; font-weight: normal; color: var(--text-dim);">kg</span></div>
                            <div>${formatDelta(diffMusculo, 'musculo')}</div>
                        </div>

                        <!-- MASA ADIPOSA -->
                        <div style="background: rgba(0,0,0,0.35); border-radius: 8px; padding: 10px 14px; border-left: 3px solid #f59e0b;">
                            <div style="font-size: 0.75rem; color: var(--text-dim); text-transform: uppercase; font-weight: bold; letter-spacing: 0.5px;">Masa Adiposa</div>
                            <div style="font-size: 1.5rem; color: #f59e0b; font-weight: bold; margin: 2px 0;">${ultima.grasa} <span style="font-size: 0.85rem; font-weight: normal; color: var(--text-dim);">kg</span></div>
                            <div>${formatDelta(diffGrasa, 'grasa')}</div>
                        </div>
                    </div>
                </div>
            `;
        }
    }

    document.getElementById('modalFichaPacienteNutri').style.display = 'flex';
    
    // Set default date for manual entry
    const d = new Date();
    document.getElementById('evoFecha').value = d.toISOString().split('T')[0];
    
    setTimeout(() => {
        renderizarGraficoEvolucion(); // Draw the graph when Ficha opens
    }, 100);
}

async function guardarFichaConsultaNutri(turnoId, esManual = false) {
    const domKey = (esManual ? 'man-' : 'tur-') + turnoId;
    const peso = parseFloat((document.getElementById(`peso-${domKey}`) || document.getElementById(`peso-${turnoId}`))?.value) || null;
    const grasa = parseFloat((document.getElementById(`grasa-${domKey}`) || document.getElementById(`grasa-${turnoId}`))?.value) || null;
    const musculo = parseFloat((document.getElementById(`musculo-${domKey}`) || document.getElementById(`musculo-${turnoId}`))?.value) || null;
    const notas = (document.getElementById(`notas-${domKey}`) || document.getElementById(`notas-${turnoId}`))?.value || '';
    
    let error = null;
    if (esManual) {
        const res = await _supabase.from('nutricion_mediciones').update({
            peso: peso,
            porcentaje_grasa: grasa,
            masa_muscular: musculo,
            observaciones: notas
        }).eq('id', turnoId);
        error = res.error;
    } else {
        const res = await _supabase.from('nutricion_turnos').update({
            peso: peso,
            porcentaje_grasa: grasa,
            masa_muscular: musculo,
            notas: notas
        }).eq('id', turnoId);
        error = res.error;
    }
    
    if(error) {
        alert('Error guardando: ' + error.message);
    } else {
        alert('Ficha médica actualizada');
        await cargarDatosNutricion();
        if (fichaActualPacienteId) abrirFichaPacienteNutri(fichaActualPacienteId);
    }
}

function renderizarRendicionNutri() {
    const cont = document.getElementById('resumenNutriMensual');
    if(!cont) return;

    const mesFiltro = document.getElementById('mesFiltroNutricion')?.value || new Date().toISOString().substring(0, 7);
    const turnosPagados = nutriTurnosData.filter(t => {
        if (t.estado !== 'asistio') return false;
        const f = parsearFechaHoraNutri(t.fecha_hora);
        if (!f) return String(t.fecha_hora || '').startsWith(mesFiltro);
        const mesT = `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}`;
        return mesT === mesFiltro;
    });
    
    let resumen = {};
    const profesionales = obtenerProfesionalesNutricion();
    
    profesionales.forEach(s => {
        resumen[s.nombre] = { totalCobrado: 0, retencionGymPct: parseFloat(s.porcentaje) || 30, turnos: [] };
    });

    turnosPagados.forEach(t => {
        const profObj = profesionales.find(px => esMismoProfesionalNutri(px.nombre, t.nutricionista_nombre));
        const profKey = profObj ? profObj.nombre : t.nutricionista_nombre;

        if(!resumen[profKey]) {
            resumen[profKey] = { totalCobrado: 0, retencionGymPct: profObj ? parseFloat(profObj.porcentaje) : 30, turnos: [] };
        }
        resumen[profKey].totalCobrado += parseFloat(t.monto) || 0;
        resumen[profKey].turnos.push(t);
    });

    let innerHtml = '<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(450px, 1fr)); gap: 20px;">';
    let tarjetasRendicionMostradas = 0;
    
    Object.keys(resumen).forEach(nombre => {
        const data = resumen[nombre];
        const pctGym = parseFloat(data.retencionGymPct);
        const deudaGym = (data.totalCobrado * pctGym) / 100;
        const gananciaNutri = data.totalCobrado - deudaGym;
        
        const emailActual = (window.emailActualGlobal || document.getElementById('loggedUserEmail')?.innerText || '').trim().toLowerCase();
        const nomKey = normalizarTextoNutri(nombre);
        const esSuRendicion = (emailActual.includes('lucia') && nomKey.includes('lucia')) || 
                              (emailActual.includes('santiago') && nomKey.includes('santiago'));

        if (window.esSuperAdminGlobal || esSuRendicion) {
            tarjetasRendicionMostradas++;
            
            let tablaTurnos = `
            <div style="margin-top: 20px; border-top: 1px solid rgba(255,255,255,0.1); padding-top: 15px;">
                <h5 style="color: #fff; margin-bottom: 12px; font-size: 1.1rem;">Detalle de Consultas Cobradas:</h5>
                <div style="overflow-x: auto;">
                    <table style="width: 100%; border-collapse: collapse; font-size: 0.95rem; text-align: left;">
                        <thead>
                            <tr style="border-bottom: 1px solid rgba(255,255,255,0.2); color: var(--text-dim);">
                                <th style="padding: 10px 8px;">Fecha</th>
                                <th style="padding: 10px 8px;">Paciente</th>
                                <th style="padding: 10px 8px;">Cobro Total</th>
                                <th style="padding: 10px 8px; color: #3b82f6;">Nutricionista (${100 - pctGym}%)</th>
                                <th style="padding: 10px 8px; color: var(--danger-red);">Gym (${pctGym}%)</th>
                            </tr>
                        </thead>
                        <tbody>
            `;
            
            if (data.turnos.length === 0) {
                tablaTurnos += `<tr><td colspan="5" style="padding: 15px 8px; text-align: center; color: var(--text-dim);">No hay consultas cobradas aún en este mes.</td></tr>`;
            } else {
                data.turnos.sort((a, b) => {
                    const fa = parsearFechaHoraNutri(a.fecha_hora) || 0;
                    const fb = parsearFechaHoraNutri(b.fecha_hora) || 0;
                    return fb - fa;
                }).forEach(t => {
                    const pac = nutriPacientesData.find(p => String(p.id) === String(t.paciente_id));
                    const pacNombre = pac?.nombre || 'Desconocido';
                    const fechaObj = parsearFechaHoraNutri(t.fecha_hora);
                    const strFecha = fechaObj 
                        ? fechaObj.toLocaleString('es-AR', {day: '2-digit', month: '2-digit', hour: '2-digit', minute:'2-digit', hour12: false})
                        : String(t.fecha_hora || '');
                    
                    const m = parseFloat(t.monto) || 0;
                    const tGym = (m * pctGym) / 100;
                    const tNutri = m - tGym;
                    
                    tablaTurnos += `
                    <tr style="border-bottom: 1px solid rgba(255,255,255,0.05);">
                        <td style="padding: 12px 8px; color: #ddd;">${strFecha}hs</td>
                        <td style="padding: 12px 8px; font-weight: bold; color: #fff;">${pacNombre}</td>
                        <td style="padding: 12px 8px; color: var(--neon-green);">$${m.toLocaleString('es-AR')}</td>
                        <td style="padding: 12px 8px; color: #3b82f6; font-weight: bold;">$${tNutri.toLocaleString('es-AR')}</td>
                        <td style="padding: 12px 8px; color: var(--danger-red); font-weight: bold;">$${tGym.toLocaleString('es-AR')}</td>
                    </tr>`;
                });
            }
            
            tablaTurnos += `
                        </tbody>
                    </table>
                </div>
            </div>`;

            innerHtml += `
                <div class="card" style="padding: 25px; border-top: 4px solid var(--neon-green);">
                    <h4 style="margin: 0 0 20px 0; color: var(--neon-green); font-size: 1.5rem; display: flex; align-items: center; gap: 8px;">💰 Resumen de ${nombre}</h4>
                    
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 15px; background: rgba(0,0,0,0.3); padding: 20px; border-radius: 12px;">
                        <div>
                            <div style="font-size: 0.95rem; color: var(--text-dim); margin-bottom: 5px;">Recaudación Total</div>
                            <div style="font-size: 1.6rem; color: #fff; font-weight: bold;">$${data.totalCobrado.toLocaleString('es-AR')}</div>
                        </div>
                        <div>
                            <div style="font-size: 0.95rem; color: var(--text-dim); margin-bottom: 5px;">Ganancia Neta</div>
                            <div style="font-size: 1.6rem; color: #3b82f6; font-weight: bold;">$${gananciaNutri.toLocaleString('es-AR')}</div>
                        </div>
                        <div>
                            <div style="font-size: 0.95rem; color: var(--text-dim); margin-bottom: 5px;">Abonar al Gym (${pctGym}%)</div>
                            <div style="font-size: 1.6rem; color: var(--danger-red); font-weight: bold;">$${deudaGym.toLocaleString('es-AR')}</div>
                        </div>
                    </div>

                    ${tablaTurnos}
                </div>
            `;
        }
    });

    if (tarjetasRendicionMostradas === 0) {
        innerHtml += `
            <div style="grid-column: 1 / -1; text-align: center; color: var(--text-dim); padding: 30px; background: rgba(255,255,255,0.015); border-radius: 12px; border: 1px dashed rgba(255,255,255,0.08);">
                <div style="font-size: 1.2rem; margin-bottom: 6px;">📋</div>
                Sin liquidaciones o turnos registrados para mostrar en este mes.
            </div>`;
    }
    
    innerHtml += '</div>';
    cont.innerHTML = innerHtml;
}
// ==========================================
// HISTORIAL DE CUOTAS / PAGOS POR ALUMNO
// ==========================================
async function abrirHistorialPagosAlumno(alumnoId, alumnoNombreEncoded) {
    const alumnoNombre = decodeURIComponent(alumnoNombreEncoded || '');
    const alumnoObj = Array.isArray(alumnosData) ? alumnosData.find(a => String(a.id) === String(alumnoId)) : null;
    const modal = document.getElementById('modalHistorialPagosAlumno');
    const titulo = document.getElementById('historialAlumnoTitulo');
    const subtitulo = document.getElementById('historialAlumnoSubtitulo');
    const contenido = document.getElementById('historialAlumnoContenido');

    if (!modal) return;
    modal.style.display = 'flex';
    if (titulo) titulo.innerText = `📜 Historial de Cuotas`;
    if (subtitulo) subtitulo.innerText = `Cliente: ${alumnoNombre}`;
    if (contenido) contenido.innerHTML = '<div style="padding: 24px; text-align: center; color: var(--text-dim);"><div class="skeleton skeleton-row"></div><div class="skeleton skeleton-row"></div></div>';

    try {
        const { data, error } = await _supabase
            .from('caja_diaria')
            .select('*')
            .ilike('detalle', `%${alumnoNombre}%`)
            .order('fecha', { ascending: false });

        if (error) {
            console.error("Error al obtener historial de pagos:", error);
            contenido.innerHTML = `<div style="color: var(--danger-red); padding: 15px; text-align: center;">Error al cargar historial: ${error.message}</div>`;
            return;
        }

        const registros = Array.isArray(data) ? [...data] : [];
        if (alumnoObj && alumnoObj.pago_confirmado && alumnoObj.fecha_pago) {
            const yaExisteFecha = registros.some(r => r.fecha === alumnoObj.fecha_pago);
            if (!yaExisteFecha) {
                registros.unshift({
                    fecha: alumnoObj.fecha_pago,
                    monto: alumnoObj.monto || 0,
                    cobrador: alumnoObj.ultimo_cobrador || 'No especificado',
                    detalle: `Cobro Cuota Mensual - ${alumnoObj.nombre}`
                });
            }
        }

        if (registros.length === 0) {
            contenido.innerHTML = `
                <div style="text-align: center; padding: 32px 16px; color: var(--text-dim); background: rgba(255,255,255,0.02); border-radius: 10px; border: 1px dashed var(--border-color);">
                    <div style="font-size: 2.2rem; margin-bottom: 8px;">📭</div>
                    <div style="font-weight: 500; font-size: 1rem; color: #fff;">Sin movimientos registrados</div>
                    <div style="font-size: 0.85rem; margin-top: 4px;">Aún no hay cobros de cuotas registrados para <strong>${alumnoNombre}</strong>.</div>
                </div>
            `;
            return;
        }

        const totalPagado = registros.reduce((acc, row) => acc + (parseFloat(row.monto) || 0), 0);
        const mesesNombres = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

        let html = `
            <div style="background: rgba(149, 255, 83, 0.06); border: 1px solid rgba(149, 255, 83, 0.25); border-radius: 10px; padding: 12px 16px; margin-bottom: 14px; display: flex; justify-content: space-between; align-items: center;">
                <span style="font-size: 0.85rem; color: #ccc;">Total histórico cobrado:</span>
                <strong style="color: var(--neon-green); font-size: 1.15rem;">$${totalPagado.toLocaleString('es-AR')} <span style="font-size: 0.8rem; font-weight: normal; color: var(--text-dim);">(${registros.length} pago${registros.length > 1 ? 's' : ''})</span></strong>
            </div>
            <div style="display: flex; flex-direction: column; gap: 8px; max-height: 400px; overflow-y: auto; padding-right: 4px;">
        `;

        registros.forEach(pago => {
            let fechaStr = 'Sin fecha';
            let mesAnioStr = 'Cuota Mensual';
            if (pago.fecha) {
                const dObj = new Date(pago.fecha + 'T12:00:00');
                fechaStr = dObj.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' });
                mesAnioStr = `${mesesNombres[dObj.getMonth()]} ${dObj.getFullYear()}`;
            }
            const montoVal = parseFloat(pago.monto) || 0;
            const cobradorStr = pago.cobrador || 'No especificado';

            html += `
                <div style="display: flex; justify-content: space-between; align-items: center; background: #14141D; padding: 12px 14px; border-radius: 8px; border: 1px solid var(--border-color); flex-wrap: wrap; gap: 8px;">
                    <div>
                        <div style="display: flex; align-items: center; gap: 8px;">
                            <span style="color: var(--neon-green); font-size: 0.95rem;">✔</span>
                            <strong style="font-size: 0.98rem; color: #fff;">${mesAnioStr}</strong>
                            <span style="font-size: 0.78rem; color: var(--text-dim); background: rgba(255,255,255,0.05); padding: 2px 6px; border-radius: 5px;">📅 ${fechaStr}</span>
                        </div>
                        <div style="font-size: 0.8rem; color: var(--text-dim); margin-top: 4px;">
                            👤 Cobró: <strong style="color: var(--neon-green);">${cobradorStr}</strong> &nbsp;·&nbsp; <span style="color: #94a3b8;">${pago.detalle || 'Cobro Cuota Mensual'}</span>
                        </div>
                    </div>
                    <div style="font-size: 1.1rem; font-weight: bold; color: var(--neon-green);">
                        +$${montoVal.toLocaleString('es-AR')}
                    </div>
                </div>
            `;
        });

        html += '</div>';
        contenido.innerHTML = html;
    } catch (e) {
        console.error("Excepción al cargar historial de pagos:", e);
        contenido.innerHTML = `<div style="color: var(--danger-red); padding: 15px; text-align: center;">Error al cargar el historial.</div>`;
    }
}

function cerrarHistorialPagosAlumno() {
    const modal = document.getElementById('modalHistorialPagosAlumno');
    if (modal) modal.style.display = 'none';
}

// ==========================================
// PUNTO 8: EVOLUCIÓN HISTÓRICA MES A MES (6 MESES)
// ==========================================
let chartEvolucionMensualInstance = null;

function renderizarEvolucionHistoricaMensual(anioBase, mesBase) {
    const tbody = document.getElementById('tbodyEvolucionMensual');
    const canvas = document.getElementById('graficoEvolucionMensual');
    if (!tbody) return;

    const nombresMesesCorto = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    const mesesAnalizar = [];

    for (let i = 5; i >= 0; i--) {
        const d = new Date(anioBase, mesBase - 1 - i, 1, 12, 0, 0);
        const y = d.getFullYear();
        const m = d.getMonth() + 1;
        const clave = `${y}-${String(m).padStart(2, '0')}`;
        const etiqueta = `${nombresMesesCorto[m - 1]} ${y}`;
        mesesAnalizar.push({ y, m, clave, etiqueta, ingresos: 0, egresos: 0, neto: 0, cuotas: 0 });
    }

    const listadoStrs = ['nacho', 'lea', 'mariano', 'elias', 'ernesto'];

    (cajaData || []).forEach(r => {
        if (!r || !r.fecha) return;
        const claveMes = String(r.fecha).slice(0, 7);
        const bucket = mesesAnalizar.find(x => x.clave === claveMes);
        if (!bucket) return;

        const monto = parseFloat(r.monto) || 0;
        const cat = r.categoria ? String(r.categoria).toLowerCase() : '';
        const desc = (r.descripcion || r.detalle) ? String(r.detalle || r.descripcion).toLowerCase() : '';
        const tipo = r.tipo ? String(r.tipo).toLowerCase() : '';

        const esSocioText = listadoStrs.some(s => desc.includes(s) || cat.includes(s));
        const pareceSueldo = tipo === 'sueldo' || cat.includes('sueldo') || cat.includes('honorario') || cat.includes('liquidac') || desc.includes('sueldo') || desc.includes('liquidac');
        const esSueldo = cat === 'retiro socio' || (pareceSueldo && esSocioText);

        if (esSueldo || tipo === 'egreso') {
            bucket.egresos += monto;
        } else if (tipo === 'ingreso') {
            bucket.ingresos += monto;
            if ((r.categoria || 'Otros') === 'Cuota') {
                bucket.cuotas++;
            }
        }
    });

    mesesAnalizar.forEach(b => {
        b.neto = b.ingresos - b.egresos;
    });

    tbody.innerHTML = mesesAnalizar.slice().reverse().map((b, idx) => {
        const gananciaSocio = Math.round(b.neto / 6);
        const esMesSeleccionado = (idx === 0);
        return `
          <tr style="${esMesSeleccionado ? 'background: rgba(149, 255, 83, 0.05);' : ''}">
            <td>
              <strong style="color: ${esMesSeleccionado ? 'var(--neon-green)' : '#fff'};">${b.etiqueta}</strong>
              ${esMesSeleccionado ? '<span style="font-size: 0.7rem; background: rgba(149,255,83,0.18); color: var(--neon-green); padding: 1px 6px; border-radius: 6px; margin-left: 6px;">Seleccionado</span>' : ''}
            </td>
            <td><strong>${b.cuotas}</strong> cuotas</td>
            <td style="color: var(--neon-green); font-weight: 700;">$${b.ingresos.toLocaleString('es-AR')}</td>
            <td style="color: var(--danger-red); font-weight: 700;">$${b.egresos.toLocaleString('es-AR')}</td>
            <td style="color: ${b.neto >= 0 ? 'var(--neon-green)' : 'var(--danger-red)'}; font-weight: 800;">$${b.neto.toLocaleString('es-AR')}</td>
            <td style="color: #60a5fa; font-weight: 700;">$${gananciaSocio.toLocaleString('es-AR')}</td>
          </tr>
        `;
    }).join('');

    if (canvas && typeof Chart !== 'undefined') {
        if (chartEvolucionMensualInstance) chartEvolucionMensualInstance.destroy();
        chartEvolucionMensualInstance = new Chart(canvas, {
            type: 'bar',
            data: {
                labels: mesesAnalizar.map(b => b.etiqueta),
                datasets: [
                    {
                        label: 'Ingresos',
                        data: mesesAnalizar.map(b => b.ingresos),
                        backgroundColor: 'rgba(149, 255, 83, 0.85)',
                        borderRadius: 4
                    },
                    {
                        label: 'Egresos',
                        data: mesesAnalizar.map(b => b.egresos),
                        backgroundColor: 'rgba(255, 77, 77, 0.85)',
                        borderRadius: 4
                    },
                    {
                        label: 'Resultado Neto',
                        data: mesesAnalizar.map(b => b.neto),
                        type: 'line',
                        borderColor: '#38bdf8',
                        backgroundColor: 'rgba(56, 189, 248, 0.2)',
                        borderWidth: 2,
                        tension: 0.25,
                        pointRadius: 4
                    }
                ]
            },
            options: {
                maintainAspectRatio: false,
                responsive: true,
                plugins: {
                    legend: { position: 'bottom', labels: { color: '#ccc' } }
                },
                scales: {
                    y: { beginAtZero: true, ticks: { color: '#ccc' }, grid: { color: 'rgba(255,255,255,0.08)' } },
                    x: { ticks: { color: '#ccc' }, grid: { display: false } }
                }
            }
        });
    }
}

let chartEvolucionMatriculaInstance = null;

async function renderizarGraficoMatricula6Meses(anioBase, mesBase) {
    const canvas = document.getElementById('graficoEvolucionMatricula');
    const resumenDiv = document.getElementById('resumenMatricula6Meses');
    if (!canvas || typeof Chart === 'undefined') return;

    const nombresMesesCorto = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    const meses = [];
    for (let i = 5; i >= 0; i--) {
        const d = new Date(anioBase, mesBase - 1 - i, 1, 12, 0, 0);
        const y = d.getFullYear();
        const m = d.getMonth() + 1;
        const clave = `${y}-${String(m).padStart(2, '0')}`;
        const ultDia = new Date(y, m, 0).getDate();
        meses.push({
            clave,
            etiqueta: `${nombresMesesCorto[m - 1]} ${y}`,
            inicio: `${clave}-01`,
            fin: `${clave}-${String(ultDia).padStart(2, '0')}`,
            activos: 0,
            altas: 0,
            bajas: 0
        });
    }

    let todosAlumnos = alumnosData || [];
    let historialEstados = [];

    try {
        const [resAl, resHist] = await Promise.all([
            _supabase.from('alumnos').select('id, created_at, fecha_alta, fecha_ingreso, activo'),
            _supabase.from('alumno_estado_historial').select('alumno_id, tipo, fecha_desde, fecha_hasta').in('tipo', ['baja', 'inactivo'])
        ]);
        if (!resAl.error && Array.isArray(resAl.data) && resAl.data.length > 0) {
            todosAlumnos = resAl.data;
        }
        if (!resHist.error && Array.isArray(resHist.data)) {
            historialEstados = resHist.data;
        }
    } catch (e) {
        console.warn('Error cargando historial de matrícula 6 meses:', e);
    }

    const histPorAlumno = {};
    historialEstados.forEach(h => {
        if (!h || !h.alumno_id) return;
        const k = String(h.alumno_id);
        if (!histPorAlumno[k]) histPorAlumno[k] = [];
        histPorAlumno[k].push(h);
    });

    meses.forEach(mes => {
        let activosMes = 0;
        let altasMes = 0;

        todosAlumnos.forEach(a => {
            const rawAlta = a.created_at || a.fecha_alta || a.fecha_ingreso || null;
            const fechaAlta = rawAlta ? String(rawAlta).slice(0, 10) : null;

            if (fechaAlta && fechaAlta >= mes.inicio && fechaAlta <= mes.fin) {
                altasMes++;
            }

            // ¿Ya existía al cierre del mes?
            if (fechaAlta && fechaAlta > mes.fin) return;

            const hist = histPorAlumno[String(a.id)] || [];
            const bajasAl = hist.filter(h => h.tipo === 'baja');

            // Si tiene historial de baja activo al cierre de este mes, no cuenta
            const dadoDeBajaAlCierre = bajasAl.some(b => {
                const fd = b.fecha_desde ? String(b.fecha_desde).slice(0, 10) : null;
                const fh = b.fecha_hasta ? String(b.fecha_hasta).slice(0, 10) : null;
                return fd && fd <= mes.fin && (!fh || fh > mes.fin);
            });
            if (dadoDeBajaAlCierre) return;

            // Ex-alumnos antiguos sin fecha de baja registrada en historial
            if (a.activo === false && bajasAl.length === 0) return;

            activosMes++;
        });

        const bajasMes = historialEstados.filter(h => {
            const fd = h.fecha_desde ? String(h.fecha_desde).slice(0, 10) : '';
            return fd >= mes.inicio && fd <= mes.fin;
        }).length;

        mes.activos = activosMes;
        mes.altas = altasMes;
        mes.bajas = bajasMes;
    });

    if (resumenDiv) {
        resumenDiv.innerHTML = meses.map((b, idx) => {
            const esUltimo = idx === meses.length - 1;
            return `
              <div style="background: ${esUltimo ? 'rgba(149, 255, 83, 0.08)' : 'rgba(255,255,255,0.03)'}; border: 1px solid ${esUltimo ? 'rgba(149, 255, 83, 0.35)' : 'var(--border-color)'}; border-radius: 8px; padding: 8px 10px; text-align: center;">
                <div style="font-size: 0.75rem; color: var(--text-dim); font-weight: 700;">${b.etiqueta}</div>
                <div style="font-size: 1.15rem; font-weight: 800; color: #fff; margin: 2px 0;">👥 ${b.activos}</div>
                <div style="font-size: 0.72rem; display: flex; justify-content: center; gap: 6px; font-weight: 700;">
                  <span style="color: #10b981;">+${b.altas}</span>
                  <span style="color: var(--text-dim);">·</span>
                  <span style="color: #ef4444;">-${b.bajas}</span>
                </div>
              </div>
            `;
        }).join('');
    }

    if (chartEvolucionMatriculaInstance) chartEvolucionMatriculaInstance.destroy();
    chartEvolucionMatriculaInstance = new Chart(canvas, {
        type: 'bar',
        data: {
            labels: meses.map(b => b.etiqueta),
            datasets: [
                {
                    label: 'Alumnos Activos',
                    data: meses.map(b => b.activos),
                    backgroundColor: 'rgba(59, 130, 246, 0.75)',
                    borderColor: '#60a5fa',
                    borderWidth: 1,
                    borderRadius: 6
                }
            ]
        },
        options: {
            maintainAspectRatio: false,
            responsive: true,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const m = meses[context.dataIndex];
                            return `👥 Total activos: ${m.activos} alumnos`;
                        },
                        afterLabel: function(context) {
                            const m = meses[context.dataIndex];
                            const neto = m.altas - m.bajas;
                            const signo = neto > 0 ? '+' : '';
                            return [
                                `🟢 Altas del mes: +${m.altas}`,
                                `🔴 Bajas / Inactivos: -${m.bajas}`,
                                `📊 Variación neta: ${signo}${neto}`
                            ];
                        }
                    }
                }
            },
            scales: {
                y: { beginAtZero: true, ticks: { color: '#ccc', precision: 0 }, grid: { color: 'rgba(255,255,255,0.08)' } },
                x: { ticks: { color: '#ccc' }, grid: { display: false } }
            }
        }
    });
}

// ==========================================
// PUNTO 9: BUSCADOR RÁPIDO UNIVERSAL (Ctrl + K)
// ==========================================
function asegurarModalBuscadorUniversal() {
    if (document.getElementById('modalBuscadorUniversal')) return;
    const div = document.createElement('div');
    div.id = 'modalBuscadorUniversal';
    div.className = 'modal-overlay';
    div.style.zIndex = '9500';
    div.onclick = (e) => {
        if (e.target === div) cerrarBuscadorUniversal();
    };
    div.innerHTML = `
      <div class="modal-content" style="max-width: 640px; width: 95%; max-height: 85vh; display: flex; flex-direction: column; padding: 18px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
          <div style="display: flex; align-items: center; gap: 8px;">
            <span style="font-size: 1.25rem;">🔍</span>
            <h3 style="margin: 0;">Buscador Rápido Universal</h3>
          </div>
          <button class="btn btn-outline" style="padding: 4px 10px; font-size: 0.85rem;" onclick="cerrarBuscadorUniversal()">✕ Esc</button>
        </div>
        <input type="text" id="inputBuscadorUniversal" placeholder="Escribí el nombre del alumno para ver su estado, horarios, asistencias y acciones..." oninput="filtrarBuscadorUniversal()" style="width: 100%; padding: 11px 14px; font-size: 0.98rem; border-radius: 10px; border: 1px solid var(--neon-green); background: #14141D; color: #fff; margin-bottom: 12px;" autocomplete="off">
        <div id="resultadosBuscadorUniversal" style="overflow-y: auto; display: flex; flex-direction: column; gap: 10px; max-height: 62vh; padding-right: 4px;"></div>
      </div>
    `;
    document.body.appendChild(div);
}

async function abrirBuscadorUniversal() {
    asegurarModalBuscadorUniversal();
    const modal = document.getElementById('modalBuscadorUniversal');
    if (modal) modal.style.display = 'flex';

    if (!cronogramaData || !cronogramaData.turnos || Object.keys(cronogramaData.turnos).length === 0) {
        try { await cargarTurnosSupabase(); } catch (e) {}
    }

    const inp = document.getElementById('inputBuscadorUniversal');
    if (inp) {
        inp.value = '';
        setTimeout(() => inp.focus(), 40);
    }
    filtrarBuscadorUniversal();
}

function cerrarBuscadorUniversal() {
    const modal = document.getElementById('modalBuscadorUniversal');
    if (modal) modal.style.display = 'none';
}

function obtenerTurnosAlumnoCronoLista(nombreAlumno) {
    if (!nombreAlumno || !cronogramaData || !cronogramaData.turnos) return [];
    const nomLow = nombreAlumno.trim().toLowerCase();
    const ordenDias = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    const res = [];
    ordenDias.forEach(dia => {
        (cronogramaData.horas || []).forEach(hora => {
            const key = `${dia}-${hora}`;
            const inscriptos = cronogramaData.turnos[key] || [];
            if (inscriptos.some(r => (r.nombre_alumno || '').trim().toLowerCase() === nomLow)) {
                res.push(`${dia.slice(0, 3)} ${hora}`);
            }
        });
    });
    return res;
}

function filtrarBuscadorUniversal() {
    const cont = document.getElementById('resultadosBuscadorUniversal');
    if (!cont) return;
    const q = (document.getElementById('inputBuscadorUniversal')?.value || '').trim().toLowerCase();
    const hoyISO = hoyLocalISO();
    const mesActualPrefix = hoyISO.slice(0, 7);

    const lista = (alumnosData || []).filter(a => {
        if (!q) return true;
        return (a.nombre && a.nombre.toLowerCase().includes(q)) ||
               (a.profesor_cargo && a.profesor_cargo.toLowerCase().includes(q)) ||
               (a.notas && a.notas.toLowerCase().includes(q));
    }).slice(0, 20);

    if (lista.length === 0) {
        cont.innerHTML = `<div style="text-align: center; color: var(--text-dim); padding: 24px;">No se encontraron clientes que coincidan con "${escHtmlEstado(q)}".</div>`;
        return;
    }

    cont.innerHTML = lista.map(a => {
        const esBonif = !!a.bonificado;
        const esPausado = !!(a.inactivo && a.inactivo_pausa_cuota);
        const estaPagado = !!a.pago_confirmado;
        const montoNum = parseFloat(a.monto) || 0;
        const deudaNum = parseFloat(a.deuda_acumulada) || 0;
        const puedeCobrar = !esBonif && !esPausado && !estaPagado;
        const turnos = obtenerTurnosAlumnoCronoLista(a.nombre);
        const presentesMes = (asistenciasCronoData || []).filter(ast => String(ast.alumno_id) === String(a.id) && String(ast.fecha || '').startsWith(mesActualPrefix)).length;
        const vinoHoy = (asistenciasCronoData || []).some(ast => String(ast.alumno_id) === String(a.id) && String(ast.fecha) === hoyISO);

        let badgePago = '';
        if (esBonif) {
            badgePago = `<span style="color: #c084fc; background: rgba(192,132,252,0.15); border: 1px solid rgba(192,132,252,0.45); padding: 2px 8px; border-radius: 6px; font-size: 0.75rem; font-weight: 700;">🎁 Bonificado</span>`;
        } else if (esPausado) {
            badgePago = `<span style="color: #38bdf8; background: rgba(56,189,248,0.15); border: 1px solid rgba(56,189,248,0.45); padding: 2px 8px; border-radius: 6px; font-size: 0.75rem; font-weight: 700;">⏸️ Cuota Pausada</span>`;
        } else if (estaPagado) {
            badgePago = `<span style="color: #000; background: var(--neon-green); padding: 2px 8px; border-radius: 6px; font-size: 0.75rem; font-weight: 800;">✔ Pagado ($${montoNum.toLocaleString('es-AR')})</span>`;
        } else {
            badgePago = `<span style="color: var(--danger-red); background: rgba(255,83,83,0.12); border: 1px solid var(--danger-red); padding: 2px 8px; border-radius: 6px; font-size: 0.75rem; font-weight: 700;">⏳ Debe ($${montoNum.toLocaleString('es-AR')})</span>`;
        }

        return `
          <div style="background: rgba(255,255,255,0.025); border: 1px solid var(--border-color); border-radius: 10px; padding: 12px 14px; display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap;">
            <div style="flex: 1; min-width: 240px;">
              <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                <strong style="font-size: 1.02rem; color: #fff;">${a.nombre}</strong>
                ${badgePago}
                ${deudaNum > 0 ? `<span style="color: #fbbf24; background: rgba(245,158,11,0.15); border: 1px solid rgba(245,158,11,0.45); padding: 2px 7px; border-radius: 6px; font-size: 0.72rem; font-weight: 800;">⚠️ Debe ant: $${deudaNum.toLocaleString('es-AR')}</span>` : ''}
                ${a.inactivo ? `<span style="color: #38bdf8; background: rgba(56,189,248,0.12); border: 1px solid rgba(56,189,248,0.4); padding: 2px 7px; border-radius: 6px; font-size: 0.72rem; font-weight: 700;">🌴 Inactivo</span>` : ''}
              </div>
              <div style="font-size: 0.8rem; color: var(--text-dim); margin-top: 6px; display: flex; flex-wrap: wrap; gap: 8px;">
                <span>👨‍🏫 Prof: <strong style="color:#fff;">${a.profesor_cargo || 'Sin asignar'}</strong></span>
                <span>· 📋 Plan: <strong>${a.dias_semana || 3}d/sem</strong></span>
                <span>· 📅 Mes: <strong style="color: var(--neon-green);">${presentesMes} asist.</strong></span>
              </div>
              <div style="font-size: 0.78rem; color: #94a3b8; margin-top: 4px;">
                ⏰ Turnos: ${turnos.length > 0 ? turnos.map(t => `<span style="background: rgba(255,255,255,0.06); padding: 1px 6px; border-radius: 4px; color: #e2e8f0; margin-right: 4px;">${t}</span>`).join('') : '<em style="color: var(--text-dim);">Sin turnos fijos en Cronograma</em>'}
              </div>
            </div>
            <div style="display: flex; gap: 6px; align-items: center; flex-wrap: wrap;">
              ${puedeCobrar ? `<button class="btn" style="padding: 6px 10px; font-size: 0.78rem; font-weight: 800; background: #22c55e; color: #000;" onclick="abrirModalCobroRapido('${a.id}')">💳 Cobrar</button>` : ''}
              <button class="btn" style="padding: 6px 10px; font-size: 0.78rem; font-weight: 700; ${vinoHoy ? 'background: rgba(149,255,83,0.18); color: var(--neon-green); border: 1px solid var(--neon-green);' : 'background: var(--neon-green); color: #000;'}" onclick="togglePresenteDesdeBuscadorUniversal('${a.id}')">
                ${vinoHoy ? '✔ Presente Hoy' : '+ Dar Presente Hoy'}
              </button>
              <button class="btn btn-outline" style="padding: 6px 10px; font-size: 0.78rem;" onclick="cerrarBuscadorUniversal(); abrirModalEditCliente('${a.id}')">📋 Ficha</button>
              <button class="btn btn-outline" style="padding: 6px 10px; font-size: 0.78rem;" onclick="cerrarBuscadorUniversal(); abrirHistorialPagosAlumno('${a.id}', '${encodeURIComponent(a.nombre)}')">📜 Pagos</button>
            </div>
          </div>
        `;
    }).join('');
}

async function togglePresenteDesdeBuscadorUniversal(alumnoId) {
    const hoyISO = hoyLocalISO();
    await toggleAsistenciaDesdeCronograma(alumnoId, hoyISO, 'Hoy');
    filtrarBuscadorUniversal();
}

function asegurarModalCobroRapido() {
    if (document.getElementById('modalCobroRapido')) return;
    const div = document.createElement('div');
    div.id = 'modalCobroRapido';
    div.className = 'modal-overlay';
    div.style.zIndex = '9600';
    div.onclick = (e) => {
        if (e.target === div) cerrarModalCobroRapido();
    };
    div.innerHTML = `
      <div class="modal-content" style="max-width: 440px; width: 95%;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border-color); padding-bottom: 10px;">
          <h3 style="margin: 0; display: flex; align-items: center; gap: 8px;">💳 Cobro Rápido</h3>
          <button type="button" class="btn btn-outline" style="padding: 4px 10px; font-size: 0.85rem;" onclick="cerrarModalCobroRapido()">✕</button>
        </div>
        <input type="hidden" id="cobroRapidoAlumnoId">
        <div id="cobroRapidoInfoAlumno" style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); border-radius: 8px; padding: 10px 12px;"></div>
        <div id="cobroRapidoBloqueDeuda" style="display: none; background: rgba(245, 158, 11, 0.12); border: 1px solid rgba(245, 158, 11, 0.35); border-radius: 8px; padding: 10px 12px; flex-direction: column; gap: 8px;"></div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
          <div style="display: flex; flex-direction: column; gap: 4px;">
            <label style="font-size: 0.78rem; color: var(--text-dim);">Fecha de cobro:</label>
            <input type="date" id="cobroRapidoFecha" style="width: 100%;">
          </div>
          <div style="display: flex; flex-direction: column; gap: 4px;">
            <label style="font-size: 0.78rem; color: var(--text-dim);">Monto a cobrar ($):</label>
            <input type="number" id="cobroRapidoMonto" style="width: 100%; font-weight: 700; color: var(--neon-green);" placeholder="Monto $">
          </div>
        </div>
        <div style="display: flex; flex-direction: column; gap: 4px;">
          <label style="font-size: 0.78rem; color: var(--text-dim);">¿Quién recibe el pago?</label>
          <select id="cobroRapidoCobrador" style="width: 100%;"></select>
        </div>
        <label id="cobroRapidoWrapSaldarDeuda" style="display: none; align-items: center; gap: 8px; font-size: 0.84rem; color: #fbbf24; cursor: pointer; user-select: none;">
          <input type="checkbox" id="cobroRapidoSaldarDeuda" checked style="width: auto; margin: 0;"> Saldar y limpiar deuda del mes anterior
        </label>
        <div style="display: flex; gap: 8px; margin-top: 4px;">
          <button type="button" class="btn btn-outline" style="flex: 1;" onclick="cerrarModalCobroRapido()">Cancelar</button>
          <button type="button" id="btnConfirmarCobroRapido" class="btn" style="flex: 1.4; font-weight: 800;" onclick="confirmarCobroRapido()">✔ Confirmar Cobro</button>
        </div>
      </div>
    `;
    document.body.appendChild(div);
}

function abrirModalCobroRapido(id) {
    const cliente = (alumnosData || []).find(a => String(a.id) === String(id));
    if (!cliente) return;

    asegurarModalCobroRapido();

    const montoNum = parseFloat(cliente.monto) || 0;
    const deudaNum = parseFloat(cliente.deuda_acumulada) || 0;
    const tieneDeuda = deudaNum > 0;
    const totalConDeuda = montoNum + deudaNum;

    document.getElementById('cobroRapidoAlumnoId').value = cliente.id;
    document.getElementById('cobroRapidoFecha').value = hoyLocalISO();
    document.getElementById('cobroRapidoMonto').value = tieneDeuda ? totalConDeuda : montoNum;

    const infoEl = document.getElementById('cobroRapidoInfoAlumno');
    if (infoEl) {
        infoEl.innerHTML = `
          <div style="font-size: 1rem; font-weight: 800; color: #fff;">${escHtmlEstado(cliente.nombre)}</div>
          <div style="font-size: 0.8rem; color: var(--text-dim); margin-top: 3px;">
            Plan: <strong>${cliente.dias_semana || 3} días/sem</strong> · Cuota mensual: <strong style="color: var(--neon-green);">$${montoNum.toLocaleString('es-AR')}</strong>
            ${cliente.profesor_cargo ? ` · Prof: <strong>${escHtmlEstado(cliente.profesor_cargo)}</strong>` : ''}
          </div>
        `;
    }

    const bloqueDeuda = document.getElementById('cobroRapidoBloqueDeuda');
    const wrapSaldar = document.getElementById('cobroRapidoWrapSaldarDeuda');
    const chkSaldar = document.getElementById('cobroRapidoSaldarDeuda');
    if (bloqueDeuda && wrapSaldar && chkSaldar) {
        if (tieneDeuda) {
            bloqueDeuda.style.display = 'flex';
            wrapSaldar.style.display = 'flex';
            chkSaldar.checked = true;
            bloqueDeuda.innerHTML = `
              <div style="font-size: 0.82rem; color: #fbbf24;">
                ⚠️ <strong>Arrastra deuda anterior: $${deudaNum.toLocaleString('es-AR')}</strong>
                ${cliente.deuda_motivo ? `<span style="color: #e2e8f0;"> (${escHtmlEstado(cliente.deuda_motivo)})</span>` : ''}
              </div>
              <div style="display: flex; gap: 6px; flex-wrap: wrap;">
                <button type="button" class="btn btn-outline" style="padding: 4px 10px; font-size: 0.76rem; border-color: #f59e0b; color: #fbbf24; flex: 1;" onclick="seleccionarMontoCobroRapido(${totalConDeuda}, true)">Cobrar Todo ($${totalConDeuda.toLocaleString('es-AR')})</button>
                <button type="button" class="btn btn-outline" style="padding: 4px 10px; font-size: 0.76rem; border-color: rgba(255,255,255,0.2); color: var(--text-dim); flex: 1;" onclick="seleccionarMontoCobroRapido(${montoNum}, false)">Solo Cuota ($${montoNum.toLocaleString('es-AR')})</button>
              </div>
            `;
        } else {
            bloqueDeuda.style.display = 'none';
            wrapSaldar.style.display = 'none';
            chkSaldar.checked = false;
        }
    }

    const selCobrador = document.getElementById('cobroRapidoCobrador');
    if (selCobrador) {
        const cobradores = (staffData || []).filter(s => ['nacho','ignacio','zago','lea','leandro','villiani','ernesto','gomez','mariano','elias'].some(kw => String(s.nombre).toLowerCase().includes(kw)));
        selCobrador.innerHTML = `<option value="" disabled selected>¿Quién recibe?...</option>` +
            cobradores.map(s => `<option value="${s.nombre}">Recibe: ${s.nombre.split(' ')[0]}</option>`).join('');
    }

    document.getElementById('modalCobroRapido').style.display = 'flex';
}

function seleccionarMontoCobroRapido(monto, saldarDeuda) {
    const inp = document.getElementById('cobroRapidoMonto');
    if (inp) inp.value = monto;
    const chk = document.getElementById('cobroRapidoSaldarDeuda');
    if (chk) chk.checked = !!saldarDeuda;
}

function cerrarModalCobroRapido() {
    const modal = document.getElementById('modalCobroRapido');
    if (modal) modal.style.display = 'none';
}

async function confirmarCobroRapido() {
    const id = document.getElementById('cobroRapidoAlumnoId')?.value;
    if (!id) return;

    const fecha = document.getElementById('cobroRapidoFecha')?.value;
    const monto = parseFloat(document.getElementById('cobroRapidoMonto')?.value) || 0;
    const cobrador = document.getElementById('cobroRapidoCobrador')?.value;
    const saldarDeuda = !!document.getElementById('cobroRapidoSaldarDeuda')?.checked;
    const btn = document.getElementById('btnConfirmarCobroRapido');

    if (btn) {
        btn.disabled = true;
        btn.innerText = 'Guardando...';
    }

    const ok = await actualizarPago(id, true, { monto, cobrador, fecha, saldarDeuda });

    if (btn) {
        btn.disabled = false;
        btn.innerText = '✔ Confirmar Cobro';
    }

    if (!ok) return;

    const cliente = (alumnosData || []).find(a => String(a.id) === String(id));
    cerrarModalCobroRapido();

    if (typeof mostrarToast === 'function') {
        mostrarToast(`💳 Cobro de $${monto.toLocaleString('es-AR')} registrado para ${cliente ? cliente.nombre : 'el alumno'}`);
    }

    const modalBusc = document.getElementById('modalBuscadorUniversal');
    if (modalBusc && modalBusc.style.display === 'flex') {
        filtrarBuscadorUniversal();
    }
    if (typeof renderizarCronogramaDinamico === 'function' && cronogramaData && cronogramaData.turnos) {
        renderizarCronogramaDinamico();
    }
}

document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        const modal = document.getElementById('modalBuscadorUniversal');
        if (modal && modal.style.display === 'flex') {
            cerrarBuscadorUniversal();
        } else {
            abrirBuscadorUniversal();
        }
    } else if (e.key === 'Escape') {
        const modalCobro = document.getElementById('modalCobroRapido');
        if (modalCobro && modalCobro.style.display === 'flex') {
            cerrarModalCobroRapido();
            return;
        }
        const modal = document.getElementById('modalBuscadorUniversal');
        if (modal && modal.style.display === 'flex') {
            cerrarBuscadorUniversal();
        }
    }
});

// ==========================================
// PUNTO 10: BACKUP COMPLETO EN EXCEL (MULTI-HOJA)
// ==========================================
async function descargarBackupCompletoExcel() {
    if (!window.esSuperAdminGlobal) {
        alert('Acceso restringido: solo disponible para Ignacio y Leandro.');
        return;
    }
    try {
        if (!cronogramaData || !cronogramaData.turnos || Object.keys(cronogramaData.turnos).length === 0) {
            try { await cargarTurnosSupabase(); } catch (e) {}
        }
        if (!Array.isArray(planesData) || planesData.length === 0) {
            try {
                const { data: pl } = await _supabase.from('planes').select('*').order('id', { ascending: false });
                if (pl) planesData = pl;
            } catch (e) {}
        }
        if (!Array.isArray(liquidacionesData) || liquidacionesData.length === 0) {
            try {
                const { data: lq } = await _supabase.from('liquidaciones').select('*').order('fecha', { ascending: false });
                if (lq) liquidacionesData = lq;
            } catch (e) {}
        }

        const escXml = (v) => String(v == null ? '' : v)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&apos;');

        const crearHojaXml = (nombreHoja, columnas, filas) => {
            const headerCells = columnas.map(c => `<Cell ss:StyleID="sHeader"><Data ss:Type="String">${escXml(c)}</Data></Cell>`).join('');
            const rowsXml = filas.map(fila => {
                const cells = fila.map(val => {
                    if (typeof val === 'number' && !isNaN(val)) {
                        return `<Cell><Data ss:Type="Number">${val}</Data></Cell>`;
                    }
                    return `<Cell><Data ss:Type="String">${escXml(val)}</Data></Cell>`;
                }).join('');
                return `<Row>${cells}</Row>`;
            }).join('\n');

            return `
              <Worksheet ss:Name="${escXml(nombreHoja)}">
                <Table>
                  <Row>${headerCells}</Row>
                  ${rowsXml}
                </Table>
              </Worksheet>
            `;
        };

        // 1. Hoja Clientes
        const filasClientes = (alumnosData || []).map(a => [
            a.nombre || '',
            parseInt(a.dias_semana, 10) || 3,
            parseFloat(a.monto) || 0,
            a.bonificado ? 'Bonificado' : (a.inactivo && a.inactivo_pausa_cuota ? 'Cuota Pausada' : (a.pago_confirmado ? 'Pagado' : 'Pendiente')),
            a.fecha_pago || '',
            a.ultimo_cobrador || '',
            a.profesor_cargo || '',
            a.inactivo ? `Inactivo (${a.inactivo_motivo || 'Temporal'})` : 'Activo',
            a.inactivo_desde || '',
            a.bonificado ? (a.bonificado_motivo || 'Sí') : 'No',
            a.notas || ''
        ]);

        // 2. Hoja Libro Diario
        const filasCaja = (cajaData || []).map(c => [
            c.fecha || '',
            c.tipo || '',
            c.categoria || '',
            c.detalle || c.descripcion || '',
            c.cobrador || '',
            parseFloat(c.monto) || 0
        ]);

        // 3. Hoja Cronograma Semanal
        const filasCrono = [];
        const ordenDias = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
        ordenDias.forEach(dia => {
            (cronogramaData.horas || []).forEach(hora => {
                const key = `${dia}-${hora}`;
                const inscriptos = (cronogramaData.turnos && cronogramaData.turnos[key]) ? cronogramaData.turnos[key] : [];
                inscriptos.forEach(ins => {
                    const al = obtenerAlumnoPorNombre(ins.nombre_alumno);
                    filasCrono.push([
                        dia,
                        hora,
                        ins.nombre_alumno || '',
                        al?.profesor_cargo || '',
                        al?.inactivo ? 'Inactivo temporal' : 'Activo'
                    ]);
                });
            });
        });

        // 4. Hoja Planes de Renovación
        const filasPlanes = (planesData || []).map(p => [
            p.profesor || '',
            p.semana || '',
            p.alumno || '',
            parseInt(p.dias_semana, 10) || 3,
            p.estado || 'Sin hacer',
            p.detalles || ''
        ]);

        // 5. Hoja Staff y Liquidaciones
        const filasStaff = (liquidacionesData || []).map(l => [
            l.fecha || '',
            l.staff_nombre || '',
            l.detalle || '',
            l.pagador || '',
            parseFloat(l.monto || l.total_a_pagar) || 0
        ]);

        const xmlWorkbook = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:o="urn:schemas-microsoft-com:office:office"
 xmlns:x="urn:schemas-microsoft-com:office:excel"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
  <Styles>
    <Style ss:ID="Default" ss:Name="Normal">
      <Font ss:FontName="Calibri" ss:Size="11"/>
    </Style>
    <Style ss:ID="sHeader">
      <Font ss:FontName="Calibri" ss:Size="11" ss:Bold="1" ss:Color="#FFFFFF"/>
      <Interior ss:Color="#1F2937" ss:Pattern="Solid"/>
    </Style>
  </Styles>
  ${crearHojaXml('Clientes', ['Nombre', 'Dias x Semana', 'Cuota Mensual ($)', 'Estado Cuota', 'Fecha Ultimo Pago', 'Cobrador', 'Profesor a Cargo', 'Estado Actividad', 'Inactivo Desde', 'Bonificado', 'Notas'], filasClientes)}
  ${crearHojaXml('Libro Diario', ['Fecha', 'Tipo', 'Categoria', 'Detalle / Concepto', 'Operador / Cobrador', 'Monto ($)'], filasCaja)}
  ${crearHojaXml('Cronograma', ['Dia', 'Hora', 'Alumno', 'Profesor a Cargo', 'Estado'], filasCrono)}
  ${crearHojaXml('Planes Renovacion', ['Profesor', 'Fecha / Semana', 'Alumno', 'Dias x Semana', 'Estado', 'Detalles'], filasPlanes)}
  ${crearHojaXml('Liquidaciones Staff', ['Fecha', 'Integrante Staff', 'Detalle', 'Pagador', 'Monto ($)'], filasStaff)}
</Workbook>`;

        const blob = new Blob([xmlWorkbook], { type: 'application/vnd.ms-excel;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        const hoy = hoyLocalISO();
        a.href = url;
        a.download = `Backup_Completo_FTG_${hoy}.xls`;
        a.click();
        URL.revokeObjectURL(url);
        alert('Backup completo descargado con éxito (5 pestañas incluidas).');
    } catch (err) {
        console.error('Error generando backup completo:', err);
        alert('Error al generar el backup: ' + err.message);
    }
}
