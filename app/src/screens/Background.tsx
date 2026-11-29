import { useEffect, useState } from 'react';
import { api, message, type Background } from '../api';
import { Cut } from '../ui';

/** Настройки → «В фоне» (только компьютер): закрытое окно остаётся значком в трее, запуск вместе
 * с компьютером — сразу в трей. У каждого устройства свои. На телефоне раздела пока нет: режимы работы
 * в фоне на Android появятся на этапе 6. */
export default function BackgroundSection({ toast }: { toast: (text: string) => void }) {
  const [b, setB] = useState<Background | null>(null);

  useEffect(() => {
    api.backgroundGet().then(setB, (e) => toast(message(e)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!b || b.tray == null) return null;
  const set = (change: { tray?: boolean; autostart?: boolean }) => api.backgroundSet(change).then(setB, (e) => toast(message(e)));
  const hint = !b.tray ? 'выключено' : b.autostart ? 'в трее, с компьютером' : 'в трее';

  return (
    <Cut id="background" title="В фоне" hint={hint}>
      <label className="check-row">
        <input type="checkbox" role="switch" checked={b.tray} onChange={(e) => set({ tray: e.target.checked })} />
        <span className="row-label">
          <span>Работать в фоне</span>
          <span className="small muted">Закрытое окно остаётся значком рядом с часами, синхронизация идёт дальше. Выйти — из меню значка.</span>
        </span>
      </label>
      {b.autostart != null && b.tray && (
        <label className="check-row">
          <input type="checkbox" role="switch" checked={b.autostart} onChange={(e) => set({ autostart: e.target.checked })} />
          <span className="row-label">
            <span>Запускаться вместе с компьютером</span>
            <span className="small muted">Сразу значком в трее, без окна: папки синхронизируются с самого включения.</span>
          </span>
        </label>
      )}
    </Cut>
  );
}
