import { useState } from 'react';
import type { Post } from '../../src/types/post';

export function EvidencePostCard({ post }: { post: Post }) {
  const [liked, setLiked] = useState(false);
  const [verified, setVerified] = useState(false);
  async function share() {
    const url = `${window.location.origin}/#post-${encodeURIComponent(post._id)}`;
    try { await navigator.clipboard.writeText(url); } catch { /* Clipboard access is optional. */ }
  }
  return (
    <article className="post-card" id={`post-${post._id}`}>
      <header className="post-header"><div className="avatar">{post.username.slice(0, 1).toUpperCase()}</div><div><h3>{post.username}</h3><time dateTime={post.createdAt}>{new Date(post.createdAt).toLocaleString('vi-VN')}</time></div><span className="review-badge">Chờ xác minh</span></header>
      {post.sample && <p className="sample-note">Bài viết mẫu — không phải dữ liệu sự kiện thật</p>}
      <p className="post-caption">{post.caption}</p>
      {post.mediaUrl && <img className="post-media" src={post.mediaUrl} alt={`Minh chứng đính kèm: ${post.caption}`} loading="lazy" />}
      <div className="post-actions">
        <button type="button" className="action-button" aria-pressed={liked} aria-label={liked ? 'Bỏ thích bài viết' : 'Thích bài viết'} onClick={() => setLiked(!liked)}>{liked ? '♥ Đã thích' : '♡ Thích'}</button>
        <button type="button" className="action-button" aria-pressed={verified} aria-label={verified ? 'Bỏ xác minh bài viết' : 'Xác minh bài viết'} onClick={() => setVerified(!verified)}>{verified ? '✓ Đã xác minh' : '✓ Xác minh'}</button>
        <button type="button" className="action-button" aria-label="Chia sẻ bài viết" onClick={share}>↗ Chia sẻ</button>
      </div>
    </article>
  );
}
