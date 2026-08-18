import React, { useState, useEffect } from 'react';
import { api } from './api.ts';
import { 
  Order, 
  Product, 
  WarehouseLocation, 
  WarehouseBottleneck, 
  AIRecommendation, 
  WarehouseStats, 
  PickingHistoryRecord 
} from './types.ts';
import { Navbar } from './components/Navbar.tsx';
import { Sidebar, NavTab } from './components/Sidebar.tsx';
import { PickingDashboard } from './components/PickingDashboard.tsx';
import { OrderList } from './components/OrderList.tsx';
import { WarehouseMap } from './components/WarehouseMap.tsx';
import { InventoryView } from './components/InventoryView.tsx';
import { BottleneckPanel } from './components/BottleneckPanel.tsx';
import { AIRecommendationPanel } from './components/AIRecommendationPanel.tsx';
import { AnalyticsDashboard } from './components/AnalyticsDashboard.tsx';
import { NewOrderModal } from './components/NewOrderModal.tsx';
import { RefreshCw, AlertCircle } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('smart-picking');
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [locations, setLocations] = useState<WarehouseLocation[]>([]);
  const [bottlenecks, setBottlenecks] = useState<WarehouseBottleneck[]>([]);
  const [recommendations, setRecommendations] = useState<AIRecommendation[]>([]);
  const [stats, setStats] = useState<WarehouseStats | null>(null);
  const [history, setHistory] = useState<PickingHistoryRecord[]>([]);
  
  const [isLoading, setIsLoading] = useState(true);
  const [isResetting, setIsResetting] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isLoadingAudit, setIsLoadingAudit] = useState(false);
  const [isNewOrderModalOpen, setIsNewOrderModalOpen] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  // Show temporary toast message
  const showToast = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  // Load all initial data from backend API
  const loadData = async () => {
    try {
      setIsLoading(true);
      const [
        ordersData,
        inventoryData,
        mapData,
        bottlenecksData,
        recsData,
        statsData,
        historyData
      ] = await Promise.all([
        api.getOrders(),
        api.getInventory(),
        api.getWarehouseMap(),
        api.getBottlenecks(),
        api.getAIRecommendations(),
        api.getStats(),
        api.getHistory()
      ]);

      setOrders(ordersData);
      setProducts(inventoryData);
      setLocations(mapData.locations);
      setBottlenecks(bottlenecksData);
      setRecommendations(recsData);
      setStats(statsData);
      setHistory(historyData);

      // Default select Order #1024 or first pending order
      if (ordersData.length > 0) {
        const defaultOrder = ordersData.find(o => o.id === 1024) || ordersData[0];
        setSelectedOrder(defaultOrder);
      }
    } catch (err) {
      console.error('Failed to load warehouse data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Handle Demo Reset
  const handleResetDemo = async () => {
    setIsResetting(true);
    try {
      await api.resetDemo();
      await loadData();
      showToast('⚡ Demo state reset successfully! Ready for presentation.');
    } catch (err) {
      console.error(err);
    } finally {
      setIsResetting(false);
    }
  };

  // Handle Scenario Selection
  const handleSelectScenario = (scenario: 'rush' | 'bottleneck' | 'stockout') => {
    if (scenario === 'rush') {
      const order1024 = orders.find(o => o.id === 1024);
      if (order1024) {
        setSelectedOrder(order1024);
        setActiveTab('smart-picking');
        showToast('📍 Scenario 1 Loaded: High Priority Multi-Zone Order #1024 (Rahul Sharma)');
      }
    } else if (scenario === 'bottleneck') {
      setActiveTab('bottlenecks');
      showToast('⚠️ Scenario 2 Loaded: Zone A2 Traffic Jam & Spatial Congestion');
    } else if (scenario === 'stockout') {
      const order1027 = orders.find(o => o.id === 1027) || orders[orders.length - 1];
      if (order1027) {
        setSelectedOrder(order1027);
        setActiveTab('smart-picking');
        showToast('📦 Scenario 3 Loaded: Real-time stock shortage & alternate overflow reroute');
      }
    }
  };

  // Handle Start Picking
  const handleStartPicking = async (orderId: number) => {
    setIsProcessing(true);
    try {
      const res = await api.startPicking(orderId);
      setOrders(prev => prev.map(o => o.id === orderId ? res.order : o));
      setSelectedOrder(res.order);
      showToast(`🚀 Smart Picking started for Order #${res.order.orderNumber}! S-Shape route active.`);
    } catch (err) {
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle Single Item Pick with inventory validation
  const handlePickItem = async (params: {
    orderId: number;
    itemId: string;
    scannedBarcode?: string;
    substituteProductId?: string;
  }) => {
    setIsProcessing(true);
    try {
      const res = await api.pickItem(params);
      setOrders(prev => prev.map(o => o.id === params.orderId ? res.order : o));
      setSelectedOrder(res.order);
      // Reload inventory & stats
      const [inv, st] = await Promise.all([api.getInventory(), api.getStats()]);
      setProducts(inv);
      setStats(st);
      showToast('✓ Barcode validated! Item picked successfully.');
    } catch (err: any) {
      throw err;
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle Complete Pick
  const handleCompletePick = async (orderId: number) => {
    setIsProcessing(true);
    try {
      const res = await api.completePick(orderId);
      setOrders(prev => prev.map(o => o.id === orderId ? res.order : o));
      setSelectedOrder(res.order);
      setHistory(prev => [res.historyEntry, ...prev]);
      const st = await api.getStats();
      setStats(st);
      showToast(`🎉 Order #${res.order.orderNumber} picked with 100% accuracy! Ready for Packing.`);
    } catch (err) {
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle Advance Status (Packed -> Shipped)
  const handleAdvanceStatus = async (orderId: number, targetStatus: 'Packed' | 'Shipped') => {
    setIsProcessing(true);
    try {
      const res = await api.advanceOrderStatus(orderId, targetStatus);
      setOrders(prev => prev.map(o => o.id === orderId ? res.order : o));
      setSelectedOrder(res.order);
      showToast(`📦 Order #${res.order.orderNumber} advanced to ${targetStatus}!`);
    } catch (err) {
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle Restock Product
  const handleRestockProduct = async (productId: string) => {
    try {
      const res = await api.restockProduct(productId, 20);
      setProducts(prev => prev.map(p => p.id === productId ? res.product : p));
      showToast(`⚡ Restocked +20 units for ${res.product.name.split('(')[0]}`);
    } catch (err) {
      console.error(err);
    }
  };

  // Handle Re-slot Product
  const handleReslotProduct = async (productId: string, newLocationId: string) => {
    try {
      const res = await api.reslotProduct(productId, newLocationId);
      setProducts(prev => prev.map(p => p.id === productId ? res.product : p));
      const [ord, map] = await Promise.all([api.getOrders(), api.getWarehouseMap()]);
      setOrders(ord);
      setLocations(map.locations);
      if (selectedOrder) {
        const updated = ord.find(o => o.id === selectedOrder.id);
        if (updated) setSelectedOrder(updated);
      }
      showToast(`📍 Re-slotted ${res.product.name.split('(')[0]} to ${res.product.locationLabel}`);
    } catch (err) {
      console.error(err);
    }
  };

  // Handle Live Gemini AI Audit
  const handleRunLiveAudit = async () => {
    setIsLoadingAudit(true);
    try {
      const res = await api.runLiveAIAudit();
      setRecommendations(res.recommendations);
      showToast('🤖 Live Gemini 3.7 Flash AI Audit complete! Recommendations updated.');
    } catch (err) {
      console.error(err);
      showToast('⚠️ AI Audit completed with spatial heuristic recommendations.');
    } finally {
      setIsLoadingAudit(false);
    }
  };

  // Handle New Order Creation
  const handleCreateOrder = async (orderData: {
    customerName: string;
    customerEmail: string;
    priority: string;
    productIds: string[];
  }) => {
    try {
      const newOrder = await api.createOrder(orderData);
      setOrders(prev => [newOrder, ...prev]);
      setSelectedOrder(newOrder);
      setActiveTab('smart-picking');
      showToast(`✨ Test Order #${newOrder.orderNumber} created! AI Route & Score calculated.`);
    } catch (err) {
      console.error(err);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-orange-500 to-amber-500 flex items-center justify-center animate-spin shadow-lg shadow-orange-500/20">
          <RefreshCw className="w-6 h-6 text-white" />
        </div>
        <div className="text-center">
          <h2 className="text-base font-bold">Initializing Smart Warehouse OS</h2>
          <p className="text-xs text-slate-400">Loading spatial grid, product location mapping & AI routing models...</p>
        </div>
      </div>
    );
  }

  const pendingCount = orders.filter(o => o.status === 'Pending').length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans antialiased selection:bg-orange-500 selection:text-white">
      {/* Toast Notification Alert */}
      {notification && (
        <div className="fixed top-20 right-6 z-50 bg-slate-900 border border-orange-500 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-2xl animate-in fade-in slide-in-from-top-2 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-orange-400 animate-ping"></span>
          {notification}
        </div>
      )}

      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        onResetDemo={handleResetDemo}
        isResetting={isResetting}
        onSelectScenario={handleSelectScenario}
        activeOrdersCount={pendingCount}
      />

      {/* Main Body with Sidebar Navigation */}
      <div className="flex-1 flex flex-col lg:flex-row max-w-7xl w-full mx-auto p-3 sm:p-4 md:p-6 gap-4">
        {/* Left Sidebar */}
        <Sidebar
          activeTab={activeTab}
          onSelectTab={(tab) => setActiveTab(tab)}
          pendingOrdersCount={pendingCount}
          bottlenecksCount={bottlenecks.length}
          aiRecommendationsCount={recommendations.length}
          onOpenNewOrderModal={() => setIsNewOrderModalOpen(true)}
        />

        {/* Right Main Content Panel */}
        <main className="flex-1 min-w-0 space-y-4">
          {/* TAB 1: Smart Picking & Route Optimizer (Main Hero Workspace) */}
          {activeTab === 'smart-picking' && selectedOrder && (
            <PickingDashboard
              orders={orders}
              selectedOrder={selectedOrder}
              products={products}
              locations={locations}
              onSelectOrder={(ord) => setSelectedOrder(ord)}
              onStartPicking={handleStartPicking}
              onPickItem={handlePickItem}
              onCompletePick={handleCompletePick}
              onAdvanceStatus={handleAdvanceStatus}
              onRestock={handleRestockProduct}
              isProcessing={isProcessing}
            />
          )}

          {/* TAB 2: Order Selection & Queue */}
          {activeTab === 'orders' && (
            <OrderList
              orders={orders}
              selectedOrderId={selectedOrder?.id}
              onSelectOrder={(ord) => {
                setSelectedOrder(ord);
                setActiveTab('smart-picking');
              }}
              onStartPicking={(ordId) => {
                handleStartPicking(ordId);
                setActiveTab('smart-picking');
              }}
            />
          )}

          {/* TAB 3: Standalone 2D Warehouse Spatial Map & Heatmap */}
          {activeTab === 'warehouse-map' && (
            <div className="space-y-4">
              <WarehouseMap
                locations={locations}
                activeRoute={selectedOrder?.optimizedRoute}
                products={products}
              />
            </div>
          )}

          {/* TAB 4: Inventory & Product Location Mapping */}
          {activeTab === 'inventory' && (
            <InventoryView
              products={products}
              locations={locations}
              onRestockProduct={handleRestockProduct}
              onReslotProduct={handleReslotProduct}
            />
          )}

          {/* TAB 5: AI Warehouse Bottlenecks */}
          {activeTab === 'bottlenecks' && (
            <BottleneckPanel
              bottlenecks={bottlenecks}
              products={products}
              locations={locations}
            />
          )}

          {/* TAB 6: AI Recommendations & Gemini Audit */}
          {activeTab === 'ai-insights' && (
            <AIRecommendationPanel
              recommendations={recommendations}
              onRunLiveAudit={handleRunLiveAudit}
              isLoadingAudit={isLoadingAudit}
            />
          )}

          {/* TAB 7: Operations Analytics */}
          {activeTab === 'analytics' && stats && (
            <AnalyticsDashboard
              stats={stats}
              history={history}
            />
          )}
        </main>
      </div>

      {/* New Order Injection Modal */}
      <NewOrderModal
        products={products}
        isOpen={isNewOrderModalOpen}
        onClose={() => setIsNewOrderModalOpen(false)}
        onCreateOrder={handleCreateOrder}
      />
    </div>
  );
}
