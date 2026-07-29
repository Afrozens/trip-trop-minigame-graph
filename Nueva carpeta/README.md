# Trip-Trop: Puzzle de Un Solo Trazo

## Descripción

Trip-Trop es un minijuego de puzzle basado en **Teoría de Grafos**, específicamente en el concepto de **Caminos Eulerianos** (Eulerian Trails). El objetivo del jugador es trazar un camino continuo que pase por **todas las líneas (aristas) exactamente una vez**, sin levantar el dedo o el mouse.

Este proyecto fue desarrollado como una aplicación didáctica para visualizar y comprender los fundamentos de la teoría de grafos de manera interactiva.

---

## Concepto Teórico: El Problema del Camino Euleriano

El juego se basa directamente en uno de los problemas clásicos de la teoría de grafos, originado por el famoso matemático suizo **Leonhard Euler** en 1736 con el problema de los **Puentes de Königsberg**.

### ¿Qué es un Camino Euleriano?

Un **camino euleriano** en un grafo es un recorrido que:
- Visita **cada arista** del grafo **exactamente una vez**.
- Puede pasar por los vértices (nodos) múltiples veces.
- No necesita terminar donde empezó (eso sería un **circuito euleriano**).

### Teorema de Euler (Condición de Existencia)

> **Un grafo conexo posee un camino euleriano si y solo si tiene 0 o 2 vértices de grado impar.**

- **0 nodos de grado impar** → Existe un **circuito euleriano** (empieza y termina en el mismo nodo).
- **2 nodos de grado impar** → Existe un **camino euleriano** (debe empezar en uno de los nodos impares y terminar en el otro).
- **Más de 2 nodos de grado impar** → **No existe** camino euleriano.

### Conceptos de Grafos Aplicados

| Concepto Teórico | Aplicación en el Juego |
|---|---|
| **Grafo** | La red de puntos y líneas de cada nivel |
| **Vértice (Nodo)** | Cada punto circular donde convergen líneas |
| **Arista (Edge)** | Cada línea que conecta dos puntos |
| **Grado del nodo** | Cantidad de líneas que salen de un punto |
| **Grafo conexo** | Todos los puntos con líneas están conectados entre sí |
| **Grafo planar** | Las líneas no se cruzan visualmente |
| **Camino euleriano** | La solución válida del puzzle |

---

## Flujo del Juego Paso a Paso

### 1. Menú Principal
- El jugador ve una lista de 5 niveles con dificultad progresiva.
- Los niveles están bloqueados secuencialmente (debes completar el anterior para desbloquear el siguiente).
- Se muestra el progreso guardado en `localStorage`.

### 2. Inicio del Nivel
- Al seleccionar un nivel, se genera un **grafo planar conexo con camino euleriano garantizado**.
- El grafo se renderiza en un canvas SVG de 400x400 píxeles.
- Se muestra el contador de líneas trazadas / total de líneas.

### 3. Fase de Trazado
- El jugador presiona (o hace clic) sobre un nodo para **iniciar el camino**.
- Arrastra el dedo/mouse hacia nodos adyacentes conectados por aristas.
- El sistema valida que:
  - Exista una arista entre el nodo actual y el destino.
  - Esa arista **no haya sido usada anteriormente** en el trazo actual.
- Si la validación pasa, la arista se marca como "usada" y el camino se extiende.

### 4. Condición de Victoria
- Cuando el número de aristas usadas **es igual al total de aristas del nivel** → **¡Victoria!**
- Aparece un modal de nivel completado con opción de siguiente nivel o menú.
- El progreso se guarda automáticamente.

### 5. Condición de Fallo
- Si el jugador **suelta el dedo/mouse antes de cubrir todas las aristas** → **Fallo**.
- El nivel se reinicia automáticamente después de 800ms.
- Esto simula la restricción teórica: "un solo trazo continuo".

---

## Arquitectura del Código

El proyecto está construido con **React + TypeScript + Vite** y sigue una arquitectura modular:

```
src/
├── types/
│   └── game.ts          # Definiciones de tipos (Grafo, Nodo, Arista, Estado)
├── utils/
│   ├── graph.ts         # Algoritmos de teoría de grafos
│   ├── geometry.ts      # Utilidades geométricas
│   └── storage.ts       # Persistencia de progreso
├── data/
│   └── levelGenerator.ts # Generador procedural de niveles
├── hooks/
│   └── useGameState.ts  # Máquina de estados del juego
├── components/
│   ├── App.tsx          # Componente raíz y navegación
│   ├── LevelMenu.tsx    # Menú de selección de niveles
│   ├── GameBoard.tsx    # Tablero de juego e interacciones
│   ├── GraphNode.tsx    # Renderizado de nodos SVG
│   ├── GraphEdge.tsx    # Renderizado de aristas SVG
│   ├── ActivePath.tsx   # Visualización del camino actual
│   └── VictoryModal.tsx # Modal de victoria
```

---

## Explicación Detallada del Código

### 1. Modelo de Datos (`types/game.ts`)

Define las estructuras matemáticas fundamentales:

