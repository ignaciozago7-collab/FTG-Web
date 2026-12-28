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

// Histórico verificado mes a mes (Ago 2024 - Ago 2026) a partir de los listados reales
const HISTORICO_MATRICULA_FTG = {
    '2024-08': { activos: 103, altas: null, bajas: null },
    '2024-09': { activos: 120, altas: 33, bajas: 16 },
    '2024-10': { activos: 120, altas: 13, bajas: 13 },
    '2024-11': { activos: 118, altas: 19, bajas: 21 },
    '2024-12': { activos: 112, altas: 17, bajas: 23 },
    '2025-01': { activos: 91,  altas: 12, bajas: 33 },
    '2025-02': { activos: 108, altas: 33, bajas: 16 },
    '2025-03': { activos: 113, altas: 23, bajas: 18 },
    '2025-04': { activos: 117, altas: 26, bajas: 22 },
    '2025-05': { activos: 123, altas: 22, bajas: 16 },
    '2025-06': { activos: 128, altas: 16, bajas: 11 },
    '2025-07': { activos: 120, altas: 11, bajas: 19 },
    '2025-08': { activos: 124, altas: 17, bajas: 13 },
    '2025-09': { activos: 132, altas: 22, bajas: 14 },
    '2025-10': { activos: 131, altas: 13, bajas: 14 },
    '2025-11': { activos: 124, altas: 12, bajas: 19 },
    '2025-12': { activos: 109, altas: 4,  bajas: 19 },
    '2026-01': { activos: 98,  altas: 14, bajas: 25 },
    '2026-02': { activos: 100, altas: 14, bajas: 12 },
    '2026-03': { activos: 103, altas: 19, bajas: 16 },
    '2026-04': { activos: 107, altas: 16, bajas: 12 },
    '2026-05': { activos: 112, altas: 12, bajas: 7 },
    '2026-06': { activos: 105, altas: 12, bajas: 19 },
    '2026-07': { activos: 112, altas: 17, bajas: 10 },
    '2026-08': { activos: 111, altas: 13, bajas: 14 }
};

function actualizarRangoMatricula() {
    const val = document.getElementById('cierreMesFiltro')?.value;
    let anio = new Date().getFullYear();
    let mes = new Date().getMonth() + 1;
    if (val && val.includes('-')) {
        const p = val.split('-');
        anio = parseInt(p[0], 10) || anio;
        mes = parseInt(p[1], 10) || mes;
    }
    renderizarGraficoMatricula6Meses(anio, mes);
}

