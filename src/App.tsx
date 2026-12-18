import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { auth, firebaseReady } from '../ex0/ex0-1/firebase';
import { AuthDialog } from '../ex0/ex0-1/AuthDialog';
import { usePusherDelta } from '../ex0/ex0-2/usePusherDelta';
import { StoriesStrip } from '../ex0/sprint1/StoriesStrip';
import { EvidenceUploadForm } from '../ex0/sprint1/EvidenceUploadForm';
import { PostStream } from '../ex0/sprint1/PostStream';
import { PostSchema, type Post } from './types/post';
import { CareerSkills } from '../ex3/ex3-2/CareerSkills';

const demoPost: Post = {
  _id: 'sample-evidence-01', authorUid: 'sample-user', username: 'Minh họa',
  caption: 'Nội dung mẫu để xem bố cục bài viết. Không mô tả sự kiện hoặc dữ liệu thật.',
  mediaUrl: null, createdAt: new Date('2026-01-01T00:00:00.000Z').toISOString(), sample: true,
};

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authDialog, setAuthDialog] = useState(false);
  const [loading, setLoading] = useState(true);
  const [serviceMessage, setServiceMessage] = useState('');
  const { posts, setPosts } = usePusherDelta([]);

  useEffect(() => {
    if (!auth) return;
    return onAuthStateChanged(auth, (next) => setUser(next));
  }, []);

  const loadPosts = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/v2/posts');
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const result: unknown = await response.json();
      const postsPayload = Array.isArray(result) ? result : (result && typeof result === 'object' && 'posts' in result ? result.posts : undefined);
      if (!Array.isArray(postsPayload)) throw new Error('Invalid response');
      const parsed = PostSchema.array().safeParse(postsPayload);
      if (!parsed.success) throw new Error('Invalid post data');
      const configured = result && typeof result === 'object' && 'configured' in result && result.configured === false;
      setPosts(configured && parsed.data.length === 0 ? [demoPost] : parsed.data);
      setServiceMessage(configured ? 'MongoDB chưa cấu hình. Bài mẫu đang hiển thị, không phải dữ liệu thật.' : '');
    } catch {
      setPosts([demoPost]);
      setServiceMessage('API/MongoDB chưa kết nối. Feed đang hiển thị nội dung minh họa, không phải dữ liệu thật.');
    } finally { setLoading(false); }
  }, [setPosts]);

  useEffect(() => { void loadPosts(); }, [loadPosts]);

  async function handleSignOut() {
    if (auth) await signOut(auth);
    setUser(null);
  }

  return <main className="app-shell">
    <header className="topbar">
      <a className="brand" href="#top" aria-label="Evidence Feed, về đầu trang"><span className="brand-mark">E</span><span>evidence<span className="brand-light">feed</span><small>COMMUNITY DOSSIER</small></span></a>
      <nav className="top-nav" aria-label="Điều hướng chính"><a href="#feed">Bảng tin</a><a href="#career">Kỹ năng</a></nav>
      <div className="account-area">
        {user ? <><span className="account-name">{user.displayName ?? user.email}</span><button className="button button-quiet" type="button" onClick={handleSignOut}>Đăng xuất</button></> : <button className="button button-primary" type="button" onClick={() => setAuthDialog(true)}>Đăng nhập</button>}
      </div>
    </header>

    <section className="hero" id="top">
      <div className="hero-copy"><p className="eyebrow"><span className="live-dot" /> COMMUNITY EVIDENCE FEED</p><h1>Chia sẻ minh chứng.<br /><em>Giữ câu chuyện minh bạch.</em></h1><p className="hero-intro">Không gian cộng đồng để gửi tư liệu, theo dõi nhật ký trận đấu và xem xét nội dung có trách nhiệm.</p><a className="button button-primary hero-cta" href="#submit">Gửi minh chứng <span aria-hidden="true">↗</span></a></div>
      <div className="hero-card" aria-label="Hướng dẫn cộng đồng"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="hero-symbol">E</div><div className="hero-card-label"><span>COMMUNITY DOSSIER</span><span>01 / 03</span></div><p>Evidence<br />over noise.</p></div>
      <div className="hero-index"><span>LAB 06</span><span>COMMUNITY FEED</span><span>01 — 03</span></div>
    </section>

    <div className="service-strip" role="status"><span className="service-indicator" />{serviceMessage || (firebaseReady ? 'Firebase Auth đã cấu hình.' : 'Firebase Auth chưa cấu hình; đăng nhập cần biến môi trường VITE_FIREBASE_*.')}</div>

    <div className="content-grid" id="feed">
      <div className="main-column"><StoriesStrip /><section className="panel" id="submit"><EvidenceUploadForm onUploaded={() => void loadPosts()} /></section><PostStream posts={posts} loading={loading} /></div>
      <aside className="side-column"><section className="panel guidance"><p className="eyebrow">NGUYÊN TẮC CỘNG ĐỒNG</p><h2>Thông tin cần được kiểm chứng.</h2><p>Gắn nhãn nguồn, thời gian và bối cảnh. Nội dung gửi lên không tự động được xác nhận.</p><div className="guidance-rule"><span>01</span><p>Nêu nguồn tư liệu rõ ràng</p></div><div className="guidance-rule"><span>02</span><p>Không suy đoán thay cho bằng chứng</p></div><div className="guidance-rule"><span>03</span><p>Xem xét trước khi chia sẻ lại</p></div></section><section className="panel integrity"><span className="integrity-icon">✓</span><div><p className="eyebrow">TẢI LÊN BẢO MẬT</p><h3>Liên kết ký có thời hạn</h3><p>Ảnh tải trực tiếp đến object storage; khóa lưu trữ không đưa vào mã trình duyệt.</p></div></section></aside>
    </div>

    <section className="career-section" id="career"><CareerSkills /></section>
    <footer className="footer"><a className="brand" href="#top"><span className="brand-mark">E</span><span>evidence<span className="brand-light">feed</span></span></a><p>Lab 6 · Exercise & Sprint workspace</p><a href="#top">Lên đầu trang ↑</a></footer>
    {authDialog && <AuthDialog onClose={() => setAuthDialog(false)} />}
  </main>;
}
