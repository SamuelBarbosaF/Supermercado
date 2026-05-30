const API_BASE = '/api';

// Estado da aplicação
const state = {
  produtos: [],
  categorias: [],
  fornecedores: [],
  clientes: [],
  funcionarios: [],
  activeCategoryId: null,
  cart: [],
  chartInstancia: null  // Instância do gráfico de setores
};

// Referências aos elementos da interface
const ui = {
  feedbackArea: document.getElementById('feedbackArea'),
  filtroAtivoTexto: document.getElementById('filtroAtivoTexto'),
  categoriasCarrossel: document.getElementById('categoriasCarrossel'),
  btnLimparFiltro: document.getElementById('btnLimparFiltro'),

  produtosTableBody: document.getElementById('produtosTableBody'),
  relatorioTableBody: document.getElementById('relatorioTableBody'),
  btnNovoProduto: document.getElementById('btnNovoProduto'),
  btnAtualizarRelatorio: document.getElementById('btnAtualizarRelatorio'),
  relatorioTab: document.getElementById('relatorio-tab'),
  pdvTab: document.getElementById('pdv-tab'),
  produtosTab: document.getElementById('produtos-tab'),

  // Campos de busca dinâmica (Filter search)
  buscaProdutos: document.getElementById('buscaProdutos'),
  buscaClientes: document.getElementById('buscaClientes'),
  buscaFuncionarios: document.getElementById('buscaFuncionarios'),
  buscaFornecedores: document.getElementById('buscaFornecedores'),

  // Tabelas de listagem (para filtro dinâmico)
  clientesListTableBody: document.getElementById('clientesListTableBody'),
  funcionariosListTableBody: document.getElementById('funcionariosListTableBody'),
  fornecedoresListTableBody: document.getElementById('fornecedoresListTableBody'),

  // Canvas para gráfico de setores
  chartCategorias: document.getElementById('chartCategorias'),

  produtoForm: document.getElementById('produtoForm'),
  produtoModalElement: document.getElementById('produtoModal'),
  produtoModalLabel: document.getElementById('produtoModalLabel'),

  idProdutoInput: document.getElementById('id_produto'),
  codigoBarrasInput: document.getElementById('codigo_barras'),
  nomeInput: document.getElementById('nome'),
  precoInput: document.getElementById('preco'),
  quantidadeInput: document.getElementById('quantidade'),
  fornecedorSelect: document.getElementById('Fornecedor_cnpj'),
  categoriaSelect: document.getElementById('Categoria_id_categoria'),

  btnNovaCategoriaRapida: document.getElementById('btnNovaCategoriaRapida'),
  btnNovoFornecedorRapido: document.getElementById('btnNovoFornecedorRapido'),

  quickEntityForm: document.getElementById('quickEntityForm'),
  quickEntityType: document.getElementById('quickEntityType'),
  quickEntityModalLabel: document.getElementById('quickEntityModalLabel'),
  quickNome: document.getElementById('quickNome'),
  quickDescricao: document.getElementById('quickDescricao'),
  quickDescricaoGroup: document.getElementById('quickDescricaoGroup'),
  quickCnpj: document.getElementById('quickCnpj'),
  quickCnpjGroup: document.getElementById('quickCnpjGroup'),
  quickTelefone: document.getElementById('quickTelefone'),
  quickTelefoneGroup: document.getElementById('quickTelefoneGroup'),

  cadastroClienteForm: document.getElementById('cadastroClienteForm'),
  clienteCpf: document.getElementById('clienteCpf'),
  clienteNome: document.getElementById('clienteNome'),
  clienteDataCadastro: document.getElementById('clienteDataCadastro'),

  cadastroFuncionarioForm: document.getElementById('cadastroFuncionarioForm'),
  funcionarioCpfCadastro: document.getElementById('funcionarioCpfCadastro'),
  funcionarioNomeCadastro: document.getElementById('funcionarioNomeCadastro'),
  funcionarioCargoCadastro: document.getElementById('funcionarioCargoCadastro'),

  cadastroFornecedorForm: document.getElementById('cadastroFornecedorForm'),
  fornecedorCnpjCadastro: document.getElementById('fornecedorCnpjCadastro'),
  fornecedorRazaoSocialCadastro: document.getElementById('fornecedorRazaoSocialCadastro'),
  fornecedorTelefoneCadastro: document.getElementById('fornecedorTelefoneCadastro'),

  pdvCliente: document.getElementById('pdvCliente'),
  pdvFuncionario: document.getElementById('pdvFuncionario'),
  pdvProduto: document.getElementById('pdvProduto'),
  pdvQuantidade: document.getElementById('pdvQuantidade'),
  btnAdicionarCarrinho: document.getElementById('btnAdicionarCarrinho'),
  pdvCarrinhoBody: document.getElementById('pdvCarrinhoBody'),
  pdvTotalItens: document.getElementById('pdvTotalItens'),
  pdvValorTotal: document.getElementById('pdvValorTotal'),
  pdvResumoStatus: document.getElementById('pdvResumoStatus'),
  btnFinalizarCompra: document.getElementById('btnFinalizarCompra'),

  // Modal de itens da venda (relatório)
  itensVendaModalLabel: document.getElementById('itensVendaModalLabel'),
  itensVendaModalBody: document.getElementById('itensVendaModalBody'),

  // Modais de edição: Cliente
  editClienteModalElement: document.getElementById('editClienteModal'),
  editClienteForm: document.getElementById('editClienteForm'),
  editClienteCpf: document.getElementById('editClienteCpf'),
  editClienteCpfDisplay: document.getElementById('editClienteCpfDisplay'),
  editClienteNome: document.getElementById('editClienteNome'),
  editClienteData: document.getElementById('editClienteData'),

  // Modais de edição: Funcionário
  editFuncionarioModalElement: document.getElementById('editFuncionarioModal'),
  editFuncionarioForm: document.getElementById('editFuncionarioForm'),
  editFuncionarioCpf: document.getElementById('editFuncionarioCpf'),
  editFuncionarioCpfDisplay: document.getElementById('editFuncionarioCpfDisplay'),
  editFuncionarioNome: document.getElementById('editFuncionarioNome'),
  editFuncionarioCargo: document.getElementById('editFuncionarioCargo'),

  // Modais de edição: Fornecedor
  editFornecedorModalElement: document.getElementById('editFornecedorModal'),
  editFornecedorForm: document.getElementById('editFornecedorForm'),
  editFornecedorCnpj: document.getElementById('editFornecedorCnpj'),
  editFornecedorCnpjDisplay: document.getElementById('editFornecedorCnpjDisplay'),
  editFornecedorRazaoSocial: document.getElementById('editFornecedorRazaoSocial'),
  editFornecedorTelefone: document.getElementById('editFornecedorTelefone')
};

