const skills = [
  ['01', 'Strict typing & runtime schemas', 'TypeScript strict cùng validation schema tại ranh giới dữ liệu.'],
  ['02', 'Modern component architecture', 'Tách thành phần, trạng thái và ranh giới client/server rõ ràng.'],
  ['03', 'Backend & security', 'Xác thực, bảo vệ API và xử lý dữ liệu an toàn.'],
  ['04', 'Automated CI & observability', 'Kiểm tra tự động và theo dõi lỗi, chỉ số trải nghiệm.'],
  ['05', 'AI verification discipline', 'Đọc, kiểm chứng và giải thích kết quả do AI tạo.'],
  ['06', 'MCP & accessibility', 'Xây công cụ cho agent và giao diện có thể tiếp cận.'],
];

export function CareerSkills() {
  return <div className="career-inner"><div className="career-heading"><p className="eyebrow">EXERCISE 3.2 · 2026 CAREER SKILLS</p><h2>Kỹ năng tạo khác biệt<br /><em>bắt đầu từ kiểm chứng.</em></h2><p>Các nhóm năng lực được liệt kê trong slide Lab 6.</p></div><div className="skill-grid">{skills.map(([number, title, detail]) => <article className="skill-card" key={number}><span>{number}</span><h3>{title}</h3><p>{detail}</p></article>)}</div></div>;
}
