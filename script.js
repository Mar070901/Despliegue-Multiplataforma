// === Lista de Tareas con LocalStorage y algunas cosas como darle a la tarea y poder editarla ===

const STORAGE_KEY = "mis_tareas_v1";
let tareas = []; // { texto: string, done: boolean }

// Referencias
const form   = document.getElementById("form");
const input  = document.getElementById("tarea");
const lista  = document.getElementById("lista");
const cuenta = document.getElementById("contador");

// --- LocalStorage ---
function guardar() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tareas));
}
function cargar() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

// --- Renderizado ---
function actualizarContador() {
  const total = tareas.length;
  const hechas = tareas.filter(t => t.done).length;
  const pendientes = total - hechas;
  const tWord = total === 1 ? "tarea" : "tareas";
  const pWord = pendientes === 1 ? "pendiente" : "pendientes";
  cuenta.textContent = `${total} ${tWord} · ${pendientes} ${pWord}`;
}

function crearItem(tarea, index) {
  const li = document.createElement("li");

  const span = document.createElement("span");
  span.textContent = tarea.texto;
  if (tarea.done) span.classList.add("hecho");

  // --- Editar con doble clic ---
  span.addEventListener("dblclick", () => {
    const inputEdit = document.createElement("input");
    inputEdit.type = "text";
    inputEdit.value = tarea.texto;
    inputEdit.className = "edit-input";

    // Guardar cambios
    inputEdit.addEventListener("blur", () => {
      const nuevoTexto = inputEdit.value.trim();
      if (nuevoTexto) {
        tareas[index].texto = nuevoTexto;
        guardar();
        render();
      } else {
        render(); // si está vacío, no se guarda
      }
    });

    inputEdit.addEventListener("keydown", (e) => {
      if (e.key === "Enter") inputEdit.blur();
      if (e.key === "Escape") render();
    });

    li.replaceChild(inputEdit, span);
    inputEdit.focus();
  });

  const btnHecho = document.createElement("button");
  btnHecho.type = "button";
  btnHecho.textContent = "✔";
  btnHecho.className = "btn-completada";
  btnHecho.addEventListener("click", () => {
    tareas[index].done = !tareas[index].done;
    guardar();
    render();
  });
    // Botón eliminar con el gif de la explosión
    const btnEliminar = document.createElement("button");
    btnEliminar.type = "button";
    btnEliminar.textContent = "🗑";
    btnEliminar.className = "btn-eliminar";
    btnEliminar.addEventListener("click", () => {
    eliminarConExplosion(li, index); 
    });


  li.appendChild(span);
  li.appendChild(btnHecho);
  li.appendChild(btnEliminar);
  return li;
}

function render() {
  lista.innerHTML = "";
  if (tareas.length === 0) {
    actualizarContador();
    return;
  }
  tareas.forEach((t, i) => lista.appendChild(crearItem(t, i)));
  actualizarContador();
}

// --- Eventos ---
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const texto = input.value.trim();
  if (!texto) return;
  tareas.push({ texto, done: false });
  input.value = "";
  guardar();
  render();
});

// --- Init ---
tareas = cargar();
render();

function eliminarConExplosion(li, index){
  // Deshabilitar botones mientras se anima
  li.querySelectorAll('button').forEach(b => b.disabled = true);

  // Para que quede bien el gif de explosión
  const boom = document.createElement('div');
  boom.className = 'explosion';
  li.appendChild(boom);

  // Pequeña animación
  gsap.timeline({
    onComplete: () => {
      // Actualizar datos y re-renderizar
      tareas.splice(index, 1);
      guardar();
      render();
    }
  })
  .to(li, { duration: 0.12, scale: 1.05, ease: 'power2.out' })
  .to(li, { duration: 0.45, scale: 0.85, opacity: 0, ease: 'back.in(1.4)' }, '+=0.1');
}

