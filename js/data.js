var CLIENTES = [
        { id: "c1", nombre: "Carlos Mendoza", telefono: "0414-3829104" },
        { id: "c2", nombre: "Distribuidora Los Andes C.A.", telefono: "0424-6194820" },
        { id: "c3", nombre: "Elena Villalobos", telefono: "0414-7053318" },
        { id: "c4", nombre: "Transporte El Ávila S.R.L.", telefono: "0424-9120475" },
        { id: "c5", nombre: "Javier Morales", telefono: "0414-5482290" },
        { id: "c6", nombre: "Inversiones Cerro Verde C.A.", telefono: "0424-8301962" }
      ];

      // Ordenadas de la más reciente a la más antigua (TN-1047 down to TN-1036)
      var FACTURAS = [
        {
          numero: "TN-1047",
          clienteId: "c2",
          conceptEs: "Mantenimiento preventivo flota (3 unidades)",
          conceptEn: "Preventive fleet maintenance (3 units)",
          emision: "09/12/2026",
          vencimiento: "24/12/2026",
          monto: 1480.00,
          estado: "Enviada"
        },
        {
          numero: "TN-1046",
          clienteId: "c1",
          conceptEs: "Cambio de kit de tiempo y bomba de agua",
          conceptEn: "Timing belt kit and water pump replacement",
          emision: "08/12/2026",
          vencimiento: "23/12/2026",
          monto: 620.00,
          estado: "Borrador"
        },
        {
          numero: "TN-1045",
          clienteId: "c4",
          conceptEs: "Reparación sistema de frenos camión NPR",
          conceptEn: "NPR truck brake system repair",
          emision: "04/12/2026",
          vencimiento: "11/12/2026",
          monto: 1250.00,
          estado: "Pagada"
        },
        {
          numero: "TN-1044",
          clienteId: "c3",
          conceptEs: "Diagnóstico electrónico y cambio de bujías",
          conceptEn: "Electronic diagnostics and spark plug replacement",
          emision: "02/12/2026",
          vencimiento: "09/12/2026",
          monto: 340.00,
          estado: "Pagada"
        },
        {
          numero: "TN-1043",
          clienteId: "c5",
          conceptEs: "Reemplazo de amortiguadores delanteros",
          conceptEn: "Front shock absorbers replacement",
          emision: "24/11/2026",
          vencimiento: "04/12/2026",
          monto: 510.00,
          estado: "Vencida"
        },
        {
          numero: "TN-1042",
          clienteId: "c6",
          conceptEs: "Servicio de aceite sintético y filtros",
          conceptEn: "Synthetic oil and filter service",
          emision: "20/11/2026",
          vencimiento: "05/12/2026",
          monto: 185.00,
          estado: "Enviada"
        },
        {
          numero: "TN-1041",
          clienteId: "c2",
          conceptEs: "Ajuste de tren delantero y alineación",
          conceptEn: "Front suspension adjustment and alignment",
          emision: "14/11/2026",
          vencimiento: "28/11/2026",
          monto: 960.00,
          estado: "Vencida"
        },
        {
          numero: "TN-1040",
          clienteId: "c1",
          conceptEs: "Rectificación de discos y pastillas",
          conceptEn: "Brake rotor resurfacing and pad replacement",
          emision: "10/11/2026",
          vencimiento: "17/11/2026",
          monto: 290.00,
          estado: "Pagada"
        },
        {
          numero: "TN-1039",
          clienteId: "c4",
          conceptEs: "Cambio de embrague y collarín hidráulico",
          conceptEn: "Clutch kit and hydraulic release bearing replacement",
          emision: "03/11/2026",
          vencimiento: "18/11/2026",
          monto: 840.00,
          estado: "Enviada"
        },
        {
          numero: "TN-1038",
          clienteId: "c6",
          conceptEs: "Reparación de alternador y batería",
          conceptEn: "Alternator overhaul and battery replacement",
          emision: "26/10/2026",
          vencimiento: "02/11/2026",
          monto: 410.00,
          estado: "Pagada"
        },
        {
          numero: "TN-1037",
          clienteId: "c2",
          conceptEs: "Servicio mayor motor diésel unidad 04",
          conceptEn: "Major diesel engine service unit 04",
          emision: "18/10/2026",
          vencimiento: "25/10/2026",
          monto: 1620.00,
          estado: "Pagada"
        },
        {
          numero: "TN-1036",
          clienteId: "c3",
          conceptEs: "Limpieza de inyectores por ultrasonido",
          conceptEn: "Ultrasonic fuel injector cleaning",
          emision: "09/10/2026",
          vencimiento: "16/10/2026",
          monto: 215.00,
          estado: "Pagada"
        }
      ];

      // Cobros recibidos correspondientes exactamente a cada factura "Pagada"
      var COBROS = [
        { fecha: "06/12/2026", factura: "TN-1045", clienteId: "c4", medio: "Transferencia", monto: 1250.00 },
        { fecha: "03/12/2026", factura: "TN-1044", clienteId: "c3", medio: "Efectivo", monto: 340.00 },
        { fecha: "15/11/2026", factura: "TN-1040", clienteId: "c1", medio: "Transferencia", monto: 290.00 },
        { fecha: "30/10/2026", factura: "TN-1038", clienteId: "c6", medio: "Transferencia", monto: 410.00 },
        { fecha: "22/10/2026", factura: "TN-1037", clienteId: "c2", medio: "Transferencia", monto: 1620.00 },
        { fecha: "12/10/2026", factura: "TN-1036", clienteId: "c3", medio: "Efectivo", monto: 215.00 }
      ];

      /* ========================================================================
         ESTADO DE LA APLICACIÓN (SIEMPRE INICIA EN ESPAÑOL AL CARGAR)
         ======================================================================== */
