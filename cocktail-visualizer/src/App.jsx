import React, { useState, useEffect, useRef } from 'react';
import './App.css';

function App() {
  const [array, setArray] = useState([]);
  const [arraySize, setArraySize] = useState(15);
  const [speed, setSpeed] = useState(300);
  const [customInput, setCustomInput] = useState("");

  const [comparing, setComparing] = useState([]);
  const [swapping, setSwapping] = useState([]);
  const [sorted, setSorted] = useState([]);

  const [isSorting, setIsSorting] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [logs, setLogs] = useState([]);

  // Usamos Refs para que el bucle asíncrono siempre lea el valor más actual
  const speedRef = useRef(speed);
  const isPausedRef = useRef(isPaused);
  const stopRef = useRef(false); // Para abortar el ordenamiento si el usuario resetea
  const logsEndRef = useRef(null);

  useEffect(() => { speedRef.current = speed; }, [speed]);
  useEffect(() => { isPausedRef.current = isPaused; }, [isPaused]);

  // Inicializar
  useEffect(() => {
    generateRandomArray(arraySize);
  }, []);

  // Auto-scroll del log
  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const addLog = (message) => {
    setLogs((prev) => [...prev, message]);
  };

  const resetVisuals = () => {
    setComparing([]);
    setSwapping([]);
    setSorted([]);
  };

  const generateRandomArray = (size = arraySize) => {
    stopRef.current = true; // Detiene cualquier ordenamiento en curso
    setIsSorting(false);
    setIsPaused(false);
    const newArray = Array.from({ length: size }, () => Math.floor(Math.random() * 100) + 10);
    setArray(newArray);
    resetVisuals();
    addLog(`🔄 Nuevo arreglo aleatorio de ${size} elementos.`);
  };

  const handleCustomInput = (e) => {
    e.preventDefault();
    const parsedArray = customInput
      .split(',')
      .map(n => parseInt(n.trim(), 10))
      .filter(n => !isNaN(n));
      
    if (parsedArray.length > 0) {
      stopRef.current = true;
      setIsSorting(false);
      setIsPaused(false);
      setArray(parsedArray);
      setArraySize(parsedArray.length);
      resetVisuals();
      setCustomInput("");
      addLog(`📥 Arreglo personalizado cargado: [${parsedArray.join(', ')}]`);
    } else {
      alert("Por favor ingresa números válidos separados por comas (ej: 5, 10, 3)");
    }
  };

  // El "corazón" de la pausa: espera activa si está pausado
  const customSleep = async () => {
    while (isPausedRef.current) {
      if (stopRef.current) return;
      await new Promise(r => setTimeout(r, 100)); // Chequea cada 100ms si se quitó la pausa
    }
    if (stopRef.current) return;
    await new Promise(r => setTimeout(r, speedRef.current));
  };

  const togglePause = () => {
    setIsPaused(!isPaused);
    addLog(!isPaused ? "⏸️ Animación pausada." : "▶️ Reanudando animación...");
  };

  const runCocktailSort = async () => {
    setIsSorting(true);
    setIsPaused(false);
    stopRef.current = false;
    resetVisuals();
    setLogs(["🚀 Iniciando Cocktail Sort..."]);
    
    let arr = [...array];
    let swapped = true;
    let start = 0;
    let end = arr.length - 1;
    let newSorted = [];

    while (swapped) {
      swapped = false;
      addLog(`➡️ Recorriendo de izquierda a derecha (Índices ${start} a ${end})`);
      
      for (let i = start; i < end; ++i) {
        if (stopRef.current) return; // Si el usuario reinició, salimos

        setComparing([i, i + 1]);
        addLog(`🔍 Comparando: ${arr[i]} y ${arr[i + 1]}`);
        await customSleep();
        if (stopRef.current) return;

        if (arr[i] > arr[i + 1]) {
          setSwapping([i, i + 1]);
          addLog(`🔀 Intercambiando: ${arr[i]} > ${arr[i + 1]}`);
          
          let temp = arr[i];
          arr[i] = arr[i + 1];
          arr[i + 1] = temp;
          setArray([...arr]);
          swapped = true;
          
          await customSleep();
          if (stopRef.current) return;
        }
      }

      if (!swapped) {
        addLog("✅ No hubo intercambios. El arreglo está ordenado.");
        break;
      }

      swapped = false;
      newSorted.push(end);
      setSorted([...newSorted]);
      end--;
      addLog(`🔒 Elemento ${arr[end+1]} bloqueado en posición ${end + 1} (mayor).`);

      addLog(`⬅️ Recorriendo de derecha a izquierda (Índices ${end} a ${start})`);
      for (let i = end - 1; i >= start; --i) {
        if (stopRef.current) return;

        setComparing([i, i + 1]);
        addLog(`🔍 Comparando: ${arr[i]} y ${arr[i + 1]}`);
        await customSleep();
        if (stopRef.current) return;

        if (arr[i] > arr[i + 1]) {
          setSwapping([i, i + 1]);
          addLog(`🔀 Intercambiando: ${arr[i]} > ${arr[i + 1]}`);
          
          let temp = arr[i];
          arr[i] = arr[i + 1];
          arr[i + 1] = temp;
          setArray([...arr]);
          swapped = true;
          
          await customSleep();
          if (stopRef.current) return;
        }
      }

      newSorted.push(start);
      setSorted([...newSorted]);
      start++;
      addLog(`🔒 Elemento ${arr[start-1]} bloqueado en posición ${start - 1} (menor).`);
    }

    if (stopRef.current) return;

    setComparing([]);
    setSwapping([]);
    setSorted(arr.map((_, index) => index));
    setIsSorting(false);
    setIsPaused(false);
    addLog("🎉 ¡Ordenamiento completado!");
  };

  // Calcular el valor máximo para escalar la altura de las barras proporcionalmente
  const maxArrayValue = Math.max(...array, 1);

  return (
    <div className="app-container">
      <header className="header">
        <h1>🍸 Cocktail Sort <span>Pro</span></h1>
      </header>

      {/* Panel de Controles */}
      <div className="control-panel">
        <div className="sliders">
          <label>
            Tamaño: {arraySize}
            <input 
              type="range" min="5" max="50" value={arraySize} 
              onChange={(e) => {
                setArraySize(Number(e.target.value));
                generateRandomArray(Number(e.target.value));
              }}
              disabled={isSorting}
            />
          </label>
          <label>
            Velocidad (ms): {speed}
            <input 
              type="range" min="10" max="1000" step="10" value={speed} 
              onChange={(e) => setSpeed(Number(e.target.value))}
              // Nota: ¡El slider está invertido visualmente en CSS para que izquierda = rápido, derecha = lento!
            />
          </label>
        </div>

        <form onSubmit={handleCustomInput} className="custom-input-form">
          <input 
            type="text" 
            placeholder="Ej: 5, 20, 3, 15" 
            value={customInput} 
            onChange={(e) => setCustomInput(e.target.value)}
            disabled={isSorting}
          />
          <button type="submit" disabled={isSorting || !customInput} className="btn-small">Cargar Arreglo</button>
        </form>

        <div className="action-buttons">
          <button onClick={() => generateRandomArray()} className="btn-secondary">
            🎲 Aleatorio
          </button>
          
          {!isSorting ? (
             <button onClick={runCocktailSort} disabled={sorted.length === array.length} className="btn-primary">
               ▶️ Ejecutar
             </button>
          ) : (
             <button onClick={togglePause} className={isPaused ? "btn-resume" : "btn-pause"}>
               {isPaused ? "▶️ Reanudar" : "⏸️ Pausar"}
             </button>
          )}
        </div>
      </div>

      <div className="main-content">
        <div className="array-container">
          {array.map((value, idx) => {
            let stateClass = "default";
            if (swapping.includes(idx)) stateClass = "swapping";
            else if (comparing.includes(idx)) stateClass = "comparing";
            else if (sorted.includes(idx)) stateClass = "sorted";

            // Calculamos altura relativa para que siempre quepa en el contenedor, sin importar los números custom
            const relativeHeight = (value / maxArrayValue) * 280; 

            return (
              <div key={idx} className="bar-wrapper" style={{ width: `${100 / array.length}%` }}>
                <div className="bar-value" style={{ fontSize: array.length > 25 ? '0.6rem' : '0.85rem' }}>
                  {value}
                </div>
                <div 
                  className={`bar ${stateClass}`} 
                  style={{ height: `${Math.max(relativeHeight, 10)}px`, width: '100%' }}
                ></div>
              </div>
            );
          })}
        </div>

        <div className="log-terminal">
          <div className="terminal-header">
             <div className="dots"><span className="dot red"></span><span className="dot yellow"></span><span className="dot green"></span></div>
             <span>Terminal - Prueba de Escritorio</span>
          </div>
          <div className="terminal-body">
            {logs.map((log, index) => (
              <div key={index} className="log-line">
                <span className="log-time">[{new Date().toLocaleTimeString()}]</span> {log}
              </div>
            ))}
            <div ref={logsEndRef} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;