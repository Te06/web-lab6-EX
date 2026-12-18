import type { Post } from '../src/types/post';
import { EvidencePostCard } from './sprint1-EvidencePostCard';

export function PostStream({ posts, loading }: { posts: Post[]; loading: boolean }) {
  return <section className="stream-section" aria-labelledby="stream-title">
    <div className="section-heading"><div><p className="eyebrow">BẢNG TIN</p><h2 id="stream-title">Dòng minh chứng</h2></div><span className="feed-count">{posts.length} bài</span></div>
    {loading && <p className="muted" role="status">Đang tải bài viết…</p>}
    {!loading && posts.length === 0 && <div className="empty-state"><span aria-hidden="true">◌</span><h3>Chưa có bài viết</h3><p>Minh chứng đã gửi sẽ xuất hiện tại đây sau khi dịch vụ lưu trữ sẵn sàng.</p></div>}
    <div className="post-list">{posts.map((post) => <EvidencePostCard key={post._id} post={post} />)}</div>
  </section>;
}
