import React, { useRef, useState } from 'react';
import { Upload, RotateCcw, Image as ImageIcon } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import defaultCmsData from '../../data/cms-default.json';

interface AssetSlotCardProps {
  slotId: string;
  title: string;
  hint?: string;
  value: string;
  defaultValue?: string;
  darkPreview?: boolean;
  onChange: (nextUrl: string) => void;
}

export const AssetSlotCard: React.FC<AssetSlotCardProps> = ({
  slotId,
  title,
  hint,
  value,
  defaultValue,
  darkPreview = false,
  onChange,
}) => {
  const { uploadAsset } = useCms();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const handleFile = async (file: File) => {
    setUploading(true);
    const url = await uploadAsset(slotId, file);
    setUploading(false);
    if (url) {
      onChange(url);
    }
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        const file = e.dataTransfer.files?.[0];
        if (file) void handleFile(file);
      }}
      style={{
        backgroundColor: '#fff',
        border: dragOver ? '2px dashed var(--token-royal-blue)' : '1px solid rgba(9, 68, 186, 0.18)',
        borderRadius: '14px',
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        boxShadow: '0 4px 14px rgba(16, 42, 86, 0.05)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
        <div>
          <strong style={{ color: 'var(--token-royal-blue)', fontSize: '15px', display: 'block' }}>
            {title}
          </strong>
          {hint && (
            <span style={{ fontSize: '12px', color: 'rgba(16, 42, 86, 0.7)' }}>{hint}</span>
          )}
        </div>
        {defaultValue && value !== defaultValue && (
          <button
            type="button"
            title="Khôi phục ảnh mặc định"
            onClick={() => onChange(defaultValue)}
            style={{
              background: 'rgba(9, 68, 186, 0.08)',
              color: 'var(--token-royal-blue)',
              border: 'none',
              borderRadius: '8px',
              padding: '6px 8px',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '12px',
              fontWeight: 600,
            }}
          >
            <RotateCcw size={13} />
            Khôi phục
          </button>
        )}
      </div>

      {/* Live Asset Preview */}
      <div
        style={{
          height: '132px',
          borderRadius: '10px',
          backgroundColor: darkPreview ? 'var(--token-royal-blue)' : 'var(--token-warm-cream)',
          backgroundImage: darkPreview
            ? undefined
            : 'radial-gradient(rgba(9, 68, 186, 0.08) 1px, transparent 1px)',
          backgroundSize: '12px 12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '10px',
          overflow: 'hidden',
          border: '1px solid rgba(9, 68, 186, 0.12)',
        }}
      >
        {value ? (
          <img
            src={value}
            alt={title}
            style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
          />
        ) : (
          <ImageIcon size={32} color="#94a3b8" />
        )}
      </div>

      {/* File Upload + URL Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/svg+xml,image/gif"
        className="visually-hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handleFile(file);
          e.target.value = '';
        }}
      />

      <div style={{ display: 'flex', gap: '8px' }}>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          style={{
            backgroundColor: 'var(--token-royal-blue)',
            color: 'var(--token-warm-cream)',
            border: 'none',
            borderRadius: '8px',
            padding: '8px 12px',
            fontSize: '13px',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            flexShrink: 0,
          }}
        >
          <Upload size={14} />
          {uploading ? 'Đang tải...' : 'Tải ảnh PNG/SVG'}
        </button>

        <input
          type="text"
          aria-label={`${title} URL`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/assets/cafe/..."
          style={{
            flex: 1,
            minWidth: 0,
            padding: '7px 10px',
            borderRadius: '8px',
            border: '1px solid rgba(9, 68, 186, 0.25)',
            fontSize: '12px',
            color: 'var(--token-deep-navy)',
          }}
        />
      </div>
    </div>
  );
};

export function getDefaultAssetValue(path: string): string | undefined {
  const parts = path.split('.');
  let cur: unknown = defaultCmsData;
  for (const part of parts) {
    if (cur && typeof cur === 'object' && part in cur) {
      cur = (cur as Record<string, unknown>)[part];
    } else {
      return undefined;
    }
  }
  return typeof cur === 'string' ? cur : undefined;
}
