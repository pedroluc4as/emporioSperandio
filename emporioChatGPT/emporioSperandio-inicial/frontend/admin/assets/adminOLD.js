(() => {
  'use strict';

  const API = `${window.location.origin}/api/v1`;
  const $ = (selector) => document.querySelector(selector);
  const state = { products: [], categories: [], editingId: null, toastTimer: null };

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, (char) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[char]);
  }

  async function api(path, options = {}) {
    const response = await fetch(`${API}${path}`, {
      ...options,
      credentials: 'same-origin',
      headers: { 'X-Admin-Request': '1', ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...(options.headers || {}) }
    });
    if (response.status === 204) return null;
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      const detail = typeof payload.detail === 'string' ? payload.detail : `Erro HTTP ${response.status}`;
      throw new Error(detail);
    }
    return payload;
  }

  function showToast(message) {
    const toast = $('#toast');
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
  }

  function showLogin() {
    $('#loginScreen').hidden = false;
    $('#appScreen').hidden = true;
  }

  function showApp(username) {
    $('#loginScreen').hidden = true;
    $('#appScreen').hidden = false;
    $('#currentUsername').textContent = username || 'Administrador';
  }

  function switchView(view) {
    const isProducts = view === 'products';
    $('#overviewView').hidden = isProducts;
    $('#productsView').hidden = !isProducts;
    $('#pageTitle').textContent = isProducts ? 'Produtos' : 'Visão geral';
    document.querySelectorAll('.nav-link').forEach((button) => {
      button.classList.toggle('active', button.dataset.view === view);
    });
    if (isProducts) loadProducts();
  }

  async function boot() {
    try {
      const session = await api('/admin/session');
      showApp(session.username);
      await loadDashboard();
      await loadProducts();
      switchView('overview');
    } catch (_error) {
      showLogin();
    }
  }

  $('#loginForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    $('#loginError').textContent = '';
    const button = event.currentTarget.querySelector('button[type="submit"]');
    button.disabled = true;
    button.textContent = 'Entrando…';
    try {
      const result = await api('/admin/login', {
        method: 'POST',
        body: JSON.stringify({ username: $('#loginUsername').value.trim(), password: $('#loginPassword').value })
      });
      $('#loginPassword').value = '';
      showApp(result.username);
      await loadDashboard();
      await loadProducts();
      switchView('overview');
    } catch (error) {
      $('#loginError').textContent = error.message;
    } finally {
      button.disabled = false;
      button.textContent = 'Entrar no painel';
    }
  });

  $('#logoutButton').addEventListener('click', async () => {
    try { await api('/admin/logout', { method: 'POST' }); } catch (_error) { /* A tela será encerrada localmente. */ }
    showLogin();
  });

  document.querySelectorAll('.nav-link').forEach((button) => {
    button.addEventListener('click', () => switchView(button.dataset.view));
  });
  document.querySelectorAll('[data-go-products]').forEach((button) => button.addEventListener('click', () => switchView('products')));
  $('#overviewNewProduct').addEventListener('click', openNewProduct);
  $('#newProductButton').addEventListener('click', openNewProduct);
  $('#refreshProducts').addEventListener('click', loadProducts);
  $('#productSearch').addEventListener('input', renderProducts);
  document.querySelectorAll('[data-close-dialog]').forEach((button) => button.addEventListener('click', () => $('#productDialog').close()));

  async function loadDashboard() {
    const data = await api('/admin/dashboard');
    $('#statProducts').textContent = data.total_products;
    $('#statActive').textContent = data.active_products;
    $('#statFeatured').textContent = data.featured_products;
    $('#statClicks').textContent = data.total_clicks;
    $('#statClicksPeriod').textContent = `${data.clicks_last_30_days} nos últimos 30 dias`;
  }

  async function loadProducts() {
    $('#productsTable').innerHTML = '<tr><td colspan="6" class="empty-cell">Carregando…</td></tr>';
    try {
      const [products, categories] = await Promise.all([api('/admin/products'), api('/admin/categories')]);
      state.products = products;
      state.categories = categories;
      renderProducts();
      renderRecentProducts();
      renderCategoryOptions();
      $('#productCountLabel').textContent = `${products.length} produto(s) cadastrado(s)`;
    } catch (error) {
      $('#productsTable').innerHTML = `<tr><td colspan="6" class="empty-cell">${escapeHtml(error.message)}</td></tr>`;
      showToast(error.message);
    }
  }

  function money(value) {
    const number = Number(value || 0);
    return number.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  function renderProducts() {
    const query = ($('#productSearch').value || '').trim().toLowerCase();
    const filtered = state.products.filter((product) =>
      `${product.name} ${product.platform || ''}`.toLowerCase().includes(query)
    );
    if (!filtered.length) {
      $('#productsTable').innerHTML = '<tr><td colspan="6" class="empty-cell">Nenhum produto encontrado.</td></tr>';
      $('#productCountLabel').textContent = '0 produtos encontrados';
      return;
    }
    $('#productsTable').innerHTML = filtered.map((product) => {
      const image = product.images?.[0];
      const thumbnail = image
        ? `<img class="product-thumb" src="${escapeHtml(image)}" alt="" loading="lazy">`
        : '<span class="product-thumb thumb-empty">▧</span>';
      const price = product.promotional_price || product.price;
      return `<tr>
        <td><div class="product-cell">${thumbnail}<div><div class="product-title" title="${escapeHtml(product.name)}">${escapeHtml(product.name)}</div><div class="product-id">ID ${product.id}</div></div></div></td>
        <td>${escapeHtml(product.platform || '—')}</td>
        <td><strong>${money(price)}</strong></td>
        <td><span class="status-pill ${product.active ? 'on' : ''}">${product.active ? 'Ativo' : 'Pausado'}</span></td>
        <td>${product.featured ? '★ Sim' : '—'}</td>
        <td><div class="actions"><button class="action-button" data-edit="${product.id}">Editar</button><button class="action-button" data-delete="${product.id}">Excluir</button></div></td>
      </tr>`;
    }).join('');
    $('#productCountLabel').textContent = `${filtered.length} de ${state.products.length} produto(s)`;
    document.querySelectorAll('[data-edit]').forEach((button) => button.addEventListener('click', () => editProduct(Number(button.dataset.edit))));
    document.querySelectorAll('[data-delete]').forEach((button) => button.addEventListener('click', () => deleteProduct(Number(button.dataset.delete))));
  }

  function renderRecentProducts() {
    const recent = [...state.products].sort((a, b) => b.id - a.id).slice(0, 5);
    $('#recentProducts').innerHTML = recent.length ? recent.map((product) => `
      <div class="recent-item"><div><div class="recent-name">${escapeHtml(product.name)}</div><div class="recent-meta">${escapeHtml(product.platform || 'Sem plataforma')} · ${product.active ? 'Ativo' : 'Pausado'}</div></div><div class="recent-price">${money(product.promotional_price || product.price)}</div></div>
    `).join('') : '<div class="loading-line">Nenhum produto cadastrado ainda.</div>';
  }

  function renderCategoryOptions(selected = '') {
    const select = $('#productCategory');
    select.innerHTML = '<option value="">Sem categoria</option>' + state.categories.map((category) =>
      `<option value="${category.id}">${escapeHtml(category.name)}</option>`
    ).join('');
    select.value = selected ? String(selected) : '';
  }

  function openNewProduct() {
    state.editingId = null;
    $('#productForm').reset();
    $('#productDialogTitle').textContent = 'Novo produto';
    $('#productFormError').textContent = '';
    $('#productSort').value = '9999';
    $('#productActive').checked = true;
    $('#productFeatured').checked = false;
    renderCategoryOptions();
    $('#productDialog').showModal();
  }

  function editProduct(id) {
    const product = state.products.find((item) => item.id === id);
    if (!product) return;
    state.editingId = id;
    $('#productForm').reset();
    $('#productDialogTitle').textContent = 'Editar produto';
    $('#productFormError').textContent = '';
    $('#productName').value = product.name || '';
    $('#productType').value = product.type || 'PHYSICAL';
    $('#productPlatform').value = product.platform || '';
    renderCategoryOptions(product.category_id);
    $('#productSort').value = product.sort_order ?? 9999;
    $('#productPrice').value = product.price || '';
    $('#productPromo').value = product.promotional_price || '';
    $('#productCoupon').value = product.coupon || '';
    $('#productExpiry').value = product.valid_until || '';
    $('#productAffiliate').value = product.affiliate_url || '';
    $('#productButtonText').value = product.button_text || '';
    $('#productVideo').value = product.video_url || '';
    $('#productDescription').value = product.description || '';
    $('#productImages').value = (product.images || []).join('\n');
    $('#productActive').checked = Boolean(product.active);
    $('#productFeatured').checked = Boolean(product.featured);
    $('#productDialog').showModal();
  }

  $('#addCategoryButton').addEventListener('click', async () => {
    const name = window.prompt('Nome da nova categoria:');
    if (!name || !name.trim()) return;
    try {
      const category = await api('/admin/categories', { method: 'POST', body: JSON.stringify({ name: name.trim() }) });
      state.categories.push(category);
      state.categories.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
      renderCategoryOptions(category.id);
      showToast('Categoria criada.');
    } catch (error) {
      showToast(error.message);
    }
  });

  $('#productForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    $('#productFormError').textContent = '';
    const images = $('#productImages').value.split('\n').map((line) => line.trim()).filter(Boolean);
    const price = Number($('#productPrice').value);
    const promotionalValue = $('#productPromo').value.trim();
    const categoryValue = $('#productCategory').value;
    const body = {
      product_type: $('#productType').value,
      platform: $('#productPlatform').value.trim() || null,
      category_id: categoryValue ? Number(categoryValue) : null,
      subcategory_id: null,
      name: $('#productName').value.trim(),
      description: $('#productDescription').value.trim() || null,
      price,
      promotional_price: promotionalValue ? Number(promotionalValue) : null,
      coupon: $('#productCoupon').value.trim() || null,
      offer_valid_until: $('#productExpiry').value || null,
      affiliate_url: $('#productAffiliate').value.trim(),
      button_text: $('#productButtonText').value.trim() || null,
      video_url: $('#productVideo').value.trim() || null,
      is_active: $('#productActive').checked,
      sort_order: Number($('#productSort').value || 9999),
      is_featured: $('#productFeatured').checked,
      images: images.map((image_url, index) => ({ image_url, position: index + 1, alt_text: $('#productName').value.trim() }))
    };
    const saveButton = $('#saveProductButton');
    saveButton.disabled = true;
    saveButton.textContent = 'Salvando…';
    try {
      const editing = state.editingId !== null;
      await api(editing ? `/products/${state.editingId}` : '/products', {
        method: editing ? 'PATCH' : 'POST',
        body: JSON.stringify(body)
      });
      $('#productDialog').close();
      await loadProducts();
      await loadDashboard();
      showToast(editing ? 'Produto atualizado.' : 'Produto cadastrado.');
    } catch (error) {
      $('#productFormError').textContent = error.message;
    } finally {
      saveButton.disabled = false;
      saveButton.textContent = 'Salvar produto';
    }
  });

  async function deleteProduct(id) {
    const product = state.products.find((item) => item.id === id);
    if (!product || !window.confirm(`Excluir o produto "${product.name}"? Esta ação não pode ser desfeita.`)) return;
    try {
      await api(`/products/${id}`, { method: 'DELETE' });
      await loadProducts();
      await loadDashboard();
      showToast('Produto excluído.');
    } catch (error) {
      showToast(error.message);
    }
  }

  boot();
})();
