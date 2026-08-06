import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { DayPicker } from 'react-day-picker';
import { format, parse, isValid } from 'date-fns';
import { es } from 'date-fns/locale';
import 'react-day-picker/dist/style.css';
import { Calendar, ChevronDown } from 'lucide-react';

const CALENDAR_WIDTH = 320;
const VIEWPORT_GUTTER = 16;
const CALENDAR_HEIGHT = 356;
const MOBILE_BREAKPOINT = 640;

const DateInput = ({ id, name, value, onChange, required, placeholder, className }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  const [popupStyle, setPopupStyle] = useState(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    const updatePosition = () => {
      if (!containerRef.current) return;

      const rect = containerRef.current.getBoundingClientRect();
      const popupWidth = Math.min(CALENDAR_WIDTH, window.innerWidth - VIEWPORT_GUTTER * 2);
      const spaceBelow = window.innerHeight - rect.bottom;
      const openUpwards = spaceBelow < CALENDAR_HEIGHT + 12 && rect.top > CALENDAR_HEIGHT;

      const left = window.innerWidth < MOBILE_BREAKPOINT
        ? Math.max(VIEWPORT_GUTTER, (window.innerWidth - popupWidth) / 2)
        : Math.min(
          Math.max(rect.left, VIEWPORT_GUTTER),
          window.innerWidth - popupWidth - VIEWPORT_GUTTER
        );

      setPopupStyle({
        left,
        top: openUpwards ? rect.top - 8 : rect.bottom + 8,
        transform: openUpwards ? 'translateY(-100%)' : 'none',
        width: popupWidth,
      });
    };

    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);

    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target) && !event.target.closest('[data-date-picker-popup="true"]')) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const handleDaySelect = (day) => {
    if (day) {
      onChange({ target: { name, value: format(day, 'yyyy-MM-dd') } });
    }
    setIsOpen(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
    }

    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setIsOpen((current) => !current);
    }
  };

  const selectedDate = (() => {
    if (!value) return undefined;
    const parsed = parse(value, 'yyyy-MM-dd', new Date());
    return isValid(parsed) ? parsed : undefined;
  })();

  const displayValue = selectedDate
    ? format(selectedDate, 'dd MMM yyyy', { locale: es })
    : placeholder || 'Selecciona una fecha';

  return (
    <div ref={containerRef} className="relative">
      <button
        id={id}
        type="button"
        onClick={() => setIsOpen((current) => !current)}
        onKeyDown={handleKeyDown}
        className={className || 'module-input date-input-trigger'}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
      >
        <span className="flex min-w-0 items-center gap-3">
          <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
          <span className={`truncate text-left ${selectedDate ? 'text-slate-700 dark:text-slate-200' : 'text-slate-400 dark:text-slate-500'}`}>
            {displayValue}
          </span>
        </span>
        <ChevronDown className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      <input type="hidden" name={name} value={value || ''} />
      {isOpen && popupStyle && createPortal(
        <div
          data-date-picker-popup="true"
          className="fixed z-[90] max-w-[calc(100vw-2rem)] rounded-[24px] border border-slate-200/80 bg-white/95 p-3 shadow-[0_24px_70px_-30px_rgba(15,23,42,0.45)] backdrop-blur dark:border-slate-700 dark:bg-slate-900/95"
          style={popupStyle}
        >
          <DayPicker
            mode="single"
            selected={selectedDate}
            onSelect={handleDaySelect}
            locale={es}
            showOutsideDays
            className="motolog-day-picker"
            classNames={{
              root: 'w-full text-sm text-slate-700 dark:text-slate-200',
              months: 'w-full',
              month: 'w-full space-y-3',
              month_caption: 'flex items-center justify-between px-1',
              caption_label: 'text-sm font-semibold capitalize text-slate-800 dark:text-slate-100',
              nav: 'flex items-center gap-1',
              button_previous: 'inline-flex h-8 w-8 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100',
              button_next: 'inline-flex h-8 w-8 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100',
              chevron: 'h-4 w-4 fill-current',
              month_grid: 'w-full border-separate border-spacing-y-1',
              weekdays: 'grid grid-cols-7 gap-1',
              weekday: 'text-center text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-slate-400 dark:text-slate-500',
              week: 'grid grid-cols-7 gap-1',
              day: 'h-10 w-10',
              day_button: 'flex h-10 w-10 items-center justify-center rounded-xl text-sm font-medium text-slate-700 transition-all hover:bg-slate-100 hover:text-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white',
              selected: 'rounded-xl bg-slate-900 text-white shadow-sm hover:bg-slate-900 dark:bg-blue-600 dark:text-white dark:hover:bg-blue-500',
              today: 'font-bold text-blue-600 dark:text-blue-400',
              outside: 'text-slate-300 dark:text-slate-600',
              disabled: 'cursor-not-allowed text-slate-300 dark:text-slate-600',
            }}
          />
        </div>,
        document.body
      )}
    </div>
  );
};

export default DateInput;