const produtoModal = new bootstrap.Modal(ui.produtoModalElement);
const quickEntityModal = new bootstrap.Modal(document.getElementById('quickEntityModal'));
const itensVendaModal = new bootstrap.Modal(document.getElementById('itensVendaModal'));
const editClienteModal = new bootstrap.Modal(ui.editClienteModalElement);
const editFuncionarioModal = new bootstrap.Modal(ui.editFuncionarioModalElement);
const editFornecedorModal = new bootstrap.Modal(ui.editFornecedorModalElement);

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function normalizeText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function formatCurrency(value) {
  return Number(value).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });
}

function formatDateLabel(value) {
  const asDate = new Date(value);
  if (Number.isNaN(asDate.getTime())) {
    return value;
  }
  return asDate.toLocaleString('pt-BR');
}

function showFeedback(type, message) {
  ui.feedbackArea.innerHTML = `
    <div class="alert alert-${type} alert-dismissible fade show" role="alert">
      ${escapeHtml(message)}
      <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Fechar"></button>
    </div>
  `;
}

async function apiRequest(url, options = {}) {
  const response = await fetch(url, options);
  const body = await response.json().catch(() => ({}));

  if (!response.ok) {
    const details = body.errors ? ` ${body.errors.join(' ')}` : '';
    const statusText = body.message || `Falha na requisicao (${response.status}).`;
    throw new Error(statusText + details);
  }

  return body;
}

function getStockBadge(quantity) {
  const qtd = Number(quantity);
  if (qtd <= 0) {
    return '<span class="badge-stock out">Sem estoque</span>';
  }
  if (qtd <= 5) {
    return `<span class="badge-stock low">Baixo (${qtd})</span>`;
  }
  return `<span class="badge-stock ok">Disponivel (${qtd})</span>`;
}

function getCategoryVisual(nomeCategoria) {
  const base = normalizeText(nomeCategoria);

  if (base.includes('hortifruti')) {
    return { icon: 'bi-apple', color: 'linear-gradient(145deg,#22c55e,#15803d)' };
  }
  if (base.includes('limpeza')) {
    return { icon: 'bi-droplet-half', color: 'linear-gradient(145deg,#06b6d4,#0369a1)' };
  }
  if (base.includes('padaria')) {
    return { icon: 'bi-basket2-fill', color: 'linear-gradient(145deg,#f59e0b,#d97706)' };
  }
  if (base.includes('acougue')) {
    return { icon: 'bi-shop-window', color: 'linear-gradient(145deg,#ef4444,#b91c1c)' };
  }
  if (base.includes('higiene pessoal')) {
    return { icon: 'bi-heart', color: 'linear-gradient(145deg,#ec4899,#be185d)' };
  }
  if (base.includes('congelados')) {
    return { icon: 'bi-snow2', color: 'linear-gradient(145deg,#38bdf8,#0284c7)' };
  }
  if (base.includes('laticinios')) {
    return { icon: 'bi-cup-straw', color: 'linear-gradient(145deg,#6366f1,#3730a3)' };
  }
  if (base.includes('eletr')) {
    return { icon: 'bi-cpu-fill', color: 'linear-gradient(145deg,#2563eb,#1e40af)' };
  }
  if (base.includes('bebida')) {
    return { icon: 'bi-cup-straw', color: 'linear-gradient(145deg,#0ea5a4,#0f766e)' };
  }
  if (base.includes('frios')) {
    return { icon: 'bi-snow2', color: 'linear-gradient(145deg,#38bdf8,#0284c7)' };
  }
  if (base.includes('alimento')) {
    return { icon: 'bi-basket2-fill', color: 'linear-gradient(145deg,#f59e0b,#d97706)' };
  }
  if (base.includes('higiene')) {
    return { icon: 'bi-heart', color: 'linear-gradient(145deg,#ec4899,#be185d)' };
  }

  return { icon: 'bi-grid-fill', color: 'linear-gradient(145deg,#64748b,#334155)' };
}

// ============================================================================
// FUNÇÕES DE FILTRO DINÂMICO (BUSCA EM TEMPO REAL)
// ============================================================================

/**
 * Filtra uma tabela dinamicamente com base no texto de busca (case-insensitive).
 * Esconde/mostra linhas (<tr>) que não correspondem ao filtro.
 * 
 * @param {HTMLTableElement} tableBody - Elemento <tbody> da tabela
 * @param {string} searchText - Texto para buscar
 * @param {number} columnIndex - Índice da coluna a buscar (0-based)
 */
function filterTableByColumn(tableBody, searchText, columnIndex) {
  const normalizedSearch = normalizeText(searchText);
  const rows = tableBody.querySelectorAll('tr');

  rows.forEach((row) => {
    const cells = row.querySelectorAll('td');
    if (cells.length === 0) return; // Pula linhas vazias

    const cellText = cells[columnIndex] ? normalizeText(cells[columnIndex].textContent) : '';
    const isMatch = cellText.includes(normalizedSearch);

    row.style.display = isMatch ? '' : 'none';
  });
}

/**
 * Renderiza a tabela de clientes cadastrados com busca dinâmica e botões de ação.
 */
