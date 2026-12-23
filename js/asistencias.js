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
        const cantPorProf = new Map();
        for (let i = 0; i < alumnosData.length; i++) {
          const p = alumnosData[i].profesor_cargo;
          if (p) cantPorProf.set(p, (cantPorProf.get(p) || 0) + 1);
        }
        const profesFiltrados = staffData.filter(s => s.rol === 'profesor' && !s.nombre.toLowerCase().includes('eugenio'));
        profesFiltrados.forEach(prof => {
          const cant = cantPorProf.get(prof.nombre) || 0;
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

      // Pre-indexar asistencias en O(M) para evitar filtros O(N*M) por cada alumno
      const presentesMesMap = new Map();
      const presentesHoySet = new Set();
      const fechaSelStr = String(fechaSel);
      if (Array.isArray(asistenciasMesData)) {
        for (let i = 0; i < asistenciasMesData.length; i++) {
          const ast = asistenciasMesData[i];
          const k = String(ast.alumno_id);
          presentesMesMap.set(k, (presentesMesMap.get(k) || 0) + 1);
          if (String(ast.fecha) === fechaSelStr) {
            presentesHoySet.add(k);
          }
        }
      }
      const staffNombres = (staffData || []).map(s => s.nombre);

      let horaGrupoActual = null;
      const filasArr = [];

      for (let idx = 0; idx < listaParaRender.length; idx++) {
        const a = listaParaRender[idx];
        const diasSemana = a.dias_semana || 3;
        const idAlumnoStr = String(a.id);
        const profActual = a.profesor_cargo || '';
        const horariosHoy = a._horariosHoy || [];
        const estAviso = a._estadoAvisoHoy || { tieneAusencia: false, horasAusencia: [], tieneCambio: false, horasCambio: [], horariosHabituales: [] };

        if (esModoCrono) {
          const horaPpal = horariosHoy[0] || 'Sin horario';
          if (horaPpal !== horaGrupoActual) {
            horaGrupoActual = horaPpal;
            let totalDelTurno = 0;
            let presDelTurno = 0;
            for (let j = idx; j < listaParaRender.length; j++) {
              const al = listaParaRender[j];
              const hAl = (al._horariosHoy && al._horariosHoy[0]) || 'Sin horario';
              if (hAl !== horaPpal) break;
              totalDelTurno++;
              if (presentesHoySet.has(String(al.id))) presDelTurno++;
            }
            const etiquetaTurno = horaPpal === 'Feriado' ? '🎉 Horario Especial / Feriado' : `🕒 Turno ${horaPpal} hs`;
            filasArr.push(`
              <tr style="background: rgba(149, 255, 83, 0.06); border-top: 1px solid rgba(149, 255, 83, 0.22); border-bottom: 1px solid rgba(149, 255, 83, 0.14);">
                <td colspan="7" style="padding: 7px 14px; font-weight: 800; color: var(--neon-green); font-size: 0.84rem; letter-spacing: 0.4px;">
                  <div style="display: flex; justify-content: space-between; align-items: center;">
                    <span>${etiquetaTurno}</span>
                    <span style="font-size: 0.76rem; color: var(--text-dim); font-weight: 600;">${presDelTurno} de ${totalDelTurno} presentes</span>
                  </div>
                </td>
              </tr>
            `);
          }
        }

        const presentesCantidad = presentesMesMap.get(idAlumnoStr) || 0;
        const yaVinoHoy = presentesHoySet.has(idAlumnoStr);

        let opcionesProfesores = '';
        for (let sIdx = 0; sIdx < staffNombres.length; sIdx++) {
          const sn = staffNombres[sIdx];
          opcionesProfesores += `<option value="${sn}"${sn === profActual ? ' selected' : ''}>${sn}</option>`;
        }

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

        filasArr.push(`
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
        `);
      }

      tbody.innerHTML = filasArr.join('');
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

