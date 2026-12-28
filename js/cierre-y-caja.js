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

        // EVOLUCIÓN DE LA MATRÍCULA (Altas vs Bajas del Mes, incluyendo bajas temporales sin cuota)
        let altasMes = 0;
        if (alumnosData && alumnosData.length) {
          altasMes = alumnosData.filter(a => {
            const f = a.created_at || a.fecha_alta || a.fecha_ingreso;
            return f && String(f).startsWith(periodo);
          }).length;
        }

        let bajasDefinitivas = 0;
        let bajasTemporales = 0;
        let reincTemporales = 0;
        try {
          const [resBajasMes, resReincMes] = await Promise.all([
            _supabase
              .from('alumno_estado_historial')
              .select('id, tipo, pausa_cuota, fecha_desde')
              .gte('fecha_desde', fechaInicio)
              .lte('fecha_desde', fechaFin)
              .in('tipo', ['baja', 'inactivo']),
            _supabase
              .from('alumno_estado_historial')
              .select('id, fecha_hasta')
              .eq('tipo', 'inactivo')
              .eq('pausa_cuota', true)
              .gte('fecha_hasta', fechaInicio)
              .lte('fecha_hasta', fechaFin)
          ]);
          if (resBajasMes.data) {
            resBajasMes.data.forEach(h => {
              if (h.tipo === 'baja') bajasDefinitivas++;
              else if (h.tipo === 'inactivo' && h.pausa_cuota) bajasTemporales++;
            });
          }
          if (resReincMes.data) {
            reincTemporales = resReincMes.data.length;
          }
        } catch(e) {
          console.warn('Error obteniendo bajas para cierre:', e);
        }

        const altasTotales = altasMes + reincTemporales;
        const bajasMes = bajasDefinitivas + bajasTemporales;
        const balanceNeto = altasTotales - bajasMes;

        const elAltas = document.getElementById('cierreAltasMes');
        if (elAltas) {
          elAltas.innerHTML = reincTemporales > 0
            ? `+${altasTotales}<div style="font-size: 0.72rem; color: var(--text-dim); margin-top: 2px; font-weight: 600;">${altasMes} nuevas · ${reincTemporales} reinc.</div>`
            : `+${altasMes}`;
        }

        const elBajas = document.getElementById('cierreBajasMes');
        if (elBajas) {
          elBajas.innerHTML = bajasTemporales > 0
            ? `-${bajasMes}<div style="font-size: 0.72rem; color: #fbbf24; margin-top: 2px; font-weight: 600;">${bajasDefinitivas} def. · ${bajasTemporales} temp. (sin cuota)</div>`
            : `-${bajasMes}`;
        }

        const elBalance = document.getElementById('cierreBalanceNeto');
        if (elBalance) {
          elBalance.innerText = `${balanceNeto >= 0 ? '+' : ''}${balanceNeto} ${balanceNeto >= 0 ? '📈' : '📉'}`;
          elBalance.style.color = balanceNeto >= 0 ? 'var(--neon-green)' : 'var(--danger-red)';
        }

        const histMes = (typeof HISTORICO_MATRICULA_FTG !== 'undefined' && HISTORICO_MATRICULA_FTG[periodo]) ? HISTORICO_MATRICULA_FTG[periodo] : null;
        const activosActuales = histMes
          ? histMes.activos
          : (alumnosData || []).filter(a => !(a.inactivo && a.inactivo_pausa_cuota)).length;

        const baseInicioMes = Math.max(1, activosActuales + bajasMes - altasTotales);
        const rotacionPct = Math.min(100, (bajasMes / baseInicioMes) * 100);
        const retencionPct = Math.max(0, 100 - rotacionPct);

        const elRetencion = document.getElementById('cierreRetencionMes');
        if (elRetencion) {
          const colorRet = retencionPct >= 90 ? 'var(--neon-green)' : (retencionPct >= 80 ? '#fbbf24' : 'var(--danger-red)');
          elRetencion.style.color = colorRet;
          elRetencion.innerHTML = `${retencionPct.toFixed(1)}%<div style="font-size: 0.72rem; color: var(--text-dim); margin-top: 2px; font-weight: 600;">Rotación: ${rotacionPct.toFixed(1)}% · Base ${baseInicioMes}</div>`;
        }

        const ticketPorActivo = activosActuales > 0 ? Math.round(totalMontoCuotas / activosActuales) : 0;
        const elTicketActivo = document.getElementById('cierreTicketAlumnoActivo');
        if (elTicketActivo) {
          elTicketActivo.innerHTML = `$${ticketPorActivo.toLocaleString('es-AR')}<div style="font-size: 0.72rem; color: var(--text-dim); margin-top: 2px; font-weight: 600;">Cuotas ÷ ${activosActuales} activos</div>`;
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
            tbodyIngresos.innerHTML = '<tr><td colspan="2" style="text-align: center; color: var(--text-dim); padding: 18px;">Sin ingresos registrados en este período.</td></tr>';
          } else {
            tbodyIngresos.innerHTML = keysIng.map(cat => `<tr><td><strong>${cat}</strong></td><td style="color: var(--neon-green); font-weight:700;">+${resumenIngresos[cat].toLocaleString('es-AR')}</td></tr>`).join('');
          }
        }
        const tbodyEgresos = document.getElementById('tbodyCierreCatEgresos');
        if (tbodyEgresos) {
          tbodyEgresos.innerHTML = '';
          const keysEgr = Object.keys(resumenEgresos);
          if (keysEgr.length === 0) {
            tbodyEgresos.innerHTML = '<tr><td colspan="2" style="text-align: center; color: var(--text-dim); padding: 18px;">Sin egresos registrados en este período.</td></tr>';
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
      window._cajaCargada = true;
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
        tbody.innerHTML = '<tr><td colspan="8" style="padding: 20px;"><div class="empty-state" style="margin: 0;"><span class="es-icon">📔</span>No hay movimientos contables para mostrar con los filtros actuales.</div></td></tr>';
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
      if (!window._cajaCargada) {
        cont.innerHTML = '';
        cont.style.display = 'none';
        return;
      }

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