function renderClientesList() {
  ui.clientesListTableBody.innerHTML = '';

  if (!state.clientes.length) {
    ui.clientesListTableBody.innerHTML = '<tr><td colspan="4" class="empty-state">Nenhum cliente cadastrado.</td></tr>';
    return;
  }

  state.clientes.forEach((cliente) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${escapeHtml(cliente.cpf)}</td>
      <td>${escapeHtml(cliente.nome)}</td>
      <td>${escapeHtml(formatDateLabel(cliente.data_cadastro))}</td>
      <td class="text-center">
        <button class="btn btn-sm btn-outline-primary me-1 btn-editar" type="button" title="Editar">
          <i class="bi bi-pencil-square"></i>
        </button>
        <button class="btn btn-sm btn-outline-danger btn-excluir" type="button" title="Excluir">
          <i class="bi bi-trash3"></i>
        </button>
      </td>
    `;
    tr.querySelector('.btn-editar').addEventListener('click', () => editarCliente(cliente));
    tr.querySelector('.btn-excluir').addEventListener('click', () => deleteCliente(cliente.cpf));
    ui.clientesListTableBody.appendChild(tr);
  });
}

/**
 * Renderiza a tabela de funcionários cadastrados com busca dinâmica e botões de ação.
 */
function renderFuncionariosList() {
  ui.funcionariosListTableBody.innerHTML = '';

  if (!state.funcionarios.length) {
    ui.funcionariosListTableBody.innerHTML = '<tr><td colspan="4" class="empty-state">Nenhum funcionário cadastrado.</td></tr>';
    return;
  }

  state.funcionarios.forEach((funcionario) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${escapeHtml(funcionario.cpf)}</td>
      <td>${escapeHtml(funcionario.nome)}</td>
      <td>${escapeHtml(funcionario.cargo)}</td>
      <td class="text-center">
        <button class="btn btn-sm btn-outline-primary me-1 btn-editar" type="button" title="Editar">
          <i class="bi bi-pencil-square"></i>
        </button>
        <button class="btn btn-sm btn-outline-danger btn-excluir" type="button" title="Excluir">
          <i class="bi bi-trash3"></i>
        </button>
      </td>
    `;
    tr.querySelector('.btn-editar').addEventListener('click', () => editarFuncionario(funcionario));
    tr.querySelector('.btn-excluir').addEventListener('click', () => deleteFuncionario(funcionario.cpf));
    ui.funcionariosListTableBody.appendChild(tr);
  });
}

/**
 * Renderiza a tabela de fornecedores cadastrados com busca dinâmica e botões de ação.
 */
