# ⏱️ Churrin Timer

![Churrin Logo](assets/Churrin.png)

**Churrin Timer** es una aplicación de escritorio moderna para programar el apagado automático de tu PC. Construida con Tauri, React y Bootstrap Icons, ofrece una interfaz compacta con efecto glassmorphism, bandeja del sistema y control total desde un diseño minimalista.

---

## 📸 Vista Previa

<p align="center">
  <img src="assets/view.png" alt="Churrin Timer" width="460px" style="border-radius: 15px; border: 1px solid #1e293b; box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.3);">
</p>

---

## ✨ Características

- **Timer configurable** → Selector de tiempo con incrementos de 15, 30 y 60 minutos
- **Presets rápidos** → Botones de 15m, 30m, 1h, 1.5h, 2h, 3h, 4h
- **Entrada manual** → Escribe los minutos exactos que quieras
- **Anillo de progreso** → Visualización circular animada del tiempo restante
- **Hora estimada** → Muestra a qué hora se apagará el PC
- **Apagado inmediato** → Botón con confirmación de 3 segundos para evitar accidentes
- **Forzar cierre** → Opción para cerrar programas abiertos al apagar
- **Bandeja del sistema** → Minimiza a la bandeja, se oculta de la barra de tareas
- **Menú en bandeja** → Abrir, cancelar timer o cerrar desde clic derecho
- **Configuración** → Elegir si X minimiza a bandeja o cierra la app
- **Sin ventana CMD** → Los comandos de apagado se ejecutan en segundo plano
- **Ventana sin marco** → Diseño limpio con barra de título personalizada
- **Arrastrable** → Mueve la ventana desde cualquier parte
- **Glassmorphism** → Fondo semitransparente con blur y gradientes

---

## 🛠️ Stack Tecnológico

| Capa | Tecnología |
|------|-----------|
| Desktop | Tauri v2 |
| Frontend | React 18 + TypeScript |
| Iconos | Bootstrap Icons |
| Build | Vite |
| Backend | Rust |
| Apagado | `shutdown.exe` (Windows) |
| Bandeja | Tauri tray-icon API |

---

## 🚀 Requisitos

- **Node.js** (LTS)
- **Rust** → [rustup.rs](https://rustup.rs)
- **Visual Studio Build Tools 2022** con **Desktop development with C++**

---

## 📦 Instalación desde binario

- `Churrin Timer_2.0.0_x64-setup.exe` → Instalador NSIS
- `Churrin Timer_2.0.0_x64_en-US.msi` → Instalador MSI

---

## 🔧 Desarrollo

```bash
npm install
npm run tauri:dev
```

**Build de producción:**
```bash
npm run tauri:build
```

Los instaladores quedan en `src-tauri/target/release/bundle/`.

---

## 🔄 Flujo de uso

```
1. Abre Churrin Timer
2. Ajusta el tiempo con los botones de 15/30/60 o los presets
3. Pulsa Iniciar → comienza la cuenta regresiva
4. Minimiza a la bandeja si quieres
5. El PC se apagará automáticamente al terminar
6. Cancela en cualquier momento desde la app o la bandeja
```

---

## ⚙️ Configuración

Accede con el botón de engranaje en la barra de título:

| Opción | Descripción |
|--------|-------------|
| **Al presionar X** | Elegir entre minimizar a bandeja o cerrar la app |
| **Forzar cierre** | Cerrar todos los programas al apagar |

---

## 📂 Estructura del Proyecto

```text
churrin-timer/
├── assets/
│   ├── Churrin.ico           # Icono de la app
│   ├── Churrin.png           # Logo
│   └── view.png              # Captura de pantalla
├── src/
│   ├── App.tsx               # Componente principal con toda la lógica
│   ├── index.css             # Estilos glassmorphism
│   ├── main.tsx              # Entry point React
│   └── vite-env.d.ts
├── src-tauri/
│   ├── capabilities/
│   │   └── default.json      # Permisos de Tauri
│   ├── icons/
│   │   ├── icon.ico
│   │   └── icon.png
│   ├── src/
│   │   ├── lib.rs            # Backend: shutdown, bandeja, tray
│   │   └── main.rs           # Entry point Tauri
│   ├── build.rs
│   ├── Cargo.toml
│   └── tauri.conf.json
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## 🔗 Familia de herramientas

| Herramienta | Función | Stack |
|-------------|---------|-------|
| **Condor Desktop** | IDE visual de automatización | Electron + React |
| **Picaflor** | Analizador de proyectos | Tauri + React |
| **Churrin Timer** (esta) | Timer de apagado automático | Tauri + React |

---

## 👤 Autor

Desarrollado con ❤️ en Chile por **CoipoNorte**.
> "Un poquito del sure en el norte de Chile"

---

## 📄 Licencia

Uso privado para CoipoNorte.
