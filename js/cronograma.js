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