```typescript
interface GraphNode {
  id: string;    // Identificador único del vértice
  x: number;     // Coordenada X en el plano 2D
  y: number;     // Coordenada Y en el plano 2D
}

interface GraphEdge {
  id: string;    // Identificador único de la arista
  from: string;  // ID del nodo origen
  to: string;    // ID del nodo destino
}
```

Cada nivel es formalmente un **Grafo Planar Embebido en ℝ²**:
```typescript
interface Level {
  id: number;
  name: string;
  nodes: GraphNode[];  // Conjunto V de vértices
  edges: GraphEdge[];  // Conjunto E de aristas (no dirigidas)
}
```

El estado del juego mantiene:
- `currentPath`: Secuencia de vértices visitados (el camino actual).
- `usedEdges`: Conjunto de aristas ya recorridas.
- `isDrawing`: Indica si hay un trazo activo.

### 2. Algoritmos de Grafos (`utils/graph.ts`)

#### Construcción del Mapa de Adyacencia
Convierte la lista de aristas en una estructura de lista de adyacencia para recorridos eficientes:
```typescript
function buildAdjacencyMap(edges, nodes): Map<string, string[]>
```
**Complejidad:** O(V + E)

#### Cálculo de Grados
```typescript
function getNodeDegrees(edges, nodes): Map<string, number>
```
Itera sobre todas las aristas e incrementa el grado de ambos extremos. Esto implementa la definición formal:
> deg(v) = |{e ∈ E : v es extremo de e}|

#### Verificación de Camino Euleriano
```typescript
function hasEulerianTrail(edges, nodes): boolean
```
Implementación directa del **Teorema de Euler**:
1. Calcula el grado de cada nodo.
2. Cuenta cuántos nodos tienen grado impar.
3. Retorna `true` si hay 0 o 2 nodos impares.

#### Verificación de Conectividad
```typescript
function isConnected(level): boolean
```
Usa **DFS (Búsqueda en Profundidad)** desde un nodo no aislado para verificar que todos los nodos con grado > 0 son alcanzables. Esto garantiza que el grafo es conexo, condición necesaria para la existencia del camino euleriano.

#### Validación de Movimientos
```typescript
function isValidMove(edges, usedEdges, from, to): { valid, edgeId }
```
Verifica dos condiciones:
1. **Existencia de arista:** ¿Existe e ∈ E tal que e = (from, to)?
2. **No repetición:** ¿e ∉ usedEdges?

Esto implementa la restricción fundamental del camino euleriano: **cada arista se usa exactamente una vez**.

### 3. Generador de Niveles (`data/levelGenerator.ts`)

Este es uno de los módulos más sofisticados desde la perspectiva teórica.

#### Estrategia de Generación
El generador crea grafos que **garantizadamente** tienen camino euleriano:

1. **Grid de Nodos:** Crea una retícula de `w × h` nodos uniformemente espaciados.

2. **Caminata Aleatoria (Random Walk):** Genera un camino largo aleatorio sobre la retícula:
   - Prefiere nodos menos visitados para distribuir el recorrido.
   - Cada paso crea una arista en el grafo.
   - Garantiza que hay un recorrido que usa muchas aristas.

3. **Aristas Extra:** Añade aristas adicionales aleatorias entre nodos cercanos, respetando restricciones de proximidad para mantener planaridad aproximada.

4. **Verificación Euleriana:** Después de la generación, verifica:
   - `hasEulerianTrail()` → ¿0 o 2 nodos de grado impar?
   - `isConnected()` → ¿Todos los nodos relevantes están conectados?
   
   Si no cumple, regenera (hasta 100 intentos).

5. **Jitter y Planaridad:**
   - Aplica ruido aleatorio a las posiciones para look orgánico.
   - Detecta aristas que se cruzan usando `segmentsIntersect()` (test de orientación de puntos).
   - Elimina aristas cruzadas, priorizando las del camino base.
   - Re-verifica euleriano; si falla, reconstruye con menos aristas extras.

#### Test de Intersección de Segmentos
Usa el **test de orientación de puntos** para determinar si dos segmentos se cruzan:
- Calcula la orientación relativa de cada extremo de un segmento respecto al otro.
- Si las orientaciones son alternadas → los segmentos se intersectan.
- Incluye manejo de casos colineales.

### 4. Máquina de Estados del Juego (`hooks/useGameState.ts`)

Implementa el estado del juego usando **React useReducer**, modelando las acciones como transiciones de una máquina de estados finita:

| Estado | Acciones Permitidas |
|---|---|
| `IDLE` (sin trazo) | `START_PATH` |
| `DRAWING` (trazando) | `MOVE_TO_NODE`, `END_PATH` |
| `END_PATH` (soltó) | Auto-transición a `FAILURE` o permanece en IDLE |
| `VICTORY` | `SELECT_LEVEL`, `RESET_LEVEL` |
| `FAILURE` | Auto-`RESET_LEVEL` después de 800ms |

#### Lógica de Victoria
Cuando el jugador hace un movimiento válido:
1. Se añade la arista al conjunto `usedEdges`.
2. Se verifica: `usedEdges.size === level.edges.length`.
3. Si son iguales → despacha `VICTORY` con 100ms de delay para que el UI renderice la última arista.