async function renderizarGraficoMatricula6Meses(anioBase, mesBase) {
    const canvas = document.getElementById('graficoEvolucionMatricula');
    const resumenDiv = document.getElementById('resumenMatricula6Meses');
    if (!canvas || typeof Chart === 'undefined') return;

    const rangoSel = document.getElementById('filtroRangoMatricula')?.value || '6';
    const nombresMesesCorto = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    const meses = [];

    let totalMeses = 6;
    if (rangoSel === '12') totalMeses = 12;
    else if (rangoSel === 'all') {
        totalMeses = ((anioBase - 2024) * 12) + (mesBase - 8) + 1;
        if (totalMeses < 6) totalMeses = 6;
    }

    for (let i = totalMeses - 1; i >= 0; i--) {
        const d = new Date(anioBase, mesBase - 1 - i, 1, 12, 0, 0);
        const y = d.getFullYear();
        const m = d.getMonth() + 1;
        const clave = `${y}-${String(m).padStart(2, '0')}`;
        if (rangoSel === 'all' && clave < '2024-08') continue;
        const ultDia = new Date(y, m, 0).getDate();
        meses.push({
            clave,
            etiqueta: `${nombresMesesCorto[m - 1]} ${String(y).slice(2)}`,
            inicio: `${clave}-01`,
            fin: `${clave}-${String(ultDia).padStart(2, '0')}`,
            activos: 0,
            altas: 0,
            bajas: 0
        });
    }

    const necesitaBase = meses.some(m => !HISTORICO_MATRICULA_FTG[m.clave]);
    let todosAlumnos = alumnosData || [];
    let historialEstados = [];

    if (necesitaBase) {
        try {
            const [resAl, resHist] = await Promise.all([
                _supabase.from('alumnos').select('id, created_at, fecha_alta, fecha_ingreso, activo'),
                _supabase.from('alumno_estado_historial').select('alumno_id, tipo, pausa_cuota, fecha_desde, fecha_hasta').in('tipo', ['baja', 'inactivo'])
            ]);
            if (!resAl.error && Array.isArray(resAl.data) && resAl.data.length > 0) {
                todosAlumnos = resAl.data;
            }
            if (!resHist.error && Array.isArray(resHist.data)) {
                historialEstados = resHist.data;
            }
        } catch (e) {
            console.warn('Error cargando historial de matrícula:', e);
        }
    }

    const histPorAlumno = {};
    historialEstados.forEach(h => {
        if (!h || !h.alumno_id) return;
        const k = String(h.alumno_id);
        if (!histPorAlumno[k]) histPorAlumno[k] = [];
        histPorAlumno[k].push(h);
    });

    meses.forEach(mes => {
        const histFijo = HISTORICO_MATRICULA_FTG[mes.clave];
        if (histFijo) {
            mes.activos = histFijo.activos;
            mes.altas = histFijo.altas;
            mes.bajas = histFijo.bajas;
            return;
        }

        let activosMes = 0;
        let altasMes = 0;

        todosAlumnos.forEach(a => {
            const rawAlta = a.created_at || a.fecha_alta || a.fecha_ingreso || null;
            const fechaAlta = rawAlta ? String(rawAlta).slice(0, 10) : null;

            if (fechaAlta && fechaAlta >= mes.inicio && fechaAlta <= mes.fin) {
                altasMes++;
            }

            if (fechaAlta && fechaAlta > mes.fin) return;

            const hist = histPorAlumno[String(a.id)] || [];
            const bajasAl = hist.filter(h => h.tipo === 'baja');

            const dadoDeBajaAlCierre = bajasAl.some(b => {
                const fd = b.fecha_desde ? String(b.fecha_desde).slice(0, 10) : null;
                const fh = b.fecha_hasta ? String(b.fecha_hasta).slice(0, 10) : null;
                return fd && fd <= mes.fin && (!fh || fh > mes.fin);
            });
            const enBajaTemporalAlCierre = hist.some(h => {
                if (h.tipo !== 'inactivo' || !h.pausa_cuota) return false;
                const fd = h.fecha_desde ? String(h.fecha_desde).slice(0, 10) : null;
                const fh = h.fecha_hasta ? String(h.fecha_hasta).slice(0, 10) : null;
                return fd && fd <= mes.fin && (!fh || fh > mes.fin);
            });
            if (dadoDeBajaAlCierre || enBajaTemporalAlCierre) return;

            if (a.activo === false && bajasAl.length === 0) return;

            activosMes++;
        });

        let bajasDefMes = 0;
        let bajasTempMes = 0;
        let reincMes = 0;
        historialEstados.forEach(h => {
            const fd = h.fecha_desde ? String(h.fecha_desde).slice(0, 10) : '';
            const fh = h.fecha_hasta ? String(h.fecha_hasta).slice(0, 10) : '';
            if (fd >= mes.inicio && fd <= mes.fin) {
                if (h.tipo === 'baja') bajasDefMes++;
                else if (h.tipo === 'inactivo' && h.pausa_cuota) bajasTempMes++;
            }
            if (h.tipo === 'inactivo' && h.pausa_cuota && fh >= mes.inicio && fh <= mes.fin) {
                reincMes++;
            }
        });
        const bajasMes = bajasDefMes + bajasTempMes;

        mes.activos = activosMes;
        mes.bajasDef = bajasDefMes;
        mes.bajasTemp = bajasTempMes;
        mes.reinc = reincMes;
        // Septiembre 2026 fue la carga inicial masiva de alumnos a Supabase: su created_at incluye alumnos previos de agosto 2026.
        // Estimamos las altas reales de ese mes en base a la diferencia contra agosto 2026 + bajas registradas.
        if (mes.clave === '2026-09' && HISTORICO_MATRICULA_FTG['2026-08']) {
            const prevAct = HISTORICO_MATRICULA_FTG['2026-08'].activos;
            mes.altas = Math.max(0, (activosMes - prevAct) + bajasMes);
        } else {
            mes.altas = altasMes + reincMes;
        }
        mes.bajas = bajasMes;
    });

    if (resumenDiv) {
        const resumenMostrar = meses.slice(-6);
        resumenDiv.innerHTML = resumenMostrar.map((b, idx) => {
            const esUltimo = idx === resumenMostrar.length - 1;
            const movStr = (b.altas === null || b.bajas === null)
                ? `<span style="color: var(--text-dim);">Inicio registro</span>`
                : `<span style="color: #10b981;">+${b.altas}</span><span style="color: var(--text-dim);">·</span><span style="color: #ef4444;">-${b.bajas}</span>`;
            const tempTag = (b.bajasTemp && b.bajasTemp > 0)
                ? `<div style="font-size: 0.65rem; color: #fbbf24; margin-top: 2px; font-weight: 600;">⏸️ ${b.bajasTemp} temp.</div>`
                : '';
            return `
              <div style="background: ${esUltimo ? 'rgba(149, 255, 83, 0.08)' : 'rgba(255,255,255,0.03)'}; border: 1px solid ${esUltimo ? 'rgba(149, 255, 83, 0.35)' : 'var(--border-color)'}; border-radius: 8px; padding: 8px 10px; text-align: center;">
                <div style="font-size: 0.75rem; color: var(--text-dim); font-weight: 700;">${b.etiqueta}</div>
                <div style="font-size: 1.15rem; font-weight: 800; color: #fff; margin: 2px 0;">👥 ${b.activos}</div>
                <div style="font-size: 0.72rem; display: flex; justify-content: center; gap: 6px; font-weight: 700;">
                  ${movStr}
                </div>
                ${tempTag}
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
                    backgroundColor: 'rgba(59, 130, 246, 0.78)',
                    borderColor: '#60a5fa',
                    borderWidth: 1,
                    borderRadius: 5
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
                            if (m.altas === null || m.bajas === null) {
                                return ['📌 Mes inicial del registro histórico'];
                            }
                            const neto = m.altas - m.bajas;
                            const signo = neto > 0 ? '+' : '';
                            const detalleAltas = (m.reinc && m.reinc > 0) ? ` (incl. ${m.reinc} reinc.)` : '';
                            const detalleBajas = (m.bajasTemp && m.bajasTemp > 0) ? ` (${m.bajasDef || 0} def. + ${m.bajasTemp} temp.)` : '';
                            return [
                                `🟢 Altas del mes: +${m.altas}${detalleAltas}`,
                                `🔴 Bajas / Temp.: -${m.bajas}${detalleBajas}`,
                                `📊 Variación neta: ${signo}${neto}`
                            ];
                        }
                    }
                }
            },
            scales: {
                y: { beginAtZero: true, ticks: { color: '#ccc', precision: 0 }, grid: { color: 'rgba(255,255,255,0.08)' } },
                x: { ticks: { color: '#ccc', maxRotation: 45, autoSkip: true }, grid: { display: false } }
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
