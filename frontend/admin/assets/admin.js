
(() => {
  'use strict';

  const API = `${window.location.origin}/api/v1`;
  const $ = (selector) => document.querySelector(selector);
  const state = {
    products: [],
    categories: [],
    editingId: null,
    toastTimer: null,
    images: []
  };

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, (char) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[char]);
  }

  async function api(path, options = {}) {
    const response = await fetch(`${API}${path}`, {
      ...options,
      credentials: 'same-origin',
      headers: {
        'X-Admin-Request': '1',
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(options.headers || {})
      }
    });

    if (response.status === 204) return null;

    const payload = await response.json().catch(() => ({}));

    if (!response.ok) {
      const detail = typeof payload.detail === 'string'
        ? payload.detail
        : `Erro HTTP ${response.status}`;

      throw new Error(detail);
    }

    return payload;
  }

  // =====================================================
  // GALERIA DE IMAGENS
  // =====================================================

  const imageTextarea = $('#productImages');
  const imageField = imageTextarea.closest('.field');
  const imageLabel = imageField.querySelector('label');
  const imageHint = imageField.querySelector('.hint');

  imageLabel.textContent = 'Galeria de imagens';
  imageTextarea.style.display = 'none';
  imageHint.textContent =
    'Adicione links de imagens do produto. A primeira imagem será a capa da vitrine.';

  const imageManager = document.createElement('div');
  imageManager.id = 'productImageManager';

  imageHint.insertAdjacentElement('afterend', imageManager);

  imageManager.innerHTML = `
    <div class="image-add-row">
      <input
        id="productImageUrl"
        type="url"
        inputmode="url"
        placeholder="https:// endereço da imagem"
        aria-label="URL da imagem"
      >

      <button
        id="addProductImageButton"
        type="button"
        class="button subtle compact"
      >
        Adicionar foto
      </button>
    </div>

    <div
      id="productImageFeedback"
      class="image-feedback"
      role="status"
    ></div>

    <div
      id="productImagePreview"
      class="image-preview-grid"
      aria-live="polite"
    ></div>
  `;

  const imageStyle = document.createElement('style');

  imageStyle.textContent = `
    .image-add-row {
      display: flex;
      gap: 8px;
      align-items: center;
      margin-top: 10px;
    }

    .image-add-row input {
      min-width: 0;
      flex: 1;
    }

    .image-feedback {
      font-size: 11px;
      color: #777;
      min-height: 16px;
      margin-top: 6px;
    }

    .image-preview-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(118px, 1fr));
      gap: 10px;
      margin-top: 10px;
    }

    .image-preview-card {
      border: 1px solid var(--line);
      border-radius: 10px;
      padding: 8px;
      background: #fff;
      min-width: 0;
    }

    .image-preview-frame {
      height: 105px;
      background: #f4f4f4;
      border-radius: 7px;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      color: #888;
      font-size: 11px;
    }

    .image-preview-frame img {
      width: 100%;
      height: 100%;
      object-fit: contain;
    }

    .image-preview-meta {
      font-size: 10px;
      color: #777;
      margin: 7px 0;
      overflow-wrap: anywhere;
    }

    .image-preview-actions {
      display: flex;
      gap: 5px;
      flex-wrap: wrap;
    }

    .image-preview-actions button {
      border: 1px solid var(--line);
      background: #fff;
      border-radius: 6px;
      padding: 5px 7px;
      font-size: 10px;
      cursor: pointer;
    }

    .image-preview-actions button:hover {
      background: #f4f4f4;
    }

    .image-primary-tag {
      display: inline-block;
      background: #e8f4ec;
      color: #23653b;
      border-radius: 5px;
      padding: 3px 6px;
      font-size: 10px;
      font-weight: 700;
    }

    @media(max-width:520px) {
      .image-add-row {
        align-items: stretch;
        flex-direction: column;
      }

      .image-add-row button {
        width: 100%;
      }
    }
  `;

  document.head.appendChild(imageStyle);

  function renderImageGallery() {
    const preview = $('#productImagePreview');

    if (!state.images.length) {
      preview.innerHTML = `
        <p class="muted" style="font-size:11px;grid-column:1/-1">
          Nenhuma imagem adicionada. O produto poderá ser cadastrado sem foto.
        </p>
      `;
      return;
    }

    preview.innerHTML = state.images.map((url, index) => `
      <article class="image-preview-card">

        <div class="image-preview-frame">
          <img
            src="${escapeHtml(url)}"
            alt="Prévia da imagem ${index + 1}"
            loading="lazy"
          >

          <span class="image-preview-broken" hidden>
            Prévia indisponível
          </span>
        </div>

        <div class="image-preview-meta">
          ${index === 0
            ? '<span class="image-primary-tag">Foto principal</span>'
            : `Foto ${index + 1}`}
        </div>

        <div class="image-preview-actions">
          ${index === 0
            ? ''
            : `<button type="button" data-image-primary="${index}">
                 Tornar principal
               </button>`}

          <button type="button" data-image-remove="${index}">
            Remover
          </button>
        </div>

      </article>
    `).join('');

    preview.querySelectorAll('.image-preview-frame img').forEach((img) => {
      img.addEventListener('error', () => {
        img.hidden = true;

        const fallback =
          img.parentElement.querySelector('.image-preview-broken');

        if (fallback) fallback.hidden = false;
      });
    });

    preview.querySelectorAll('[data-image-primary]').forEach((button) => {
      button.addEventListener('click', () => {
        const index = Number(button.dataset.imagePrimary);

        const [image] = state.images.splice(index, 1);

        state.images.unshift(image);

        renderImageGallery();
      });
    });

    preview.querySelectorAll('[data-image-remove]').forEach((button) => {
      button.addEventListener('click', () => {
        state.images.splice(
          Number(button.dataset.imageRemove),
          1
        );

        renderImageGallery();
      });
    });
  }

  $('#addProductImageButton').addEventListener('click', () => {
    const input = $('#productImageUrl');
    const feedback = $('#productImageFeedback');

    const value = input.value.trim();

    feedback.textContent = '';

    if (!value) {
      feedback.textContent = 'Cole o endereço de uma imagem.';
      return;
    }

    let parsed;

    try {
      parsed = new URL(value);
    } catch (_error) {
      feedback.textContent = 'Informe um endereço de imagem válido.';
      return;
    }

    if (!['http:', 'https:'].includes(parsed.protocol)) {
      feedback.textContent =
        'A imagem precisa usar um endereço HTTP ou HTTPS.';
      return;
    }

    if (state.images.includes(value)) {
      feedback.textContent = 'Esta imagem já foi adicionada.';
      return;
    }

    if (state.images.length >= 8) {
      feedback.textContent = 'O limite é de 8 imagens por produto.';
      return;
    }

    state.images.push(value);

    input.value = '';

    renderImageGallery();
  });

  // =====================================================
  // NOTIFICAÇÕES
  // =====================================================

  function showToast(message) {
    const toast = $('#toast');

    toast.textContent = message;
    toast.classList.add('show');

    clearTimeout(state.toastTimer);

    state.toastTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, 3000);
  }

  // =====================================================
  // LOGIN E INTERFACE
  // =====================================================

  function showLogin() {
    $('#loginScreen').hidden = false;
    $('#appScreen').hidden = true;
  }

  function showApp(username) {
    $('#loginScreen').hidden = true;
    $('#appScreen').hidden = false;

    $('#currentUsername').textContent =
      username || 'Administrador';
  }

  function switchView(view) {
    const isProducts = view === 'products';

    $('#overviewView').hidden = isProducts;
    $('#productsView').hidden = !isProducts;

    $('#pageTitle').textContent =
      isProducts ? 'Produtos' : 'Visão geral';

    document.querySelectorAll('.nav-link').forEach((button) => {
      button.classList.toggle(
        'active',
        button.dataset.view === view
      );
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

    const button =
      event.currentTarget.querySelector('button[type="submit"]');

    button.disabled = true;
    button.textContent = 'Entrando…';

    try {
      const result = await api('/admin/login', {
        method: 'POST',
        body: JSON.stringify({
          username: $('#loginUsername').value.trim(),
          password: $('#loginPassword').value
        })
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
    try {
      await api('/admin/logout', { method: 'POST' });
    } catch (_error) {
      // A sessão será encerrada visualmente.
    }

    showLogin();
  });

  document.querySelectorAll('.nav-link').forEach((button) => {
    button.addEventListener('click', () => {
      switchView(button.dataset.view);
    });
  });

  document.querySelectorAll('[data-go-products]').forEach((button) => {
    button.addEventListener('click', () => switchView('products'));
  });

  $('#overviewNewProduct').addEventListener('click', openNewProduct);
  $('#newProductButton').addEventListener('click', openNewProduct);
  $('#refreshProducts').addEventListener('click', loadProducts);
  $('#productSearch').addEventListener('input', renderProducts);

  document.querySelectorAll('[data-close-dialog]').forEach((button) => {
    button.addEventListener('click', () => {
      $('#productDialog').close();
    });
  });

  // =====================================================
  // DASHBOARD
  // =====================================================

  async function loadDashboard() {
    const data = await api('/admin/dashboard');

    $('#statProducts').textContent = data.total_products;
    $('#statActive').textContent = data.active_products;
    $('#statFeatured').textContent = data.featured_products;
    $('#statClicks').textContent = data.total_clicks;

    $('#statClicksPeriod').textContent =
      `${data.clicks_last_30_days} nos últimos 30 dias`;
  }

  // =====================================================
  // PRODUTOS
  // =====================================================

  async function loadProducts() {
    $('#productsTable').innerHTML = `
      <tr>
        <td colspan="6" class="empty-cell">Carregando…</td>
      </tr>
    `;

    try {
      const [products, categories] = await Promise.all([
        api('/admin/products'),
        api('/admin/categories')
      ]);

      state.products = products;
      state.categories = categories;

      renderProducts();
      renderRecentProducts();
      renderCategoryOptions();

      $('#productCountLabel').textContent =
        `${products.length} produto(s) cadastrado(s)`;

    } catch (error) {
      $('#productsTable').innerHTML = `
        <tr>
          <td colspan="6" class="empty-cell">
            ${escapeHtml(error.message)}
          </td>
        </tr>
      `;

      showToast(error.message);
    }
  }

  function money(value) {
    const number = Number(value || 0);

    return number.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    });
  }

  function renderProducts() {
    const query =
      ($('#productSearch').value || '').trim().toLowerCase();

    const filtered = state.products.filter((product) =>
      `${product.name} ${product.platform || ''}`
        .toLowerCase()
        .includes(query)
    );

    if (!filtered.length) {
      $('#productsTable').innerHTML = `
        <tr>
          <td colspan="6" class="empty-cell">
            Nenhum produto encontrado.
          </td>
        </tr>
      `;

      $('#productCountLabel').textContent =
        '0 produtos encontrados';

      return;
    }

    $('#productsTable').innerHTML = filtered.map((product) => {
      const image = product.images?.[0];

      const thumbnail = image
        ? `<img class="product-thumb" src="${escapeHtml(image)}" alt="" loading="lazy">`
        : '<span class="product-thumb thumb-empty">▧</span>';

      const price =
        product.promotional_price || product.price;

      return `
        <tr>
          <td>
            <div class="product-cell">
              ${thumbnail}

              <div>
                <div
                  class="product-title"
                  title="${escapeHtml(product.name)}"
                >
                  ${escapeHtml(product.name)}
                </div>

                <div class="product-id">
                  ID ${product.id}
                </div>
              </div>
            </div>
          </td>

          <td>${escapeHtml(product.platform || '—')}</td>

          <td><strong>${money(price)}</strong></td>

          <td>
            <span class="status-pill ${product.active ? 'on' : ''}">
              ${product.active ? 'Ativo' : 'Pausado'}
            </span>
          </td>

          <td>${product.featured ? '★ Sim' : '—'}</td>

          <td>
            <div class="actions">
              <button class="action-button" data-edit="${product.id}">
                Editar
              </button>

              <button class="action-button" data-delete="${product.id}">
                Excluir
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    $('#productCountLabel').textContent =
      `${filtered.length} de ${state.products.length} produto(s)`;

    document.querySelectorAll('[data-edit]').forEach((button) => {
      button.addEventListener('click', () => {
        editProduct(Number(button.dataset.edit));
      });
    });

    document.querySelectorAll('[data-delete]').forEach((button) => {
      button.addEventListener('click', () => {
        deleteProduct(Number(button.dataset.delete));
      });
    });
  }

  function renderRecentProducts() {
    const recent = [...state.products]
      .sort((a, b) => b.id - a.id)
      .slice(0, 5);

    $('#recentProducts').innerHTML = recent.length
      ? recent.map((product) => `
          <div class="recent-item">
            <div>
              <div class="recent-name">
                ${escapeHtml(product.name)}
              </div>

              <div class="recent-meta">
                ${escapeHtml(product.platform || 'Sem plataforma')}
                · ${product.active ? 'Ativo' : 'Pausado'}
              </div>
            </div>

            <div class="recent-price">
              ${money(product.promotional_price || product.price)}
            </div>
          </div>
        `).join('')
      : '<div class="loading-line">Nenhum produto cadastrado ainda.</div>';
  }

  function renderCategoryOptions(selected = '') {
    const select = $('#productCategory');

    select.innerHTML = `
      <option value="">Sem categoria</option>
    ` + state.categories.map((category) => `
      <option value="${category.id}">
        ${escapeHtml(category.name)}
      </option>
    `).join('');

    select.value = selected ? String(selected) : '';
  }

  // =====================================================
  // NOVO PRODUTO
  // =====================================================

  function openNewProduct() {
    state.editingId = null;

    $('#productForm').reset();

    $('#productDialogTitle').textContent = 'Novo produto';
    $('#productFormError').textContent = '';

    $('#productSort').value = '9999';
    $('#productActive').checked = true;
    $('#productFeatured').checked = false;

    state.images = [];

    $('#productImageFeedback').textContent = '';

    renderImageGallery();
    renderCategoryOptions();

    $('#productDialog').showModal();
  }

  // =====================================================
  // EDITAR PRODUTO
  // =====================================================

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

    state.images = Array.isArray(product.images)
      ? product.images.filter(Boolean)
      : [];

    $('#productImageFeedback').textContent = '';

    renderImageGallery();

    $('#productActive').checked = Boolean(product.active);
    $('#productFeatured').checked = Boolean(product.featured);

    $('#productDialog').showModal();
  }

  // =====================================================
  // CATEGORIAS
  // =====================================================

  $('#addCategoryButton').addEventListener('click', async () => {
    const name = window.prompt('Nome da nova categoria:');

    if (!name || !name.trim()) return;

    try {
      const category = await api('/admin/categories', {
        method: 'POST',
        body: JSON.stringify({ name: name.trim() })
      });

      state.categories.push(category);

      state.categories.sort((a, b) =>
        a.name.localeCompare(b.name, 'pt-BR')
      );

      renderCategoryOptions(category.id);

      showToast('Categoria criada.');

    } catch (error) {
      showToast(error.message);
    }
  });

  // =====================================================
  // SALVAR PRODUTO
  // =====================================================

  $('#productForm').addEventListener('submit', async (event) => {
    event.preventDefault();

    $('#productFormError').textContent = '';

    const images = state.images.map((image_url, index) => ({
      image_url,
      position: index + 1,
      alt_text: $('#productName').value.trim()
    }));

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
      promotional_price: promotionalValue
        ? Number(promotionalValue)
        : null,
      coupon: $('#productCoupon').value.trim() || null,
      offer_valid_until: $('#productExpiry').value || null,
      affiliate_url: $('#productAffiliate').value.trim(),
      button_text: $('#productButtonText').value.trim() || null,
      video_url: $('#productVideo').value.trim() || null,
      is_active: $('#productActive').checked,
      sort_order: Number($('#productSort').value || 9999),
      is_featured: $('#productFeatured').checked,
      images
    };

    const saveButton = $('#saveProductButton');

    saveButton.disabled = true;
    saveButton.textContent = 'Salvando…';

    try {
      const editing = state.editingId !== null;

      await api(
        editing ? `/products/${state.editingId}` : '/products',
        {
          method: editing ? 'PATCH' : 'POST',
          body: JSON.stringify(body)
        }
      );

      $('#productDialog').close();

      await loadProducts();
      await loadDashboard();

      showToast(
        editing ? 'Produto atualizado.' : 'Produto cadastrado.'
      );

    } catch (error) {
      $('#productFormError').textContent = error.message;

    } finally {
      saveButton.disabled = false;
      saveButton.textContent = 'Salvar produto';
    }
  });

  // =====================================================
  // EXCLUIR PRODUTO
  // =====================================================

  async function deleteProduct(id) {
    const product = state.products.find((item) => item.id === id);

    if (
      !product ||
      !window.confirm(
        `Excluir o produto "${product.name}"? Esta ação não pode ser desfeita.`
      )
    ) {
      return;
    }

    try {
      await api(`/products/${id}`, {
        method: 'DELETE'
      });

      await loadProducts();
      await loadDashboard();

      showToast('Produto excluído.');

    } catch (error) {
      showToast(error.message);
    }
  }

  boot();
})();