function renderFornecedoresList() {
  ui.fornecedoresListTableBody.innerHTML = '';

  if (!state.fornecedores.length) {
    ui.fornecedoresListTableBody.innerHTML = '<tr><td colspan="4" class="empty-state">Nenhum fornecedor cadastrado.</td></tr>';
    return;
  }

  state.fornecedores.forEach((fornecedor) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${escapeHtml(fornecedor.cnpj)}</td>
      <td>${escapeHtml(fornecedor.razao_social)}</td>
      <td>${escapeHtml(fornecedor.telefone || '')}</td>
      <td class="text-center">
        <button class="btn btn-sm btn-outline-primary me-1 btn-editar" type="button" title="Editar">
          <i class="bi bi-pencil-square"></i>
        </button>
        <button class="btn btn-sm btn-outline-danger btn-excluir" type="button" title="Excluir">
          <i class="bi bi-trash3"></i>
        </button>
      </td>
    `;
    tr.querySelector('.btn-editar').addEventListener('click', () => editarFornecedor(fornecedor));
    tr.querySelector('.btn-excluir').addEventListener('click', () => deleteFornecedor(fornecedor.cnpj));
    ui.fornecedoresListTableBody.appendChild(tr);
  });
}

// ============================================================================
// FUNÇÃO PARA RENDERIZAR GRÁFICO DE SETORES (PIE CHART)
// ============================================================================

/**
 * Carrega dados de estatísticas de categorias e renderiza um gráfico de setores (Pie Chart)
 * usando Chart.js. Mostra quais categorias venderam mais produtos.
 */
async function loadAndRenderCategoryChart() {
  try {
    const dados = await apiRequest(`${API_BASE}/estatisticas-categorias`);

    // Debug: inspeciona o retorno bruto da API
    console.log('[Gráfico] Resposta da API /estatisticas-categorias:', dados);

    // Validação: garante que dados é um array
    if (!Array.isArray(dados)) {
      console.error('[Gráfico] Erro: resposta não é um array. Recebido:', typeof dados, dados);
      showFeedback('danger', 'Erro ao carregar gráfico de categorias: formato de dados inválido.');
      return;
    }

    if (dados.length === 0) {
      showFeedback('info', 'Nenhum dado de vendas disponível para o gráfico.');
      return;
    }

    // Prepara dados para o gráfico
    const labels = dados.map((item) => escapeHtml(item.categoria));
    const quantidades = dados.map((item) => Number(item.quantidade_total) || 0);

    // Paleta de cores vibrantes
    const backgroundColors = [
      '#FF6384',
      '#36A2EB',
      '#FFCE56',
      '#4BC0C0',
      '#9966FF',
      '#FF9F40',
      '#C9CBCF',
      '#FF6384',
      '#36A2EB',
      '#FFCE56'
    ];

    // Destrói gráfico anterior se existir
    if (state.chartInstancia) {
      state.chartInstancia.destroy();
    }

    // Cria novo contexto e renderiza o gráfico
    const ctx = ui.chartCategorias.getContext('2d');
    state.chartInstancia = new Chart(ctx, {
      type: 'doughnut', // Doughnut é uma variação do Pie com um buraco no meio
      data: {
        labels: labels,
        datasets: [
          {
            data: quantidades,
            backgroundColor: backgroundColors.slice(0, labels.length),
            borderColor: '#fff',
            borderWidth: 2
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              font: {
                size: 12
              },
              padding: 15
            }
          },
          tooltip: {
            callbacks: {
              label: function (context) {
                const label = context.label || '';
                const value = context.parsed || 0;
                return `${label}: ${value} produto(s) vendido(s)`;
              }
            }
          }
        }
      }
    });
  } catch (error) {
    console.error('Erro ao carregar dados do gráfico:', error);
    showFeedback('danger', `Erro ao carregar gráfico de categorias: ${error.message}`);
  }
}

function renderCategoryChips() {
  const allChip = `
    <button class="category-chip ${state.activeCategoryId === null ? 'active' : ''}" data-category-id="all" type="button">
      <span class="category-avatar" style="background: linear-gradient(145deg,#14b8a6,#0f766e)">
        <i class="bi bi-stars"></i>
      </span>
      <span class="category-name">Todas</span>
    </button>
  `;

  const dynamicChips = state.categorias
    .map((categoria) => {
      const visual = getCategoryVisual(categoria.nome);
      const isActive = Number(categoria.id_categoria) === state.activeCategoryId;
      return `
        <button class="category-chip ${isActive ? 'active' : ''}" data-category-id="${categoria.id_categoria}" type="button">
          <span class="category-avatar" style="background: ${visual.color}">
            <i class="bi ${visual.icon}"></i>
          </span>
          <span class="category-name">${escapeHtml(categoria.nome)}</span>
        </button>
      `;
    })
    .join('');

  ui.categoriasCarrossel.innerHTML = allChip + dynamicChips;

  ui.categoriasCarrossel.querySelectorAll('.category-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      const raw = chip.getAttribute('data-category-id');
      state.activeCategoryId = raw === 'all' ? null : Number(raw);
      renderCategoryChips();
      renderProdutos();
      syncFilterInfo();

      // CORREÇÃO DE FLUXO: Ativa automaticamente a aba "Produtos" quando clica em uma categoria
      const tabElement = new bootstrap.Tab(ui.produtosTab);
      tabElement.show();
    });
  });
}

function syncFilterInfo() {
  if (state.activeCategoryId === null) {
    ui.filtroAtivoTexto.textContent = 'Exibindo todos os produtos';
    return;
  }

  const categoria = state.categorias.find(
    (item) => Number(item.id_categoria) === state.activeCategoryId
  );
  ui.filtroAtivoTexto.textContent = categoria
    ? `Filtro ativo: ${categoria.nome}`
    : 'Filtro ativo por categoria';
}

function getFilteredProdutos() {
  if (state.activeCategoryId === null) {
    return state.produtos;
  }

  return state.produtos.filter(
    (produto) => Number(produto.Categoria_id_categoria) === state.activeCategoryId
  );
}

function createProdutoRow(produto) {
  const tr = document.createElement('tr');
  tr.innerHTML = `
    <td>#${produto.id_produto}</td>
    <td>
      <div class="product-title">${escapeHtml(produto.nome)}</div>
      <div class="product-meta">Cod. barras: ${escapeHtml(produto.codigo_barras)}</div>
    </td>
    <td>${formatCurrency(produto.preco)}</td>
    <td>${getStockBadge(produto.quantidade)}</td>
    <td>${escapeHtml(produto.nome_fornecedor)}</td>
    <td><span class="badge-category">${escapeHtml(produto.nome_categoria)}</span></td>
    <td class="text-center">
      <button class="btn btn-sm btn-outline-primary me-1 btn-editar" type="button">
        <i class="bi bi-pencil-square"></i>
      </button>
      <button class="btn btn-sm btn-outline-danger btn-excluir" type="button">
        <i class="bi bi-trash3"></i>
      </button>
    </td>
  `;

  tr.querySelector('.btn-editar').addEventListener('click', () => openEditModal(produto));
  tr.querySelector('.btn-excluir').addEventListener('click', () => deleteProduto(produto.id_produto));

  return tr;
}

function renderProdutos() {
  const filtered = getFilteredProdutos();
  ui.produtosTableBody.innerHTML = '';

  if (!filtered.length) {
    ui.produtosTableBody.innerHTML =
      '<tr><td colspan="7" class="empty-state">Nenhum produto encontrado para este filtro.</td></tr>';
    return;
  }

  filtered.forEach((produto) => {
    ui.produtosTableBody.appendChild(createProdutoRow(produto));
  });
}

function fillFornecedorSelect(items) {
  ui.fornecedorSelect.innerHTML = '<option value="">Selecione...</option>';
  items.forEach((fornecedor) => {
    const option = document.createElement('option');
    option.value = fornecedor.cnpj;
    option.textContent = `${fornecedor.razao_social} (${fornecedor.cnpj})`;
    ui.fornecedorSelect.appendChild(option);
  });
}

function fillCategoriaSelect(items) {
  ui.categoriaSelect.innerHTML = '<option value="">Selecione...</option>';
  items.forEach((categoria) => {
    const option = document.createElement('option');
    option.value = categoria.id_categoria;
    option.textContent = categoria.nome;
    ui.categoriaSelect.appendChild(option);
  });
}

function fillPdvClienteSelect(items) {
  ui.pdvCliente.innerHTML = '<option value="">Selecione o cliente...</option>';
  items.forEach((cliente) => {
    const option = document.createElement('option');
    option.value = cliente.cpf;
    option.textContent = cliente.nome;  // Mostra apenas o nome do cliente
    ui.pdvCliente.appendChild(option);
  });
}

function fillPdvFuncionarioSelect(items) {
  ui.pdvFuncionario.innerHTML = '<option value="">Selecione o funcionario...</option>';
  items.forEach((funcionario) => {
    const option = document.createElement('option');
    option.value = funcionario.cpf;
    option.textContent = funcionario.nome;  // Mostra apenas o nome do funcionário
    ui.pdvFuncionario.appendChild(option);
  });
}

function fillPdvProdutoSelect(items) {
  ui.pdvProduto.innerHTML = '<option value="">Selecione o produto...</option>';
  items.forEach((produto) => {
    if (Number(produto.quantidade) <= 0) {
      return;
    }

    const option = document.createElement('option');
    option.value = produto.id_produto;
    option.textContent = `${produto.nome} | ${formatCurrency(produto.preco)} | estoque: ${produto.quantidade}`;
    ui.pdvProduto.appendChild(option);
  });
}

function resetFormValidation(formEl) {
  formEl.classList.remove('was-validated');
}

function clearForm(formEl) {
  formEl.reset();
  resetFormValidation(formEl);
}

function clearProdutoForm() {
  ui.idProdutoInput.value = '';
  ui.produtoForm.reset();
  ui.fornecedorSelect.value = '';
  ui.categoriaSelect.value = '';
  resetFormValidation(ui.produtoForm);
}

function openCreateModal() {
  clearProdutoForm();
  ui.produtoModalLabel.textContent = 'Novo Produto';
  produtoModal.show();
}

function openEditModal(produto) {
  clearProdutoForm();
  ui.produtoModalLabel.textContent = `Editar Produto #${produto.id_produto}`;

  ui.idProdutoInput.value = produto.id_produto;
  ui.codigoBarrasInput.value = produto.codigo_barras;
  ui.nomeInput.value = produto.nome;
  ui.precoInput.value = Number(produto.preco);
  ui.quantidadeInput.value = Number(produto.quantidade);
  ui.fornecedorSelect.value = produto.Fornecedor_cnpj;
  ui.categoriaSelect.value = String(produto.Categoria_id_categoria);

  produtoModal.show();
}

function getProdutoPayload() {
  return {
    codigo_barras: ui.codigoBarrasInput.value.trim(),
    nome: ui.nomeInput.value.trim(),
    preco: ui.precoInput.value,
    quantidade: ui.quantidadeInput.value,
    Fornecedor_cnpj: ui.fornecedorSelect.value,
    Categoria_id_categoria: ui.categoriaSelect.value
  };
}

function loadDadosBasicos() {
  return Promise.all([
    apiRequest(`${API_BASE}/categorias`),
    apiRequest(`${API_BASE}/fornecedores`),
    apiRequest(`${API_BASE}/produtos`)
  ]);
}

async function refreshBaseData() {
  const [categorias, fornecedores, produtos] = await loadDadosBasicos();

  state.categorias = categorias;
  state.fornecedores = fornecedores;
  state.produtos = produtos;

  fillCategoriaSelect(categorias);
  fillFornecedorSelect(fornecedores);
  renderFornecedoresList(); // Renderiza lista de fornecedores para busca dinâmica
  renderCategoryChips();
  renderProdutos();
  syncFilterInfo();
  fillPdvProdutoSelect(produtos);
}

async function saveProduto(event) {
  event.preventDefault();

  if (!ui.produtoForm.checkValidity()) {
    ui.produtoForm.classList.add('was-validated');
    return;
  }

  try {
    const id = ui.idProdutoInput.value;
    const isEdit = Boolean(id);
    const endpoint = isEdit ? `${API_BASE}/produtos/${id}` : `${API_BASE}/produtos`;
    const method = isEdit ? 'PUT' : 'POST';

    await apiRequest(endpoint, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(getProdutoPayload())
    });

    produtoModal.hide();
    await refreshBaseData();
    showFeedback('success', `Produto ${isEdit ? 'atualizado' : 'cadastrado'} com sucesso.`);
  } catch (error) {
    showFeedback('danger', `Erro ao salvar produto: ${error.message}`);
  }
}

