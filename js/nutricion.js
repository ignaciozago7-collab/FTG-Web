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
