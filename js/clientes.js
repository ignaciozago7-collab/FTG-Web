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
          return '<li class="empty-state"><span class="es-icon">🔍</span>No hay alumnos para mostrar con los filtros actuales.</li>';
        }

        const hoyMs = new Date(hoy + 'T12:00:00').getTime();
        const mesActualFmt = (document.getElementById('fechaAsistencia')?.value || hoy).slice(0, 7);
        const presentesMesMap = new Map();
        if (Array.isArray(asistenciasMesData)) {
          for (let i = 0; i < asistenciasMesData.length; i++) {
            const ast = asistenciasMesData[i];
            if (String(ast.fecha).startsWith(mesActualFmt)) {
              const k = String(ast.alumno_id);
              presentesMesMap.set(k, (presentesMesMap.get(k) || 0) + 1);
            }
          }
        }
  
        return items.map(a => {
          const estaPagado = a.pago_confirmado;
          const fechaFormateada = a.fecha_pago ? new Date(a.fecha_pago + 'T12:00:00').toLocaleDateString('es-AR') : 'Sin fecha';
          const fechaInput = a.fecha_pago || hoy;
          const montoNum = parseFloat(a.monto) || 0;
          const tieneNotas = a.notas && String(a.notas).trim() !== '';
          const tieneProfe = a.profesor_cargo && String(a.profesor_cargo).trim() !== '';
          const diasInactivo = (a.inactivo && a.inactivo_desde)
            ? Math.max(0, Math.floor((hoyMs - new Date(a.inactivo_desde + 'T12:00:00').getTime()) / 86400000))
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

          const cantPresentesMes = presentesMesMap.get(String(a.id)) || 0;

          return `
            <li class="alumno-card" style="border-left: 3px solid ${colorBorde};">
              <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; width: 100%;">
                
                <div class="info-cliente" style="flex: 1; min-width: 240px;">
                  <div style="display: flex; align-items: center; flex-wrap: wrap; gap: 8px;">
                    <strong class="alumno-nombre" onclick="abrirModalEditCliente('${a.id}')" title="Ver o editar ficha del cliente">${a.nombre}</strong> 
                    ${tagEstado}
                    <span class="alumno-monto" style="${esBonif ? 'color: #c084fc;' : (estaPagado ? 'color: var(--neon-green);' : '')}">
                      ${esBonif ? 'Bonificado' : `$${montoNum.toLocaleString('es-AR')}`}
                    </span>
                    ${tieneDeuda ? `<span onclick="abrirModalTrasladarDeuda('${a.id}')" style="cursor: pointer; color: #f59e0b; background: rgba(245, 158, 11, 0.15); border: 1px solid rgba(245, 158, 11, 0.5); font-size: 0.74rem; font-weight: 800; padding: 2px 8px; border-radius: 6px;" title="Arrastra deuda de mes anterior: $${deudaNum.toLocaleString('es-AR')}${a.deuda_motivo ? ' · Motivo: ' + escHtmlEstado(a.deuda_motivo) : ''}">⚠️ Debe mes ant: $${deudaNum.toLocaleString('es-AR')}</span>` : ''}
                    ${a.inactivo ? `<span onclick="abrirModalEditCliente('${a.id}')" style="cursor: pointer; color: #38bdf8; background: rgba(56, 189, 248, 0.12); border: 1px solid rgba(56, 189, 248, 0.4); font-size: 0.73rem; font-weight: 700; padding: 2px 8px; border-radius: 6px;" title="${a.inactivo_motivo ? escHtmlEstado(a.inactivo_motivo) : 'Inactivo temporal'} — clic para abrir la ficha">🌴 Inactivo${diasInactivo !== null ? ` hace ${diasInactivo} d` : ''}</span>` : ''}
                  </div>
                  
                  <div class="alumno-meta">
                    <span class="alumno-pill" onclick="abrirModalEditCliente('${a.id}')" style="cursor: pointer;" title="Plan semanal y asistencias del mes">
                      ${a.dias_semana || 3} d/sem · <strong style="color: ${cantPresentesMes > 0 ? 'var(--neon-green)' : 'var(--text-dim)'};">📅 ${cantPresentesMes} pres.</strong>
                    </span>
                    <span class="alumno-pill" onclick="abrirModalEditCliente('${a.id}')" style="cursor: pointer;" title="Clic para cambiar profesor">
                      👨‍🏫 ${tieneProfe ? `<strong>${a.profesor_cargo}</strong>` : 'Sin profe'}
                    </span>
                    ${estaPagado && !esExento ? `
                      <span class="alumno-pill">
                        📅 Pagó: <strong style="color: var(--neon-green);">${fechaFormateada}</strong> · 👤 ${a.ultimo_cobrador || 'No esp.'}
                      </span>
                    ` : ''}
                    ${tieneDeuda && a.deuda_motivo ? `
                      <span onclick="abrirModalTrasladarDeuda('${a.id}')" style="cursor: pointer; background: rgba(245, 158, 11, 0.1); border: 1px solid rgba(245, 158, 11, 0.3); color: #f59e0b; padding: 2px 8px; border-radius: 6px;" title="Clic para ver o editar motivo de la deuda">
                        ⏳ ${escHtmlEstado(a.deuda_motivo)}
                      </span>
                    ` : ''}
                    ${a.inactivo ? `
                      <span onclick="abrirModalEditCliente('${a.id}')" style="cursor: pointer; background: rgba(56, 189, 248, 0.1); border: 1px solid rgba(56, 189, 248, 0.35); color: #38bdf8; padding: 2px 8px; border-radius: 6px;" title="Clic para ver o editar estado de inactividad">
                        🌴 ${a.inactivo_motivo ? escHtmlEstado(a.inactivo_motivo) : 'Inactivo'}${fechaInactivoStr ? ` · Desde ${fechaInactivoStr}` : ''}
                      </span>
                    ` : ''}
                    ${tieneNotas ? `
                      <span onclick="abrirModalEditCliente('${a.id}')" style="cursor: pointer; background: rgba(245, 158, 11, 0.12); border: 1px solid rgba(245, 158, 11, 0.35); color: #f59e0b; padding: 2px 8px; border-radius: 6px;" title="Clic para editar nota">
                        📝 ${a.notas}
                      </span>
                    ` : ''}
                    ${esBonif && a.bonificado_motivo ? `
                      <span onclick="abrirModalEditCliente('${a.id}')" style="cursor: pointer; background: rgba(192, 132, 252, 0.12); border: 1px solid rgba(192, 132, 252, 0.35); color: #c084fc; padding: 2px 8px; border-radius: 6px;" title="Motivo de bonificación">
                        🎁 ${escHtmlEstado(a.bonificado_motivo)}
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

    let _ultimaCargaAsistencias = { rango: '', ts: 0 };

    async function cargarAsistencias(forzar = true) {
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

      const rangoActual = `${fechaInicio}_${fechaFin}`;
      const cacheValido = !forzar && _ultimaCargaAsistencias.rango === rangoActual && (Date.now() - _ultimaCargaAsistencias.ts < 30000) && Array.isArray(asistenciasMesData);

      if (!cacheValido) {
        // Consulta con paginación automática para nunca quedar limitado por el tope de 1000 filas de Supabase
        const data = await traerAsistenciasPaginadas(fechaInicio, fechaFin);
        asistenciasMesData = data || [];
        _ultimaCargaAsistencias = { rango: rangoActual, ts: Date.now() };
      }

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
      cargarAsistencias(false);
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

