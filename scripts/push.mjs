// 毎朝の通知を送る。GitHub Actions（.github/workflows/morning.yml）から実行される。
// PUSH_CONFIG = アプリの 設定 → 毎朝の通知 で作った JSON（複数台なら配列にしてもいい）。
// リポジトリは公開なので、ログには宛先や鍵を出さないこと。
import webpush from 'web-push';

const raw = process.env.PUSH_CONFIG;
if (!raw) { console.log('PUSH_CONFIG が未設定なのでスキップ'); process.exit(0); }

const list = [].concat(JSON.parse(raw));
const jst = new Date(Date.now() + 9 * 3600e3);
const today = jst.toISOString().slice(0, 10);
const dow = jst.getUTCDay(); // 0 = 日曜
const LINES = [
  '今日のクエストが貼り出された。まずは5分で終わるやつから',
  '連続記録を伸ばすチャンス。1個目を片付けよう',
  '昨日の自分にXPで勝とう',
  '朝のうちに1つ終わらせると、1日がずっと楽になる',
  '週ボスのHPを削りにいこう',
  '経験値はコツコツ積んだ人の味方',
  'まずは水を一杯。それもクエストのうち',
];

let failed = 0;
for (const c of list) {
  const n = c.start ? Math.floor((Date.parse(today) - Date.parse(c.start)) / 864e5) + 1 : 0;
  const title = n > 0 ? `${n}日目のクエストが届いた` : '今日のクエストが届いた';
  const body = dow === 1 ? '新しい週ボスが現れた！今週も削りきろう'
    : dow === 0 ? '週ボス討伐の最終日。残りHPを削りきろう'
    : c.len && n === c.len ? `今日で${c.len}日チャレンジ最終日。走り切ろう`
    : LINES[(n > 0 ? n : jst.getUTCDate()) % LINES.length];
  try {
    const r = await webpush.sendNotification(c.sub, JSON.stringify({ title, body, url: c.url || './' }), {
      TTL: 6 * 3600,
      urgency: 'high',
      vapidDetails: { subject: c.subject, publicKey: c.pub, privateKey: c.priv },
    });
    console.log('送信OK', r.statusCode, title);
  } catch (e) {
    failed++;
    console.error('送信失敗', e.statusCode || '', e.body || e.message);
    if (e.statusCode === 404 || e.statusCode === 410) {
      console.error('→ 通知の登録が切れている。アプリの 設定 → 毎朝の通知 でオンにし直して、PUSH_CONFIG を貼り替えて');
    }
  }
}
process.exit(failed ? 1 : 0);