async function deleteProduto(idProduto) {
  const confirmed = window.confirm('Deseja realmente excluir este produto?');
  if (!confirmed) {
    return;
  }

  try {
    await apiRequest(`${API_BASE}/produtos/${idProduto}`, { method: 'DELETE' });
    await refreshBaseData();
    showFeedback('success', 'Produto excluido com sucesso.');
  } catch (error) {
    showFeedback('danger', `Erro ao excluir produto: ${error.message}`);
  }
}

function createRelatorioRow(venda) {
  const tr = document.createElement('tr');
  tr.innerHTML = `
    <td>#${venda.id_venda}</td>
    <td>${escapeHtml(formatDateLabel(venda.data_hora))}</td>
    <td>${escapeHtml(venda.nome_cliente)}</td>
    <td>${escapeHtml(venda.nome_funcionario)}</td>
    <td>${formatCurrency(venda.valor_total)}</td>
    <td class="text-center">
      <button class="btn btn-sm btn-outline-info btn-ver-itens" type="button" title="Ver itens desta venda">
        <i class="bi bi-eye"></i>
      </button>
    </td>
  `;
  tr.querySelector('.btn-ver-itens').addEventListener('click', () => verItensVenda(venda));
  return tr;
}

async function verItensVenda(venda) {
  // Atualiza título do modal
  ui.itensVendaModalLabel.innerHTML = `
    <i class="bi bi-receipt me-2 text-primary"></i>
    Itens da Venda #${venda.id_venda}
    <small class="text-muted ms-2 fs-6">${escapeHtml(venda.nome_cliente)}</small>
  `;

  // Exibe loading enquanto busca
  ui.itensVendaModalBody.innerHTML = `
    <div class="text-center py-4 text-muted">
      <div class="spinner-border spinner-border-sm me-2" role="status"></div>
      Carregando itens...
    </div>
  `;
  itensVendaModal.show();

  try {
    const itens = await apiRequest(`${API_BASE}/vendas/${venda.id_venda}/itens`);

    if (!itens.length) {
      ui.itensVendaModalBody.innerHTML = `
        <p class="text-muted text-center py-3">Nenhum item encontrado para esta venda.</p>
      `;
      return;
    }

    // Monta tabela de itens
    const rows = itens.map((item) => `
      <tr>
        <td>${escapeHtml(item.produto_nome)}</td>
        <td class="text-center">${Number(item.quantidade)}</td>
        <td class="text-end">${formatCurrency(item.preco_unitario)}</td>
        <td class="text-end fw-semibold">${formatCurrency(item.subtotal)}</td>
      </tr>
    `).join('');

    const totalItens = itens.reduce((acc, i) => acc + Number(i.quantidade), 0);
    const totalGeral = itens.reduce((acc, i) => acc + Number(i.subtotal), 0);

    ui.itensVendaModalBody.innerHTML = `
      <div class="table-responsive">
        <table class="table align-middle modern-table mb-0">
          <thead>
            <tr>
              <th>Produto</th>
              <th class="text-center">Qtd.</th>
              <th class="text-end">Preco Unit.</th>
              <th class="text-end">Subtotal</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
          <tfoot>
            <tr class="table-light fw-bold">
              <td>Total</td>
              <td class="text-center">${totalItens}</td>
              <td></td>
              <td class="text-end">${formatCurrency(totalGeral)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
      <div class="mt-3 d-flex gap-3 small text-muted">
        <span><i class="bi bi-clock me-1"></i>${escapeHtml(formatDateLabel(venda.data_hora))}</span>
        <span><i class="bi bi-person me-1"></i>Atendido por: ${escapeHtml(venda.nome_funcionario)}</span>
      </div>
    `;
  } catch (error) {
    ui.itensVendaModalBody.innerHTML = `
      <div class="alert alert-danger mb-0">
        <i class="bi bi-exclamation-triangle me-2"></i>
        Erro ao carregar itens: ${escapeHtml(error.message)}
      </div>
    `;
  }
}

async function loadRelatorio() {
  try {
    const dados = await apiRequest(`${API_BASE}/relatorio/vendas`);
    ui.relatorioTableBody.innerHTML = '';

    if (!dados.length) {
      ui.relatorioTableBody.innerHTML =
        '<tr><td colspan="6" class="empty-state">Nenhuma venda registrada.</td></tr>';
      return;
    }

    dados.forEach((venda) => ui.relatorioTableBody.appendChild(createRelatorioRow(venda)));
  } catch (error) {
    showFeedback('danger', `Erro ao carregar relatorio: ${error.message}`);
  }
}

function clearQuickEntityForm() {
  ui.quickEntityForm.reset();
  resetFormValidation(ui.quickEntityForm);

  ui.quickCnpj.required = false;
  ui.quickDescricaoGroup.classList.add('d-none');
  ui.quickCnpjGroup.classList.add('d-none');
  ui.quickTelefoneGroup.classList.add('d-none');
}

