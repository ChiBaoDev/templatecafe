import React from 'react';
import { useCms } from '../../context/CmsContext';
import type { FaqItem } from '../../types/cms';
import { EditableIcon } from '../common/EditableIcon';

interface FaqAccordionProps {
  items: FaqItem[];
  headingId?: string;
}

export const FaqAccordion: React.FC<FaqAccordionProps> = ({ items, headingId }) => {
  const { cms } = useCms();

  return (
    <div
      aria-labelledby={headingId}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        width: '100%',
        maxWidth: '570px',
      }}
    >
      {items.map((faq) => (
        <details key={faq.id} className="faq-details">
          <summary className="faq-summary">
            <span className="faq-icon-box" aria-hidden="true">
              <EditableIcon src={cms.uiIcons.faqPlusIcon} size={20} />
            </span>
            <span>{faq.question}</span>
          </summary>
          <div className="faq-answer">{faq.answer}</div>
        </details>
      ))}
    </div>
  );
};
