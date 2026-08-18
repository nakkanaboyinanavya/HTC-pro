import { GoogleGenAI, Type } from "@google/genai";
import { AIRecommendation, Order, Product, WarehouseBottleneck, WarehouseLocation } from "../src/types.ts";

export async function generateWarehouseAIInsights(
  orders: Order[],
  products: Product[],
  locations: WarehouseLocation[],
  bottlenecks: WarehouseBottleneck[]
): Promise<AIRecommendation[]> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    console.log("No GEMINI_API_KEY set, returning advanced rule-based AI recommendations");
    return generateRuleBasedRecommendations(orders, products, locations, bottlenecks);
  }

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });

    const contextData = {
      pendingOrdersCount: orders.filter(o => o.status === 'Pending').length,
      urgentOrders: orders.filter(o => o.priority === 'Urgent' || o.priorityScore >= 90).map(o => ({
        id: o.id,
        customer: o.customerName,
        items: o.items.map(i => `${i.productName} (${i.locationLabel})`),
        deadlineMinutesRemaining: o.deadlineMinutesRemaining,
        score: o.priorityScore
      })),
      lowStockProducts: products.filter(p => p.quantity < 15).map(p => ({
        name: p.name,
        qty: p.quantity,
        loc: p.locationLabel,
        velocity: p.velocity,
        alt: p.alternativeLocationLabel
      })),
      highTrafficLocations: locations.filter(l => l.congestionScore > 65).map(l => ({
        loc: l.label,
        congestion: l.congestionScore,
        picks: l.recentPicksCount
      })),
      activeBottlenecks: bottlenecks.map(b => ({
        zone: b.zone,
        title: b.title,
        metric: b.metric
      }))
    };

    const prompt = `You are the AI Operations Chief at a smart fulfillment warehouse.
Analyze the following real-time warehouse telemetry and generate 4 high-impact, actionable recommendations for warehouse managers and order pickers.

Warehouse Telemetry:
${JSON.stringify(contextData, null, 2)}

Provide recommendations strictly in JSON matching the schema. Focus on:
1. Slotting optimization (moving fast-moving items closer to packing or entrance)
2. Workforce/picker rebalancing in congested aisles
3. Fast-tracking urgent orders with approaching shipment SLAs
4. Proactive stock replenishment from overflow racks before stockouts occur.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are an expert AI logistics and warehouse optimization engineer. Always return structured JSON.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              type: { type: Type.STRING, description: "One of: slotting, workforce, priority, stock, safety" },
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              impact: { type: Type.STRING, description: "Quantifiable benefit like 'Saves 24m walking distance per order'" },
              reasoning: { type: Type.STRING, description: "Data-driven explanation" },
              actionLabel: { type: Type.STRING, description: "Button text like 'Apply Slotting' or 'Dispatch Runner'" },
              priority: { type: Type.STRING, description: "One of: high, medium, low" }
            },
            required: ["id", "type", "title", "description", "impact", "reasoning", "actionLabel", "priority"]
          }
        }
      }
    });

    const text = response.text;
    if (text) {
      const parsed = JSON.parse(text) as any[];
      return parsed.map((item, idx) => ({
        id: item.id || `gemini-rec-${Date.now()}-${idx}`,
        type: (['slotting', 'workforce', 'priority', 'safety', 'stock'].includes(item.type) ? item.type : 'slotting') as any,
        title: item.title,
        description: item.description,
        impact: item.impact,
        reasoning: item.reasoning,
        actionLabel: item.actionLabel || 'Execute Action',
        priority: (['high', 'medium', 'low'].includes(item.priority) ? item.priority : 'medium') as any,
        generatedBy: 'gemini' as const,
        timestamp: new Date().toISOString()
      }));
    }
  } catch (error) {
    console.error("Gemini API call failed, falling back to rule engine:", error);
  }

  return generateRuleBasedRecommendations(orders, products, locations, bottlenecks);
}

function generateRuleBasedRecommendations(
  orders: Order[],
  products: Product[],
  locations: WarehouseLocation[],
  bottlenecks: WarehouseBottleneck[]
): AIRecommendation[] {
  const recommendations: AIRecommendation[] = [];

  // 1. Slotting Recommendation
  const fastMoversFarAway = products.filter(p => p.velocity === 'High' && (p.locationLabel.includes('Shelf-07') || p.locationLabel.includes('Shelf-08')));
  if (fastMoversFarAway.length > 0) {
    const item = fastMoversFarAway[0];
    recommendations.push({
      id: 'rec-slot-01',
      type: 'slotting',
      title: `Move ${item.name.split('(')[0].trim()} inventory closer to Packing Station`,
      description: `Re-slot ${item.sku} from ${item.locationLabel} to Front Bay A1-Shelf-01 directly facing the main packing lane.`,
      impact: 'Reduces round-trip walking distance by 19.4 meters per order (~3.8 km/day saved).',
      reasoning: `Item has high velocity (${item.quantity} units, frequent daily picks) but is situated in a deep bay.`,
      actionLabel: 'Execute Slotting Transfer',
      priority: 'high',
      generatedBy: 'rule-engine',
      timestamp: new Date().toISOString()
    });
  }

  // 2. Workforce Congestion
  const congestedZone = locations.find(l => l.congestionScore > 75);
  if (congestedZone) {
    recommendations.push({
      id: 'rec-workforce-01',
      type: 'workforce',
      title: `Aisle ${congestedZone.aisle} Congestion: Deploy Wave Runner`,
      description: `Aisle ${congestedZone.aisle} currently experiences ${congestedZone.congestionScore}% density with ${congestedZone.recentPicksCount} recent picks.`,
      impact: 'Eliminates picker wait bottlenecks by 38% and avoids aisle cart gridlocks.',
      reasoning: 'Multiple concurrent pick lists intersect in aisle A2 during peak pick cycles.',
      actionLabel: 'Assign Backup Picker',
      priority: 'high',
      generatedBy: 'rule-engine',
      timestamp: new Date().toISOString()
    });
  }

  // 3. Urgent Order SLA
  const urgentOrder = orders.find(o => o.status === 'Pending' && (o.priority === 'Urgent' || o.priorityScore >= 90));
  if (urgentOrder) {
    recommendations.push({
      id: 'rec-priority-01',
      type: 'priority',
      title: `Fast-Track Order #${urgentOrder.orderNumber} (${urgentOrder.customerName})`,
      description: `Order #${urgentOrder.orderNumber} has ${urgentOrder.deadlineMinutesRemaining} minutes remaining until carrier cutoff deadline.`,
      impact: 'Prevents expedited shipment SLA breach and ensures 100% on-time delivery.',
      reasoning: `Calculated priority score is ${urgentOrder.priorityScore}/100 with ${urgentOrder.itemsCount} multi-zone items.`,
      actionLabel: 'Start Pick Now',
      priority: 'high',
      generatedBy: 'rule-engine',
      timestamp: new Date().toISOString()
    });
  }

  // 4. Low stock replenishment
  const lowStock = products.find(p => p.quantity < 10);
  if (lowStock) {
    recommendations.push({
      id: 'rec-stock-01',
      type: 'stock',
      title: `Replenish Low Stock: ${lowStock.name.split('(')[0].trim()}`,
      description: `Stock level at ${lowStock.locationLabel} is ${lowStock.quantity} units (Threshold: 15).`,
      impact: 'Prevents out-of-stock picking hold-ups and avoids manual item substitutions.',
      reasoning: `Active demand is high. Overflow stock is available at ${lowStock.alternativeLocationLabel || 'C3-Shelf-02'}.`,
      actionLabel: 'Initiate Transfer',
      priority: 'medium',
      generatedBy: 'rule-engine',
      timestamp: new Date().toISOString()
    });
  }

  return recommendations;
}
