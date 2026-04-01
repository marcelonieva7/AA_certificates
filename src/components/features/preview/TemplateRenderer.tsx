'use client';

import React, { memo, useMemo } from 'react';

import Img, { type ImgStatus } from '@/components/UI/Img';
import type { Template, TemplateElement } from '@/types';
import { cn } from '@/lib/utils';

interface CertificateData {
  memberName?: string;
  emissionDate?: string;
  years?: number;
  hasYear?: boolean;
  groupName?: string;
}

interface FlyerData {
  members?: Array<{ id: number | string; name: string; sobrietyDate: string }>;
  monthName?: string;
  year?: number;
  groupName?: string;
}

interface TemplateRendererProps {
  template: Template;
  type: 'certificate' | 'flyer';
  certificateData?: CertificateData;
  flyerData?: FlyerData;
  imgStatus: ImgStatus;
  onImgStatusChange?: (status: ImgStatus) => void;
  className?: string;
  innerRef?: React.RefObject<HTMLDivElement | null>;
}

const resolveElementContent = (
  element: TemplateElement,
  type: 'certificate' | 'flyer',
  certData?: CertificateData,
  flyerData?: FlyerData
): string => {
  if (type === 'certificate' && certData) {
    let content = (element.content ?? element.label).toUpperCase();

    if (element.key === 'memberName') {
      content = (element.content ?? '').replace(/{nombre}/i, certData.memberName ?? '').toUpperCase();
    }
    if (element.key === 'date') {
      const [y, m, d] = (certData.emissionDate ?? '1900-01-01').split('-');
      content = (element.content ?? '').replace('{00/00/0000}', `${d}/${m}/${y}`).toUpperCase();
    }
    if (element.key === 'yearsText') {
      const timeUnit = (certData.years ?? 1) === 1 ? 'año' : 'años';
      content = certData.hasYear
        ? (element.content ?? '').replace(/años/i, timeUnit).replace('{00}', `${certData.years ?? 1}`).toUpperCase()
        : (element.altContent ?? '').toUpperCase();
    }
    if (element.key === 'groupName') {
      content = certData.groupName?.toUpperCase() ?? '';
    }

    return content;
  }

  if (type === 'flyer' && flyerData) {
    if (element.key === 'groupName') return flyerData.groupName ?? '';
    if (element.key === 'month') return (flyerData.monthName ?? '').charAt(0).toUpperCase() + (flyerData.monthName ?? '').slice(1);
    if (element.key === 'year') return String(flyerData.year ?? new Date().getFullYear());
  }

  return element.label;
};

const FlyerListContent: React.FC<{
  element: TemplateElement;
  members?: Array<{ id: number | string; name: string; sobrietyDate: string }>;
}> = ({ element, members }) => (
  <ul className="w-full">
    {members?.map((m) => {
      const date = new Date(m.sobrietyDate.replace('-', '/'));
      let dateStr = '';
      if (m.sobrietyDate.split('-')[0] !== '0000') {
        dateStr = date.toLocaleDateString();
      } else {
        dateStr = date.toLocaleDateString('es-ES', { month: '2-digit', day: 'numeric' });
      }
      return (
        <li
          key={m.id}
          className="flex items-baseline w-full mb-2 pb-1 gap-3"
          style={{ justifyContent: element.align }}
        >
          <span className="font-bold truncate">{m.name}</span>
          <span className="font-bold">{dateStr}</span>
        </li>
      );
    })}
  </ul>
);

export const TemplateRenderer: React.FC<TemplateRendererProps> = memo(function TemplateRenderer({
  template,
  type,
  certificateData,
  flyerData,
  imgStatus,
  onImgStatusChange,
  className,
  innerRef,
}) {
  const aspectRatio = useMemo(
    () => String((template.width ?? 1) / (template.height ?? 1)),
    [template.width, template.height]
  );

  const shouldShowElements = imgStatus === 'loaded';

  return (
    <div
      ref={innerRef}
      className={cn(
        'relative bg-white shadow-2xl overflow-hidden text-black shrink-0 origin-center',
        className
      )}
      style={{
        width: `${template.width}px`,
        height: `${template.height}px`,
      }}
    >
      <Img
        src={template.backgroundUrl}
        alt="Background"
        aspectRatio={aspectRatio}
        imgClassName="object-cover"
        statusP={imgStatus}
        onStatusChange={onImgStatusChange}
      />

      {shouldShowElements && template.elements.map((element) => {
        const isList = element.type === 'list' || element.key === 'anniversaryList';

        if (type === 'flyer' && isList && flyerData?.members) {
          return (
            <div
              key={element.id}
              className="absolute flex items-center"
              style={{
                top: `${element.y}px`,
                left: `${element.x}px`,
                transform: `translate(-50%, -50%) rotate(${element.rotation || 0}deg)`,
                width: element.width ? `${element.width}px` : 'auto',
                height: element.height ? `${element.height}px` : 'auto',
                fontSize: `${element.fontSize}px`,
                color: element.color,
                justifyContent: element.align,
                fontWeight: element.fontWeight,
                fontFamily: element.fontFamily || "'Inter', sans-serif",
                whiteSpace: 'normal',
                overflow: 'hidden',
                wordBreak: 'break-word',
              }}
            >
              <FlyerListContent element={element} members={flyerData.members} />
            </div>
          );
        }

        const content = resolveElementContent(element, type, certificateData, flyerData);

        return (
          <div
            key={element.id}
            className="absolute"
            style={{
              top: `${element.y}px`,
              left: `${element.x}px`,
              transform: `translate(-50%, -50%) rotate(${element.rotation || 0}deg)`,
              width: element.width ? `${element.width}px` : 'auto',
              height: element.height ? `${element.height}px` : 'auto',
              fontSize: `${element.fontSize}px`,
              color: element.color,
              textAlign: element.align,
              fontWeight: element.fontWeight,
              fontFamily: element.fontFamily || "'Inter', sans-serif",
              whiteSpace: type === 'certificate' ? 'pre-wrap' : (element.type === 'list' ? 'normal' : 'nowrap'),
              wordBreak: 'break-word',
              overflow: 'hidden',
            }}
          >
            {content}
          </div>
        );
      })}
    </div>
  );
});

export default TemplateRenderer;
