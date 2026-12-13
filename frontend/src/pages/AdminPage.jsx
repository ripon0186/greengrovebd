import { useCallback, useEffect, useState } from 'react';
import {
  Boxes,
  FolderTree,
  LogOut,
  PackageCheck,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import { api } from '../lib/api';
import { formatBDT } from '../components/BrandLogo';

const TOKEN_KEY = 'ggbd_admin_token';

const EMPTY_PRODUCT = {
  slug: '',
  category_id: '',
  name_en: '',
  name_bn: '',
  botanical_name: 'Epipremnum aureum',
  short_desc_en: '',
  short_desc_bn: '',
  description_en: '',
  description_bn: '',
  price_bdt: 1400,
  compare_at_bdt: '',
  stock: 15,
  is_featured: false,
  is_bestseller: false,
  is_new_arrival: true,
  is_active: true,
  plant_size_en: 'Medium (10–14 in)',
  plant_size_bn: 'মাঝারি (১০–১৪ ইঞ্চি)',
  light_req_en: 'Bright, indirect light',
  light_req_bn: 'উজ্জ্বল পরোক্ষ আলো',
  water_req_en: 'When top 1–2 in soil feels dry',
  water_req_bn: 'উপরের ১–২ ইঞ্চি মাটি শুকালে',
  humidity_en: '45% – 70% RH',
  humidity_bn: '৪৫% – ৭০% আর্দ্রতা',
  images: ['/images/cat-golden.jpg'],
};

export function AdminPage() {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || '');
  const [email, setEmail] = useState('admin@greengrovebd.com');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [tab, setTab] = useState('products');
  const [metrics, setMetrics] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [notice, setNotice] = useState('');

  // Product editor state
  const [editingProductId, setEditingProductId] = useState(null);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT);
  const [showProductForm, setShowProductForm] = useState(false);

  // Category editor state
  const [catForm, setCatForm] = useState({
    slug: '',
    name_en: '',
    name_bn: '',
    description_en: '',
    description_bn: '',
    image_url: '/images/cat-golden.jpg',
    sort_order: 12,
  });

  useEffect(() => {
    document.title = 'Atelier Admin | GREEN GROVE BD';
  }, []);

  const loadAdminData = useCallback(async (authToken) => {
    try {
      const [m, p, c, o, cust] = await Promise.all([
        api.adminDashboard(authToken),
        api.adminProducts(authToken),
        api.adminCategories(authToken),
        api.adminOrders(authToken),
        api.adminCustomers(authToken),
      ]);
      setMetrics(m);
      setProducts(p);
      setCategories(c);
      setOrders(o);
      setCustomers(cust);
    } catch {
      localStorage.removeItem(TOKEN_KEY);
      setToken('');
    }
  }, []);

  useEffect(() => {
    if (token) loadAdminData(token);
  }, [token, loadAdminData]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await api.adminLogin(email, password);
      localStorage.setItem(TOKEN_KEY, res.access_token);
      setToken(res.access_token);
    } catch (err) {
      setLoginError(err.message);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setToken('');
  };

  const openCreateProduct = () => {
    setEditingProductId(null);
    setProductForm({
      ...EMPTY_PRODUCT,
      category_id: categories[0]?.id || '',
    });
    setShowProductForm(true);
  };

  const openEditProduct = (p) => {
    setEditingProductId(p.id);
    setProductForm({
      slug: p.slug,
      category_id: p.category_id || '',
      name_en: p.name_en,
      name_bn: p.name_bn,
      botanical_name: p.botanical_name,
      short_desc_en: p.short_desc_en,
      short_desc_bn: p.short_desc_bn,
      description_en: p.description_en,
      description_bn: p.description_bn,
      price_bdt: p.price_bdt,
      compare_at_bdt: p.compare_at_bdt || '',
      stock: p.stock,
      is_featured: p.is_featured,
      is_bestseller: p.is_bestseller,
      is_new_arrival: p.is_new_arrival,
      is_active: p.is_active,
      plant_size_en: p.plant_size_en,
      plant_size_bn: p.plant_size_bn,
      light_req_en: p.light_req_en,
      light_req_bn: p.light_req_bn,
      water_req_en: p.water_req_en,
      water_req_bn: p.water_req_bn,
      humidity_en: p.humidity_en,
      humidity_bn: p.humidity_bn,
      images: p.images?.length ? p.images : ['/images/cat-golden.jpg'],
    });
    setShowProductForm(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    const payload = {
      ...productForm,
      category_id: productForm.category_id ? Number(productForm.category_id) : null,
      price_bdt: Number(productForm.price_bdt),
      compare_at_bdt: productForm.compare_at_bdt ? Number(productForm.compare_at_bdt) : null,
      stock: Number(productForm.stock),
      pot_options: [
        { id: 'ceramic-cream', name_en: 'Matte Cream Ceramic', name_bn: 'ম্যাট ক্রিম সিরামিক', price_delta: 0 },
        { id: 'ceramic-forest', name_en: 'Deep Forest Stoneware', name_bn: 'ডিপ ফরেস্ট স্টোনওয়্যার', price_delta: 250 },
      ],
    };

    try {
      if (editingProductId) {
        await api.adminUpdateProduct(token, editingProductId, payload);
        setNotice('Product updated.');
      } else {
        await api.adminCreateProduct(token, payload);
        setNotice('New plant specimen created.');
      }
      setShowProductForm(false);
      loadAdminData(token);
    } catch (err) {
      setNotice(err.message);
    }
  };

  const handleDeleteProduct = async (id) => {
    await api.adminDeleteProduct(token, id);
    setNotice('Product removed.');
    loadAdminData(token);
  };

  const handleQuickStockPrice = async (prod, field, value) => {
    await api.adminUpdateProduct(token, prod.id, { [field]: Number(value) });
    setNotice(`Updated ${prod.name_en} (${field}).`);
    loadAdminData(token);
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    try {
      await api.adminCreateCategory(token, {
        ...catForm,
        sort_order: Number(catForm.sort_order),
      });
      setCatForm({
        slug: '',
        name_en: '',
        name_bn: '',
        description_en: '',
        description_bn: '',
        image_url: '/images/cat-golden.jpg',
        sort_order: categories.length + 1,
      });
      setNotice('Category added.');
      loadAdminData(token);
    } catch (err) {
      setNotice(err.message);
    }
  };

  const handleOrderStatus = async (orderId, status) => {
    await api.adminUpdateOrder(token, orderId, { status });
    setNotice(`Order status updated to ${status}.`);
    loadAdminData(token);
  };

  if (!token) {
    return (
      <div className="max-w-md mx-auto px-4 py-20">
        <div className="p-8 rounded-3xl bg-white/80 border border-[#E9E2D5] shadow-sm space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-full bg-[#183D32]/10 text-[#183D32] flex items-center justify-center mx-auto">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-light text-[#183D32]">Atelier Admin Sign In</h1>
            <p className="text-xs text-[#252923]/65">
              Protected conservatory inventory, pricing & order portal.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-xs font-semibold text-[#183D32] mb-1">
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-[#F7F5EF] border border-[#E9E2D5] text-sm"
              />
            </div>

            <div>
              <label htmlFor="admin-pass" className="block text-xs font-semibold text-[#183D32] mb-1">
                Password
              </label>
              <input
                id="admin-pass"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-[#F7F5EF] border border-[#E9E2D5] text-sm"
              />
            </div>

            {loginError && <p className="text-xs text-[#8C4A3E]">{loginError}</p>}

            <button
              type="submit"
              className="w-full py-3.5 rounded-full bg-[#183D32] text-[#F7F5EF] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#557A5C] transition-colors"
            >
              Sign In
            </button>
          </form>

          <div className="p-3.5 rounded-2xl bg-[#E9E2D5]/55 text-xs text-[#252923]/75 flex items-center justify-between gap-2">
            <span>Demo: admin@greengrovebd.com / GreenGrove@2026</span>
            <button
              type="button"
              onClick={() => {
                setEmail('admin@greengrovebd.com');
                setPassword('GreenGrove@2026');
              }}
              className="px-3 py-1 rounded-full bg-[#183D32] text-[#F7F5EF] text-[11px] shrink-0"
            >
              Fill
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E9E2D5]">
        <div>
          <span className="text-[11px] uppercase tracking-[0.22em] text-[#557A5C] font-semibold">
            GREEN GROVE BD
          </span>
          <h1 className="text-3xl font-light text-[#183D32] mt-1">Conservatory Admin Dashboard</h1>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#E9E2D5] text-xs font-medium hover:bg-[#E9E2D5]"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* Metrics */}
      {metrics && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-white/75 border border-[#E9E2D5]">
            <p className="text-xs uppercase tracking-wider text-[#557A5C]">Total Revenue</p>
            <p className="text-2xl font-semibold text-[#183D32] mt-1">
              {formatBDT(metrics.total_revenue_bdt)}
            </p>
          </div>
          <div className="p-5 rounded-2xl bg-white/75 border border-[#E9E2D5]">
            <p className="text-xs uppercase tracking-wider text-[#557A5C]">Orders (Pending)</p>
            <p className="text-2xl font-semibold text-[#183D32] mt-1">
              {metrics.total_orders} ({metrics.pending_orders})
            </p>
          </div>
          <div className="p-5 rounded-2xl bg-white/75 border border-[#E9E2D5]">
            <p className="text-xs uppercase tracking-wider text-[#557A5C]">Catalog / Low Stock</p>
            <p className="text-2xl font-semibold text-[#183D32] mt-1">
              {metrics.total_products} / {metrics.low_stock_products}
            </p>
          </div>
          <div className="p-5 rounded-2xl bg-white/75 border border-[#E9E2D5]">
            <p className="text-xs uppercase tracking-wider text-[#557A5C]">Newsletter Patrons</p>
            <p className="text-2xl font-semibold text-[#183D32] mt-1">{metrics.newsletter_subscribers}</p>
          </div>
        </div>
      )}

      {notice && (
        <div role="status" className="px-4 py-3 rounded-2xl bg-[#183D32] text-[#F7F5EF] text-xs font-medium">
          {notice}
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'products', label: 'Products & Stock', icon: Boxes },
          { id: 'categories', label: 'Categories', icon: FolderTree },
          { id: 'orders', label: 'Customer Orders', icon: PackageCheck },
          { id: 'customers', label: 'Customers', icon: Users },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold tracking-wider uppercase border transition-colors ${
                tab === item.id
                  ? 'bg-[#183D32] text-[#F7F5EF] border-[#183D32]'
                  : 'bg-white/70 text-[#252923] border-[#E9E2D5] hover:border-[#183D32]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* PRODUCTS TAB */}
      {tab === 'products' && (
        <div className="space-y-5">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-medium text-[#183D32]">Catalog Inventory ({products.length})</h2>
            <button
              type="button"
              onClick={openCreateProduct}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#183D32] text-[#F7F5EF] text-xs uppercase tracking-wider font-semibold hover:bg-[#557A5C]"
            >
              <Plus className="w-4 h-4" />
              <span>Add Plant</span>
            </button>
          </div>

          {showProductForm && (
            <form
              onSubmit={handleSaveProduct}
              className="p-6 rounded-3xl bg-white border border-[#E9E2D5] space-y-4 shadow-sm"
            >
              <h3 className="text-lg font-semibold text-[#183D32]">
                {editingProductId ? 'Edit Plant Product' : 'Add New Plant Product'}
              </h3>
              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">Slug *</label>
                  <input
                    required
                    value={productForm.slug}
                    onChange={(e) => setProductForm({ ...productForm, slug: e.target.value })}
                    placeholder="emerald-pothos-pot"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F5EF] border border-[#E9E2D5] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Name (English) *</label>
                  <input
                    required
                    value={productForm.name_en}
                    onChange={(e) => setProductForm({ ...productForm, name_en: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F5EF] border border-[#E9E2D5] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Name (বাংলা) *</label>
                  <input
                    required
                    value={productForm.name_bn}
                    onChange={(e) => setProductForm({ ...productForm, name_bn: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F5EF] border border-[#E9E2D5] text-sm"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">Category</label>
                  <select
                    value={productForm.category_id}
                    onChange={(e) => setProductForm({ ...productForm, category_id: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F5EF] border border-[#E9E2D5] text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name_en}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Price (BDT) *</label>
                  <input
                    type="number"
                    required
                    min="100"
                    value={productForm.price_bdt}
                    onChange={(e) => setProductForm({ ...productForm, price_bdt: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F5EF] border border-[#E9E2D5] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Stock *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={productForm.stock}
                    onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F5EF] border border-[#E9E2D5] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Image Path</label>
                  <input
                    value={productForm.images[0] || ''}
                    onChange={(e) => setProductForm({ ...productForm, images: [e.target.value] })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F5EF] border border-[#E9E2D5] text-sm"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">Short Description (EN) *</label>
                  <input
                    required
                    value={productForm.short_desc_en}
                    onChange={(e) => setProductForm({ ...productForm, short_desc_en: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F5EF] border border-[#E9E2D5] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Short Description (BN) *</label>
                  <input
                    required
                    value={productForm.short_desc_bn}
                    onChange={(e) => setProductForm({ ...productForm, short_desc_bn: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F5EF] border border-[#E9E2D5] text-sm"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">Full Description (EN) *</label>
                  <textarea
                    required
                    rows={2}
                    value={productForm.description_en}
                    onChange={(e) => setProductForm({ ...productForm, description_en: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F5EF] border border-[#E9E2D5] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Full Description (BN) *</label>
                  <textarea
                    required
                    rows={2}
                    value={productForm.description_bn}
                    onChange={(e) => setProductForm({ ...productForm, description_bn: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F5EF] border border-[#E9E2D5] text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-5 text-xs">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={productForm.is_featured}
                    onChange={(e) => setProductForm({ ...productForm, is_featured: e.target.checked })}
                  />
                  Featured
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={productForm.is_bestseller}
                    onChange={(e) => setProductForm({ ...productForm, is_bestseller: e.target.checked })}
                  />
                  Best Seller
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={productForm.is_new_arrival}
                    onChange={(e) => setProductForm({ ...productForm, is_new_arrival: e.target.checked })}
                  />
                  New Arrival
                </label>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full bg-[#183D32] text-[#F7F5EF] text-xs uppercase tracking-wider font-semibold"
                >
                  Save Product
                </button>
                <button
                  type="button"
                  onClick={() => setShowProductForm(false)}
                  className="px-6 py-2.5 rounded-full border border-[#E9E2D5] text-xs"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="overflow-x-auto rounded-2xl border border-[#E9E2D5] bg-white/80">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#E9E2D5]/55 text-xs uppercase tracking-wider text-[#183D32]">
                <tr>
                  <th className="p-4">Specimen</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Price (৳)</th>
                  <th className="p-4">Stock</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E9E2D5]">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-[#F7F5EF]/70">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={(p.images && p.images[0]) || '/images/cat-golden.jpg'}
                          alt=""
                          className="w-10 h-12 rounded-lg object-cover"
                        />
                        <div>
                          <p className="font-semibold text-[#183D32]">{p.name_en}</p>
                          <p className="text-xs text-[#557A5C]">{p.name_bn}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-xs">{p.category_name_en || '—'}</td>
                    <td className="p-4">
                      <input
                        type="number"
                        defaultValue={p.price_bdt}
                        aria-label={`Price for ${p.name_en}`}
                        onBlur={(e) => {
                          if (Number(e.target.value) !== p.price_bdt) {
                            handleQuickStockPrice(p, 'price_bdt', e.target.value);
                          }
                        }}
                        className="w-24 px-2.5 py-1.5 rounded-lg border border-[#E9E2D5] bg-[#F7F5EF] text-sm"
                      />
                    </td>
                    <td className="p-4">
                      <input
                        type="number"
                        defaultValue={p.stock}
                        aria-label={`Stock for ${p.name_en}`}
                        onBlur={(e) => {
                          if (Number(e.target.value) !== p.stock) {
                            handleQuickStockPrice(p, 'stock', e.target.value);
                          }
                        }}
                        className="w-20 px-2.5 py-1.5 rounded-lg border border-[#E9E2D5] bg-[#F7F5EF] text-sm"
                      />
                    </td>
                    <td className="p-4 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => openEditProduct(p)}
                        aria-label={`Edit ${p.name_en}`}
                        className="p-2 rounded-full border border-[#E9E2D5] hover:bg-[#E9E2D5]"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(p.id)}
                        aria-label={`Delete ${p.name_en}`}
                        className="p-2 rounded-full border border-[#E9E2D5] text-[#8C4A3E] hover:bg-[#8C4A3E]/10"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CATEGORIES TAB */}
      {tab === 'categories' && (
        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 overflow-x-auto rounded-2xl border border-[#E9E2D5] bg-white/80">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#E9E2D5]/55 text-xs uppercase tracking-wider text-[#183D32]">
                <tr>
                  <th className="p-4">Category</th>
                  <th className="p-4">Bangla</th>
                  <th className="p-4">Items</th>
                  <th className="p-4 text-right">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E9E2D5]">
                {categories.map((c) => (
                  <tr key={c.id}>
                    <td className="p-4 font-medium text-[#183D32]">{c.name_en}</td>
                    <td className="p-4 text-xs text-[#557A5C]">{c.name_bn}</td>
                    <td className="p-4 text-xs">{c.product_count}</td>
                    <td className="p-4 text-right">
                      <button
                        type="button"
                        onClick={async () => {
                          await api.adminDeleteCategory(token, c.id);
                          loadAdminData(token);
                        }}
                        className="p-2 rounded-full text-[#8C4A3E] hover:bg-[#8C4A3E]/10"
                        aria-label={`Delete ${c.name_en}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <form
            onSubmit={handleCreateCategory}
            className="lg:col-span-5 p-6 rounded-3xl bg-white/80 border border-[#E9E2D5] space-y-4 h-fit"
          >
            <h3 className="text-lg font-medium text-[#183D32]">Add Category</h3>
            <input
              required
              placeholder="Slug (e.g. ceramic-stands)"
              value={catForm.slug}
              onChange={(e) => setCatForm({ ...catForm, slug: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F5EF] border border-[#E9E2D5] text-sm"
            />
            <input
              required
              placeholder="Name (EN)"
              value={catForm.name_en}
              onChange={(e) => setCatForm({ ...catForm, name_en: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F5EF] border border-[#E9E2D5] text-sm"
            />
            <input
              required
              placeholder="Name (বাংলা)"
              value={catForm.name_bn}
              onChange={(e) => setCatForm({ ...catForm, name_bn: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F5EF] border border-[#E9E2D5] text-sm"
            />
            <button
              type="submit"
              className="w-full py-3 rounded-full bg-[#183D32] text-[#F7F5EF] text-xs uppercase tracking-wider font-semibold"
            >
              Create Category
            </button>
          </form>
        </div>
      )}

      {/* ORDERS TAB */}
      {tab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <p className="text-sm text-[#252923]/65">No orders placed yet.</p>
          ) : (
            orders.map((ord) => (
              <div
                key={ord.id}
                className="p-6 rounded-2xl bg-white/80 border border-[#E9E2D5] flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-[#183D32]">{ord.order_code}</span>
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#E9E2D5] uppercase">
                      {ord.payment_method}
                    </span>
                  </div>
                  <p className="text-sm font-medium">
                    {ord.customer_name} · {ord.phone}
                  </p>
                  <p className="text-xs text-[#252923]/70">
                    {ord.address}, {ord.area}, {ord.district}
                  </p>
                  <p className="text-xs text-[#557A5C]">
                    {ord.items.map((i) => `${i.product_name_en} (${i.pot_option}) ×${i.quantity}`).join(' · ')}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <span className="text-base font-semibold text-[#183D32]">{formatBDT(ord.total_bdt)}</span>
                  <select
                    value={ord.status}
                    aria-label={`Status for order ${ord.order_code}`}
                    onChange={(e) => handleOrderStatus(ord.id, e.target.value)}
                    className="px-3.5 py-2 rounded-full bg-[#F7F5EF] border border-[#E9E2D5] text-xs font-semibold uppercase"
                  >
                    {['pending', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled'].map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* CUSTOMERS TAB */}
      {tab === 'customers' && (
        <div className="overflow-x-auto rounded-2xl border border-[#E9E2D5] bg-white/80">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#E9E2D5]/55 text-xs uppercase tracking-wider text-[#183D32]">
              <tr>
                <th className="p-4">Patron Name</th>
                <th className="p-4">Phone</th>
                <th className="p-4">Location</th>
                <th className="p-4">Orders</th>
                <th className="p-4">Lifetime Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E9E2D5]">
              {customers.map((cust) => (
                <tr key={cust.phone}>
                  <td className="p-4 font-medium text-[#183D32]">{cust.customer_name}</td>
                  <td className="p-4 text-xs">{cust.phone}</td>
                  <td className="p-4 text-xs">
                    {cust.area}, {cust.district}
                  </td>
                  <td className="p-4 text-xs">{cust.order_count}</td>
                  <td className="p-4 font-semibold">{formatBDT(cust.total_spent_bdt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
