import { useId, useState, type FormEvent } from 'react';
import { auth } from '../../ex0/ex0-1/firebase';
import { ALLOWED_MEDIA_TYPES, isAllowedMediaType, matchesImageSignature, MAX_MEDIA_BYTES } from '../ex1-1/uploadPolicy';

type Props = { onUploaded: () => void };
type SignResponse = { uploadUrl: string; publicUrl: string };

export function MediaUpload({ onUploaded }: Props) {
  const fileId = useId();
  const captionId = useId();
  const [progress, setProgress] = useState(0);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage('');
    const form = new FormData(event.currentTarget);
    const file = form.get('media');
    const caption = String(form.get('caption') ?? '').trim();
    if (!(file instanceof File) || file.size === 0) { setMessage('Chọn ảnh cần gửi.'); return; }
    if (!isAllowedMediaType(file.type) || file.size > MAX_MEDIA_BYTES || !(await matchesImageSignature(file))) {
      setMessage('Chỉ nhận JPEG, PNG hoặc WebP hợp lệ, tối đa 5 MB.'); return;
    }
    if (!auth?.currentUser) { setMessage('Đăng nhập Firebase để gửi minh chứng.'); return; }
    setBusy(true); setProgress(0);
    try {
      const token = await auth.currentUser.getIdToken();
      const sign = await fetch('/api/v2/media/sign', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ mimeType: file.type, size: file.size }),
      });
      if (!sign.ok) throw new Error(sign.status === 401 ? 'Phiên đăng nhập đã hết hạn.' : 'Dịch vụ ký upload chưa sẵn sàng.');
      const signed = await sign.json() as SignResponse;
      await new Promise<void>((resolve, reject) => {
        const request = new XMLHttpRequest();
        request.open('PUT', signed.uploadUrl);
        request.setRequestHeader('Content-Type', file.type);
        request.upload.onprogress = (progressEvent) => {
          if (progressEvent.lengthComputable) setProgress(Math.round(progressEvent.loaded / progressEvent.total * 100));
        };
        request.onload = () => request.status >= 200 && request.status < 300 ? resolve() : reject(new Error('Object storage từ chối ảnh.'));
        request.onerror = () => reject(new Error('Không thể kết nối object storage.'));
        request.send(file);
      });
      const save = await fetch('/api/v2/posts', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ caption, mediaUrl: signed.publicUrl }),
      });
      if (!save.ok) throw new Error('Ảnh đã tải lên nhưng chưa lưu được bài viết.');
      event.currentTarget.reset(); setProgress(100); onUploaded(); setMessage('Đã gửi minh chứng.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Không thể gửi minh chứng.');
    } finally { setBusy(false); }
  }

  return <form className="upload-form" onSubmit={submit}>
    <label htmlFor={captionId}>Mô tả minh chứng<textarea id={captionId} name="caption" rows={3} maxLength={1000} placeholder="Mô tả ngắn gọn nội dung cần cộng đồng xem xét" required /></label>
    <label htmlFor={fileId}>Ảnh minh chứng<input id={fileId} name="media" type="file" accept={ALLOWED_MEDIA_TYPES.join(',')} required disabled={busy} /></label>
    {busy && <div className="progress-wrap"><progress max={100} value={progress} aria-label="Tiến trình tải ảnh" /><span>{progress}%</span></div>}
    {message && <p role="status" className="form-message">{message}</p>}
    <button type="submit" className="button button-primary" disabled={busy}>{busy ? 'Đang tải trực tiếp…' : 'Gửi minh chứng'}</button>
  </form>;
}
