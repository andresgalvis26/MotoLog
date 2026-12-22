import React, { useEffect } from 'react';
import { AlertCircle, Archive, ExternalLink, Paperclip, RefreshCw, X } from 'lucide-react';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';

export const PageHeader = ({ icon: Icon, tone = 'blue', title, description, countLabel, action }) => (
  <header className="page-header">
    <div className="page-heading">
      {Icon ? (
        <span className={`page-icon page-icon--${tone}`}>
          <Icon className="h-6 w-6" strokeWidth={1.8} />
        </span>
      ) : null}
      <div>
        <h1 className="page-title">{title}</h1>
        {description ? <p className="page-description">{description}</p> : null}
      </div>
    </div>
    {(countLabel || action) ? (
      <div className="page-actions">
        {countLabel ? <span className="count-pill">{countLabel}</span> : null}
        {action}
      </div>
    ) : null}
  </header>
);

export const EmptyState = ({ icon: Icon, tone = 'blue', title, description, action }) => (
  <div className="state-panel">
    <div className={`state-icon state-icon--${tone}`}>
      {Icon ? <Icon className="h-7 w-7" strokeWidth={1.8} /> : null}
    </div>
    <h2 className="state-title">{title}</h2>
    {description ? <p className="state-text">{description}</p> : null}
    {action}
  </div>
);

export const ErrorState = ({ title, message, onRetry }) => (
  <div className="state-panel">
    <div className="state-icon state-icon--red">
      <AlertCircle className="h-7 w-7" strokeWidth={1.8} />
    </div>
    <h2 className="state-title">{title}</h2>
    <p className="state-text">{message}</p>
    {onRetry ? (
      <button type="button" onClick={onRetry} className="btn btn-primary">
        <RefreshCw className="h-4 w-4" />
        Reintentar
      </button>
    ) : null}
  </div>
);

export const FilterChips = ({ options, value, onChange, tone = 'blue' }) => (
  <div className="filter-bar" role="group" aria-label="Filtrar registros">
    {options.map((option) => (
      <button
        key={option.value}
        type="button"
        onClick={() => onChange(option.value)}
        aria-pressed={value === option.value}
        className={`filter-chip filter-chip--${tone} ${value === option.value ? 'is-active' : ''}`}
      >
        {option.label}
      </button>
    ))}
  </div>
);

export const ArchiveFilterButton = ({ count, showArchived, onToggle }) => {
  if (!count) return null;
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={showArchived}
      className={`filter-chip archive-toggle ${showArchived ? 'is-active' : ''}`}
    >
      <Archive className="h-3.5 w-3.5" />
      {showArchived ? 'Ocultar archivadas' : `Mostrar archivadas (${count})`}
    </button>
  );
};

const IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp', '.svg'];

export const isImageAttachment = (fileUrl, fileName) => {
  if (!fileUrl) return false;
  if (fileUrl.startsWith('data:image/')) return true;
  const target = (fileName || fileUrl).toLowerCase();
  return IMAGE_EXTENSIONS.some((extension) => target.includes(extension));
};

export const AttachmentPreview = ({ preview, onClose }) => {
  useBodyScrollLock(Boolean(preview?.open));

  useEffect(() => {
    if (!preview?.open) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [preview?.open, onClose]);

  if (!preview?.open) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-label={`Vista previa de ${preview.name || 'archivo'}`}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-head">
          <div className="modal-head-copy">
            <span className="modal-head-icon">
              <Paperclip className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="modal-subtitle">Vista previa del archivo</p>
              <h3 className="modal-title">{preview.name || 'Soporte adjunto'}</h3>
            </div>
          </div>
          <button type="button" onClick={onClose} className="modal-close" aria-label="Cerrar vista previa">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="modal-body">
          {isImageAttachment(preview.url, preview.name) ? (
            <div className="preview-image-wrap">
              <img src={preview.url} alt={preview.name || 'Vista previa del archivo'} decoding="async" />
            </div>
          ) : (
            <div className="preview-fallback">
              <span className="preview-fallback-icon">
                <Paperclip className="h-6 w-6" />
              </span>
              <h4 className="panel-title">Vista previa no disponible</h4>
              <p className="state-text mt-1">Este archivo no es una imagen. Ábrelo en una pestaña nueva para revisarlo.</p>
              <a href={preview.url} target="_blank" rel="noreferrer" className="btn btn-primary mt-4">
                <ExternalLink className="h-4 w-4" />
                Abrir archivo
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
