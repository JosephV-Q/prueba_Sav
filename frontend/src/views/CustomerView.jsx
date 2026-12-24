import React, { useMemo, useState } from 'react';
import {
  ChefHat,
  Clock,
  CreditCard,
  MapPin,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Store,
  Truck,
  Utensils,
} from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import { MENU_CATEGORIES } from '../data/mockData';
import { DishIllustration } from '../components/DishIllustration';

const STEP_MAP = {
  pendiente: 1,
  preparando: 2,
  listo: 3,
  servido: 4,
  pagado: 4,
};

export function CustomerView() {
  const { user, menu, tables, orders, placeOrder, invoices, setPreviewInvoice } = useRestaurant();

  const [selectedCategory, setSelectedCategory] = useState('Todos');
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState([
    { menuId: 'm1', name: 'Carpaccio de Res & Trufa', price: 18.5, qty: 1 },
    { menuId: 'm7', name: 'Spritz Botánico de Pepino & Albahaca', price: 11.0, qty: 2 },
  ]);
  const [deliveryMode, setDeliveryMode] = useState('domicilio');
  const [selectedTable, setSelectedTable] = useState('Mesa 01');
  const [customerName, setCustomerName] = useState(user?.fullName || 'Valeria Gómez');
  const [address, setAddress] = useState('Av. Los Rosales 412, Apto 502');
  const [notes, setNotes] = useState('');
  const [payOnline, setPayOnline] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState('Tarjeta Crédito');
  const [trackedOrderId, setTrackedOrderId] = useState('ORD-1043');

  const filteredMenu = useMemo(() => {
    return menu.filter((item) => {
      const matchCat = selectedCategory === 'Todos' || item.category === selectedCategory;
      const matchQuery =
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.description.toLowerCase().includes(search.toLowerCase());
      return matchCat && matchQuery;
    });
  }, [menu, selectedCategory, search]);

  const addToCart = (item) => {
    if (!item.available) return;
    setCart((prev) => {
      const exists = prev.find((c) => c.menuId === item.id);
      if (exists) {
        return prev.map((c) => (c.menuId === item.id ? { ...c, qty: c.qty + 1 } : c));
      }
      return [...prev, { menuId: item.id, name: item.name, price: item.price, qty: 1 }];
    });
  };

  const updateQty = (menuId, delta) => {
    setCart((prev) =>
      prev
        .map((c) => (c.menuId === menuId ? { ...c, qty: c.qty + delta } : c))
        .filter((c) => c.qty > 0)
    );
  };

  const subtotal = cart.reduce((s, c) => s + c.price * c.qty, 0);
  const tax = subtotal * 0.19;
  const deliveryFee = deliveryMode === 'domicilio' && subtotal > 0 ? 3.5 : 0;
  const total = subtotal + tax + deliveryFee;

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return;
    const created = await placeOrder({
      table: deliveryMode === 'mesa' ? selectedTable : `Domicilio · ${address.slice(0, 18)}`,
      channel: deliveryMode === 'mesa' ? 'QR Mesa' : 'Web / Compra Directa',
      customerName: customerName || user?.fullName || 'Cliente Invitado',
      waiter: deliveryMode === 'mesa' ? 'Auto QR' : 'Web Auto',
      items: cart,
      notes,
      payNow: payOnline,
      paymentMethod,
    });
    if (created) {
      setTrackedOrderId(created.id);
      setCart([]);
      setNotes('');
    }
  };

  const trackedOrder = orders.find((o) => o.id === trackedOrderId) || orders[0];
  const trackedStep = trackedOrder ? STEP_MAP[trackedOrder.status] || 1 : 1;
  const trackedInvoice = trackedOrder
    ? invoices.find((inv) => inv.orderId === trackedOrder.id)
    : null;

  return (
    <div className="space-y-6">
      {/* Editorial Hero Banner */}
      <div className="relative overflow-hidden rounded-lg bg-[#0F2A24] text-[#F6F4EF] p-6 md:p-8 shadow-lg border border-[#183D34]">
        <div className="absolute -right-12 -top-12 w-64 h-64 rounded-full bg-[#C5A059]/10 blur-2xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-sm bg-[#183D34] border border-[#C5A059]/30 text-[#C5A059] text-xs font-semibold tracking-wider uppercase">
              <Sparkles className="w-3.5 h-3.5" />
              Experiencia Gastronómica & Tienda Online
            </div>
            <h2 className="font-display text-3xl md:text-4xl font-semibold tracking-tight">
              Savora Bistró & Cava
            </h2>
            <p className="text-sm text-[#F6F4EF]/75 leading-relaxed">
              Ordena directo a tu mesa o pide a domicilio con seguimiento en vivo desde nuestra cocina.
              Todos tus pedidos se sincronizan al instante con Meseros, Cocina y Facturación.
            </p>
          </div>

          {/* Live Order Tracker */}
          {trackedOrder && (
            <div className="bg-[#183D34]/90 border border-[#C5A059]/30 rounded-lg p-4 w-full sm:min-w-[290px] lg:max-w-sm">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="text-[#C5A059] font-bold tracking-wider uppercase">
                  Seguimiento {trackedOrder.id}
                </span>
                <span className="px-2 py-0.5 rounded-sm bg-[#0F2A24] text-[#F6F4EF] capitalize font-medium">
                  {trackedOrder.status}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1.5 my-2.5">
                {['Recibido', 'Cocina', 'Listo', 'Entregado'].map((label, idx) => {
                  const active = idx + 1 <= trackedStep;
                  return (
                    <div key={label} className="space-y-1">
                      <div
                        className={`h-1.5 rounded-full transition-all ${
                          active ? 'bg-[#C5A059]' : 'bg-[#0F2A24]'
                        }`}
                      />
                      <p
                        className={`text-[10px] text-center ${
                          active ? 'text-[#F6F4EF] font-semibold' : 'text-[#F6F4EF]/40'
                        }`}
                      >
                        {label}
                      </p>
                    </div>
                  );
                })}
              </div>
              <div className="flex items-center justify-between text-[11px] text-[#F6F4EF]/75">
                <span>{trackedOrder.table}</span>
                {trackedInvoice && (
                  <button
                    onClick={() => setPreviewInvoice({ invoice: trackedInvoice, order: trackedOrder })}
                    className="text-[#C5A059] underline hover:text-[#F6F4EF] cursor-pointer"
                  >
                    Ver Factura {trackedInvoice.id}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Split: Menu Catalog + Shopping Bag */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Digital Menu */}
        <div className="xl:col-span-8 space-y-5">
          {/* Filters & Search */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3.5 rounded-lg border border-[#E5E0D5] shadow-xs">
            <div className="flex flex-wrap gap-1.5">
              {MENU_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-[#0F2A24] text-[#F6F4EF]'
                      : 'bg-[#F6F4EF] text-[#3D4743] hover:bg-[#EAE5DA]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="relative sm:w-56">
              <Search className="w-4 h-4 text-[#5C6662] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar plato..."
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#F6F4EF] border border-[#E5E0D5] rounded-md focus:outline-none focus:border-[#0F2A24]"
              />
            </div>
          </div>

          {/* Menu Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredMenu.map((item) => {
              const inCart = cart.find((c) => c.menuId === item.id);
              return (
                <div
                  key={item.id}
                  className={`bg-white rounded-lg border border-[#E5E0D5] p-4 flex flex-col justify-between transition hover:shadow-md ${
                    !item.available ? 'opacity-60' : ''
                  }`}
                >
                  <div className="space-y-3">
                    <DishIllustration item={item} />
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap gap-1 mb-1">
                          {item.tags.map((tag) => (
                            <span
                              key={tag}
                              className="text-[10px] font-semibold px-2 py-0.5 rounded-sm bg-[#F6F4EF] text-[#183D34] border border-[#E5E0D5]"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                        <h3 className="font-bold text-[#141917] text-base leading-snug">
                          {item.name}
                        </h3>
                      </div>
                      <span className="font-display text-xl font-bold text-[#0F2A24] shrink-0">
                        ${item.price.toFixed(2)}
                      </span>
                    </div>
                    <p className="text-xs text-[#5C6662] leading-relaxed">{item.description}</p>
                  </div>

                  <div className="pt-4 mt-3 border-t border-[#F0ECE3] flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] text-[#5C6662] flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#C5A059]" />
                      {item.available ? `${item.prepTime} min aprox.` : 'Agotado temporalmente'}
                    </span>

                    {item.available ? (
                      inCart ? (
                        <div className="flex items-center gap-2 bg-[#0F2A24] text-[#F6F4EF] rounded-md px-2 py-1">
                          <button
                            onClick={() => updateQty(item.id, -1)}
                            className="p-1 hover:text-[#C5A059] cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-xs font-bold w-4 text-center">{inCart.qty}</span>
                          <button
                            onClick={() => updateQty(item.id, 1)}
                            className="p-1 hover:text-[#C5A059] cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => addToCart(item)}
                          className="px-3.5 py-1.5 rounded-md bg-[#0F2A24] text-[#F6F4EF] text-xs font-semibold hover:bg-[#183D34] transition flex items-center gap-1.5 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5 text-[#C5A059]" />
                          Agregar
                        </button>
                      )
                    ) : (
                      <span className="text-xs font-semibold text-[#8B2635]">No disponible</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Checkout */}
        <form
          onSubmit={handleCheckout}
          className="xl:col-span-4 bg-white rounded-lg border border-[#E5E0D5] shadow-sm p-5 space-y-4 xl:sticky xl:top-24"
        >
          <div className="flex items-center justify-between border-b border-[#F0ECE3] pb-3">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-md bg-[#0F2A24] text-[#C5A059] flex items-center justify-center">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-[#141917]">Tu Pedido / Compras</h3>
                <p className="text-[11px] text-[#5C6662]">
                  {cart.reduce((s, c) => s + c.qty, 0)} productos seleccionados
                </p>
              </div>
            </div>
          </div>

          {/* Channel Selector */}
          <div className="grid grid-cols-2 gap-2 p-1 rounded-md bg-[#F6F4EF]">
            <button
              type="button"
              onClick={() => setDeliveryMode('domicilio')}
              className={`py-2 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                deliveryMode === 'domicilio'
                  ? 'bg-[#0F2A24] text-[#F6F4EF] shadow-xs'
                  : 'text-[#5C6662] hover:text-[#141917]'
              }`}
            >
              <Truck className="w-3.5 h-3.5" />
              Domicilio
            </button>
            <button
              type="button"
              onClick={() => setDeliveryMode('mesa')}
              className={`py-2 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                deliveryMode === 'mesa'
                  ? 'bg-[#0F2A24] text-[#F6F4EF] shadow-xs'
                  : 'text-[#5C6662] hover:text-[#141917]'
              }`}
            >
              <Store className="w-3.5 h-3.5" />
              En Mesa (QR)
            </button>
          </div>

          {/* Customer Details */}
          <div className="space-y-2.5">
            <div>
              <label className="text-[11px] font-semibold text-[#5C6662] block mb-1">
                Nombre del Cliente
              </label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-md bg-[#F6F4EF] border border-[#E5E0D5] focus:outline-none focus:border-[#0F2A24]"
              />
            </div>

            {deliveryMode === 'domicilio' ? (
              <div>
                <label className="text-[11px] font-semibold text-[#5C6662] block mb-1">
                  Dirección de Entrega
                </label>
                <div className="relative">
                  <MapPin className="w-3.5 h-3.5 text-[#8B2635] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 text-xs rounded-md bg-[#F6F4EF] border border-[#E5E0D5] focus:outline-none focus:border-[#0F2A24]"
                  />
                </div>
              </div>
            ) : (
              <div>
                <label className="text-[11px] font-semibold text-[#5C6662] block mb-1">
                  Selecciona tu Mesa
                </label>
                <select
                  value={selectedTable}
                  onChange={(e) => setSelectedTable(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-md bg-[#F6F4EF] border border-[#E5E0D5] focus:outline-none focus:border-[#0F2A24]"
                >
                  {tables.map((t) => (
                    <option key={t.id} value={t.number}>
                      {t.number} — {t.zone} ({t.seats} pers.)
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Cart Items */}
          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {cart.length === 0 ? (
              <div className="text-center py-6 bg-[#F6F4EF]/60 rounded-md text-xs text-[#5C6662]">
                <Utensils className="w-5 h-5 mx-auto mb-1.5 text-[#C5A059]" />
                Tu bolsa está vacía. Agrega platos de la carta.
              </div>
            ) : (
              cart.map((c) => (
                <div
                  key={c.menuId}
                  className="flex items-center justify-between gap-2 bg-[#F6F4EF]/70 p-2.5 rounded-md text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-[#141917] truncate">{c.name}</p>
                    <p className="text-[11px] text-[#5C6662]">
                      ${c.price.toFixed(2)} c/u
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => updateQty(c.menuId, -1)}
                      className="w-6 h-6 rounded-md bg-white border border-[#E5E0D5] flex items-center justify-center hover:bg-[#0F2A24] hover:text-white transition cursor-pointer"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-5 text-center font-bold">{c.qty}</span>
                    <button
                      type="button"
                      onClick={() => updateQty(c.menuId, 1)}
                      className="w-6 h-6 rounded-md bg-white border border-[#E5E0D5] flex items-center justify-center hover:bg-[#0F2A24] hover:text-white transition cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Notes & Payment */}
          <div>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Notas para cocina (ej. sin cebolla, término 3/4)..."
              className="w-full px-3 py-2 text-xs rounded-md bg-[#F6F4EF] border border-[#E5E0D5] focus:outline-none focus:border-[#0F2A24]"
            />
          </div>

          <div className="flex items-center justify-between text-xs bg-[#F6F4EF] p-2.5 rounded-md">
            <label className="flex items-center gap-2 font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={payOnline}
                onChange={(e) => setPayOnline(e.target.checked)}
                className="accent-[#0F2A24]"
              />
              Pagar ahora y emitir factura
            </label>
            {payOnline && (
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="text-[11px] bg-white border border-[#E5E0D5] rounded-md px-2 py-1"
              >
                <option>Tarjeta Crédito</option>
                <option>Transferencia</option>
                <option>Billetera Digital</option>
              </select>
            )}
          </div>

          {/* Totals */}
          <div className="border-t border-[#E5E0D5] pt-3 space-y-1 text-xs">
            <div className="flex justify-between text-[#5C6662]">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-[#5C6662]">
              <span>IVA (19%)</span>
              <span>${tax.toFixed(2)}</span>
            </div>
            {deliveryFee > 0 && (
              <div className="flex justify-between text-[#5C6662]">
                <span>Envío Express</span>
                <span>${deliveryFee.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-base font-bold text-[#0F2A24] pt-1">
              <span>Total a Pagar</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={cart.length === 0}
            className="w-full py-3 rounded-md bg-[#0F2A24] text-[#F6F4EF] font-semibold text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-[#183D34] disabled:opacity-40 transition cursor-pointer shadow-sm"
          >
            {payOnline ? <CreditCard className="w-4 h-4 text-[#C5A059]" /> : <ChefHat className="w-4 h-4 text-[#C5A059]" />}
            Confirmar Pedido ({total > 0 ? `$${total.toFixed(2)}` : '$0.00'})
          </button>
        </form>
      </div>
    </div>
  );
}