function openQuickEntityModal(type) {
  clearQuickEntityForm();
  ui.quickEntityType.value = type;

  if (type === 'categoria') {
    ui.quickEntityModalLabel.textContent = 'Nova Categoria';
    ui.quickNome.maxLength = 30;
    ui.quickNome.placeholder = 'Ex: Hortifruti';
    ui.quickDescricao.placeholder = 'Descricao (opcional)';
    ui.quickDescricaoGroup.classList.remove('d-none');
    quickEntityModal.show();
    return;
  }

  ui.quickEntityModalLabel.textContent = 'Novo Fornecedor';
  ui.quickNome.maxLength = 100;
  ui.quickNome.placeholder = 'Razao social';
  ui.quickCnpj.required = true;
  ui.quickCnpj.placeholder = 'Somente numeros';
  ui.quickDescricaoGroup.classList.add('d-none');
  ui.quickCnpjGroup.classList.remove('d-none');
  ui.quickTelefoneGroup.classList.remove('d-none');
  quickEntityModal.show();
}

async function saveQuickEntity(event) {
  event.preventDefault();

  if (!ui.quickEntityForm.checkValidity()) {
    ui.quickEntityForm.classList.add('was-validated');
    return;
  }

  const type = ui.quickEntityType.value;

  try {
    if (type === 'categoria') {
      const nome = ui.quickNome.value.trim();
      const descricao = ui.quickDescricao.value.trim();

      const response = await apiRequest(`${API_BASE}/categorias`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome, descricao })
      });

      await refreshBaseData();

      const idCategoria =
        response.id_categoria ||
        response.insertId ||
        state.categorias.find((categoria) => categoria.nome === nome)?.id_categoria;

      if (idCategoria) {
        ui.categoriaSelect.value = String(idCategoria);
      }

      quickEntityModal.hide();
      showFeedback('success', 'Categoria adicionada com sucesso.');
      return;
    }

    const fornecedorPayload = {
      cnpj: ui.quickCnpj.value.trim(),
      razao_social: ui.quickNome.value.trim(),
      telefone: ui.quickTelefone.value.trim()
    };

    await apiRequest(`${API_BASE}/fornecedores`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(fornecedorPayload)
    });

    await refreshBaseData();
    ui.fornecedorSelect.value = fornecedorPayload.cnpj;
    quickEntityModal.hide();
    showFeedback('success', 'Fornecedor adicionado com sucesso.');
  } catch (error) {
    showFeedback('danger', `Nao foi possivel cadastrar rapido. ${error.message}`);
  }
}

async function saveCliente(event) {
  event.preventDefault();

  if (!ui.cadastroClienteForm.checkValidity()) {
    ui.cadastroClienteForm.classList.add('was-validated');
    return;
  }

  try {
    await apiRequest(`${API_BASE}/clientes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        cpf: ui.clienteCpf.value.trim(),
        nome: ui.clienteNome.value.trim(),
        data_cadastro: ui.clienteDataCadastro.value.trim()
      })
    });
    clearForm(ui.cadastroClienteForm);
    setDefaultDates();
    showFeedback('success', 'Cliente cadastrado com sucesso.');
    await loadPdvReferenceData();
  } catch (error) {
    showFeedback('danger', `Erro ao cadastrar cliente: ${error.message}`);
  }
}

function editarCliente(cliente) {
  // Preenche os campos do modal de edição
  ui.editClienteCpf.value = cliente.cpf;
  ui.editClienteCpfDisplay.value = cliente.cpf;
  ui.editClienteNome.value = cliente.nome;

  // Formata a data para YYYY-MM-DD que o input[type=date] espera
  const rawDate = new Date(cliente.data_cadastro);
  if (!Number.isNaN(rawDate.getTime())) {
    ui.editClienteData.value = rawDate.toISOString().split('T')[0];
  } else {
    ui.editClienteData.value = String(cliente.data_cadastro).split('T')[0];
  }

  resetFormValidation(ui.editClienteForm);
  editClienteModal.show();
}

async function saveEditCliente(event) {
  event.preventDefault();

  if (!ui.editClienteForm.checkValidity()) {
    ui.editClienteForm.classList.add('was-validated');
    return;
  }

  const cpf = ui.editClienteCpf.value;
  try {
    await apiRequest(`${API_BASE}/clientes/${cpf}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nome: ui.editClienteNome.value.trim(),
        data_cadastro: ui.editClienteData.value.trim()
      })
    });
    editClienteModal.hide();
    ui.editClienteForm.reset();
    resetFormValidation(ui.editClienteForm);
    showFeedback('success', 'Cliente atualizado com sucesso.');
    await loadPdvReferenceData();
  } catch (error) {
    showFeedback('danger', `Erro ao atualizar cliente: ${error.message}`);
  }
}

async function deleteCliente(cpf) {
  if (!window.confirm(`Deseja realmente excluir o cliente com CPF ${cpf}?`)) return;
  try {
    await apiRequest(`${API_BASE}/clientes/${cpf}`, { method: 'DELETE' });
    await loadPdvReferenceData();
    showFeedback('success', 'Cliente excluido com sucesso.');
  } catch (error) {
    showFeedback('danger', `Erro ao excluir cliente: ${error.message}`);
  }
}

async function saveFuncionario(event) {
  event.preventDefault();

  if (!ui.cadastroFuncionarioForm.checkValidity()) {
    ui.cadastroFuncionarioForm.classList.add('was-validated');
    return;
  }

  try {
    await apiRequest(`${API_BASE}/funcionarios`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        cpf: ui.funcionarioCpfCadastro.value.trim(),
        nome: ui.funcionarioNomeCadastro.value.trim(),
        cargo: ui.funcionarioCargoCadastro.value.trim()
      })
    });
    clearForm(ui.cadastroFuncionarioForm);
    showFeedback('success', 'Funcionario cadastrado com sucesso.');
    await loadPdvReferenceData();
  } catch (error) {
    showFeedback('danger', `Erro ao cadastrar funcionario: ${error.message}`);
  }
}

function editarFuncionario(funcionario) {
  // Preenche os campos do modal de edição
  ui.editFuncionarioCpf.value = funcionario.cpf;
  ui.editFuncionarioCpfDisplay.value = funcionario.cpf;
  ui.editFuncionarioNome.value = funcionario.nome;
  ui.editFuncionarioCargo.value = funcionario.cargo;

  resetFormValidation(ui.editFuncionarioForm);
  editFuncionarioModal.show();
}

