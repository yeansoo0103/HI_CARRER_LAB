import { JOB_GUIDE } from "../data/guide";
import { FEATURE } from "../data/featureContent";

export default function JobAbout({ id }: { id: string }) {
  const guide = JOB_GUIDE[id];
  if (!guide) return null;
  return (
    <div className="detail-skills">
      <h3>{FEATURE.about}</h3>
      <p>{guide.summary}</p>
      <ul className="guide-tasks">
        {guide.tasks.map((task) => (
          <li key={task}>{task}</li>
        ))}
      </ul>
      <p>{guide.entry}</p>
    </div>
  );
}
