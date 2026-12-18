import { MediaUpload } from '../../ex1/sprint2/MediaUpload';

export function EvidenceUploadForm({ onUploaded }: { onUploaded: () => void }) {
  return <section className="panel upload-panel" aria-labelledby="submit-title">
    <div className="section-heading"><div><p className="eyebrow">ĐÓNG GÓP CỘNG ĐỒNG</p><h2 id="submit-title">Gửi minh chứng</h2></div><span className="status-dot">Có xác thực</span></div>
    <p className="muted">Tệp được gửi trực tiếp tới kho lưu trữ bằng liên kết ký ngắn hạn.</p>
    <MediaUpload onUploaded={onUploaded} />
  </section>;
}
