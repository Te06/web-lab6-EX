import type { StoryProps } from '../../src/types/post';

const sampleStories: StoryProps[] = [
  { id: 'sample-1', label: 'Mẫu nhật ký 01', initials: '01' },
  { id: 'sample-2', label: 'Mẫu nhật ký 02', initials: '02' },
  { id: 'sample-3', label: 'Mẫu nhật ký 03', initials: '03' },
  { id: 'sample-4', label: 'Mẫu nhật ký 04', initials: '04' },
];

export function StoriesStrip() {
  return (
    <section className="stories-section" aria-labelledby="stories-title">
      <div className="section-heading"><div><p className="eyebrow">CỘNG ĐỒNG</p><h2 id="stories-title">Nhật ký trận đấu</h2></div><span className="sample-note">Nội dung minh họa</span></div>
      <div className="stories-strip">
        {sampleStories.map((story) => <button type="button" className="story" key={story.id} aria-label={`${story.label}, nội dung minh họa`}>
          <span className="story-ring"><span>{story.initials}</span></span><span>{story.label}</span>
        </button>)}
      </div>
    </section>
  );
}
