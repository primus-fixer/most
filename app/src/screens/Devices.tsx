// Связь по Wi-Fi — общий раздел из kit; здесь — слова приложения. У «Моста» это не раздел настроек,
// а целый экран «Устройства»: связанные устройства, код связи, кто рядом.
import { WifiSection as Section, type WifiWords } from '@primus-fixer/kit/ui';
import { api, inApp, isMobileApp, message, scanQr } from '../api';
import { FEMININE, NAME } from '../ui';

const WORDS: WifiWords = { name: NAME, feminine: FEMININE, files: 'файлов', where: '«Устройства»', port: 47810 };

/** «Устройства»: связанные устройства и связь по коду. */
export default function Devices({ onSynced, synced }: { onSynced: () => void; synced: number }) {
  return (
    <div className="stack" data-synced={synced}>
      <h1 className="screen-title">Устройства</h1>
      <Section api={api} words={WORDS} mobile={isMobileApp} demo={!inApp} scanQr={scanQr} message={message} onSynced={onSynced} wrap={(_hint, children) => <div className="stack-s wifi">{children}</div>} />
    </div>
  );
}
