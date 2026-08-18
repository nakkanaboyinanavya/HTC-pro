import { OrderPriority, PriorityBreakdown, OrderItem, Product, WarehouseLocation } from '../src/types.ts';

export function calculateOrderPriorityScore(
  priority: OrderPriority,
  deadlineMinutesRemaining: number,
  items: OrderItem[],
  products: Product[],
  locations: WarehouseLocation[]
): PriorityBreakdown {
  // 1. Base Priority Weight (Max 35 points)
  let orderPriorityWeight = 10;
  if (priority === 'Urgent') orderPriorityWeight = 35;
  else if (priority === 'High') orderPriorityWeight = 28;
  else if (priority === 'Medium') orderPriorityWeight = 18;
  else if (priority === 'Normal') orderPriorityWeight = 10;

  // 2. Shipment Deadline Urgency (Max 25 points)
  let deadlineUrgencyWeight = 5;
  if (deadlineMinutesRemaining <= 20) {
    deadlineUrgencyWeight = 25; // Critical SLA cutoff
  } else if (deadlineMinutesRemaining <= 45) {
    deadlineUrgencyWeight = 22; // Approaching cutoff
  } else if (deadlineMinutesRemaining <= 90) {
    deadlineUrgencyWeight = 16;
  } else if (deadlineMinutesRemaining <= 180) {
    deadlineUrgencyWeight = 10;
  } else {
    deadlineUrgencyWeight = 5;
  }

  // 3. Stock Availability & Risk Factor (Max 20 points)
  // Higher score when stock is fully validated and ready; lower if replenishment risk
  let stockAvailabilityWeight = 20;
  const prodMap = new Map<string, Product>();
  products.forEach(p => prodMap.set(p.id, p));

  let hasLowStockItem = false;
  let hasCriticalShortage = false;

  for (const item of items) {
    const prod = prodMap.get(item.productId);
    if (prod) {
      if (prod.quantity <= 0) {
        hasCriticalShortage = true;
      } else if (prod.quantity < 10) {
        hasLowStockItem = true;
      }
    }
  }

  if (hasCriticalShortage) {
    stockAvailabilityWeight = 6;
  } else if (hasLowStockItem) {
    stockAvailabilityWeight = 14;
  } else {
    stockAvailabilityWeight = 20;
  }

  // 4. Warehouse Workload & Location Clustering (Max 20 points)
  // Evaluates whether locations are close together or in high-efficiency picking corridors
  let locationDistanceWeight = 15;
  const uniqueZones = new Set(items.map(i => i.locationId.charAt(0)));
  
  if (uniqueZones.size === 1) {
    // Single zone cluster - ultra fast picking wave
    locationDistanceWeight = 20;
  } else if (uniqueZones.size === 2) {
    locationDistanceWeight = 17;
  } else {
    locationDistanceWeight = 12;
  }

  // Calculate total score (0 - 100)
  const totalScore = Math.min(100, Math.max(0, 
    orderPriorityWeight + deadlineUrgencyWeight + stockAvailabilityWeight + locationDistanceWeight
  ));

  // Determine Level badge
  let level: OrderPriority = 'Normal';
  let label = 'Normal Wave Queue';

  if (totalScore >= 90) {
    level = 'Urgent';
    label = 'PICK FIRST — Immediate SLA Fast-Track';
  } else if (totalScore >= 75) {
    level = 'High';
    label = 'HIGH PRIORITY — Express Dispatch Queue';
  } else if (totalScore >= 60) {
    level = 'Medium';
    label = 'STANDARD — Scheduled Pick Wave';
  } else {
    level = 'Normal';
    label = 'ROUTINE — Consolidated Batch Queue';
  }

  return {
    orderPriorityWeight,
    deadlineUrgencyWeight,
    stockAvailabilityWeight,
    locationDistanceWeight,
    totalScore,
    level,
    label
  };
}
