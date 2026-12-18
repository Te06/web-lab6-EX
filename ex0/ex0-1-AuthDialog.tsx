import { useId, useState, type FormEvent } from 'react';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { auth } from './ex0-1-firebase';
import { RegistrationSchema, SignInSchema } from './ex0-1-credentials';

type Props = { onClose: () => void };

export function AuthDialog({ onClose }: Props) {
  const emailId = useId();
  const passwordId = useId();
  const nameId = useId();
  const [registering, setRegistering] = useState(false);
  const [message, setMessage] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const raw = Object.fromEntries(data.entries());
    if (!auth) {
      setMessage('Firebase Auth chưa được cấu hình cho ứng dụng này.');
      return;
    }
    const credentials = SignInSchema.safeParse(raw);
    if (!credentials.success) {
      setMessage(credentials.error.issues[0]?.message ?? 'Kiểm tra lại thông tin vừa nhập.');
      return;
    }
    try {
      if (registering) {
        const registration = RegistrationSchema.safeParse(raw);
        if (!registration.success) {
          setMessage(registration.error.issues[0]?.message ?? 'Kiểm tra lại thông tin vừa nhập.');
          return;
        }
        const result = await createUserWithEmailAndPassword(auth, registration.data.email, registration.data.password);
        await updateProfile(result.user, { displayName: registration.data.displayName });
      } else {
        await signInWithEmailAndPassword(auth, credentials.data.email, credentials.data.password);
      }
      onClose();
    } catch {
      setMessage('Không thể xác thực. Kiểm tra thông tin hoặc cấu hình Firebase.');
    }
  }

  return (
    <dialog open aria-labelledby="auth-title" className="auth-dialog">
      <form onSubmit={submit}>
        <div className="dialog-heading">
          <div><p className="eyebrow">TÀI KHOẢN</p><h2 id="auth-title">{registering ? 'Tạo tài khoản' : 'Đăng nhập'}</h2></div>
          <button type="button" className="icon-button" aria-label="Đóng hộp thoại" onClick={onClose}>×</button>
        </div>
        {registering && <label htmlFor={nameId}>Tên hiển thị<input id={nameId} name="displayName" autoComplete="name" required minLength={2} maxLength={60} /></label>}
        <label htmlFor={emailId}>Email<input id={emailId} name="email" type="email" autoComplete="email" required /></label>
        <label htmlFor={passwordId}>Mật khẩu<input id={passwordId} name="password" type="password" autoComplete={registering ? 'new-password' : 'current-password'} required minLength={8} /></label>
        {message && <p className="form-message" role="status">{message}</p>}
        <button className="button button-primary" type="submit">{registering ? 'Đăng ký' : 'Đăng nhập'}</button>
        <button type="button" className="text-button" onClick={() => { setRegistering(!registering); setMessage(''); }}>
          {registering ? 'Đã có tài khoản? Đăng nhập' : 'Tạo tài khoản mới'}
        </button>
      </form>
    </dialog>
  );
}