async function saveEditFuncionario(event) {
  event.preventDefault();

  if (!ui.editFuncionarioForm.checkValidity()) {
    ui.editFuncionarioForm.classList.add('was-validated');
    return;
  }

  const cpf = ui.editFuncionarioCpf.value;
  try {
    await apiRequest(`${API_BASE}/funcionarios/${cpf}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nome: ui.editFuncionarioNome.value.trim(),
        cargo: ui.editFuncionarioCargo.value.trim()
      })
    });
    editFuncionarioModal.hide();
    ui.editFuncionarioForm.reset();
    resetFormValidation(ui.editFuncionarioForm);
    showFeedback('success', 'Funcionario atualizado com sucesso.');
    await loadPdvReferenceData();
  } catch (error) {
    showFeedback('danger', `Erro ao atualizar funcionario: ${error.message}`);
  }
}

async function deleteFuncionario(cpf) {
  if (!window.confirm(`Deseja realmente excluir o funcionario com CPF ${cpf}?`)) return;
  try {
    await apiRequest(`${API_BASE}/funcionarios/${cpf}`, { method: 'DELETE' });
    await loadPdvReferenceData();
    showFeedback('success', 'Funcionario excluido com sucesso.');
  } catch (error) {
    showFeedback('danger', `Erro ao excluir funcionario: ${error.message}`);
  }
}

async function saveFornecedorCadastro(event) {
  event.preventDefault();

  if (!ui.cadastroFornecedorForm.checkValidity()) {
    ui.cadastroFornecedorForm.classList.add('was-validated');
    return;
  }

  try {
    await apiRequest(`${API_BASE}/fornecedores`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        cnpj: ui.fornecedorCnpjCadastro.value.trim(),
        razao_social: ui.fornecedorRazaoSocialCadastro.value.trim(),
        telefone: ui.fornecedorTelefoneCadastro.value.trim()
      })
    });
    clearForm(ui.cadastroFornecedorForm);
    await refreshBaseData();
    showFeedback('success', 'Fornecedor cadastrado com sucesso.');
  } catch (error) {
    showFeedback('danger', `Erro ao cadastrar fornecedor: ${error.message}`);
  }
}

function editarFornecedor(fornecedor) {
  // Preenche os campos do modal de edição
  ui.editFornecedorCnpj.value = fornecedor.cnpj;
  ui.editFornecedorCnpjDisplay.value = fornecedor.cnpj;
  ui.editFornecedorRazaoSocial.value = fornecedor.razao_social;
  ui.editFornecedorTelefone.value = fornecedor.telefone || '';

  resetFormValidation(ui.editFornecedorForm);
  editFornecedorModal.show();
}

async function saveEditFornecedor(event) {
  event.preventDefault();

  if (!ui.editFornecedorForm.checkValidity()) {
    ui.editFornecedorForm.classList.add('was-validated');
    return;
  }

  const cnpj = ui.editFornecedorCnpj.value;
  try {
    await apiRequest(`${API_BASE}/fornecedores/${cnpj}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        razao_social: ui.editFornecedorRazaoSocial.value.trim(),
        telefone: ui.editFornecedorTelefone.value.trim()
      })
    });
    editFornecedorModal.hide();
    ui.editFornecedorForm.reset();
    resetFormValidation(ui.editFornecedorForm);
    showFeedback('success', 'Fornecedor atualizado com sucesso.');
    await refreshBaseData();
  } catch (error) {
    showFeedback('danger', `Erro ao atualizar fornecedor: ${error.message}`);
  }
}

async function deleteFornecedor(cnpj) {
  if (!window.confirm(`Deseja realmente excluir o fornecedor com CNPJ ${cnpj}?`)) return;
  try {
    await apiRequest(`${API_BASE}/fornecedores/${cnpj}`, { method: 'DELETE' });
    await refreshBaseData();
    showFeedback('success', 'Fornecedor excluido com sucesso.');
  } catch (error) {
    showFeedback('danger', `Erro ao excluir fornecedor: ${error.message}`);
  }
}

function getProductById(idProduto) {
  return state.produtos.find((produto) => Number(produto.id_produto) === Number(idProduto));
}

function getQtyInCart(idProduto) {
  return state.cart
    .filter((item) => Number(item.id_produto) === Number(idProduto))
    .reduce((acc, item) => acc + Number(item.quantidade), 0);
}

function renderCart() {
  ui.pdvCarrinhoBody.innerHTML = '';

  if (!state.cart.length) {
    ui.pdvCarrinhoBody.innerHTML =
      '<tr><td colspan="5" class="empty-state">Carrinho vazio. Adicione produtos.</td></tr>';
  } else {
    state.cart.forEach((item) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>
          <div class="product-title">${escapeHtml(item.nome)}</div>
          <div class="product-meta">ID ${item.id_produto}</div>
        </td>
        <td>${item.quantidade}</td>
        <td>${formatCurrency(item.preco)}</td>
        <td>${formatCurrency(item.subtotal)}</td>
        <td class="text-center">
          <button class="btn btn-sm btn-outline-danger btn-remove-item" type="button">
            <i class="bi bi-x-lg"></i>
          </button>
        </td>
      `;

      tr.querySelector('.btn-remove-item').addEventListener('click', () => {
        state.cart = state.cart.filter((line) => Number(line.id_produto) !== Number(item.id_produto));
        renderCart();
      });

      ui.pdvCarrinhoBody.appendChild(tr);
    });
  }

  const totalItems = state.cart.reduce((acc, item) => acc + Number(item.quantidade), 0);
  const totalPrice = state.cart.reduce((acc, item) => acc + Number(item.subtotal), 0);

  ui.pdvTotalItens.textContent = String(totalItems);
  ui.pdvValorTotal.textContent = formatCurrency(totalPrice);

  if (totalItems === 0) {
    ui.pdvResumoStatus.textContent =
      'Selecione cliente, funcionario e adicione produtos para finalizar.';
  } else {
    ui.pdvResumoStatus.textContent =
      'Confira os itens e finalize para registrar a venda no banco.';
  }
}

function addToCart() {
  const idProduto = Number(ui.pdvProduto.value);
  const quantidade = Number(ui.pdvQuantidade.value);

  if (!idProduto) {
    showFeedback('warning', 'Selecione um produto para adicionar ao carrinho.');
    return;
  }

  if (!Number.isInteger(quantidade) || quantidade <= 0) {
    showFeedback('warning', 'Informe uma quantidade valida (inteiro maior que 0).');
    return;
  }

  const produto = getProductById(idProduto);
  if (!produto) {
    showFeedback('danger', 'Produto nao encontrado na lista atual. Atualize os dados e tente novamente.');
    return;
  }

  const qtyAlreadyInCart = getQtyInCart(idProduto);
  const available = Number(produto.quantidade) - qtyAlreadyInCart;

  if (quantidade > available) {
    showFeedback('warning', `Estoque insuficiente. Disponivel para adicionar agora: ${available}.`);
    return;
  }

  const existing = state.cart.find((item) => Number(item.id_produto) === idProduto);
  if (existing) {
    existing.quantidade += quantidade;
    existing.subtotal = existing.quantidade * existing.preco;
  } else {
    state.cart.push({
      id_produto: idProduto,
      nome: produto.nome,
      preco: Number(produto.preco),
      quantidade,
      subtotal: Number(produto.preco) * quantidade
    });
  }

  renderCart();
}

function getPdvPayload() {
  const total = state.cart.reduce((acc, item) => acc + Number(item.subtotal), 0);

  return {
    cpf_cliente: ui.pdvCliente.value,
    cpf_funcionario: ui.pdvFuncionario.value,
    valor_total: Number(total.toFixed(2)),
    itens: state.cart.map((item) => ({
      id_produto: item.id_produto,
      quantidade: item.quantidade
    }))
  };
}

async function finalizarCompra() {
  if (!ui.pdvCliente.value || !ui.pdvFuncionario.value) {
    showFeedback('warning', 'Selecione cliente e funcionario antes de finalizar.');
    return;
  }

  if (!state.cart.length) {
    showFeedback('warning', 'Adicione ao menos um produto no carrinho.');
    return;
  }

  try {
    const response = await apiRequest(`${API_BASE}/vendas`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(getPdvPayload())
    });

    state.cart = [];
    renderCart();
    ui.pdvQuantidade.value = '1';

    await refreshBaseData();
    await loadRelatorio();

    showFeedback(
      'success',
      `Compra finalizada com sucesso! Venda #${response.id_venda} registrada e estoque atualizado.`
    );
  } catch (error) {
    showFeedback('danger', `Nao foi possivel finalizar a compra. ${error.message}`);
  }
}

