import { Header, Icon } from '../ui';

/** Экран, где пока пусто: заголовок и одна фраза о том, что здесь появится. Так пока выглядят
 * «Конфликты», «Корзина» и «Журнал» — они наполнятся вместе с синхронизацией папок (этап 3).
 * С `onBack` — вложенный экран: сверху «Назад» и название (корзина на телефоне открывается из «Папок»). */
export default function Empty({ title, icon, text, onBack }: { title: string; icon: string; text: string; onBack?: () => void }) {
  return (
    <div className="stack">
      {onBack ? <Header title={title} onBack={onBack} /> : <h1 className="screen-title">{title}</h1>}
      <div className="empty">
        <div className="empty-icon">
          <Icon name={icon} size={32} />
        </div>
        <p className="muted">{text}</p>
      </div>
    </div>
  );
}

export const Conflicts = () => <Empty title="Конфликты" icon="conflicts" text="Конфликтов нет. Если файл изменят на двух устройствах, «Мост» его не тронет и спросит здесь, какую версию оставить: свою, с другого устройства или обе." />;

export const Trash = ({ onBack }: { onBack?: () => void }) => <Empty onBack={onBack} title="Корзина" icon="trash" text="Корзина пуста. Сюда попадут файлы, которые удалили или заменили на других устройствах, — их можно будет вернуть." />;

export const Log = () => <Empty title="Журнал" icon="log" text="Здесь будет видно, что и когда «Мост» передал и получил, и почему какой-то файл не прошёл." />;
