
    // ============================================
    // APP ENGINE — Empório Sperandio (FastAPI + MySQL)
    // ============================================

    const API_BASE = `${window.location.origin}/api/v1`;

    // State
    let CONFIG = {};
    let PRODUCTS = [];
    let activeCategory = "Todos";
    let activeSubcategory = null;
    let currentProduct = null;

    async function apiGet(path) {
      const response = await fetch(`${API_BASE}${path}`, { cache: 'no-store' });
      if (!response.ok) {
        throw new Error(`Falha na API (${response.status}) ao carregar ${path}`);
      }
      return response.json();
    }

    function settingBoolean(value, fallback = true) {
      if (value === null || value === undefined || String(value).trim() === '') {
        return fallback;
      }
      return ['true', '1', 'sim', 'yes', 'ativo'].includes(
        String(value).trim().toLowerCase()
      );
    }

    function parseApiDate(value) {
      if (!value) return null;
      const match = String(value).match(/^(\d{4})-(\d{2})-(\d{2})/);
      if (!match) return null;
      const date = new Date(
        Number(match[1]), Number(match[2]) - 1, Number(match[3]), 23, 59, 59, 999
      );
      return Number.isNaN(date.getTime()) ? null : date;
    }

    // ============================================
    // LOAD CONFIG FROM MYSQL API
    // ============================================
    async function loadConfig() {
      const settings = await apiGet('/store/settings');

      CONFIG = {
        storeName: settings.store_name || 'Empório Sperandio',
        tituloSite: settings.site_title || 'Empório Sperandio | Ofertas e promoções',
        descricaoSite: settings.site_description || '',
        lojaAtiva: settingBoolean(settings.store_active, true),
        msgManutencao: settings.maintenance_message || '',
        logo: settings.logo_url || '',
        instagram: settings.instagram || '',
        facebook: settings.facebook || '',
        tiktok: settings.tiktok || '',
        pixelFacebook: settings.facebook_pixel || '',
        googleAnalytics: settings.google_analytics || '',
        googleAds: settings.google_ads || '',
        corPrimaria: settings.primary_color || settings.brand_black || '#000000',
        corSecundaria: settings.secondary_color || settings.brand_gray || '#737373',
        corBranca: settings.brand_white || '#FFFFFF',
        brandFont: settings.brand_font || 'Boldonse',
        bodyFont: settings.body_font || 'Montserrat',
        bannerUrl: settings.banner_url || '',
        bannerLink: settings.banner_link || '',
        bannerTag: settings.banner_tag || '',
        bannerTitulo: settings.banner_title || '',
        bannerSubtitulo: settings.banner_subtitle || '',
        mensagemTopo: settings.top_message || '',
        corBarraTopo: settings.top_bar_color || '',
        cnpj: settings.cnpj || '',
        endereco: settings.address || '',
        email: settings.email || '',
        canalWhatsapp: settings.whatsapp || '',
        canalTelegram: settings.telegram || '',
        botaoCanalFlutuante: settingBoolean(settings.floating_channel_button, false),
        textoDisclosure: settings.affiliate_disclosure ||
          'Este site participa de programas de afiliados e pode receber comissão pelas compras realizadas nos links, sem custo adicional para você.',
        avisoPrecos: settings.price_notice ||
          'Preços e disponibilidade sujeitos a alteração. Confirme na loja parceira.',
        productButtonText: settings.product_button_text || 'Ver oferta'
      };
    }


    async function loadCatalogo() {
      const rows = await apiGet('/products');
      if (!Array.isArray(rows)) {
        throw new Error('A API retornou um catálogo em formato inválido.');
      }

      const products = rows.map((item) => {
        const images = Array.isArray(item.images) ? item.images : [];
        const productType = String(item.type || 'PHYSICAL').toUpperCase();
        return {
          id: item.id,
          ativo: item.active === true,
          tipo: productType === 'DIGITAL' ? 'DIGITAL' : 'FISICO',
          plataforma: item.platform || '',
          categoria: item.category || '',
          subcategoria: item.subcategory || '',
          nome: item.name || '',
          descricao: item.description || '',
          preco: Number(item.price || 0),
          precoPromo: item.promotional_price === null ? null : Number(item.promotional_price),
          cupom: item.coupon || '',
          validade: parseApiDate(item.valid_until),
          linkAfiliado: item.affiliate_url || '',
          textoBotao: item.button_text || '',
          video: item.video_url || '',
          img1: fixImg(images[0] || ''),
          img2: fixImg(images[1] || ''),
          img3: fixImg(images[2] || ''),
          img4: fixImg(images[3] || ''),
          ordem: Number.isFinite(Number(item.sort_order)) ? Number(item.sort_order) : 9999,
          destaque: item.featured === true
        };
      });

      PRODUCTS = products.filter((product) =>
        product.ativo && product.nome && product.linkAfiliado && ofertaValida(product)
      );
    }

    function parseDataBR(val) {
      var s = (val || '').trim();
      if (!s) return null;
      var m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
      if (!m) return null;
      var d = new Date(parseInt(m[3], 10), parseInt(m[2], 10) - 1, parseInt(m[1], 10), 23, 59, 59);
      return isNaN(d.getTime()) ? null : d;
    }

    function ofertaValida(p) {
      // Sem validade = sempre válido; com validade = válido até 23h59 da data
      if (!p.validade) return true;
      return new Date() <= p.validade;
    }

    function ofertaExpiraEmBreve(p) {
      if (!p.validade) return false;
      var diff = p.validade.getTime() - Date.now();
      return diff > 0 && diff <= 48 * 60 * 60 * 1000;
    }

    function applyConfig() {
      // Title
      document.title = CONFIG.tituloSite || (CONFIG.storeName ? CONFIG.storeName + ' — EMPORIOSPERANDIO' : 'Promoções');
      if (CONFIG.descricaoSite) {
        var metaDesc = document.querySelector('meta[name="description"]');
        if (!metaDesc) { metaDesc = document.createElement('meta'); metaDesc.name = 'description'; document.head.appendChild(metaDesc); }
        metaDesc.content = CONFIG.descricaoSite;
      }
      // Open Graph para compartilhamento em redes sociais
      var ogTitle = document.querySelector('meta[property="og:title"]');
      if (!ogTitle) { ogTitle = document.createElement('meta'); ogTitle.setAttribute('property', 'og:title'); document.head.appendChild(ogTitle); }
      ogTitle.content = CONFIG.tituloSite || CONFIG.storeName || 'Promoções';
      if (CONFIG.descricaoSite) {
        var ogDesc = document.querySelector('meta[property="og:description"]');
        if (!ogDesc) { ogDesc = document.createElement('meta'); ogDesc.setAttribute('property', 'og:description'); document.head.appendChild(ogDesc); }
        ogDesc.content = CONFIG.descricaoSite;
      }
      if (CONFIG.bannerUrl) {
        var ogImg = document.querySelector('meta[property="og:image"]');
        if (!ogImg) { ogImg = document.createElement('meta'); ogImg.setAttribute('property', 'og:image'); document.head.appendChild(ogImg); }
        ogImg.content = fixImg(CONFIG.bannerUrl);
      }
      var ogType = document.querySelector('meta[property="og:type"]');
      if (!ogType) { ogType = document.createElement('meta'); ogType.setAttribute('property', 'og:type'); document.head.appendChild(ogType); }
      ogType.content = 'website';
      document.getElementById('headerName').textContent = CONFIG.storeName || 'Empório Sperandio - Chuva de Preços Baixos';
      document.getElementById('footerName').textContent = CONFIG.storeName || 'Empório Sperandio - Chuva de Preços Baixos';

      // Logo
      if (CONFIG.logo) {
        const logo = document.getElementById('headerLogo');
        logo.src = fixImg(CONFIG.logo);
        logo.style.display = 'block';
        logo.onerror = function () { this.style.display = 'none'; };
      }
      if (CONFIG.logo) {
        var favicon = document.querySelector('link[rel="icon"]');
        if (!favicon) {
          favicon = document.createElement('link');
          favicon.rel = 'icon';
          document.head.appendChild(favicon);
        }
        favicon.href = fixImg(CONFIG.logo);
      }

      // Typography and brand surface colors from MySQL settings
      if (CONFIG.bodyFont) {
        const allowedBodyFonts = ['Montserrat', 'DM Sans', 'Arial', 'system-ui'];
        const bodyFont = allowedBodyFonts.includes(CONFIG.bodyFont) ? CONFIG.bodyFont : 'Montserrat';
        document.documentElement.style.setProperty('--font', `\"${bodyFont}\", -apple-system, sans-serif`);
      }
      if (CONFIG.brandFont) {
        const allowedBrandFonts = ['Boldonse', 'Montserrat', 'DM Sans', 'Arial'];
        const brandFont = allowedBrandFonts.includes(CONFIG.brandFont) ? CONFIG.brandFont : 'Boldonse';
        document.documentElement.style.setProperty('--font-brand', `\"${brandFont}\", sans-serif`);
      }
      if (CONFIG.corBranca) {
        document.documentElement.style.setProperty('--white', CONFIG.corBranca);
      }

      // Colors
      // Resolve primary color (name or hex)
      if (CONFIG.corPrimaria) {
        var primaryHex = nameToHex(CONFIG.corPrimaria) || CONFIG.corPrimaria;
        document.documentElement.style.setProperty('--primary', primaryHex);
        var hex = primaryHex.replace('#', '');
        var r = parseInt(hex.substr(0, 2), 16) || 42;
        var g = parseInt(hex.substr(2, 2), 16) || 92;
        var b = parseInt(hex.substr(4, 2), 16) || 63;
        document.documentElement.style.setProperty('--primary-rgb', r + ', ' + g + ', ' + b);
        document.documentElement.style.setProperty('--primary-light', 'rgba(' + r + ', ' + g + ', ' + b + ', 0.08)');
        document.documentElement.style.setProperty('--primary-hover', 'rgb(' + Math.max(0,r-20) + ', ' + Math.max(0,g-20) + ', ' + Math.max(0,b-20) + ')');
        // Auto-generate secondary (dark version of primary)
        var secondaryHex = darkenColor(primaryHex, 0.18);
        document.documentElement.style.setProperty('--secondary', secondaryHex);
        var sr = parseInt(secondaryHex.replace('#','').substr(0,2), 16);
        var sg = parseInt(secondaryHex.replace('#','').substr(2,2), 16);
        var sb = parseInt(secondaryHex.replace('#','').substr(4,2), 16);
        document.documentElement.style.setProperty('--secondary-hover', 'rgb(' + Math.max(0,sr-15) + ',' + Math.max(0,sg-15) + ',' + Math.max(0,sb-15) + ')');
        document.documentElement.style.setProperty('--secondary-light', 'rgba(' + sr + ',' + sg + ',' + sb + ',0.08)');
        if (!CONFIG.corSecundaria) CONFIG.corSecundaria = secondaryHex;
      }

      if (CONFIG.corSecundaria) {
        document.documentElement.style.setProperty('--secondary', CONFIG.corSecundaria);
      }

      // Banner
      if (CONFIG.bannerUrl) {
        const banner = document.getElementById('bannerSection');
        const hasLink = CONFIG.bannerLink;
        let overlayHTML = '';
        if (CONFIG.bannerTag || CONFIG.bannerTitulo || CONFIG.bannerSubtitulo) {
          overlayHTML = `<div class="banner-overlay">
        ${CONFIG.bannerTag ? `<div class="banner-tag">${CONFIG.bannerTag}</div>` : ''}
        ${CONFIG.bannerTitulo ? `<div class="banner-title">${CONFIG.bannerTitulo}</div>` : ''}
        ${CONFIG.bannerSubtitulo ? `<div class="banner-sub">${CONFIG.bannerSubtitulo}</div>` : ''}
      </div>`;
        }
        let wrapperOpen, wrapperClose;
        if (hasLink && hasLink.startsWith('http')) {
          wrapperOpen = `<a href="${hasLink}" class="banner-wrap">`;
          wrapperClose = `</a>`;
        } else if (hasLink) {
          wrapperOpen = `<div class="banner-wrap" style="cursor:pointer" onclick="bannerFilter('${hasLink.replace(/'/g, "\\'")}')">`;
          wrapperClose = `</div>`;
        } else {
          wrapperOpen = `<div class="banner-wrap">`;
          wrapperClose = `</div>`;
        }
        banner.innerHTML = `${wrapperOpen}
      <img class="banner-img" src="${fixImg(CONFIG.bannerUrl)}" alt="Banner" onerror="this.parentElement.parentElement.style.display='none'">
      ${overlayHTML}
    ${wrapperClose}`;
        banner.classList.add('show');
      }

      // Footer socials
      const socials = document.getElementById('footerSocials');
      let socialsHTML = '';
      if (CONFIG.canalWhatsapp) socialsHTML += '<a href="' + CONFIG.canalWhatsapp + '" target="_blank" title="Canal de Ofertas no WhatsApp"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg></a>';
      if (CONFIG.canalTelegram) socialsHTML += '<a href="' + CONFIG.canalTelegram + '" target="_blank" title="Canal no Telegram"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M9.78 18.65l.28-4.23 7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3 3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15 1.3l-2.72 12.81c-.19.91-.74 1.13-1.5.71L12.6 16.3l-1.99 1.93c-.23.23-.42.42-.83.42z"/></svg></a>';
      if (CONFIG.instagram) socialsHTML += `<a href="https://instagram.com/${CONFIG.instagram.replace('@', '')}" target="_blank" title="Instagram"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg></a>`;
      if (CONFIG.facebook) socialsHTML += `<a href="https://${CONFIG.facebook.replace('https://', '')}" target="_blank" title="Facebook"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg></a>`;
      if (CONFIG.tiktok) socialsHTML += `<a href="https://tiktok.com/${CONFIG.tiktok.replace('@', '')}" target="_blank" title="TikTok"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/></svg></a>`;
      socials.innerHTML = socialsHTML;

      var footerInfo = '';
      if (CONFIG.endereco) footerInfo += '<div style="font-size:0.8rem;color:var(--gray-400);margin-bottom:4px">' + CONFIG.endereco + '</div>';
      if (CONFIG.cnpj) footerInfo += '<div style="font-size:0.8rem;color:var(--gray-500);margin-bottom:4px">CNPJ: ' + CONFIG.cnpj + '</div>';
      if (CONFIG.email) footerInfo += '<div style="font-size:0.8rem;margin-bottom:4px"><a href="mailto:' + CONFIG.email + '" style="color:var(--gray-400);text-decoration:underline">' + CONFIG.email + '</a></div>';
      if (footerInfo) {
        var infoDiv = document.createElement('div');
        infoDiv.style.marginBottom = '16px';
        infoDiv.innerHTML = footerInfo;
        var creditEl = document.querySelector('.footer-credit');
        creditEl.parentNode.insertBefore(infoDiv, creditEl);
      }

      var footerEl = document.getElementById('siteFooter');
      var footerBg = CONFIG.corSecundaria || '#1B1B1B';
      footerEl.style.background = footerBg;
      var light = isLightColor(footerBg);
      var textMain = light ? '#1B1B1B' : '#FFFFFF';
      var textMuted = light ? 'rgba(0,0,0,0.6)' : 'rgba(255,255,255,0.5)';
      var textLight = light ? 'rgba(0,0,0,0.4)' : 'rgba(255,255,255,0.35)';
      var iconBg = light ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.15)';
      var iconColor = light ? 'rgba(0,0,0,0.6)' : 'rgba(255,255,255,0.7)';
      document.querySelector('.footer-name').style.color = textMain;
      document.querySelector('.footer-credit').style.color = textLight;
      var socialLinks = document.querySelectorAll('.footer-socials a');
      socialLinks.forEach(function(a) {
        a.style.background = iconBg;
        a.style.color = iconColor;
        a.addEventListener('mouseenter', function() { this.style.background = 'var(--primary)'; this.style.color = '#FFFFFF'; });
        a.addEventListener('mouseleave', function() { this.style.background = iconBg; this.style.color = iconColor; });
      });
      footerEl.style.color = textMuted;
      var footerDivs = footerEl.querySelectorAll('div[style*=font-size]');
      footerDivs.forEach(function(div) {
        if (div.querySelector('a[href^=mailto]')) {
          div.querySelector('a').style.color = light ? 'rgba(0,0,0,0.5)' : 'rgba(255,255,255,0.5)';
        } else {
          div.style.color = textMuted;
        }
      });

      // Canal de ofertas (header + botão flutuante)
      setupChannel();

      // Disclosure de afiliado + aviso de preços (footer)
      document.getElementById('footerDisclosure').textContent = CONFIG.textoDisclosure || '';
      document.getElementById('footerAvisoPrecos').textContent = CONFIG.avisoPrecos || '';

      // Show UI
      installPixels();
      if (CONFIG.mensagemTopo) {
        var topBar = document.getElementById('topBar');
        topBar.textContent = CONFIG.mensagemTopo;
        if (CONFIG.corBarraTopo) {
          topBar.style.background = CONFIG.corBarraTopo;
        }
        topBar.classList.add('show');
      }
      document.getElementById('siteHeader').style.display = '';
      document.getElementById('catNavWrap').style.display = '';
      document.getElementById('mainContent').style.display = '';
      document.getElementById('siteFooter').style.display = '';
    }

    // ============================================
    // CATEGORIES & PRODUCTS RENDERING
    // ============================================
    function getCategories() {
      return ["Todos", ...new Set(PRODUCTS.map(p => p.categoria).filter(Boolean))];
    }
    function getSubcategories(cat) {
      return [...new Set(PRODUCTS.filter(p => p.categoria === cat && p.subcategoria).map(p => p.subcategoria))];
    }
    function buildCategoryNav() {
      document.getElementById("catNav").innerHTML = getCategories().map(c =>
        `<button class="cat-btn ${c === activeCategory ? 'active' : ''}" onclick="selectCategory('${c.replace(/'/g, "\\'")}')">${c}</button>`
      ).join("");
    }
    function selectCategory(cat) {
      activeCategory = cat; activeSubcategory = null;
      buildCategoryNav(); buildSubcategoryBar(); renderProducts();
    }
    function buildSubcategoryBar() {
      const bar = document.getElementById("subcatBar");
      if (activeCategory === "Todos") { bar.classList.remove("show"); return; }
      const subs = getSubcategories(activeCategory);
      if (!subs.length) { bar.classList.remove("show"); return; }
      bar.classList.add("show");
      bar.innerHTML = `<button class="subcat-btn ${!activeSubcategory ? 'active' : ''}" onclick="selectSubcategory(null)">Todos</button>` +
        subs.map(s => `<button class="subcat-btn ${activeSubcategory === s ? 'active' : ''}" onclick="selectSubcategory('${s.replace(/'/g, "\\'")}')">${s}</button>`).join("");
    }
    function selectSubcategory(sub) { activeSubcategory = sub; buildSubcategoryBar(); renderProducts(); }

    function getFilteredProducts() {
      let prods = PRODUCTS.filter(p => p.ativo);
      const search = (document.getElementById("searchInput")?.value || "").toLowerCase();
      if (search) prods = prods.filter(p => p.nome.toLowerCase().includes(search) || (p.descricao || '').toLowerCase().includes(search));
      if (activeCategory !== "Todos") prods = prods.filter(p => p.categoria === activeCategory);
      if (activeSubcategory) prods = prods.filter(p => p.subcategoria === activeSubcategory);
      prods.sort((a, b) => a.ordem - b.ordem);
      return prods;
    }
    function filterProducts() { renderProducts(); }

    function productCardHTML(p) {
      var idx = PRODUCTS.indexOf(p);
      var hasPromo = p.precoPromo && p.precoPromo > 0 && p.preco > 0 && p.precoPromo < p.preco;
      var priceHTML = '';
      if (p.preco > 0) {
        var prefixo = p.tipo !== 'DIGITAL' ? '<span style="font-size:0.72rem;font-weight:500;color:var(--text-muted)">a partir de </span>' : '';
        priceHTML = '<div class="product-price"><span class="price-current">' + prefixo + 'R$ ' + fp(hasPromo ? p.precoPromo : p.preco) + '</span>' + (hasPromo ? '<span class="price-old">R$ ' + fp(p.preco) + '</span>' : '') + '</div>';
      }
      return '<div class="product-card" onclick="openProductModal(' + idx + ')">' +
        '<div class="product-img-wrap"><img src="' + p.img1 + '" alt="' + p.nome + '" loading="lazy" onerror="handleImgError(this)">' +
        (hasPromo ? '<span class="badge-promo">-' + Math.round((1 - p.precoPromo / p.preco) * 100) + '%</span>' : '') +
        (p.plataforma ? '<span class="badge-platform">' + p.plataforma + '</span>' : '') +
        (ofertaExpiraEmBreve(p) ? '<span class="badge-limited">Oferta por tempo limitado</span>' : '') +
        '</div>' +
        '<div class="product-info">' +
        '<div class="product-cat">' + p.categoria + (p.subcategoria ? ' · ' + p.subcategoria : '') + '</div>' +
        '<div class="product-name">' + p.nome + '</div>' +
        priceHTML +
        '<button class="btn-details">Ver Detalhes</button>' +
        '</div></div>';
    }

    function renderProducts() {
      var featuredSection = document.getElementById('featuredSection');
      var featuredGrid = document.getElementById('featuredGrid');
      var searchVal = document.getElementById('searchInput') ? document.getElementById('searchInput').value : '';
      if (activeCategory === 'Todos' && !activeSubcategory && !searchVal) {
        var featured = PRODUCTS.filter(function(p) { return p.ativo && p.destaque; });
        featured.sort(function(a, b) { return a.ordem - b.ordem; });
        if (featured.length > 0) {
          featuredSection.style.display = 'block';
          featuredGrid.innerHTML = featured.map(productCardHTML).join('');
        } else { featuredSection.style.display = 'none'; }
      } else { featuredSection.style.display = 'none'; }
      const prods = getFilteredProducts();
      document.getElementById("sectionTitle").textContent = activeCategory === "Todos" ? "Todos as promoções" : activeCategory;
      document.getElementById("productCount").textContent = `${prods.length} oferta${prods.length !== 1 ? 's' : ''}`;
      const grid = document.getElementById("productsGrid");
      if (!prods.length) {
        grid.innerHTML = `<div class="no-results"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"/></svg><p>Nenhum achadinho encontrado</p></div>`;
        return;
      }
      grid.innerHTML = prods.map(productCardHTML).join("");
    }

    // ============================================
    // PRODUCT MODAL
    // ============================================
    function openProductModal(idx) {
      var toastEl = document.getElementById('toast');
      toastEl.classList.remove('show');
      clearTimeout(window._toastTimer);
      currentProduct = PRODUCTS[idx];
      const imgs = [currentProduct.img1, currentProduct.img2, currentProduct.img3, currentProduct.img4].filter(Boolean);
      document.getElementById("modalMainImg").src = imgs[0] || '';
      document.getElementById('modalMainImg').onerror = function() { handleImgError(this); };
      document.getElementById("galleryThumbs").innerHTML = imgs.length > 1 ? imgs.map((img, i) =>
        `<div class="gallery-thumb ${i === 0 ? 'active' : ''}" onclick="switchImage('${img}', this)"><img src="${img}" alt=""></div>`
      ).join("") : "";
      // Badge de plataforma + tipo no topo
      var catParts = [];
      if (currentProduct.plataforma) catParts.push(currentProduct.plataforma);
      if (currentProduct.tipo === 'DIGITAL') catParts.push('Digital');
      var catText = currentProduct.categoria + (currentProduct.subcategoria ? ' · ' + currentProduct.subcategoria : '');
      if (catText) catParts.push(catText);
      document.getElementById("modalCat").textContent = catParts.join(' · ');
      document.getElementById("modalName").textContent = currentProduct.nome;
      const hasPromo = currentProduct.precoPromo && currentProduct.precoPromo > 0 && currentProduct.preco > 0 && currentProduct.precoPromo < currentProduct.preco;
      var priceEl = document.getElementById('modalPrice');
      if (currentProduct.preco > 0) {
        var prefixo = currentProduct.tipo !== 'DIGITAL' ? '<span style="font-size:0.85rem;font-weight:500;color:var(--text-muted)">a partir de </span>' : '';
        priceEl.style.display = '';
        priceEl.innerHTML = prefixo + '<span class="price-current">R$ ' + fp(hasPromo ? currentProduct.precoPromo : currentProduct.preco) + '</span>' + (hasPromo ? '<span class="price-old">R$ ' + fp(currentProduct.preco) + '</span>' : '');
      } else {
        priceEl.style.display = 'none';
        priceEl.innerHTML = '';
      }
      document.getElementById("modalDesc").textContent = currentProduct.descricao;
      // Cupom (com botão copiar)
      document.getElementById('modalCoupon').innerHTML = currentProduct.cupom
        ? '<div class="coupon-box"><div><div class="coupon-label">Cupom de desconto</div><div class="coupon-code">' + currentProduct.cupom + '</div></div><button class="coupon-copy" id="btnCopyCoupon" onclick="copyCoupon()">Copiar cupom</button></div>'
        : '';
      // Vídeo (YouTube embed)
      var embedUrl = ytEmbed(currentProduct.video);
      document.getElementById('modalVideo').innerHTML = embedUrl
        ? '<div class="video-embed"><iframe src="' + embedUrl + '" title="Vídeo do produto" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>'
        : '';
      // CTA de saída
      document.getElementById('modalCta').textContent = ctaLabel(currentProduct);
      // Aviso de preços (apenas se o produto exibir preço)
      var note = document.getElementById('modalPriceNote');
      note.textContent = CONFIG.avisoPrecos || '';
      note.classList.toggle('show', currentProduct.preco > 0);
      document.getElementById("productModal").classList.add("open");
      document.body.style.overflow = "hidden";
      document.body.classList.add('modal-open');
      trackEvent('ViewContent', { name: currentProduct.nome, value: hasPromo ? currentProduct.precoPromo : currentProduct.preco });
    }
    function closeProductModal() {
      document.getElementById('productModal').classList.remove('open');
      document.body.style.overflow = '';
      document.body.classList.remove('modal-open');
    }
    function switchImage(src, el) { document.getElementById("modalMainImg").src = src; document.querySelectorAll(".gallery-thumb").forEach(t => t.classList.remove("active")); el.classList.add("active"); }
    // ============================================
    // AÇÕES DE AFILIADO (CTA, CUPOM, VÍDEO, CANAL)
    // ============================================
    function ctaLabel(p) {
      if (p.textoBotao) return p.textoBotao;
      if (p.tipo === 'DIGITAL') return 'Quero conhecer →';
      if (CONFIG.productButtonText) {
        var label = CONFIG.productButtonText.trim();
        return label.endsWith('→') ? label : label + ' →';
      }
      return p.plataforma ? 'Ver oferta na ' + p.plataforma + ' →' : 'Ver oferta →';
    }

    function ctaClick() {
      if (!currentProduct) return;
      var hasPromo = currentProduct.precoPromo && currentProduct.precoPromo > 0 && currentProduct.preco > 0 && currentProduct.precoPromo < currentProduct.preco;
      registrarClique(currentProduct);
      trackEvent('ClickOferta', { name: currentProduct.nome, value: hasPromo ? currentProduct.precoPromo : currentProduct.preco });
      window.open(currentProduct.linkAfiliado, '_blank', 'noopener,noreferrer');
    }

    function copyCoupon() {
      if (!currentProduct || !currentProduct.cupom) return;
      var code = currentProduct.cupom;
      function done() {
        var btn = document.getElementById('btnCopyCoupon');
        if (btn) {
          btn.textContent = 'Copiado!';
          setTimeout(function() { btn.textContent = 'Copiar cupom'; }, 2500);
        }
        trackEvent('CopiaCupom', { name: currentProduct.nome });
      }
      navigator.clipboard.writeText(code).then(done).catch(function() {
        var t = document.createElement('textarea');
        t.value = code;
        document.body.appendChild(t);
        t.select();
        document.execCommand('copy');
        document.body.removeChild(t);
        done();
      });
    }

    function ytEmbed(url) {
      if (!url) return '';
      var m = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
      return m ? 'https://www.youtube.com/embed/' + m[1] : '';
    }

    function registrarClique(product) {
      if (!product || !product.linkAfiliado || !product.nome) return;

      // Evita registrar vários cliques acidentais no mesmo produto em poucos segundos.
      if (!window._cliquesRegistrados) window._cliquesRegistrados = {};
      const key = `${product.id || product.nome}_${product.plataforma || ''}`;
      const now = Date.now();
      if (window._cliquesRegistrados[key] && now - window._cliquesRegistrados[key] < 5000) {
        return;
      }
      window._cliquesRegistrados[key] = now;

      const params = new URLSearchParams(window.location.search);
      const payload = {
        product_id: product.id || null,
        product_name: product.nome,
        category_name: product.categoria || null,
        platform: product.plataforma || null,
        destination_url: product.linkAfiliado,
        utm_source: params.get('utm_source'),
        utm_medium: params.get('utm_medium'),
        utm_campaign: params.get('utm_campaign')
      };

      fetch(`${API_BASE}/clicks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        keepalive: true
      }).then((response) => {
        if (!response.ok) {
          console.error('A API não conseguiu registrar o clique:', response.status);
        }
      }).catch((error) => {
        console.error('Falha ao registrar clique na API:', error);
      });
    }

    function getChannelUrl() {
      return CONFIG.canalWhatsapp || CONFIG.canalTelegram || '';
    }

    function setupChannel() {
      var url = getChannelUrl();
      if (!url) return;
      var isTelegram = !CONFIG.canalWhatsapp && !!CONFIG.canalTelegram;
      var iconWa = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>';
      var iconTg = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9.78 18.65l.28-4.23 7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3 3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15 1.3l-2.72 12.81c-.19.91-.74 1.13-1.5.71L12.6 16.3l-1.99 1.93c-.23.23-.42.42-.83.42z"/></svg>';
      var icon = isTelegram ? iconTg : iconWa;
      var btn = document.getElementById('channelBtn');
      btn.href = url;
      btn.innerHTML = icon + '<span>Canal de Ofertas</span>';
      btn.classList.toggle('telegram', isTelegram);
      btn.classList.add('show');
      if (CONFIG.botaoCanalFlutuante) {
        var f = document.getElementById('channelFloat');
        f.href = url;
        f.innerHTML = icon;
        f.classList.toggle('telegram', isTelegram);
        f.classList.add('show');
        document.body.classList.add('has-channel-float');
      }
    }

    // ============================================
    // HELPERS
    // ============================================
    function clearSearch() {
      var input = document.getElementById('searchInput');
      input.value = '';
      filterProducts();
      document.getElementById('searchClear').classList.remove('show');
      input.focus();
    }
    document.addEventListener('click', function(e) {
      var searchBar = document.getElementById('searchBar');
      var searchToggle = document.querySelector('.search-toggle');
      if (searchBar && searchBar.classList.contains('mobile-open')) {
        if (!searchBar.contains(e.target) && !searchToggle.contains(e.target)) {
          searchBar.classList.remove('mobile-open');
        }
      }
    });
    function nameToHex(name) {
      var paletas = {
        'azul': '#2563EB',
        'verde': '#2A5C3F',
        'vermelho': '#DC2626',
        'roxo': '#7C3AED',
        'rosa': '#DB2777',
        'laranja': '#EA580C',
        'dourado': '#B8860B',
        'preto': '#1B1B1B',
        'marrom': '#78350F',
        'turquesa': '#0D9488'
      };
      return paletas[name.toLowerCase().trim()] || null;
    }
    function darkenColor(hex, factor) {
      hex = hex.replace('#', '');
      if (hex.length === 3) hex = hex[0]+hex[0]+hex[1]+hex[1]+hex[2]+hex[2];
      var r = Math.round(parseInt(hex.substr(0, 2), 16) * factor);
      var g = Math.round(parseInt(hex.substr(2, 2), 16) * factor);
      var b = Math.round(parseInt(hex.substr(4, 2), 16) * factor);
      return '#' + ('0'+r.toString(16)).slice(-2) + ('0'+g.toString(16)).slice(-2) + ('0'+b.toString(16)).slice(-2);
    }
    function isLightColor(hex) {
      hex = hex.replace('#', '');
      if (hex.length === 3) hex = hex[0]+hex[0]+hex[1]+hex[1]+hex[2]+hex[2];
      var r = parseInt(hex.substr(0, 2), 16);
      var g = parseInt(hex.substr(2, 2), 16);
      var b = parseInt(hex.substr(4, 2), 16);
      var luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      return luminance > 0.55;
    }
    function handleImgError(img) {
      var parent = img.parentElement;
      var div = document.createElement('div');
      div.style.cssText = 'width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#f0eeea;color:#a8a49c;gap:8px';
      div.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" fill="none" viewBox="0 0 24 24" stroke-width="1" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M6.75 7.5a.75.75 0 11-1.5 0 .75.75 0 011.5 0z"/></svg><span style="font-size:0.75rem;font-weight:500">Sem foto</span>';
      parent.replaceChild(div, img);
    }

    function toSlug(text) {
      return text.toLowerCase()
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
    }
    function copyProductLink() {
      if (!currentProduct) return;
      var slug = toSlug(currentProduct.nome);
      var url = window.location.origin + window.location.pathname + '?produto=' + slug;
      navigator.clipboard.writeText(url).then(function() {
        var btn = document.getElementById('btnCopyLink');
        var txt = document.getElementById('copyLinkText');
        btn.classList.add('copied');
        txt.textContent = 'Link Copiado!';
        setTimeout(function() {
          btn.classList.remove('copied');
          txt.textContent = 'Compartilhar';
        }, 2500);
      }).catch(function() {
        var textarea = document.createElement('textarea');
        textarea.value = window.location.origin + window.location.pathname + '?produto=' + toSlug(currentProduct.nome);
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        var btn = document.getElementById('btnCopyLink');
        var txt = document.getElementById('copyLinkText');
        btn.classList.add('copied');
        txt.textContent = 'Link Copiado!';
        setTimeout(function() {
          btn.classList.remove('copied');
          txt.textContent = 'Compartilhar';
        }, 2500);
      });
    }
    function installPixels() {
      // Facebook Pixel
      if (CONFIG.pixelFacebook) {
        const fb = document.createElement('script');
        fb.textContent = "!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','" + CONFIG.pixelFacebook + "');fbq('track','PageView');";
        document.head.appendChild(fb);
      }
      // Google Analytics
      if (CONFIG.googleAnalytics) {
        const gaScript = document.createElement('script');
        gaScript.async = true;
        gaScript.src = 'https://www.googletagmanager.com/gtag/js?id=' + CONFIG.googleAnalytics;
        document.head.appendChild(gaScript);
        const gaInit = document.createElement('script');
        gaInit.textContent = "window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','" + CONFIG.googleAnalytics + "');";
        document.head.appendChild(gaInit);
      }
      // Google Ads
      if (CONFIG.googleAds) {
        if (!CONFIG.googleAnalytics) {
          const adsScript = document.createElement('script');
          adsScript.async = true;
          adsScript.src = 'https://www.googletagmanager.com/gtag/js?id=' + CONFIG.googleAds;
          document.head.appendChild(adsScript);
          const adsInit = document.createElement('script');
          adsInit.textContent = "window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','" + CONFIG.googleAds + "');";
          document.head.appendChild(adsInit);
        } else {
          const adsConfig = document.createElement('script');
          adsConfig.textContent = "gtag('config','" + CONFIG.googleAds + "');";
          document.head.appendChild(adsConfig);
        }
      }
    }

    function trackEvent(eventName, data) {
      // Facebook — clique de afiliado é a conversão (Lead)
      if (CONFIG.pixelFacebook && typeof fbq !== 'undefined') {
        if (eventName === 'ViewContent') fbq('track', 'ViewContent', { content_name: data.name, value: data.value, currency: 'BRL' });
        else if (eventName === 'ClickOferta') fbq('track', 'Lead', { content_name: data.name, value: data.value, currency: 'BRL' });
        else if (eventName === 'CopiaCupom') fbq('trackCustom', 'CopiaCupom', { content_name: data.name });
      }
      // Google Analytics
      if (CONFIG.googleAnalytics && typeof gtag !== 'undefined') {
        if (eventName === 'ViewContent') gtag('event', 'view_item', { currency: 'BRL', value: data.value });
        else if (eventName === 'ClickOferta') gtag('event', 'click_oferta', { item_name: data.name, currency: 'BRL', value: data.value });
        else if (eventName === 'CopiaCupom') gtag('event', 'copy_coupon', { item_name: data.name });
      }
      // Google Ads — conversão disparada no clique do CTA
      if (CONFIG.googleAds && typeof gtag !== 'undefined') {
        if (eventName === 'ClickOferta') gtag('event', 'conversion', { send_to: CONFIG.googleAds, value: data.value, currency: 'BRL' });
      }
    }

    function bannerFilter(value) {
      let categoria, subcategoria = null;
      if (value.includes('>')) {
        const parts = value.split('>');
        categoria = parts[0].trim();
        subcategoria = parts[1].trim();
      } else {
        categoria = value.trim();
      }
      selectCategory(categoria);
      if (subcategoria) {
        activeSubcategory = subcategoria;
        buildSubcategoryBar();
      }
    }
    function fixImg(url) {
      if (!url) return '';
      // https://drive.google.com/file/d/XXXXX/view... → direct link
      let m = url.match(/drive\.google\.com\/file\/d\/([^\/\?]+)/);
      if (m) return 'https://lh3.googleusercontent.com/d/' + m[1];
      // https://drive.google.com/open?id=XXXXX → direct link
      m = url.match(/drive\.google\.com\/open\?id=([^&]+)/);
      if (m) return 'https://lh3.googleusercontent.com/d/' + m[1];
      // https://drive.google.com/uc?id=XXXXX → direct link
      m = url.match(/drive\.google\.com\/uc\?.*id=([^&]+)/);
      if (m) return 'https://lh3.googleusercontent.com/d/' + m[1];
      return url;
    }
    function fp(v) { return v.toFixed(2).replace(".", ","); }
    function parsePrecoBR(val) {
      var s = (val || '').trim();
      if (!s) return 0;
      // Se tem vírgula: formato BR (ex: 1.299,90 ou 146,90)
      if (s.indexOf(',') !== -1) return parseFloat(s.replace(/\./g, '').replace(',', '.')) || 0;
      // Sem vírgula: ponto é decimal (ex: 146.90) ou inteiro (ex: 146)
      return parseFloat(s) || 0;
    }
    function showToast(text, priority) {
      var el = document.getElementById('toast');
      document.getElementById('toastImg').style.display = 'none';
      document.getElementById('toastTitle').textContent = text;
      document.getElementById('toastSubtitle').textContent = '';
      if (priority) {
        el.style.zIndex = '600';
      } else {
        el.style.zIndex = '';
      }
      el.classList.add('show');
      clearTimeout(window._toastTimer);
      window._toastTimer = setTimeout(function() { el.classList.remove('show'); el.style.zIndex = ''; }, 3000);
    }
    function toggleMobileSearch() { document.getElementById("searchBar").classList.toggle("mobile-open"); }

    window.addEventListener('scroll', function() {
      var btn = document.getElementById('backToTop');
      if (btn) {
        if (window.scrollY > 400) { btn.classList.add('show'); }
        else { btn.classList.remove('show'); }
      }
    });

    // ============================================
    // INIT
    // ============================================
    async function init() {
      try {
        await Promise.all([loadConfig(), loadCatalogo()]);
        if (CONFIG.lojaAtiva === false) {
          document.getElementById('loadingScreen').classList.add('hidden');
          document.body.innerHTML = '<div style="min-height:100vh;display:flex;align-items:center;justify-content:center;background:var(--bg);padding:20px"><div style="text-align:center;max-width:480px"><div style="width:64px;height:64px;background:rgba(42,92,63,0.08);border-radius:50%;display:flex;align-items:center;justify-content:center;margin:0 auto 20px"><svg xmlns=\'http://www.w3.org/2000/svg\' width=\'32\' height=\'32\' fill=\'none\' viewBox=\'0 0 24 24\' stroke-width=\'1.5\' stroke=\'#2A5C3F\'><path stroke-linecap=\'round\' stroke-linejoin=\'round\' d=\'M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z\'/></svg></div><h1 style="font-family:var(--font);font-size:1.5rem;font-weight:700;color:#1B1B1B;margin-bottom:8px">' + (CONFIG.storeName || 'Nossa Loja') + '</h1><p style="font-family:var(--font);font-size:1rem;color:#6B6760;line-height:1.6;margin-bottom:24px">' + (CONFIG.msgManutencao || 'Estamos temporariamente fechados. Volte em breve!') + '</p>' + (getChannelUrl() ? '<a href="' + getChannelUrl() + '" target="_blank" style="display:inline-flex;align-items:center;gap:8px;padding:12px 24px;background:#25D366;color:white;border-radius:8px;font-family:var(--font);font-size:0.9rem;font-weight:600;text-decoration:none"><svg viewBox=\'0 0 24 24\' width=\'20\' height=\'20\' fill=\'currentColor\'><path d=\'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z\'/></svg>Entrar no Canal de Ofertas</a>' : '') + '</div></div>';
          return;
        }
        applyConfig();
        buildCategoryNav();
        renderProducts();
        // Check for direct product link
        var urlParams = new URLSearchParams(window.location.search);
        var productSlug = urlParams.get('produto');
        if (productSlug) {
          var foundIndex = PRODUCTS.findIndex(function(p) {
            return p.ativo && toSlug(p.nome) === productSlug;
          });
          if (foundIndex !== -1) {
            setTimeout(function() { openProductModal(foundIndex); }, 300);
          }
        }
        document.getElementById("loadingScreen").classList.add("hidden");
        setTimeout(() => document.getElementById("loadingScreen").remove(), 500);
      } catch (err) {
        console.error("Empório Sperandio Error:", err);
        document.getElementById("loadingScreen").style.display = "none";
        document.getElementById("errorScreen").classList.add("show");
      }
    }

    init();