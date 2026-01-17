
import { Mentor, TimeSlot } from './types';

export const INITIAL_MENTORS: Mentor[] = [
  { id: '1', name: '佐藤 美咲', title: 'キャリアコンサルタント', bio: '10年以上の人事経験を持ち、女性のキャリア形成を専門としています。', imageUrl: 'https://picsum.photos/seed/m1/200/200' },
  { id: '2', name: '田中 健一', title: '技術メンター', bio: 'フルスタックエンジニアとして数々のプロジェクトを成功させてきました。', imageUrl: 'https://picsum.photos/seed/m2/200/200' },
  { id: '3', name: '鈴木 陽子', title: '起業支援アドバイザー', bio: '自身も3つの事業を立ち上げた経験から、実践的なアドバイスを提供します。', imageUrl: 'https://picsum.photos/seed/m3/200/200' },
  { id: '4', name: '高橋 雄二', title: 'マーケティングプロ', bio: 'デジタルマーケティングの最前線でSNS戦略を得意としています。', imageUrl: 'https://picsum.photos/seed/m4/200/200' },
  { id: '5', name: '伊藤 恵', title: 'ライフコーチ', bio: '仕事と家庭の両立に悩む方々に寄り添ったコーチングを行います。', imageUrl: 'https://picsum.photos/seed/m5/200/200' },
  { id: '6', name: '渡辺 誠', title: '財務アドバイザー', bio: 'スタートアップの資金調達やキャッシュフロー管理をサポート。', imageUrl: 'https://picsum.photos/seed/m6/200/200' },
  { id: '7', name: '小林 杏奈', title: 'デザインリード', bio: 'UI/UXデザインからブランディングまで幅広く対応可能です。', imageUrl: 'https://picsum.photos/seed/m7/200/200' },
  { id: '8', name: '加藤 直樹', title: 'セールスエキスパート', bio: 'B2B営業の仕組み化とクロージング率向上のプロです。', imageUrl: 'https://picsum.photos/seed/m8/200/200' },
];

// Generate some sample slots for today and tomorrow
const today = new Date();
today.setHours(14, 0, 0, 0);

export const INITIAL_SLOTS: TimeSlot[] = INITIAL_MENTORS.flatMap(m => [
  {
    id: `slot-${m.id}-1`,
    mentorId: m.id,
    startTime: new Date(today.getTime() + 86400000).toISOString(), // Tomorrow
    endTime: new Date(today.getTime() + 86400000 + 1800000).toISOString(),
    isBooked: false
  },
  {
    id: `slot-${m.id}-2`,
    mentorId: m.id,
    startTime: new Date(today.getTime() + 86400000 + 3600000).toISOString(),
    endTime: new Date(today.getTime() + 86400000 + 5400000).toISOString(),
    isBooked: false
  }
]);

export const ADMIN_CREDENTIALS = {
  email: 'info@manabiyamom.com',
  password: 'mom2026'
};
