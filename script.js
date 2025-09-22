// script.js - calculadora
// Asegúrate de enlazar este archivo desde index.html

(() => {
  const display = document.getElementById('expression');
  const buttons = document.getElementById('buttons');

  let expr = ''; // expresión actual

  const updateDisplay = () => {
    display.textContent = expr === '' ? '0' : expr;
  };

  // añade token (número/operador) a la expresión
  const append = (token) => {
    // evitar dos puntos decimales seguidos (pero permitir . en números)
    if (token === '.' ) {
      // impedir múltiples puntos en la misma "parte" numérica
      // encuentra la porción después del último operador
      const lastPart = expr.split(/[\+\-\*\/\(\)]/).pop();
      if (lastPart.includes('.')) return;
      if (lastPart === '') {
        // si empiezas con punto, prefija 0.
        expr += '0';
      }
    }
    expr += token;
    updateDisplay();
  };

  // borrar última entrada (backspace)
  const backspace = () => {
    expr = expr.slice(0, -1);
    updateDisplay();
  };

  // limpiar todo
  const clearAll = () => {
    expr = '';
    updateDisplay();
  };

  // evaluar expresión de forma segura con validación mínima
  const evaluateExpr = (raw) => {
    if (!raw || raw.trim() === '') return '';
    // Reemplazar porcentajes: "50%" -> "(50/100)"
    const withPerc = raw.replace(/(\d+(\.\d+)?)%/g, '($1/100)');

    // Validar caracteres: solo números, espacios, operadores y paréntesis y punto
    if (!/^[0-9+\-*/().\s]+$/.test(withPerc)) {
      throw new Error('Expresión inválida');
    }

    // Evitar expresiones que comiencen con operadores no válidos (excepto -)
    // Usaremos Function para evaluar (más seguro que eval si validas los caracteres)
    // Nota: la validación anterior limita fuertemente la entrada.
    // Ejecutar la expresión
    // eslint-disable-next-line no-new-func
    const result = Function(`"use strict"; return (${withPerc})`)();
    if (typeof result === 'number' && !Number.isFinite(result)) {
      throw new Error('Resultado no finito');
    }
    return result;
  };

  const calculate = () => {
    try {
      const res = evaluateExpr(expr);
      expr = String(res);
      updateDisplay();
    } catch (e) {
      expr = '';
      display.textContent = 'Error';
      setTimeout(updateDisplay, 900);
    }
  };

  // manejo de clics en botones
  buttons.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const action = btn.dataset.action;
    const value = btn.dataset.value;

    if (action === 'clear') {
      clearAll();
    } else if (action === 'back') {
      backspace();
    } else if (action === 'equals') {
      calculate();
    } else if (value !== undefined) {
      append(value);
    }
  });

  // soporte de teclado
  window.addEventListener('keydown', (e) => {
    // números y operadores
    if ((e.key >= '0' && e.key <= '9') || ['+', '-', '*', '/', '.', '(', ')', '%'].includes(e.key)) {
      e.preventDefault();
      append(e.key);
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      calculate();
      return;
    }

    if (e.key === 'Backspace') {
      e.preventDefault();
      backspace();
      return;
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      clearAll();
      return;
    }
  });

  // inicializar
  updateDisplay();
})();
