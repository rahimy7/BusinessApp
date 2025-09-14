// Tipos para órdenes que coinciden con el backend
export interface Order {
  id: number;
  orderNumber: string;
  status: OrderStatus;
  customerId?: number;
  customerName: string;
  customerPhone?: string;
  customerEmail?: string;
  assignedTechnicianId?: number;
  assignedTechnicianName?: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  serviceType: string;
  description: string;
  totalAmount: string;
  scheduledDate?: string;
  completedDate?: string;
  createdAt: string;
  updatedAt: string;
  notes?: string;
  address?: string;
  latitude?: number;
  longitude?: number;
}

export type OrderStatus = 
  | 'pending'
  | 'assigned'
  | 'in_progress'
  | 'completed'
  | 'cancelled'
  | 'on_hold';

export interface CreateOrderRequest {
  customerName: string;
  customerPhone?: string;
  customerEmail?: string;
  serviceType: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  totalAmount: string;
  scheduledDate?: string;
  address?: string;
  notes?: string;
  assignedTechnicianId?: number;
}

export interface UpdateOrderRequest {
  status?: OrderStatus;
  assignedTechnicianId?: number;
  notes?: string;
  completedDate?: string;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
}

export interface OrderMetrics {
  totalOrders: number;
  pendingOrders: number;
  inProgressOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  ordersToday: number;
  todayIncome: number;
}

export interface TechnicianOrderMetrics {
  ordersToday: number;
  pendingOrders: number;
  inProgressOrders: number;
  completedOrders: number;
  todayIncome: number;
}

export interface AssignmentStats {
  totalOrders: number;
  assignedOrders: number;
  unassignedOrders: number;
  assignmentRate: number;
  userStats: TechnicianStats[];
  timestamp: string;
}

export interface TechnicianStats {
  technicianId: number;
  technicianName: string;
  activeOrders: number;
  completedToday: number;
  totalAssigned: number;
}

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