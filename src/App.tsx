import { useCallback, useEffect, useRef, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { getCurrentWindow } from "@tauri-apps/api/window";
import churrinLogo from "../assets/Churrin.png";

type CloseAction = "tray" | "close";
type View = "timer" | "settings";

export default function App() {
  const [minutes, setMinutes] = useState(30);
  const [remaining, setRemaining] = useState(0);
  const [running, setRunning] = useState(false);
  const [forceClose, setForceClose] = useState(false);
  const [shutdownTime, setShutdownTime] = useState("");
  const [closeAction, setCloseAction] = useState<CloseAction>("tray");
  const [confirmShutdown, setConfirmShutdown] = useState(false);
  const [view, setView] = useState<View>("timer");
  const confirmRef = useRef<number | null>(null);
  const intervalRef = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const cancelEverything = useCallback(() => {
    clearTimer();
    setRunning(false);
    setRemaining(0);
    setShutdownTime("");
    invoke("cancel_shutdown").catch(() => {});
  }, [clearTimer]);

  useEffect(() => {
    const unlisten = listen("tray-cancel-timer", () => cancelEverything());
    return () => {
      unlisten.then((fn) => fn());
    };
  }, [cancelEverything]);

  useEffect(() => () => clearTimer(), [clearTimer]);

  const fmt = (s: number) => {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    if (h > 0) return `${h}h ${String(m).padStart(2, "0")}m ${String(sec).padStart(2, "0")}s`;
    return `${String(m).padStart(2, "0")}m ${String(sec).padStart(2, "0")}s`;
  };

  const calcTime = (s: number) => {
    const d = new Date();
    d.setSeconds(d.getSeconds() + s);
    return d.toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit" });
  };

  const handleStart = () => {
    if (running) {
      cancelEverything();
      return;
    }

    const total = minutes * 60;
    setRemaining(total);
    setShutdownTime(calcTime(total));
    setRunning(true);
    invoke("schedule_shutdown", { seconds: total, force: forceClose }).catch(console.error);

    intervalRef.current = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          clearTimer();
          setRunning(false);
          setShutdownTime("");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleShutdownNow = () => {
    if (!confirmShutdown) {
      setConfirmShutdown(true);
      confirmRef.current = window.setTimeout(() => setConfirmShutdown(false), 3000);
      return;
    }

    if (confirmRef.current) clearTimeout(confirmRef.current);
    setConfirmShutdown(false);
    clearTimer();
    setRunning(false);
    setRemaining(0);
    setShutdownTime("");
    invoke("shutdown_now", { force: forceClose }).catch(console.error);
  };

  const handleX = () => {
    if (closeAction === "tray") invoke("minimize_to_tray").catch(console.error);
    else invoke("close_app").catch(console.error);
  };

  const handleMin = () => invoke("minimize_to_tray").catch(console.error);

  const add = (n: number) => {
    if (!running) setMinutes((p) => Math.max(1, p + n));
  };

  const progress = running && minutes > 0 ? ((minutes * 60 - remaining) / (minutes * 60)) * 100 : 0;

  const drag = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest("button, input, label, select")) return;
    getCurrentWindow().startDragging().catch(() => {});
  };

  return (
    <div className="app-shell" onMouseDown={drag}>
      <header className="title-bar">
        <div className="title-left">
          <img src={churrinLogo} alt="Churrin" className="title-logo" />
          <span className="title-text">Churrin Timer</span>
        </div>

        <div className="title-right">
          <button
            type="button"
            className={`title-btn ${view === "settings" ? "active" : ""}`}
            title="Configuración"
            onClick={() => setView(view === "settings" ? "timer" : "settings")}
          >
            <i className="bi bi-gear" />
          </button>

          <button type="button" className="title-btn" title="Bandeja" onClick={handleMin}>
            <i className="bi bi-dash-lg" />
          </button>

          <button type="button" className="title-btn close-btn" onClick={handleX}>
            <i className="bi bi-x-lg" />
          </button>
        </div>
      </header>

      <main className="app-body">
        {view === "settings" ? (
          <div className="settings-card">
            <h3 className="settings-title">Configuración</h3>

            <div className="setting-group">
              <span className="setting-label">Al presionar X:</span>
              <div className="setting-options">
                <label className={`radio-pill ${closeAction === "tray" ? "active" : ""}`}>
                  <input
                    type="radio"
                    name="close"
                    checked={closeAction === "tray"}
                    onChange={() => setCloseAction("tray")}
                  />
                  <i className="bi bi-arrow-down-left-square" />
                  <span>Bandeja</span>
                </label>

                <label className={`radio-pill ${closeAction === "close" ? "active" : ""}`}>
                  <input
                    type="radio"
                    name="close"
                    checked={closeAction === "close"}
                    onChange={() => setCloseAction("close")}
                  />
                  <i className="bi bi-x-square" />
                  <span>Cerrar app</span>
                </label>
              </div>
            </div>

            <div className="setting-group">
              <label className="check-row">
                <input
                  type="checkbox"
                  checked={forceClose}
                  onChange={(e) => setForceClose(e.target.checked)}
                  disabled={running}
                />
                <span>Forzar cierre de programas al apagar</span>
              </label>
            </div>

            <button type="button" className="back-btn" onClick={() => setView("timer")}>
              <i className="bi bi-arrow-left" />
              <span>Volver al timer</span>
            </button>
          </div>
        ) : (
          <div className="timer-card">
            {running ? (
              <div className="countdown-display">
                <div className="countdown-ring">
                  <svg viewBox="0 0 120 120" className="ring-svg">
                    <circle cx="60" cy="60" r="52" className="ring-bg" />
                    <circle
                      cx="60"
                      cy="60"
                      r="52"
                      className="ring-fill"
                      style={{
                        strokeDasharray: `${2 * Math.PI * 52}`,
                        strokeDashoffset: `${2 * Math.PI * 52 * (1 - progress / 100)}`,
                      }}
                    />
                  </svg>

                  <div className="ring-text">
                    <div className="ring-time">{fmt(remaining)}</div>
                  </div>
                </div>

                <div className="countdown-label">
                  Apagado a las <strong>{shutdownTime}</strong>
                </div>
              </div>
            ) : (
              <div className="config-display">
                <div className="time-selector">
                  <button
                    type="button"
                    className="step-btn red"
                    onClick={() => add(-60)}
                    disabled={minutes <= 60}
                  >
                    60
                  </button>

                  <button
                    type="button"
                    className="step-btn red"
                    onClick={() => add(-30)}
                    disabled={minutes <= 30}
                  >
                    30
                  </button>

                  <button
                    type="button"
                    className="step-btn red"
                    onClick={() => add(-15)}
                    disabled={minutes <= 15}
                  >
                    15
                  </button>

                  <div className="time-value">
                    <input
                      type="number"
                      className="time-input"
                      value={minutes}
                      onChange={(e) => {
                        const v = parseInt(e.target.value, 10);
                        if (!isNaN(v) && v >= 1) setMinutes(v);
                      }}
                      min={1}
                    />
                    <span className="time-unit">min</span>
                  </div>

                  <button type="button" className="step-btn green" onClick={() => add(15)}>
                    15
                  </button>

                  <button type="button" className="step-btn green" onClick={() => add(30)}>
                    30
                  </button>

                  <button type="button" className="step-btn green" onClick={() => add(60)}>
                    60
                  </button>
                </div>

                <div className="quick-presets">
                  {[15, 30, 60, 90, 120, 180, 240].map((v) => (
                    <button
                      key={v}
                      type="button"
                      className={`preset-pill ${minutes === v ? "active" : ""}`}
                      onClick={() => setMinutes(v)}
                    >
                      {v >= 60 ? `${v / 60}h` : `${v}m`}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="actions-row">
              <button type="button" className={`main-btn ${running ? "cancel" : "start"}`} onClick={handleStart}>
                <i className={`bi ${running ? "bi-x-lg" : "bi-power"}`} />
                <span>{running ? "Cancelar" : "Iniciar"}</span>
              </button>

              <button type="button" className={`main-btn ${confirmShutdown ? "confirm" : "danger"}`} onClick={handleShutdownNow}>
                <i className={`bi ${confirmShutdown ? "bi-exclamation-circle" : "bi-exclamation-triangle-fill"}`} />
                <span>{confirmShutdown ? "Confirmar" : "Apagar ya"}</span>
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}