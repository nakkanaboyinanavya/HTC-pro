export type OrderPriority = 'Urgent' | 'High' | 'Medium' | 'Normal';
export type OrderStatus = 'Pending' | 'In Progress' | 'Picked' | 'Packed' | 'Shipped';
export type ItemStatus = 'pending' | 'in_transit' | 'picked' | 'substituted' | 'out_of_stock';
export type ZoneType = 'A' | 'B' | 'C' | 'Receiving' | 'Packing' | 'Shipping';

export interface WarehouseLocation {
  id: string; // e.g. "A1-Shelf-03"
  zone: ZoneType;
  aisle: string; // e.g. "A1"
  shelf: string; // e.g. "Shelf-03"
  x: number; // grid coordinates (0 - 1000)
  y: number;
  label: string;
  congestionScore: number; // 0 to 100
  recentPicksCount: number;
  description: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  locationId: string;
  locationLabel: string;
  alternativeLocationId?: string;
  alternativeLocationLabel?: string;
  similarProductId?: string;
  similarProductName?: string;
  isFragile?: boolean;
  weightKg: number;
  price: number;
  velocity: 'High' | 'Medium' | 'Low';
  imageIcon: string;
}

export interface OrderItem {
  id: string;
  orderId: number;
  productId: string;
  productName: string;
  sku: string;
  locationId: string;
  locationLabel: string;
  quantity: number;
  picked: boolean;
  status: ItemStatus;
  scannedBarcode?: string;
  pickedAt?: string;
  unitPrice: number;
  weightKg: number;
  alternativeLocationLabel?: string;
}

export interface RouteNode {
  id: string;
  type: 'start' | 'pick' | 'packing' | 'shipping' | 'waypoint';
  locationId: string;
  label: string;
  x: number;
  y: number;
  orderIndex: number;
  productId?: string;
  productName?: string;
  itemQuantity?: number;
  distanceMetersFromPrev: number;
  walkingTimeSecFromPrev: number;
  instruction: string;
  aisle: string;
}

export interface PickRoute {
  orderId: number;
  originalSequence: string[];
  optimizedSequence: string[];
  nodes: RouteNode[];
  originalDistanceMeters: number;
  optimizedDistanceMeters: number;
  distanceSavedPercent: number;
  originalTimeMinutes: number;
  optimizedTimeMinutes: number;
  timeSavedMinutes: number;
}

export interface PriorityBreakdown {
  orderPriorityWeight: number; // max 35
  deadlineUrgencyWeight: number; // max 25
  stockAvailabilityWeight: number; // max 20
  locationDistanceWeight: number; // max 20
  totalScore: number; // 0 - 100
  level: OrderPriority;
  label: string;
}

export interface Order {
  id: number;
  orderNumber: number;
  customerName: string;
  customerEmail: string;
  itemsCount: number;
  priority: OrderPriority;
  priorityScore: number;
  priorityBreakdown: PriorityBreakdown;
  status: OrderStatus;
  deadlineMinutesRemaining: number;
  deadlineTimestamp: string;
  estimatedPickingTimeMinutes: number;
  items: OrderItem[];
  createdAt: string;
  assignedPicker?: string;
  optimizedRoute?: PickRoute;
  currentStepIndex?: number;
  packedAt?: string;
  shippedAt?: string;
}

export interface WarehouseBottleneck {
  id: string;
  zone: string;
  locationId?: string;
  severity: 'critical' | 'high' | 'medium';
  title: string;
  description: string;
  metric: string;
  recommendation: string;
  affectedLocations: string[];
  affectedProducts: string[];
  mitigationAction: string;
}

export interface AIRecommendation {
  id: string;
  type: 'slotting' | 'workforce' | 'priority' | 'safety' | 'stock';
  title: string;
  description: string;
  impact: string;
  reasoning: string;
  actionLabel: string;
  priority: 'high' | 'medium' | 'low';
  generatedBy: 'gemini' | 'rule-engine';
  timestamp: string;
}

export interface WarehouseStats {
  averagePickingTimeMin: number;
  averageWalkingDistanceM: number;
  ordersPickedToday: number;
  pickingAccuracyPercent: number;
  delayedOrdersCount: number;
  bottleneckZonesCount: number;
  totalInventoryUnits: number;
  totalDistanceSavedKm: number;
  activeWorkersCount: number;
}

export interface PickingHistoryRecord {
  id: string;
  orderId: number;
  customerName: string;
  completedAt: string;
  itemsCount: number;
  walkingDistanceM: number;
  durationMinutes: number;
  accuracy: number;
  pickerName: string;
  status: 'Completed' | 'Shipped';
}