async function loadPdvReferenceData() {
  const [clientesResult, funcionariosResult] = await Promise.allSettled([
    apiRequest(`${API_BASE}/clientes`),
    apiRequest(`${API_BASE}/funcionarios`)
  ]);

  if (clientesResult.status === 'fulfilled') {
    state.clientes = clientesResult.value;
    fillPdvClienteSelect(state.clientes);
    renderClientesList(); // Renderiza lista de clientes para busca dinâmica
  } else {
    fillPdvClienteSelect([]);
    showFeedback('warning', `Nao foi possivel carregar clientes para o PDV. ${clientesResult.reason.message}`);
  }

  if (funcionariosResult.status === 'fulfilled') {
    state.funcionarios = funcionariosResult.value;
    fillPdvFuncionarioSelect(state.funcionarios);
    renderFuncionariosList(); // Renderiza lista de funcionários para busca dinâmica
  } else {
    fillPdvFuncionarioSelect([]);
    showFeedback(
      'warning',
      `Nao foi possivel carregar funcionarios para o PDV. ${funcionariosResult.reason.message}`
    );
  }
}

function setupEvents() {
  ui.btnLimparFiltro.addEventListener('click', () => {
    state.activeCategoryId = null;
    renderCategoryChips();
    renderProdutos();
    syncFilterInfo();
  });

  ui.btnNovoProduto.addEventListener('click', openCreateModal);
  ui.btnAtualizarRelatorio.addEventListener('click', loadRelatorio);
  ui.produtoForm.addEventListener('submit', saveProduto);

  ui.btnNovaCategoriaRapida.addEventListener('click', () => openQuickEntityModal('categoria'));
  ui.btnNovoFornecedorRapido.addEventListener('click', () => openQuickEntityModal('fornecedor'));
  ui.quickEntityForm.addEventListener('submit', saveQuickEntity);

  ui.cadastroClienteForm.addEventListener('submit', saveCliente);
  ui.cadastroFuncionarioForm.addEventListener('submit', saveFuncionario);
  ui.cadastroFornecedorForm.addEventListener('submit', saveFornecedorCadastro);

  // Listeners dos modais de edição
  ui.editClienteForm.addEventListener('submit', saveEditCliente);
  ui.editFuncionarioForm.addEventListener('submit', saveEditFuncionario);
  ui.editFornecedorForm.addEventListener('submit', saveEditFornecedor);

  ui.btnAdicionarCarrinho.addEventListener('click', addToCart);
  ui.btnFinalizarCompra.addEventListener('click', finalizarCompra);

  // ========================================================================
  // LISTENERS PARA FILTROS DINÂMICOS (BUSCA EM TEMPO REAL)
  // ========================================================================

  // Filtro de busca para PRODUTOS (coluna 1 = nome do produto)
  if (ui.buscaProdutos) {
    ui.buscaProdutos.addEventListener('input', (e) => {
      filterTableByColumn(ui.produtosTableBody, e.target.value, 1);
    });
  }

  // Filtro de busca para CLIENTES (coluna 1 = nome do cliente)
  if (ui.buscaClientes) {
    ui.buscaClientes.addEventListener('input', (e) => {
      filterTableByColumn(ui.clientesListTableBody, e.target.value, 1);
    });
  }

  // Filtro de busca para FUNCIONÁRIOS (coluna 1 = nome do funcionário)
  if (ui.buscaFuncionarios) {
    ui.buscaFuncionarios.addEventListener('input', (e) => {
      filterTableByColumn(ui.funcionariosListTableBody, e.target.value, 1);
    });
  }

  // Filtro de busca para FORNECEDORES (coluna 1 = razão social)
  if (ui.buscaFornecedores) {
    ui.buscaFornecedores.addEventListener('input', (e) => {
      filterTableByColumn(ui.fornecedoresListTableBody, e.target.value, 1);
    });
  }

  // ========================================================================
  // LISTENERS PARA ABAS
  // ========================================================================

  // Quando a aba de Relatório é aberta, carrega dados e renderiza o gráfico
  ui.relatorioTab.addEventListener('shown.bs.tab', () => {
    loadRelatorio();
    loadAndRenderCategoryChart();
  });

  ui.pdvTab.addEventListener('shown.bs.tab', () => {
    fillPdvProdutoSelect(state.produtos);
    renderCart();
  });
}

function setDefaultDates() {
  const today = new Date();
  const date = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(
    today.getDate()
  ).padStart(2, '0')}`;
  ui.clienteDataCadastro.value = date;
}

async function init() {
  setupEvents();
  setDefaultDates();
  renderCart();

  try {
    await refreshBaseData();
    await loadPdvReferenceData();
  } catch (error) {
    showFeedback('danger', `Erro de inicializacao: ${error.message}`);
  }
}

init();
