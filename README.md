# Control de Gastos (Frontend simple)

Proyecto simple para llevar el control de gastos e ingresos en el navegador. Usa HTML/CSS/JS y guarda los datos en localStorage.

Características incluidas:
- Añadir transacciones (ingreso: cantidad positiva, gasto: cantidad negativa)
- Eliminar transacciones
- Filtrar por rango de fecha
- Exportar e importar CSV
- Resumen de Ingresos, Gastos y Balance

Cómo usar
1. Abrir `launcher.html` en el navegador.
2. Haz clic en "Abrir app" para que la aplicación se ejecute en una ventana que pueda cerrarse.
3. Rellenar miembro, descripción, cantidad y fecha. Usa valor negativo para gastos.
4. Usa la opción de filtro por miembro o por fechas para ver movimientos específicos.
5. Puedes exportar los movimientos a CSV para backup o importar uno.

Notas técnicas y siguientes pasos
- Los datos se guardan en localStorage bajo la clave `budget_transactions_v1`.
- Siguientes mejoras recomendadas: añadir gráficos, categorías personalizadas, autenticación y sincronización con backend.