#### Lógica de Fallo
Cuando el jugador suelta el trazo (`END_PATH`):
1. Si `usedEdges.size < totalEdges` y no es victoria → `FAILURE`.
2. Se muestra overlay visual y se reinicia automáticamente.

### 5. Tablero de Juego (`components/GameBoard.tsx`)

Gestiona toda la interacción del usuario con el grafo SVG.

#### Interacción por Puntero
El juego usa eventos de puntero (`PointerEvents`) para soporte táctil y mouse:

1. **`onPointerDown` en nodo:**
   - Si no se está trazando: inicia nuevo camino desde este nodo.
   - Si se está trazando: valida movimiento desde el nodo activo al nodo clickeado.

2. **`onPointerMove` en SVG:**
   - Convierte coordenadas de pantalla a coordenadas SVG usando `getSVGPoint()` (transformación de matriz CTM inversa).
   - Encuentra el nodo más cercano dentro de un umbral de distancia (22 píxeles).
   - Si hay un nodo cercano válido y conectado al nodo activo por arista no usada → extiende el camino.
   - Esto permite trazado fluido "arrastrando" sin necesidad de precisión exacta.

3. **`onPointerUp` / `onPointerLeave`:**
   - Finaliza el trazo actual.
   - Dispara la lógica de fallo si no se completaron todas las aristas.

#### Renderizado Visual
- **Aristas base:** Se renderizan todas las aristas del nivel. Las usadas cambian de color/estilo.
- **Camino activo:** Un `polyline` SVG conecta los nodos visitados en orden.
- **Nodos:** Círculos SVG. El nodo activo se agranda para indicar dónde está el "cursor" del trazo.

### 6. Geometría Computacional (`utils/geometry.ts`)

#### Proyección Ortogonal
```typescript
function pointToSegmentDistance(px, py, x1, y1, x2, y2): number
```
Proyecta un punto sobre un segmento de línea usando el producto punto, luego acota (`clamp`) al segmento para encontrar la distancia mínima. Esto es fundamental para la detección de proximidad en el trazado.

#### Conversión de Coordenadas SVG
```typescript
function getSVGPoint(svg, clientX, clientY): { x, y }
```
Usa la **matriz de transformación de coordenadas inversa** (`getScreenCTM().inverse()`) para convertir coordenadas de pantalla (mouse/touch) al sistema de coordenadas del SVG, independientemente del tamaño de pantalla o escalado.

---

## Cómo se Plantea la Solución desde la Teoría de Grafos

### Formalización del Puzzle

Cada nivel del juego es una instancia del siguiente problema:

> **Dado un grafo no dirigido G = (V, E), conexo, con 0 o 2 vértices de grado impar, encontrar un camino euleriano que recorra cada arista e ∈ E exactamente una vez.**

El jugador actúa como el "algoritmo" que debe descubrir este camino.

### Generación como Problema Inverso

En lugar de resolver el camino euleriano (lo cual es fácil con Hierholzer), el generador resuelve el **problema inverso**:

> **Generar un grafo G tal que G tenga un camino euleriano, sea conexo, planar, y visualmente atractivo.**

La estrategia de generación garantiza estas propiedades por construcción:
1. El **random walk** base crea un camino que usa muchas aristas → garantiza que hay un recorrido válido.
2. Las **aristas extra** se añaden controladamente entre nodos cercanos, manteniendo los grados balanceados para no crear más de 2 nodos impares.
3. La **eliminación de cruces** preserva la planaridad visual sin destruir la propiedad euleriana (solo elimina aristas redundantes).

### Relación con el Problema de los Puentes de Königsberg

El puzzle clásico de Euler tiene 4 tierras (nodos) y 7 puentes (aristas). Los grados de los nodos eran (3, 3, 3, 3) → **4 nodos de grado impar** → **no existe camino euleriano**.

Trip-Trop garantiza que nunca se presenta al jugador un grafo "imposible" (como Königsberg). Todos los niveles generados cumplen la condición de Euler, asegurando que **siempre existe al menos una solución**.

### Análisis de Complejidad

| Operación | Complejidad | Notas |
|---|---|---|
| Construcción de mapa de adyacencia | O(V + E) | Un paso sobre nodos y aristas |
| Cálculo de grados | O(V + E) | Incrementa por arista |
| Verificación euleriana | O(V) | Solo cuenta impares después de grados |
| Verificación de conectividad | O(V + E) | DFS sobre lista de adyacencia |
| Validación de movimiento | O(E) | Búsqueda lineal de arista (puede optimizarse a O(1) con hash) |
| Generación de nivel | O(k × (V+E)) | k intentos (max 100), cada uno genera y verifica |
| Detección de intersección | O(E²) | Compara cada nueva arista contra las existentes |

---

## Instrucciones de Ejecución

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev

# Compilar para producción
npm run build
```

El juego se ejecuta en un servidor local (típicamente `http://localhost:5173`) y es completamente responsive para dispositivos móviles y desktop.

---

## Créditos

Desarrollado como proyecto educativo de **Teoría de Grafos**.
**Institución:** Politécnico Santiago Mariño
