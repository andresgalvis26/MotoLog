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

const DateInput = ({ id, name, value, onChange, placeholder, className }) => {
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
    if (!isOpen) return undefined;
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target) && !event.target.closest('[data-date-picker-popup="true"]')) {
        setIsOpen(false);
      }
    };
    const handleEscape = (event) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen]);

  const handleDaySelect = (day) => {
    if (day) {
      onChange({ target: { name, value: format(day, 'yyyy-MM-dd') } });
    }
    setIsOpen(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') setIsOpen(false);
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
        className={className || 'input date-trigger'}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
      >
        <span className={`date-value ${selectedDate ? '' : 'is-placeholder'}`}>
          <Calendar className="h-4 w-4 shrink-0 text-[var(--muted-2)]" />
          <span>{displayValue}</span>
        </span>
        <ChevronDown className="chevron h-4 w-4 shrink-0" />
      </button>
      <input type="hidden" name={name} value={value || ''} />
      {isOpen && popupStyle ? createPortal(
        <div
          data-date-picker-popup="true"
          className="cal-popup"
          style={popupStyle}
        >
          <DayPicker
            mode="single"
            selected={selectedDate}
            onSelect={handleDaySelect}
            locale={es}
            showOutsideDays
            className="cal-root"
            classNames={{
              root: 'cal-root',
              months: 'cal-months',
              month: 'cal-month',
              month_caption: 'cal-caption',
              caption_label: 'cal-caption-label',
              nav: 'cal-nav',
              button_previous: 'cal-nav-btn cal-prev',
              button_next: 'cal-nav-btn cal-next',
              chevron: 'cal-chevron',
              month_grid: 'cal-grid',
              weekdays: 'cal-weekdays',
              weekday: 'cal-weekday',
              week: 'cal-week',
              day: 'cal-day',
              day_button: 'cal-day-btn',
              selected: 'cal-selected',
              today: 'cal-today',
              outside: 'cal-outside',
              disabled: 'cal-disabled',
            }}
          />
        </div>,
        document.body
      ) : null}
    </div>
  );
};

export default DateInput;
