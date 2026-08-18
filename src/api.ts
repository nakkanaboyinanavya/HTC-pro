import { Order, Product, WarehouseLocation, WarehouseBottleneck, AIRecommendation, WarehouseStats, PickingHistoryRecord, PickRoute } from './types.ts';

export const api = {
  async getOrders(): Promise<Order[]> {
    const res = await fetch('/api/orders');
    if (!res.ok) throw new Error('Failed to fetch orders');
    return res.json();
  },

  async getOrder(id: number): Promise<Order> {
    const res = await fetch(`/api/orders/${id}`);
    if (!res.ok) throw new Error(`Failed to fetch order #${id}`);
    return res.json();
  },

  async createOrder(data: { customerName: string; customerEmail: string; priority: string; productIds: string[] }): Promise<Order> {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to create order');
    return res.json();
  },

  async getInventory(): Promise<Product[]> {
    const res = await fetch('/api/inventory');
    if (!res.ok) throw new Error('Failed to fetch inventory');
    return res.json();
  },

  async restockProduct(productId: string, amount: number = 20): Promise<{ success: boolean; product: Product }> {
    const res = await fetch('/api/inventory/restock', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId, amount }),
    });
    if (!res.ok) throw new Error('Failed to restock product');
    return res.json();
  },

  async reslotProduct(productId: string, newLocationId: string): Promise<{ success: boolean; product: Product }> {
    const res = await fetch('/api/inventory/reslot', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId, newLocationId }),
    });
    if (!res.ok) throw new Error('Failed to reslot product');
    return res.json();
  },

  async getWarehouseMap(): Promise<{ locations: WarehouseLocation[]; zones: string[] }> {
    const res = await fetch('/api/warehouse-map');
    if (!res.ok) throw new Error('Failed to fetch warehouse map');
    return res.json();
  },

  async optimizeRoute(orderId: number, items: any[]): Promise<PickRoute> {
    const res = await fetch('/api/optimize-route', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId, items }),
    });
    if (!res.ok) throw new Error('Failed to optimize route');
    return res.json();
  },

  async startPicking(orderId: number, pickerName: string = 'Devon Miles (Picker #4)'): Promise<{ success: boolean; order: Order }> {
    const res = await fetch('/api/start-picking', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId, pickerName }),
    });
    if (!res.ok) throw new Error('Failed to start picking');
    return res.json();
  },

  async pickItem(params: {
    orderId: number;
    itemId: string;
    scannedBarcode?: string;
    substituteProductId?: string;
  }): Promise<{ success: boolean; order: Order; remainingStock?: number }> {
    const res = await fetch('/api/pick-item', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    const data = await res.json();
    if (!res.ok) {
      const error: any = new Error(data.message || 'Pick verification failed');
      error.data = data;
      throw error;
    }
    return data;
  },

  async completePick(orderId: number): Promise<{ success: boolean; order: Order; historyEntry: PickingHistoryRecord }> {
    const res = await fetch('/api/complete-pick', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId }),
    });
    if (!res.ok) throw new Error('Failed to complete pick');
    return res.json();
  },

  async advanceOrderStatus(orderId: number, targetStatus: 'Packed' | 'Shipped'): Promise<{ success: boolean; order: Order }> {
    const res = await fetch('/api/advance-order-status', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId, targetStatus }),
    });
    if (!res.ok) throw new Error('Failed to advance order status');
    return res.json();
  },

  async getBottlenecks(): Promise<WarehouseBottleneck[]> {
    const res = await fetch('/api/bottlenecks');
    if (!res.ok) throw new Error('Failed to fetch bottlenecks');
    return res.json();
  },

  async getAIRecommendations(): Promise<AIRecommendation[]> {
    const res = await fetch('/api/ai-recommendations');
    if (!res.ok) throw new Error('Failed to fetch AI recommendations');
    return res.json();
  },

  async runLiveAIAudit(): Promise<{ success: boolean; recommendations: AIRecommendation[] }> {
    const res = await fetch('/api/ai/live-audit', { method: 'POST' });
    if (!res.ok) throw new Error('Failed to run live AI audit');
    return res.json();
  },

  async getStats(): Promise<WarehouseStats> {
    const res = await fetch('/api/stats');
    if (!res.ok) throw new Error('Failed to fetch stats');
    return res.json();
  },

  async getHistory(): Promise<PickingHistoryRecord[]> {
    const res = await fetch('/api/history');
    if (!res.ok) throw new Error('Failed to fetch history');
    return res.json();
  },

  async resetDemo(): Promise<{ success: boolean; message: string }> {
    const res = await fetch('/api/reset-demo', { method: 'POST' });
    if (!res.ok) throw new Error('Failed to reset demo data');
    return res.json();
  }
};
