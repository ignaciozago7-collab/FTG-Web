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

