# Cobros

Un taller pequeño necesita ver qué le deben, qué está vencido y qué ya cobró, sin entrar a una hoja de cálculo. Cobros es esa pantalla, armada como demo de portafolio para **Taller Norte**, un taller inventado. Los clientes, teléfonos y montos no son reales.

Demo: https://cobros-eight.vercel.app

Para entrar: usuario **DEMO**, clave **DEMO**. La misma indicación está en la pantalla de ingreso. La interfaz se cambia entre español e inglés con **ES | EN**.

Desde Inicio o Facturas, un clic en una fila abre el detalle. **Imprimir** prepara la hoja de esa factura. En el cuadro de impresión se elige Guardar como PDF.

![Panel de inicio](docs/panel.png)

## Cómo verlo en local

Abre `index.html` en el navegador. Si el navegador bloquea los archivos locales, desde esta carpeta:

```bash
python3 -m http.server 4173
```

y entra a http://127.0.0.1:4173

## Qué hay en el repositorio

- `index.html` — ingreso y cascarón del panel
- `css/styles.css` — presentación, incluida la hoja de impresión
- `js/i18n.js` — textos en español e inglés
- `js/data.js` — clientes, facturas y cobros de la demo
- `js/app.js` — pantallas, cálculos e impresión

Nueva factura no se guarda: la demo no tiene base de datos.
