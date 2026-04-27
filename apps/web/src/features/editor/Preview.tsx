import type { ResumeContent } from '@eh/schema';
import { type TemplateId, templates } from '@eh/templates';
import '@eh/templates/styles.css';

interface Props {
  template: TemplateId;
  content: ResumeContent;
}

export function Preview({ template, content }: Props) {
  const Template = templates[template];
  return (
    <div className="origin-top-left scale-[0.78]">
      <Template content={content} />
    </div>
  );
}
