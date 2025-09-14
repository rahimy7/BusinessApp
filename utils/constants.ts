// Estados de órdenes con colores para UI
export const ORDER_STATUS_CONFIG = {
  pending: {
    label: 'Pendiente',
    color: '#FFA500',
    backgroundColor: '#FFF3CD'
  },
  assigned: {
    label: 'Asignada',
    color: '#007BFF',
    backgroundColor: '#D1ECF1'
  },
  in_progress: {
    label: 'En Progreso',
    color: '#28A745',
    backgroundColor: '#D4EDDA'
  },
  completed: {
    label: 'Completada',
    color: '#6F42C1',
    backgroundColor: '#E2E3F3'
  },
  cancelled: {
    label: 'Cancelada',
    color: '#DC3545',
    backgroundColor: '#F8D7DA'
  },
  on_hold: {
    label: 'En Espera',
    color: '#6C757D',
    backgroundColor: '#E2E3E5'
  }
} as const;

// Prioridades de órdenes
export const ORDER_PRIORITIES = {
  low: {
    label: 'Baja',
    color: '#17A2B8',
    backgroundColor: '#D1ECF1',
  },
  medium: {
    label: 'Media',
    color: '#FFC107',
    backgroundColor: '#FFF3CD',
  },
  high: {
    label: 'Alta',
    color: '#DC3545',
    backgroundColor: '#F8D7DA',
  },
  urgent: {
    label: 'Urgente',
    color: '#8B0000',
    backgroundColor: '#FFE6E6',
  },
};