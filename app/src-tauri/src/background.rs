//! Работа в фоне на компьютере: значок в трее, закрытое окно не выключает «Мост», выйти — из меню значка;
//! запуск вместе с компьютером — сразу в трей. Настройки у каждого устройства свои.
//!
//! Значок, его меню и автозапуск — общие, из kit (`kit_tauri::tray`); здесь — что в меню у «Моста»
//! и что делает «Синхронизировать сейчас».

use crate::{err, AppState, Res};
use serde::Serialize;
#[cfg(desktop)]
use tauri::Manager;
use tauri::{AppHandle, State};

/// Закрытое окно остаётся в трее: on / off (по умолчанию — да; только компьютер).
const BACKGROUND: &str = "most.background";
/// Сказали ли, что «Мост» остался в трее, — один раз.
#[cfg_attr(mobile, allow(dead_code))]
const TOLD: &str = "most.tray_told";

/// Номер значка «Моста» в трее.
#[cfg_attr(mobile, allow(dead_code))]
const TRAY: &str = "main";

/// Местное значение устройства. Читается мимо блокировки PIN-кодом: при запуске вместе с компьютером
/// «Мост» ещё заблокирован, а прятать окно в трей или нет — уже нужно знать.
fn meta(state: &AppState, key: &str) -> Option<String> {
    state.store.lock().ok().and_then(|st| st.meta(key).ok().flatten())
}

fn on(state: &AppState, key: &str) -> bool {
    meta(state, key).as_deref() != Some("off")
}

/// Закрывать окно в трей, а не выключать «Мост»: включено и значок в трее есть (без него окно не вернуть).
#[cfg_attr(mobile, allow(dead_code))]
pub fn keep_running(app: &AppHandle) -> bool {
    #[cfg(desktop)]
    {
        on(&app.state::<AppState>(), BACKGROUND) && kit_tauri::tray::exists(app, TRAY)
    }
    #[cfg(mobile)]
    {
        let _ = app;
        false
    }
}

/// «Синхронизировать сейчас» из меню значка: обменяться с устройствами по Wi‑Fi и с облаком
/// при первой возможности. Папки добавятся к этому на этапе 3.
#[cfg_attr(mobile, allow(dead_code))]
pub fn sync_now(app: &AppHandle) {
    kit_tauri::wifi::wake::<_, most_core::Store>(app);
    kit_tauri::cloud::sync_now();
}

/// Значок в трее: открыть «Мост», синхронизировать сейчас, выйти. Нажатие на значок — открыть окно.
#[cfg(desktop)]
pub fn tray(app: &AppHandle) -> Res<()> {
    let tray = kit_tauri::tray::Tray { id: TRAY, tooltip: "Мост", open: "Открыть «Мост»", items: &[("sync", "Синхронизировать сейчас")], quit: "Выйти" };
    kit_tauri::tray::show(app, &tray, |app, item| {
        if item == "sync" {
            sync_now(app);
        }
    })
}

/// Окно закрыли, а «Мост» работает в фоне: один раз сказать, где он теперь.
#[cfg(desktop)]
pub fn hidden_to_tray(app: &AppHandle) {
    use tauri_plugin_notification::NotificationExt;
    let state = app.state::<AppState>();
    if meta(&state, TOLD).is_some() {
        return;
    }
    if let Ok(st) = state.store.lock() {
        let _ = st.set_meta(TOLD, "1");
    }
    let _ = app.notification().builder().title("«Мост» работает в фоне").body("Папки синхронизируются дальше. Открыть или выйти — значок «Моста» рядом с часами.").show();
}

/// Настройки фона для экрана. На телефоне обоих нет — там режимы работы в фоне появятся на этапе 6.
#[derive(Serialize)]
pub struct Background {
    /// Только компьютер: закрытое окно остаётся в трее.
    tray: Option<bool>,
    /// Только компьютер: запускаться вместе с ним — сразу в трей.
    autostart: Option<bool>,
}

#[allow(unused_variables)]
fn autostart_on(app: &AppHandle) -> Option<bool> {
    #[cfg(desktop)]
    {
        Some(kit_tauri::tray::autostart_on(app))
    }
    #[cfg(mobile)]
    None
}

#[tauri::command]
pub fn background_get(app: AppHandle, state: State<'_, AppState>) -> Res<Background> {
    state.guard.check()?;
    Ok(Background { tray: cfg!(desktop).then(|| on(&state, BACKGROUND)), autostart: autostart_on(&app) })
}

/// Включить или выключить работу в трее и запуск вместе с компьютером (без работы в трее он бессмыслен —
/// выключается вместе с ней).
#[tauri::command]
pub fn background_set(app: AppHandle, state: State<'_, AppState>, tray: Option<bool>, autostart: Option<bool>) -> Res<Background> {
    if let Some(t) = tray {
        state.store()?.set_meta(BACKGROUND, if t { "on" } else { "off" }).map_err(err)?;
    }
    #[cfg(desktop)]
    if tray == Some(false) || autostart == Some(false) {
        kit_tauri::tray::set_autostart(&app, false)?;
    } else if autostart == Some(true) {
        kit_tauri::tray::set_autostart(&app, true)?;
    }
    #[cfg(mobile)]
    let _ = autostart;
    background_get(app, state)
}
