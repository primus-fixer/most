import type { Nav } from '../App';
import { Icon, NAME_GEN, Row } from '../ui';

/** «Папки»: папки, которые синхронизирует «Мост», и рисунок моста к каждому устройству. Пока синхронизации
 * папок нет (этапы 2–3) — пустой экран: что здесь появится и что сделать сейчас. На телефоне корзины нет
 * на нижней панели — она здесь, строкой под папками. */
export default function Folders({ nav, phone, synced }: { nav: Nav; phone: boolean; synced: number }) {
  return (
    <div className="stack" data-synced={synced}>
      <h1 className="screen-title">Папки</h1>
      <div className="empty">
        <div className="empty-icon">
          <Icon name="folders" size={32} />
        </div>
        <p className="muted">Синхронизация папок появится в ближайших версиях «{NAME_GEN}». Свяжите устройства заранее — тогда папки сразу пойдут между ними.</p>
        <button type="button" className="btn primary" onClick={() => nav.go({ name: 'devices' })}>
          Связать устройства
        </button>
      </div>
      {phone && (
        <Row label={`Корзина «${NAME_GEN}»`}>
          <button type="button" className="link-btn" onClick={() => nav.go({ name: 'trash' })}>
            Открыть
          </button>
        </Row>
      )}
    </div>
  );
}
