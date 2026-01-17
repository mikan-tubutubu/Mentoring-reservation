
import React, { useState, useEffect, useCallback } from 'react';
import { Mentor, TimeSlot, ViewState } from './types';
import { INITIAL_MENTORS, INITIAL_SLOTS, ADMIN_CREDENTIALS } from './constants';

const App: React.FC = () => {
  const [mentors, setMentors] = useState<Mentor[]>(INITIAL_MENTORS);
  const [slots, setSlots] = useState<TimeSlot[]>(INITIAL_SLOTS);
  const [view, setView] = useState<ViewState>('HOME');
  const [selectedMentor, setSelectedMentor] = useState<Mentor | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [lastActionMessage, setLastActionMessage] = useState<string | null>(null);

  // Helper: check if date is at least 24h away
  const canModify = (startTime: string) => {
    const start = new Date(startTime).getTime();
    const now = new Date().getTime();
    return (start - now) > (24 * 60 * 60 * 1000);
  };

  // Mock Email Simulation
  const sendEmail = (to: string, subject: string, body: string) => {
    console.log(`[EMAIL SIMULATION] To: ${to}\nSubject: ${subject}\nBody: ${body}`);
    setLastActionMessage(`通知メールが ${to} に送信されました`);
    setTimeout(() => setLastActionMessage(null), 5000);
  };

  const handleBooking = (name: string, email: string, comment: string) => {
    if (!selectedSlot) return;

    const newSlots = slots.map(s => {
      if (s.id === selectedSlot.id) {
        return { ...s, isBooked: true, bookedBy: { name, email, comment } };
      }
      return s;
    });

    setSlots(newSlots);
    
    // Simulate Confirmation Email
    const cancelUrl = `${window.location.origin}/#cancel?id=${selectedSlot.id}`;
    sendEmail(email, '【予約完了】メンタリング面談', 
      `${name}様、ご予約ありがとうございます。\n日時: ${new Date(selectedSlot.startTime).toLocaleString()}\n講師: ${selectedMentor?.name}\n\nキャンセルはこちらから(24時間前まで): ${cancelUrl}`);
    
    // Admin notification
    sendEmail(ADMIN_CREDENTIALS.email, '【新規予約】メンタリング',
      `新規予約がありました。\n生徒: ${name}\nメール: ${email}\n講師: ${selectedMentor?.name}\n時間: ${new Date(selectedSlot.startTime).toLocaleString()}`);

    setView('BOOKING_SUCCESS');
  };

  const handleCancel = (slotId: string) => {
    const slot = slots.find(s => s.id === slotId);
    if (!slot) return;

    if (!isLoggedIn && !canModify(slot.startTime)) {
      alert('予約の24時間前を過ぎているため、システムからのキャンセルはできません。運営(info@manabiyamom.com)へご連絡ください。');
      return;
    }

    const newSlots = slots.map(s => {
      if (s.id === slotId) {
        const bookedEmail = s.bookedBy?.email;
        if (bookedEmail) {
           sendEmail(ADMIN_CREDENTIALS.email, '【キャンセル通知】メンタリング',
            `予約がキャンセルされました。\n講師: ${mentors.find(m => m.id === s.mentorId)?.name}\n時間: ${new Date(s.startTime).toLocaleString()}\n元予約者: ${s.bookedBy?.name}`);
        }
        return { ...s, isBooked: false, bookedBy: undefined };
      }
      return s;
    });

    setSlots(newSlots);
    alert('予約をキャンセルしました。');
    setView('HOME');
  };

  const AdminPanel = () => {
    const [loginEmail, setLoginEmail] = useState('');
    const [loginPass, setLoginPass] = useState('');
    const [newSlotDate, setNewSlotDate] = useState('');
    const [newSlotStart, setNewSlotStart] = useState('');
    const [newSlotEnd, setNewSlotEnd] = useState('');
    const [newSlotMentorId, setNewSlotMentorId] = useState(mentors[0].id);

    if (!isLoggedIn) {
      return (
        <div className="max-w-md mx-auto mt-20 p-8 bg-white rounded-2xl shadow-xl border border-slate-100">
          <h2 className="text-2xl font-bold mb-6 text-slate-800">管理者ログイン</h2>
          <div className="space-y-4">
            <input 
              type="email" placeholder="メールアドレス" 
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500"
              value={loginEmail} onChange={e => setLoginEmail(e.target.value)}
            />
            <input 
              type="password" placeholder="パスワード" 
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500"
              value={loginPass} onChange={e => setLoginPass(e.target.value)}
            />
            <button 
              onClick={() => {
                if(loginEmail === ADMIN_CREDENTIALS.email && loginPass === ADMIN_CREDENTIALS.password) setIsLoggedIn(true);
                else alert('認証に失敗しました');
              }}
              className="w-full bg-indigo-600 text-white p-3 rounded-lg font-bold hover:bg-indigo-700 transition"
            >
              ログイン
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="p-4 md:p-8">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-bold text-slate-800">管理者ダッシュボード</h2>
          <button onClick={() => setIsLoggedIn(false)} className="text-slate-500 underline">ログアウト</button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white p-6 rounded-xl shadow-md border border-slate-100">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <i className="fas fa-plus-circle text-indigo-500"></i> 予約枠の追加
            </h3>
            <div className="space-y-4">
              <select 
                className="w-full p-2 border rounded"
                value={newSlotMentorId} onChange={e => setNewSlotMentorId(e.target.value)}
              >
                {mentors.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
              <div className="grid grid-cols-3 gap-2">
                <input type="date" className="p-2 border rounded" value={newSlotDate} onChange={e => setNewSlotDate(e.target.value)} />
                <input type="time" className="p-2 border rounded" value={newSlotStart} onChange={e => setNewSlotStart(e.target.value)} />
                <input type="time" className="p-2 border rounded" value={newSlotEnd} onChange={e => setNewSlotEnd(e.target.value)} />
              </div>
              <button 
                onClick={() => {
                  if(!newSlotDate || !newSlotStart || !newSlotEnd) return;
                  const start = new Date(`${newSlotDate}T${newSlotStart}`).toISOString();
                  const end = new Date(`${newSlotDate}T${newSlotEnd}`).toISOString();
                  setSlots([...slots, { id: `manual-${Date.now()}`, mentorId: newSlotMentorId, startTime: start, endTime: end, isBooked: false }]);
                  alert('枠を追加しました');
                }}
                className="w-full bg-slate-800 text-white p-2 rounded hover:bg-slate-900 transition"
              >
                追加する
              </button>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-md border border-slate-100">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <i className="fas fa-list text-indigo-500"></i> 予約一覧・枠管理
            </h3>
            <div className="max-h-[500px] overflow-y-auto space-y-3">
              {[...slots].sort((a,b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()).map(s => (
                <div key={s.id} className={`p-4 rounded-lg border flex justify-between items-center ${s.isBooked ? 'bg-orange-50 border-orange-200' : 'bg-slate-50 border-slate-200'}`}>
                  <div>
                    <div className="font-bold">{mentors.find(m => m.id === s.mentorId)?.name}</div>
                    <div className="text-sm text-slate-500">{new Date(s.startTime).toLocaleString()}</div>
                    {s.isBooked && (
                      <div className="mt-2 text-sm bg-white p-2 rounded border">
                        <p><strong>予約者:</strong> {s.bookedBy?.name}</p>
                        <p><strong>Email:</strong> {s.bookedBy?.email}</p>
                        <p className="italic">"{s.bookedBy?.comment}"</p>
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2">
                    {s.isBooked && (
                      <button onClick={() => handleCancel(s.id)} className="bg-orange-500 text-white px-3 py-1 rounded text-xs">強制キャンセル</button>
                    )}
                    <button 
                      onClick={() => setSlots(slots.filter(x => x.id !== s.id))}
                      className="bg-red-500 text-white px-3 py-1 rounded text-xs"
                    >
                      削除
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const BookingForm = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [comment, setComment] = useState('');

    return (
      <div className="max-w-xl mx-auto mt-10 bg-white p-8 rounded-2xl shadow-xl border border-slate-100">
        <button onClick={() => setView('MENTOR_DETAILS')} className="text-indigo-600 mb-6 flex items-center gap-1">
          <i className="fas fa-arrow-left"></i> 戻る
        </button>
        <h2 className="text-2xl font-bold mb-2">予約内容の入力</h2>
        <div className="mb-6 p-4 bg-indigo-50 rounded-lg text-indigo-800">
          <p><strong>講師:</strong> {selectedMentor?.name}</p>
          <p><strong>日時:</strong> {selectedSlot ? new Date(selectedSlot.startTime).toLocaleString() : ''}</p>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">お名前</label>
            <input type="text" required className="w-full p-3 border rounded-lg" value={name} onChange={e => setName(e.target.value)} placeholder="例：山田 太郎" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">メールアドレス</label>
            <input type="email" required className="w-full p-3 border rounded-lg" value={email} onChange={e => setEmail(e.target.value)} placeholder="example@mail.com" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">メッセージ・相談内容 (任意)</label>
            <textarea className="w-full p-3 border rounded-lg h-32" value={comment} onChange={e => setComment(e.target.value)} placeholder="相談したい内容などを自由に入力してください"></textarea>
          </div>
          <button 
            disabled={!name || !email}
            onClick={() => handleBooking(name, email, comment)}
            className={`w-full p-4 rounded-xl font-bold text-white transition ${(!name || !email) ? 'bg-slate-300 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700'}`}
          >
            予約を確定する
          </button>
          <p className="text-xs text-slate-400 text-center mt-4">※24時間前以降のキャンセルは直接運営までご連絡ください。</p>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200 px-4 py-3 flex justify-between items-center">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => setView('HOME')}>
          <div className="bg-indigo-600 w-10 h-10 rounded-lg flex items-center justify-center">
            <i className="fas fa-calendar-check text-white text-xl"></i>
          </div>
          <span className="font-bold text-xl tracking-tight text-slate-800 hidden sm:block">Manabiya Mom</span>
        </div>
        <div className="flex gap-4 items-center">
          <button onClick={() => setView('ADMIN_LOGIN')} className="text-sm font-medium text-slate-500 hover:text-indigo-600 transition">管理者</button>
        </div>
      </nav>

      {/* Global Toast */}
      {lastActionMessage && (
        <div className="fixed bottom-4 right-4 bg-slate-800 text-white px-6 py-3 rounded-full shadow-2xl z-50 animate-bounce">
          {lastActionMessage}
        </div>
      )}

      <main className="container mx-auto max-w-6xl py-8 px-4">
        {view === 'HOME' && (
          <div>
            <div className="text-center mb-12">
              <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-4">メンタリング面談予約</h1>
              <p className="text-slate-500 text-lg">プロフェッショナルな講師陣が、あなたの学びと成長を全力でサポートします。</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {mentors.map(mentor => (
                <div 
                  key={mentor.id} 
                  onClick={() => { setSelectedMentor(mentor); setView('MENTOR_DETAILS'); }}
                  className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition duration-300 cursor-pointer overflow-hidden group"
                >
                  <div className="aspect-square overflow-hidden">
                    <img src={mentor.imageUrl} alt={mentor.name} className="w-full h-full object-cover group-hover:scale-105 transition" />
                  </div>
                  <div className="p-5">
                    <h3 className="text-xl font-bold text-slate-800">{mentor.name}</h3>
                    <p className="text-indigo-600 text-sm font-medium mb-3">{mentor.title}</p>
                    <p className="text-slate-500 text-sm line-clamp-2">{mentor.bio}</p>
                    <div className="mt-4 pt-4 border-t border-slate-50 flex justify-between items-center">
                      <span className="text-xs bg-indigo-50 text-indigo-700 px-2 py-1 rounded">空き枠あり</span>
                      <i className="fas fa-chevron-right text-slate-300"></i>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {view === 'MENTOR_DETAILS' && selectedMentor && (
          <div className="max-w-4xl mx-auto bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100">
            <div className="md:flex">
              <div className="md:w-1/3 bg-slate-50 p-8 flex flex-col items-center border-r">
                <img src={selectedMentor.imageUrl} className="w-48 h-48 rounded-2xl object-cover shadow-lg mb-6" alt={selectedMentor.name} />
                <h2 className="text-2xl font-bold text-slate-800">{selectedMentor.name}</h2>
                <p className="text-indigo-600 font-medium">{selectedMentor.title}</p>
                <button onClick={() => setView('HOME')} className="mt-10 text-slate-400 hover:text-slate-600">
                   ← 一覧に戻る
                </button>
              </div>
              <div className="md:w-2/3 p-8">
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <i className="fas fa-user-circle text-indigo-500"></i> 自己紹介
                </h3>
                <p className="text-slate-600 mb-8 leading-relaxed whitespace-pre-wrap">{selectedMentor.bio}</p>
                
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <i className="fas fa-clock text-indigo-500"></i> 予約可能な枠を選択
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {slots.filter(s => s.mentorId === selectedMentor.id).length === 0 ? (
                    <p className="text-slate-400 col-span-2">現在、予約可能な枠はありません。</p>
                  ) : (
                    slots.filter(s => s.mentorId === selectedMentor.id).map(slot => (
                      <button
                        key={slot.id}
                        disabled={slot.isBooked}
                        onClick={() => { setSelectedSlot(slot); setView('BOOKING'); }}
                        className={`p-4 rounded-xl border text-left transition ${
                          slot.isBooked 
                          ? 'bg-slate-50 border-slate-100 text-slate-300 cursor-not-allowed' 
                          : 'bg-white border-slate-200 hover:border-indigo-500 hover:bg-indigo-50 text-slate-700'
                        }`}
                      >
                        <div className="font-bold">{new Date(slot.startTime).toLocaleDateString('ja-JP')}</div>
                        <div className="text-lg">
                          {new Date(slot.startTime).toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' })} 
                          〜 
                          {new Date(slot.endTime).toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' })}
                        </div>
                        <div className="text-xs mt-1 text-right">{slot.isBooked ? '予約済み' : '選択する'}</div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {view === 'BOOKING' && <BookingForm />}

        {view === 'BOOKING_SUCCESS' && (
          <div className="max-w-md mx-auto mt-20 text-center">
            <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <i className="fas fa-check text-3xl"></i>
            </div>
            <h2 className="text-3xl font-bold mb-4">予約が完了しました！</h2>
            <p className="text-slate-600 mb-8">
              ご入力いただいたメールアドレスに確認メールを送信しました。<br/>
              当日はどうぞよろしくお願いいたします。
            </p>
            <button onClick={() => setView('HOME')} className="bg-slate-900 text-white px-8 py-3 rounded-xl font-bold">トップに戻る</button>
          </div>
        )}

        {view === 'ADMIN_LOGIN' && <AdminPanel />}
        {view === 'ADMIN_DASHBOARD' && <AdminPanel />}
      </main>

      <footer className="mt-20 border-t border-slate-100 py-10 px-4 text-center text-slate-400 text-sm">
        <p>&copy; 2025 Manabiya Mom. All rights reserved.</p>
        <p className="mt-2">お問い合わせ: info@manabiyamom.com</p>
      </footer>
    </div>
  );
};

export default App;
