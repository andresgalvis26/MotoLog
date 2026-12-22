import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Archive,
  Building2,
  Calendar,
  CalendarDays,
  Eye,
  Landmark,
  MapPinned,
  Paperclip,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  fetchTaxRecords,
  deleteTaxRecord,
} from '../../services/taxes';
import { fetchMotorcycles } from '../../services/motorcycles';
import Swal from 'sweetalert2';
import { CardGridSkeleton, PageHeaderSkeleton } from '../ui/Skeleton';
import {
  ArchiveFilterButton,
  AttachmentPreview,
  EmptyState,
  ErrorState,
  FilterChips,
  PageHeader,
} from '../ui/Primitives';
import { formatCurrency, formatDate } from '../../utils/format';

const getTotal = (record) => Number(record.departmentalTax || 0) + Number(record.municipalTax || 0);

const TaxHistory = () => {
  const [records, setRecords] = useState([]);
  const [motorcycles, setMotorcycles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [yearFilter, setYearFilter] = useState('all');
  const [showArchived, setShowArchived] = useState(false);
  const [preview, setPreview] = useState({ open: false, url: '', name: '' });

  const closePreview = useCallback(() => {
    setPreview({ open: false, url: '', name: '' });
  }, []);

  const viewAttachment = (fileUrl, fileName) => {
    if (!fileUrl) return;
    setPreview({ open: true, url: fileUrl, name: fileName || 'Comprobante de pago' });
  };

  const loadData = async () => {
    try {
      setLoading(true);
      const [items, motos] = await Promise.all([
        fetchTaxRecords(),
        fetchMotorcycles({ includeArchived: true }),
      ]);
      setRecords(items);
      setMotorcycles(motos);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const getMotorcycleLabel = (plate) => {
    const moto = motorcycles.find((m) => m.plate === plate);
    return moto ? `${moto.brand} ${moto.model}` : plate;
  };

  const isArchivedMotorcycle = (plate) => (
    Boolean(motorcycles.find((m) => m.plate === plate)?.isArchived)
  );

  const handleDelete = (id) => {
    Swal.fire({
      title: '¿Eliminar registro de impuestos?',
      text: 'No podrás revertir esta acción.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#c8342e',
      cancelButtonColor: '#6a756e',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteTaxRecord(id);
          setRecords((prev) => prev.filter((r) => r.id !== id));
          Swal.fire('Eliminado', 'Registro de impuestos eliminado.', 'success');
        } catch (err) {
          Swal.fire('Error', err.message, 'error');
        }
      }
    });
  };

  if (loading) {
    return (
      <div className="page">
        <PageHeaderSkeleton />
        <CardGridSkeleton cards={6} detailRows={3} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="page">
        <PageHeader
          icon={Landmark}
          tone="rose"
          title="Impuestos"
          description="Impuesto departamental y municipal de cada moto, agrupados por año."
        />
        <ErrorState title="No se pudieron cargar los impuestos" message={error} onRetry={loadData} />
      </div>
    );
  }

  const archivedPlates = new Set(
    motorcycles.filter((moto) => moto.isArchived).map((moto) => moto.plate)
  );
  const archivedRecordsCount = records.filter((record) => archivedPlates.has(record.motorcyclePlate)).length;
  const visibleRecords = showArchived
    ? records
    : records.filter((record) => !archivedPlates.has(record.motorcyclePlate));

  const years = [...new Set(visibleRecords.map((record) => Number(record.year)))]
    .filter((year) => Number.isFinite(year))
    .sort((a, b) => b - a);

  const filterOptions = [
    { value: 'all', label: 'Todos los años' },
    ...years.map((year) => ({ value: String(year), label: String(year) })),
  ];

  const filteredRecords = yearFilter === 'all'
    ? visibleRecords
    : visibleRecords.filter((record) => String(record.year) === yearFilter);

  const groupedByYear = filteredRecords.reduce((accumulator, record) => {
    const key = String(record.year);
    if (!accumulator[key]) accumulator[key] = [];
    accumulator[key].push(record);
    return accumulator;
  }, {});

  const sortedYearKeys = Object.keys(groupedByYear).sort((a, b) => Number(b) - Number(a));

  const totals = filteredRecords.reduce((accumulator, record) => ({
    records: accumulator.records + 1,
    departmental: accumulator.departmental + Number(record.departmentalTax || 0),
    municipal: accumulator.municipal + Number(record.municipalTax || 0),
    total: accumulator.total + getTotal(record),
  }), { records: 0, departmental: 0, municipal: 0, total: 0 });

  return (
    <div className="page">
      <PageHeader
        icon={Landmark}
        tone="rose"
        title="Impuestos"
        description="Consulta las motos asociadas y registra el impuesto departamental y municipal de cada año."
        countLabel={`${filteredRecords.length} registro${filteredRecords.length === 1 ? '' : 's'}`}
        action={(
          <Link to="/taxes/new" className="btn btn-primary btn--rose">
            <Plus className="h-4 w-4" />
            Agregar impuesto
          </Link>
        )}
      />

      {records.length === 0 ? (
        <EmptyState
          icon={Landmark}
          tone="rose"
          title="Aún no hay impuestos registrados"
          description="Selecciona una de tus motos, indica el año y guarda los valores de impuesto departamental y municipal."
          action={(
            <Link to="/taxes/new" className="btn btn-primary btn--rose">
              <Plus className="h-4 w-4" />
              Registrar primer impuesto
            </Link>
          )}
        />
      ) : (
        <>
          <div className="filter-row">
            <FilterChips options={filterOptions} value={yearFilter} onChange={setYearFilter} tone="rose" />
            <ArchiveFilterButton
              count={archivedRecordsCount}
              showArchived={showArchived}
              onToggle={() => setShowArchived((value) => !value)}
            />
          </div>

          <div className="kpi-strip">
            <div className="kpi-item">
              <span className="kpi-icon kpi-icon--rose">
                <Landmark className="h-5 w-5" />
              </span>
              <div className="kpi-copy">
                <p className="kpi-label">Registros</p>
                <p className="kpi-value">{totals.records}</p>
                <p className="kpi-help">{yearFilter === 'all' ? 'En todos los años' : `En ${yearFilter}`}</p>
              </div>
            </div>
            <div className="kpi-item">
              <span className="kpi-icon kpi-icon--rose">
                <MapPinned className="h-5 w-5" />
              </span>
              <div className="kpi-copy">
                <p className="kpi-label">Departamental</p>
                <p className="kpi-value kpi-value--money">{formatCurrency(totals.departmental)}</p>
                <p className="kpi-help">Suma parcial</p>
              </div>
            </div>
            <div className="kpi-item">
              <span className="kpi-icon kpi-icon--rose">
                <Building2 className="h-5 w-5" />
              </span>
              <div className="kpi-copy">
                <p className="kpi-label">Municipal</p>
                <p className="kpi-value kpi-value--money">{formatCurrency(totals.municipal)}</p>
                <p className="kpi-help">Suma parcial</p>
              </div>
            </div>
            <div className="kpi-item">
              <span className="kpi-icon kpi-icon--rose">
                <CalendarDays className="h-5 w-5" />
              </span>
              <div className="kpi-copy">
                <p className="kpi-label">Total</p>
                <p className="kpi-value kpi-value--money">{formatCurrency(totals.total)}</p>
                <p className="kpi-help">Departamental + municipal</p>
              </div>
            </div>
          </div>

          {filteredRecords.length === 0 ? (
            visibleRecords.length === 0 && archivedRecordsCount > 0 ? (
              <EmptyState
                icon={Archive}
                tone="rose"
                title="No hay impuestos de motos activas"
                description="Los registros de motocicletas archivadas están ocultos para no mezclarlos con la flota activa."
                action={(
                  <button type="button" onClick={() => setShowArchived(true)} className="btn btn-secondary">
                    <Archive className="h-4 w-4" />
                    Mostrar archivadas ({archivedRecordsCount})
                  </button>
                )}
              />
            ) : (
              <EmptyState
                icon={Landmark}
                tone="rose"
                title="No hay impuestos en este año"
                description="Prueba con otro año o registra un nuevo impuesto."
                action={(
                  <Link to="/taxes/new" className="btn btn-primary btn--rose">
                    <Plus className="h-4 w-4" />
                    Agregar impuesto
                  </Link>
                )}
              />
            )
          ) : (
            sortedYearKeys.map((yearKey) => {
              const yearRecords = groupedByYear[yearKey];
              const yearTotal = yearRecords.reduce((sum, record) => sum + getTotal(record), 0);
              return (
                <section key={yearKey} className="tax-year-group" aria-label={`Impuestos del año ${yearKey}`}>
                  <div className="tax-year-head">
                    <div className="tax-year-title">
                      <h2>{yearKey}</h2>
                      <span>{yearRecords.length} registro{yearRecords.length === 1 ? '' : 's'}</span>
                    </div>
                    <span className="chip chip--rose">
                      Total año: {formatCurrency(yearTotal)}
                    </span>
                  </div>

                  <div className="record-grid">
                    {yearRecords.map((record) => {
                      const archived = isArchivedMotorcycle(record.motorcyclePlate);
                      return (
                        <article key={record.id} className="record-card">
                          <div className="record-main">
                            <div className="record-head">
                              <span className="record-icon record-icon--rose">
                                <Landmark className="h-5 w-5" strokeWidth={1.9} />
                              </span>
                              <div className="record-head-copy">
                                <h3 className="record-title">{getMotorcycleLabel(record.motorcyclePlate)}</h3>
                                <div className="record-chips">
                                  <span className="chip chip--neutral">{record.motorcyclePlate}</span>
                                  <span className="chip chip--rose">{record.year}</span>
                                  {archived ? <span className="chip chip--neutral">Archivada</span> : null}
                                </div>
                              </div>
                            </div>

                            <div className="meta-list">
                              <div className="meta-row">
                                <span className="meta-label">
                                  <MapPinned className="h-4 w-4" />
                                  Departamental
                                </span>
                                <span className="meta-value">{formatCurrency(record.departmentalTax)}</span>
                              </div>
                              <div className="meta-row">
                                <span className="meta-label">
                                  <Building2 className="h-4 w-4" />
                                  Municipal
                                </span>
                                <span className="meta-value">{formatCurrency(record.municipalTax)}</span>
                              </div>
                              <div className="meta-row">
                                <span className="meta-label">
                                  <Calendar className="h-4 w-4" />
                                  Fecha de pago
                                </span>
                                <span className={`meta-value ${record.paymentDate ? '' : 'meta-value--muted'}`}>
                                  {record.paymentDate ? formatDate(record.paymentDate) : 'Sin registrar'}
                                </span>
                              </div>
                              <div className="meta-row">
                                <span className="meta-label">Total anual</span>
                                <span className="meta-value tax-total-value">{formatCurrency(getTotal(record))}</span>
                              </div>
                              {record.fileName && record.fileUrl ? (
                                <button
                                  type="button"
                                  onClick={() => viewAttachment(record.fileUrl, record.fileName)}
                                  className="attachment-link attachment-link--rose mt-1"
                                >
                                  <Paperclip className="h-4 w-4" />
                                  <span>{record.fileName}</span>
                                  <Eye className="h-4 w-4" />
                                </button>
                              ) : (
                                <div className="meta-row">
                                  <span className="meta-label">
                                    <Paperclip className="h-4 w-4" />
                                    Comprobante
                                  </span>
                                  <span className="meta-value meta-value--muted">Sin adjunto</span>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="record-actions">
                            <Link to={`/taxes/edit/${record.id}`} className="record-action record-action--edit">
                              <Pencil className="h-4 w-4" />
                              Editar
                            </Link>
                            <button type="button" onClick={() => handleDelete(record.id)} className="record-action record-action--delete">
                              <Trash2 className="h-4 w-4" />
                              Eliminar
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              );
            })
          )}
        </>
      )}

      <AttachmentPreview preview={preview} onClose={closePreview} />
    </div>
  );
};

export default TaxHistory;
