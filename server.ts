import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import {
  INITIAL_BOTTLENECKS,
  INITIAL_HISTORY,
  INITIAL_LOCATIONS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_RECOMMENDATIONS,
  INITIAL_STATS
} from "./server/warehouseData.ts";
import { optimizePickingRoute } from "./server/routeOptimizer.ts";
import { calculateOrderPriorityScore } from "./server/priorityCalculator.ts";
import { generateWarehouseAIInsights } from "./server/geminiService.ts";
import { Order, Product, WarehouseLocation, WarehouseBottleneck, AIRecommendation, WarehouseStats, PickingHistoryRecord } from "./src/types.ts";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // In-memory persistent database state (reset-able for demo scenarios)
  let locations: WarehouseLocation[] = JSON.parse(JSON.stringify(INITIAL_LOCATIONS));
  let products: Product[] = JSON.parse(JSON.stringify(INITIAL_PRODUCTS));
  let orders: Order[] = JSON.parse(JSON.stringify(INITIAL_ORDERS));
  let bottlenecks: WarehouseBottleneck[] = JSON.parse(JSON.stringify(INITIAL_BOTTLENECKS));
  let recommendations: AIRecommendation[] = JSON.parse(JSON.stringify(INITIAL_RECOMMENDATIONS));
  let stats: WarehouseStats = JSON.parse(JSON.stringify(INITIAL_STATS));
  let history: PickingHistoryRecord[] = JSON.parse(JSON.stringify(INITIAL_HISTORY));

  // Initialize route optimization and priority scores for initial orders
  orders = orders.map(order => {
    const priorityBreakdown = calculateOrderPriorityScore(
      order.priority,
      order.deadlineMinutesRemaining,
      order.items,
      products,
      locations
    );
    const optimizedRoute = optimizePickingRoute(order.id, order.items, locations);
    return {
      ...order,
      priorityScore: priorityBreakdown.totalScore,
      priorityBreakdown,
      optimizedRoute
    };
  });

  // ================= API ROUTES =================

  // 1. Health check
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", warehouse: "Alpha-1 Hub", time: new Date().toISOString() });
  });

  // 2. Orders list
  app.get("/api/orders", (_req, res) => {
    res.json(orders);
  });

  // 3. Single Order by ID
  app.get("/api/orders/:id", (req, res) => {
    const id = parseInt(req.params.id, 10);
    const order = orders.find(o => o.id === id);
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }
    res.json(order);
  });

  // 4. Create New Order (For hackathon live testing)
  app.post("/api/orders", (req, res) => {
    const { customerName, customerEmail, priority, productIds } = req.body;
    
    if (!customerName || !productIds || !Array.isArray(productIds) || productIds.length === 0) {
      return res.status(400).json({ error: "Missing required order fields or productIds" });
    }

    const nextId = orders.length > 0 ? Math.max(...orders.map(o => o.id)) + 1 : 1028;
    const selectedProducts = products.filter(p => productIds.includes(p.id));

    const items = selectedProducts.map((prod, idx) => ({
      id: `item-${nextId}-${idx + 1}`,
      orderId: nextId,
      productId: prod.id,
      productName: prod.name,
      sku: prod.sku,
      locationId: prod.locationId,
      locationLabel: prod.locationLabel,
      quantity: 1,
      picked: false,
      status: 'pending' as const,
      unitPrice: prod.price,
      weightKg: prod.weightKg
    }));

    const deadlineMin = priority === 'Urgent' ? 25 : priority === 'High' ? 45 : priority === 'Medium' ? 120 : 240;
    const priorityBreakdown = calculateOrderPriorityScore(priority || 'Normal', deadlineMin, items, products, locations);
    const optimizedRoute = optimizePickingRoute(nextId, items, locations);

    const newOrder: Order = {
      id: nextId,
      orderNumber: nextId,
      customerName: customerName || 'Valued Customer',
      customerEmail: customerEmail || 'customer@example.com',
      itemsCount: items.length,
      priority: priority || 'Normal',
      priorityScore: priorityBreakdown.totalScore,
      priorityBreakdown,
      status: 'Pending',
      deadlineMinutesRemaining: deadlineMin,
      deadlineTimestamp: new Date(Date.now() + deadlineMin * 60 * 1000).toISOString(),
      estimatedPickingTimeMinutes: optimizedRoute.optimizedTimeMinutes,
      items,
      createdAt: new Date().toISOString(),
      optimizedRoute
    };

    orders.unshift(newOrder);
    res.status(201).json(newOrder);
  });

  // 5. Inventory list
  app.get("/api/inventory", (_req, res) => {
    res.json(products);
  });

  // 6. Restock Product
  app.post("/api/inventory/restock", (req, res) => {
    const { productId, amount } = req.body;
    const product = products.find(p => p.id === productId);
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }
    const added = amount || 20;
    product.quantity += added;

    // Recalculate bottlenecks if low stock was resolved
    bottlenecks = bottlenecks.filter(b => !b.affectedProducts.includes(product.name));

    res.json({ success: true, product, message: `Restocked ${added} units for ${product.name}` });
  });

  // 7. Re-slot Product to new location
  app.post("/api/inventory/reslot", (req, res) => {
    const { productId, newLocationId } = req.body;
    const product = products.find(p => p.id === productId);
    const location = locations.find(l => l.id === newLocationId);

    if (!product || !location) {
      return res.status(400).json({ error: "Invalid product or location" });
    }

    product.locationId = location.id;
    product.locationLabel = location.label;

    // Update pending order items with new location
    orders.forEach(order => {
      order.items.forEach(item => {
        if (item.productId === productId && !item.picked) {
          item.locationId = location.id;
          item.locationLabel = location.label;
        }
      });
      // Re-optimize route
      order.optimizedRoute = optimizePickingRoute(order.id, order.items, locations);
    });

    res.json({ success: true, product, message: `Re-slotted ${product.name} to ${location.label}` });
  });

  // 8. Warehouse Map & Locations
  app.get("/api/warehouse-map", (_req, res) => {
    res.json({
      locations,
      zones: ['Receiving', 'A', 'B', 'C', 'Packing', 'Shipping']
    });
  });

  // 9. Route Optimization API
  app.post("/api/optimize-route", (req, res) => {
    const { orderId, items } = req.body;
    let targetItems = items;
    if (!targetItems && orderId) {
      const order = orders.find(o => o.id === orderId);
      if (order) targetItems = order.items;
    }

    if (!targetItems || !Array.isArray(targetItems)) {
      return res.status(400).json({ error: "Missing items array for route optimization" });
    }

    const route = optimizePickingRoute(orderId || 0, targetItems, locations);
    res.json(route);
  });

  // 10. Start Picking
  app.post("/api/start-picking", (req, res) => {
    const { orderId, pickerName } = req.body;
    const order = orders.find(o => o.id === orderId);
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    order.status = 'In Progress';
    order.assignedPicker = pickerName || 'Warehouse Specialist';
    order.currentStepIndex = 0;

    // Update location congestion
    order.items.forEach(item => {
      const loc = locations.find(l => l.id === item.locationId);
      if (loc) {
        loc.recentPicksCount += 1;
      }
    });

    res.json({ success: true, order });
  });

  // 11. Pick Single Item with Inventory Validation
  app.post("/api/pick-item", (req, res) => {
    const { orderId, itemId, scannedBarcode, substituteProductId } = req.body;
    const order = orders.find(o => o.id === orderId);
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    const item = order.items.find(i => i.id === itemId);
    if (!item) {
      return res.status(404).json({ error: "Item not found in order" });
    }

    const product = products.find(p => p.id === (substituteProductId || item.productId));
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    // Inventory Check
    if (product.quantity < item.quantity) {
      return res.status(400).json({
        error: "INSUFFICIENT_STOCK",
        message: `⚠️ Insufficient stock for ${product.name}. Available: ${product.quantity}`,
        product,
        suggestedAlternative: product.alternativeLocationLabel || 'C3-Shelf-02 (Overflow)',
        similarProduct: products.find(p => p.id === product.similarProductId)
      });
    }

    // Deduct stock
    product.quantity -= item.quantity;
    item.picked = true;
    item.status = substituteProductId ? 'substituted' : 'picked';
    item.scannedBarcode = scannedBarcode || product.sku;
    item.pickedAt = new Date().toISOString();

    // Check if all items in order are picked
    const allPicked = order.items.every(i => i.picked);
    if (allPicked) {
      order.status = 'Picked';
    }

    res.json({ success: true, order, item, remainingStock: product.quantity });
  });

  // 12. Complete Pick & Send to Packing / Shipping
  app.post("/api/complete-pick", (req, res) => {
    const { orderId } = req.body;
    const order = orders.find(o => o.id === orderId);
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    order.status = 'Picked';
    order.items.forEach(i => { i.picked = true; i.status = 'picked'; });

    // Update warehouse stats
    stats.ordersPickedToday += 1;
    if (order.optimizedRoute) {
      stats.totalDistanceSavedKm += Math.round((order.optimizedRoute.originalDistanceMeters - order.optimizedRoute.optimizedDistanceMeters) / 100) / 10;
    }

    // Add to history
    const historyEntry: PickingHistoryRecord = {
      id: `hist-${Date.now()}`,
      orderId: order.id,
      customerName: order.customerName,
      completedAt: new Date().toISOString(),
      itemsCount: order.items.length,
      walkingDistanceM: order.optimizedRoute?.optimizedDistanceMeters || 85,
      durationMinutes: order.optimizedRoute?.optimizedTimeMinutes || 4.2,
      accuracy: 100,
      pickerName: order.assignedPicker || 'Devon Miles (Picker #4)',
      status: 'Completed'
    };
    history.unshift(historyEntry);

    res.json({ success: true, order, historyEntry });
  });

  // 13. Advance Order Status (Picked -> Packed -> Shipped)
  app.post("/api/advance-order-status", (req, res) => {
    const { orderId, targetStatus } = req.body;
    const order = orders.find(o => o.id === orderId);
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    if (targetStatus === 'Packed') {
      order.status = 'Packed';
      order.packedAt = new Date().toISOString();
    } else if (targetStatus === 'Shipped') {
      order.status = 'Shipped';
      order.shippedAt = new Date().toISOString();
    }

    res.json({ success: true, order });
  });

  // 14. Bottlenecks
  app.get("/api/bottlenecks", (_req, res) => {
    res.json(bottlenecks);
  });

  // 15. AI Recommendations
  app.get("/api/ai-recommendations", (_req, res) => {
    res.json(recommendations);
  });

  // 16. Live AI Audit (Calls Gemini 3.7 Flash)
  app.post("/api/ai/live-audit", async (_req, res) => {
    try {
      const generated = await generateWarehouseAIInsights(orders, products, locations, bottlenecks);
      recommendations = generated;
      res.json({ success: true, recommendations });
    } catch (err: any) {
      console.error("Live AI audit error:", err);
      res.status(500).json({ error: "Failed to generate AI audit", message: err.message });
    }
  });

  // 17. Analytics Stats & History
  app.get("/api/stats", (_req, res) => {
    res.json(stats);
  });

  app.get("/api/history", (_req, res) => {
    res.json(history);
  });

  // 18. Reset Demo data
  app.post("/api/reset-demo", (_req, res) => {
    locations = JSON.parse(JSON.stringify(INITIAL_LOCATIONS));
    products = JSON.parse(JSON.stringify(INITIAL_PRODUCTS));
    orders = JSON.parse(JSON.stringify(INITIAL_ORDERS));
    bottlenecks = JSON.parse(JSON.stringify(INITIAL_BOTTLENECKS));
    recommendations = JSON.parse(JSON.stringify(INITIAL_RECOMMENDATIONS));
    stats = JSON.parse(JSON.stringify(INITIAL_STATS));
    history = JSON.parse(JSON.stringify(INITIAL_HISTORY));

    // Recompute routes
    orders = orders.map(order => {
      const priorityBreakdown = calculateOrderPriorityScore(order.priority, order.deadlineMinutesRemaining, order.items, products, locations);
      const optimizedRoute = optimizePickingRoute(order.id, order.items, locations);
      return {
        ...order,
        priorityScore: priorityBreakdown.totalScore,
        priorityBreakdown,
        optimizedRoute
      };
    });

    res.json({ success: true, message: "Demo data reset successfully" });
  });

  // ================= VITE MIDDLEWARE =================

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Smart Warehouse Server running on http://localhost:${PORT}`);
  });
}

startServer();
