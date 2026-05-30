const path = require('path');
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const pool = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares globais.
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Validadores simples para proteger os endpoints contra payload invalido.
function isValidRequiredString(value, maxLength) {
  return typeof value === 'string' && value.trim().length > 0 && value.trim().length <= maxLength;
}

function isValidNonNegativeNumber(value) {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0;
}

function isValidNonNegativeInteger(value) {
  const n = Number(value);
  return Number.isInteger(n) && n >= 0;
}

function isValidPositiveInteger(value) {
  const n = Number(value);
  return Number.isInteger(n) && n > 0;
}

function isValidCpf(value) {
  return typeof value === 'string' && /^[0-9]{11}$/.test(value.trim());
}

function isValidCnpj(value) {
  return typeof value === 'string' && /^[0-9]{14}$/.test(value.trim());
}

function validateProductPayload(payload) {
  const errors = [];

  if (!isValidRequiredString(payload.codigo_barras, 50)) {
    errors.push('codigo_barras e obrigatorio e deve ter ate 50 caracteres.');
  }
  if (!isValidRequiredString(payload.nome, 30)) {
    errors.push('nome e obrigatorio e deve ter ate 30 caracteres.');
  }
  if (!isValidNonNegativeNumber(payload.preco)) {
    errors.push('preco deve ser um numero maior ou igual a zero.');
  }
  if (!isValidNonNegativeInteger(payload.quantidade)) {
    errors.push('quantidade deve ser um inteiro maior ou igual a zero.');
  }
  if (!isValidRequiredString(payload.Fornecedor_cnpj, 14)) {
    errors.push('Fornecedor_cnpj e obrigatorio e deve ter ate 14 caracteres.');
  }
  if (!isValidNonNegativeInteger(payload.Categoria_id_categoria)) {
    errors.push('Categoria_id_categoria e obrigatorio e deve ser inteiro nao negativo.');
  }

  return errors;
}

function validateCategoriaPayload(payload) {
  const errors = [];

  if (!isValidRequiredString(payload.nome, 30)) {
    errors.push('nome e obrigatorio e deve ter ate 30 caracteres.');
  }

  if (
    payload.descricao !== undefined &&
    payload.descricao !== null &&
    (typeof payload.descricao !== 'string' || payload.descricao.length > 255)
  ) {
    errors.push('descricao deve ter ate 255 caracteres.');
  }

  return errors;
}

function validateFornecedorPayload(payload) {
  const errors = [];

  if (!isValidCnpj(payload.cnpj)) {
    errors.push('cnpj e obrigatorio e deve conter exatamente 14 digitos numericos.');
  }
  if (!isValidRequiredString(payload.razao_social, 100)) {
    errors.push('razao_social e obrigatoria e deve ter ate 100 caracteres.');
  }
  if (
    payload.telefone !== undefined &&
    payload.telefone !== null &&
    (typeof payload.telefone !== 'string' || payload.telefone.length > 15)
  ) {
    errors.push('telefone deve ter ate 15 caracteres.');
  }

  return errors;
}

function validateClientePayload(payload) {
  const errors = [];

  if (!isValidCpf(payload.cpf)) {
    errors.push('cpf e obrigatorio e deve conter exatamente 11 digitos numericos.');
  }
  if (!isValidRequiredString(payload.nome, 40)) {
    errors.push('nome e obrigatorio e deve ter ate 40 caracteres.');
  }
  if (!isValidRequiredString(payload.data_cadastro, 45)) {
    errors.push('data_cadastro e obrigatorio e deve ter ate 45 caracteres.');
  }

  return errors;
}

function validateFuncionarioPayload(payload) {
  const errors = [];

  if (!isValidCpf(payload.cpf)) {
    errors.push('cpf e obrigatorio e deve conter exatamente 11 digitos numericos.');
  }
  if (!isValidRequiredString(payload.nome, 40)) {
    errors.push('nome e obrigatorio e deve ter ate 40 caracteres.');
  }
  if (!isValidRequiredString(payload.cargo, 40)) {
    errors.push('cargo e obrigatorio e deve ter ate 40 caracteres.');
  }

  return errors;
}

function normalizeVendaPayload(payload) {
  const itens = Array.isArray(payload.itens)
    ? payload.itens.map((item) => ({
        id_produto: item.id_produto ?? item.Produto_id_produto,
        quantidade: item.quantidade
      }))
    : [];

  return {
    cpf_cliente: payload.cpf_cliente ?? payload.Cliente_cpf ?? payload.cliente_cpf,
    cpf_funcionario: payload.cpf_funcionario ?? payload.Funcionario_cpf ?? payload.funcionario_cpf,
    valor_total: payload.valor_total ?? payload.valor,
    data_hora: payload.data_hora,
    itens
  };
}

function validateVendaPayload(payload) {
  const errors = [];

  if (!isValidCpf(payload.cpf_cliente)) {
    errors.push('cpf_cliente deve conter exatamente 11 digitos numericos.');
  }
  if (!isValidCpf(payload.cpf_funcionario)) {
    errors.push('cpf_funcionario deve conter exatamente 11 digitos numericos.');
  }
  if (!isValidNonNegativeNumber(payload.valor_total)) {
    errors.push('valor_total deve ser numero maior ou igual a zero.');
  }
  if (!Array.isArray(payload.itens) || payload.itens.length === 0) {
    errors.push('itens deve conter ao menos um produto.');
  } else {
    payload.itens.forEach((item, index) => {
      if (!isValidPositiveInteger(item.id_produto)) {
        errors.push(`itens[${index}].id_produto deve ser inteiro positivo.`);
      }
      if (!isValidPositiveInteger(item.quantidade)) {
        errors.push(`itens[${index}].quantidade deve ser inteiro positivo.`);
      }
    });
  }

  return errors;
}

function handleDatabaseError(res, error, defaultMessage) {
  const badRequestErrors = new Set([
    'ER_DUP_ENTRY',
    'ER_NO_REFERENCED_ROW_2',
    'ER_TRUNCATED_WRONG_VALUE',
    'ER_BAD_NULL_ERROR',
    'ER_DATA_TOO_LONG'
  ]);

  if (badRequestErrors.has(error.code)) {
    return res.status(400).json({ message: `${defaultMessage} Detalhe: ${error.sqlMessage}` });
  }

  return res.status(500).json({ message: defaultMessage });
}

// Lista categorias para alimentar o select do frontend.
app.get('/api/categorias', async (_req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id_categoria, nome, descricao FROM Categoria ORDER BY nome ASC'
    );
    res.json(rows);
  } catch (error) {
    console.error('Erro ao listar categorias:', error);
    res.status(500).json({ message: 'Erro interno ao buscar categorias.' });
  }
});

// Cadastra categoria (usado no cadastro rapido do frontend).
app.post('/api/categorias', async (req, res) => {
  const payload = req.body || {};
  const validationErrors = validateCategoriaPayload(payload);

  if (validationErrors.length > 0) {
    return res.status(400).json({
      message: 'Dados invalidos para cadastro de categoria.',
      errors: validationErrors
    });
  }

  try {
    const [result] = await pool.query(
      'INSERT INTO Categoria (nome, descricao) VALUES (?, ?)',
      [payload.nome.trim(), payload.descricao ? payload.descricao.trim() : null]
    );

    res.status(201).json({
      message: 'Categoria cadastrada com sucesso.',
      id_categoria: result.insertId
    });
  } catch (error) {
    console.error('Erro ao cadastrar categoria:', error);
    handleDatabaseError(res, error, 'Erro ao cadastrar categoria.');
  }
});

// Lista fornecedores para alimentar o select do frontend.
app.get('/api/fornecedores', async (_req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT cnpj, id_fornecedor, razao_social, telefone FROM Fornecedor ORDER BY razao_social ASC'
    );
    res.json(rows);
  } catch (error) {
    console.error('Erro ao listar fornecedores:', error);
    res.status(500).json({ message: 'Erro interno ao buscar fornecedores.' });
  }
});

// Cadastra fornecedor (usado no cadastro rapido do frontend).
app.post('/api/fornecedores', async (req, res) => {
  const payload = req.body || {};
  const validationErrors = validateFornecedorPayload(payload);

  if (validationErrors.length > 0) {
    return res.status(400).json({
      message: 'Dados invalidos para cadastro de fornecedor.',
      errors: validationErrors
    });
  }

  try {
    await pool.query(
      'INSERT INTO Fornecedor (cnpj, razao_social, telefone) VALUES (?, ?, ?)',
      [payload.cnpj.trim(), payload.razao_social.trim(), payload.telefone ? payload.telefone.trim() : null]
    );

    res.status(201).json({
      message: 'Fornecedor cadastrado com sucesso.',
      cnpj: payload.cnpj.trim()
    });
  } catch (error) {
    console.error('Erro ao cadastrar fornecedor:', error);
    handleDatabaseError(res, error, 'Erro ao cadastrar fornecedor.');
  }
});

// Atualiza um fornecedor existente (o CNPJ é a PK e não pode ser alterado).
app.put('/api/fornecedores/:cnpj', async (req, res) => {
  const { cnpj } = req.params;
  if (!isValidCnpj(cnpj)) {
    return res.status(400).json({ message: 'CNPJ invalido no parametro da rota.' });
  }

  const payload = req.body || {};
  const errors = [];
  if (!isValidRequiredString(payload.razao_social, 100)) errors.push('razao_social e obrigatoria e deve ter ate 100 caracteres.');
  if (errors.length > 0) return res.status(400).json({ message: 'Dados invalidos.', errors });

  try {
    const [result] = await pool.query(
      'UPDATE Fornecedor SET razao_social = ?, telefone = ? WHERE cnpj = ?',
      [
        payload.razao_social.trim(),
        payload.telefone ? payload.telefone.trim() : null,
        cnpj.trim()
      ]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Fornecedor nao encontrado.' });
    res.json({ message: 'Fornecedor atualizado com sucesso.' });
  } catch (error) {
    console.error('Erro ao atualizar fornecedor:', error);
    handleDatabaseError(res, error, 'Erro ao atualizar fornecedor.');
  }
});

// Remove um fornecedor pelo CNPJ. Bloqueia se houver produtos vinculados.
app.delete('/api/fornecedores/:cnpj', async (req, res) => {
  const { cnpj } = req.params;
  if (!isValidCnpj(cnpj)) {
    return res.status(400).json({ message: 'CNPJ invalido no parametro da rota.' });
  }

  try {
    const [produtos] = await pool.query('SELECT id_produto FROM Produto WHERE Fornecedor_cnpj = ? LIMIT 1', [cnpj.trim()]);
    if (produtos.length > 0) {
      return res.status(409).json({
        message: 'Nao e possivel excluir este fornecedor pois ele possui produtos vinculados no catalogo.'
      });
    }

    const [result] = await pool.query('DELETE FROM Fornecedor WHERE cnpj = ?', [cnpj.trim()]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Fornecedor nao encontrado.' });
    res.json({ message: 'Fornecedor excluido com sucesso.' });
  } catch (error) {
    console.error('Erro ao excluir fornecedor:', error);
    handleDatabaseError(res, error, 'Erro ao excluir fornecedor.');
  }
});

// Lista clientes para o PDV.
app.get('/api/clientes', async (_req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT cpf, id_cliente, nome, data_cadastro FROM Cliente ORDER BY nome ASC'
    );
    res.json(rows);
  } catch (error) {
    console.error('Erro ao listar clientes:', error);
    res.status(500).json({ message: 'Erro interno ao buscar clientes.' });
  }
});

// Cadastra cliente (usado na aba de cadastro).
app.post('/api/clientes', async (req, res) => {
  const payload = req.body || {};
  const validationErrors = validateClientePayload(payload);

  if (validationErrors.length > 0) {
    return res.status(400).json({
      message: 'Dados invalidos para cadastro de cliente.',
      errors: validationErrors
    });
  }

  try {
    await pool.query(
      'INSERT INTO Cliente (cpf, nome, data_cadastro) VALUES (?, ?, ?)',
      [payload.cpf.trim(), payload.nome.trim(), payload.data_cadastro.trim()]
    );

    res.status(201).json({
      message: 'Cliente cadastrado com sucesso.',
      cpf: payload.cpf.trim()
    });
  } catch (error) {
    console.error('Erro ao cadastrar cliente:', error);
    handleDatabaseError(res, error, 'Erro ao cadastrar cliente.');
  }
});

// Atualiza um cliente existente (o CPF é a PK e não pode ser alterado).
app.put('/api/clientes/:cpf', async (req, res) => {
  const { cpf } = req.params;
  if (!isValidCpf(cpf)) {
    return res.status(400).json({ message: 'CPF invalido no parametro da rota.' });
  }

  const payload = req.body || {};
  // Na edição, o CPF do body não precisa ser revalidado pois vem do parâmetro da rota.
  const errors = [];
  if (!isValidRequiredString(payload.nome, 40)) errors.push('nome e obrigatorio e deve ter ate 40 caracteres.');
  if (!isValidRequiredString(payload.data_cadastro, 45)) errors.push('data_cadastro e obrigatorio.');
  if (errors.length > 0) return res.status(400).json({ message: 'Dados invalidos.', errors });

  try {
    const [result] = await pool.query(
      'UPDATE Cliente SET nome = ?, data_cadastro = ? WHERE cpf = ?',
      [payload.nome.trim(), payload.data_cadastro.trim(), cpf.trim()]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Cliente nao encontrado.' });
    res.json({ message: 'Cliente atualizado com sucesso.' });
  } catch (error) {
    console.error('Erro ao atualizar cliente:', error);
    handleDatabaseError(res, error, 'Erro ao atualizar cliente.');
  }
});

// Remove um cliente pelo CPF. Bloqueia se houver vendas vinculadas.
app.delete('/api/clientes/:cpf', async (req, res) => {
  const { cpf } = req.params;
  if (!isValidCpf(cpf)) {
    return res.status(400).json({ message: 'CPF invalido no parametro da rota.' });
  }

  try {
    const [vendas] = await pool.query('SELECT id_venda FROM Venda WHERE Cliente_cpf = ? LIMIT 1', [cpf.trim()]);
    if (vendas.length > 0) {
      return res.status(409).json({
        message: 'Nao e possivel excluir este cliente pois ele possui vendas registradas no historico.'
      });
    }

    const [result] = await pool.query('DELETE FROM Cliente WHERE cpf = ?', [cpf.trim()]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Cliente nao encontrado.' });
    res.json({ message: 'Cliente excluido com sucesso.' });
  } catch (error) {
    console.error('Erro ao excluir cliente:', error);
    handleDatabaseError(res, error, 'Erro ao excluir cliente.');
  }
});

// Lista funcionarios para o PDV.
app.get('/api/funcionarios', async (_req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT cpf, id_funcionario, nome, cargo FROM Funcionario ORDER BY nome ASC'
    );
    res.json(rows);
  } catch (error) {
    console.error('Erro ao listar funcionarios:', error);
    res.status(500).json({ message: 'Erro interno ao buscar funcionarios.' });
  }
});

// Cadastra funcionario (usado na aba de cadastro).
app.post('/api/funcionarios', async (req, res) => {
  const payload = req.body || {};
  const validationErrors = validateFuncionarioPayload(payload);

  if (validationErrors.length > 0) {
    return res.status(400).json({
      message: 'Dados invalidos para cadastro de funcionario.',
      errors: validationErrors
    });
  }

  try {
    await pool.query(
      'INSERT INTO Funcionario (cpf, nome, cargo) VALUES (?, ?, ?)',
      [payload.cpf.trim(), payload.nome.trim(), payload.cargo.trim()]
    );

    res.status(201).json({
      message: 'Funcionario cadastrado com sucesso.',
      cpf: payload.cpf.trim()
    });
  } catch (error) {
    console.error('Erro ao cadastrar funcionario:', error);
    handleDatabaseError(res, error, 'Erro ao cadastrar funcionario.');
  }
});

// Atualiza um funcionario existente (o CPF é a PK e não pode ser alterado).
app.put('/api/funcionarios/:cpf', async (req, res) => {
  const { cpf } = req.params;
  if (!isValidCpf(cpf)) {
    return res.status(400).json({ message: 'CPF invalido no parametro da rota.' });
  }

  const payload = req.body || {};
  const errors = [];
  if (!isValidRequiredString(payload.nome, 40)) errors.push('nome e obrigatorio e deve ter ate 40 caracteres.');
  if (!isValidRequiredString(payload.cargo, 40)) errors.push('cargo e obrigatorio e deve ter ate 40 caracteres.');
  if (errors.length > 0) return res.status(400).json({ message: 'Dados invalidos.', errors });

  try {
    const [result] = await pool.query(
      'UPDATE Funcionario SET nome = ?, cargo = ? WHERE cpf = ?',
      [payload.nome.trim(), payload.cargo.trim(), cpf.trim()]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Funcionario nao encontrado.' });
    res.json({ message: 'Funcionario atualizado com sucesso.' });
  } catch (error) {
    console.error('Erro ao atualizar funcionario:', error);
    handleDatabaseError(res, error, 'Erro ao atualizar funcionario.');
  }
});

// Remove um funcionario pelo CPF. Bloqueia se houver vendas vinculadas.
app.delete('/api/funcionarios/:cpf', async (req, res) => {
  const { cpf } = req.params;
  if (!isValidCpf(cpf)) {
    return res.status(400).json({ message: 'CPF invalido no parametro da rota.' });
  }

  try {
    const [vendas] = await pool.query('SELECT id_venda FROM Venda WHERE Funcionario_cpf = ? LIMIT 1', [cpf.trim()]);
    if (vendas.length > 0) {
      return res.status(409).json({
        message: 'Nao e possivel excluir este funcionario pois ele possui vendas registradas no historico.'
      });
    }

    const [result] = await pool.query('DELETE FROM Funcionario WHERE cpf = ?', [cpf.trim()]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Funcionario nao encontrado.' });
    res.json({ message: 'Funcionario excluido com sucesso.' });
  } catch (error) {
    console.error('Erro ao excluir funcionario:', error);
    handleDatabaseError(res, error, 'Erro ao excluir funcionario.');
  }
});

// Retorna produtos com dados de categoria e fornecedor (JOIN).
app.get('/api/produtos', async (_req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT
        p.id_produto,
        p.codigo_barras,
        p.nome,
        p.preco,
        p.quantidade,
        p.Fornecedor_cnpj,
        p.Categoria_id_categoria,
        f.razao_social AS nome_fornecedor,
        c.nome AS nome_categoria
      FROM Produto p
      INNER JOIN Fornecedor f ON p.Fornecedor_cnpj = f.cnpj
      INNER JOIN Categoria c ON p.Categoria_id_categoria = c.id_categoria
      ORDER BY p.id_produto DESC`
    );
    res.json(rows);
  } catch (error) {
    console.error('Erro ao listar produtos:', error);
    res.status(500).json({ message: 'Erro interno ao buscar produtos.' });
  }
});

// Cadastra um novo produto.
app.post('/api/produtos', async (req, res) => {
  const payload = req.body || {};
  const validationErrors = validateProductPayload(payload);

  if (validationErrors.length > 0) {
    return res.status(400).json({
      message: 'Dados invalidos para cadastro do produto.',
      errors: validationErrors
    });
  }

  try {
    const [result] = await pool.query(
      `INSERT INTO Produto
        (codigo_barras, nome, preco, quantidade, Fornecedor_cnpj, Categoria_id_categoria)
      VALUES (?, ?, ?, ?, ?, ?)`,
      [
        payload.codigo_barras.trim(),
        payload.nome.trim(),
        Number(payload.preco),
        Number(payload.quantidade),
        payload.Fornecedor_cnpj.trim(),
        Number(payload.Categoria_id_categoria)
      ]
    );

    res.status(201).json({
      message: 'Produto cadastrado com sucesso.',
      id_produto: result.insertId
    });
  } catch (error) {
    console.error('Erro ao cadastrar produto:', error);
    handleDatabaseError(res, error, 'Erro ao cadastrar produto.');
  }
});

// Atualiza um produto existente.
app.put('/api/produtos/:id', async (req, res) => {
  const { id } = req.params;
  const payload = req.body || {};
  const idNumber = Number(id);

  if (!Number.isInteger(idNumber) || idNumber <= 0) {
    return res.status(400).json({ message: 'ID de produto invalido.' });
  }

  const validationErrors = validateProductPayload(payload);
  if (validationErrors.length > 0) {
    return res.status(400).json({
      message: 'Dados invalidos para atualizacao do produto.',
      errors: validationErrors
    });
  }

  try {
    const [result] = await pool.query(
      `UPDATE Produto
      SET codigo_barras = ?,
          nome = ?,
          preco = ?,
          quantidade = ?,
          Fornecedor_cnpj = ?,
          Categoria_id_categoria = ?
      WHERE id_produto = ?`,
      [
        payload.codigo_barras.trim(),
        payload.nome.trim(),
        Number(payload.preco),
        Number(payload.quantidade),
        payload.Fornecedor_cnpj.trim(),
        Number(payload.Categoria_id_categoria),
        idNumber
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Produto nao encontrado.' });
    }

    res.json({ message: 'Produto atualizado com sucesso.' });
  } catch (error) {
    console.error('Erro ao atualizar produto:', error);
    handleDatabaseError(res, error, 'Erro ao atualizar produto.');
  }
});

// Remove um produto pelo ID.
app.delete('/api/produtos/:id', async (req, res) => {
  const { id } = req.params;
  const idNumber = Number(id);

  if (!Number.isInteger(idNumber) || idNumber <= 0) {
    return res.status(400).json({ message: 'ID de produto invalido.' });
  }

  try {
    const [result] = await pool.query('DELETE FROM Produto WHERE id_produto = ?', [idNumber]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Produto nao encontrado.' });
    }

    res.json({ message: 'Produto excluido com sucesso.' });
  } catch (error) {
    console.error('Erro ao excluir produto:', error);
    handleDatabaseError(res, error, 'Erro ao excluir produto.');
  }
});

// Registra uma venda no PDV, baixa estoque e cria relacao com produtos.
app.post('/api/vendas', async (req, res) => {
  const payload = normalizeVendaPayload(req.body || {});
  const validationErrors = validateVendaPayload(payload);

  if (validationErrors.length > 0) {
    return res.status(400).json({
      message: 'Dados invalidos para registrar venda.',
      errors: validationErrors
    });
  }

  let connection;

  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();

    const [clienteRows] = await connection.query(
      'SELECT cpf FROM Cliente WHERE cpf = ?',
      [payload.cpf_cliente.trim()]
    );
    if (clienteRows.length === 0) {
      throw new Error('Cliente informado nao existe.');
    }

    const [funcionarioRows] = await connection.query(
      'SELECT cpf FROM Funcionario WHERE cpf = ?',
      [payload.cpf_funcionario.trim()]
    );
    if (funcionarioRows.length === 0) {
      throw new Error('Funcionario informado nao existe.');
    }

    // Consolida itens repetidos pelo id_produto.
    const consolidated = new Map();
    payload.itens.forEach((item) => {
      const key = Number(item.id_produto);
      const current = consolidated.get(key) || 0;
      consolidated.set(key, current + Number(item.quantidade));
    });

    const productIds = Array.from(consolidated.keys());
    const placeholders = productIds.map(() => '?').join(', ');

    const [dbProducts] = await connection.query(
      `SELECT id_produto, nome, preco, quantidade
       FROM Produto
       WHERE id_produto IN (${placeholders})
       FOR UPDATE`,
      productIds
    );

    if (dbProducts.length !== productIds.length) {
      throw new Error('Um ou mais produtos informados nao existem.');
    }

    const dbProductMap = new Map(
      dbProducts.map((product) => [Number(product.id_produto), product])
    );

    let valorTotal = 0;
    for (const [idProduto, quantidadeSolicitada] of consolidated.entries()) {
      const dbProduct = dbProductMap.get(idProduto);
      if (Number(dbProduct.quantidade) < quantidadeSolicitada) {
        throw new Error(
          `Estoque insuficiente para o produto ${dbProduct.nome}. Disponivel: ${dbProduct.quantidade}.`
        );
      }
      valorTotal += Number(dbProduct.preco) * quantidadeSolicitada;
    }

    if (Math.abs(valorTotal - Number(payload.valor_total)) > 0.01) {
      throw new Error('Valor total da compra divergente dos itens informados.');
    }

    const dataHora = isValidRequiredString(payload.data_hora, 45)
      ? payload.data_hora.trim()
      : new Date().toISOString();

    const [insertVendaResult] = await connection.query(
      `INSERT INTO Venda (data_hora, valor, Cliente_cpf, Funcionario_cpf)
       VALUES (?, ?, ?, ?)`,
      [
        dataHora,
        Number(valorTotal.toFixed(2)),
        payload.cpf_cliente.trim(),
        payload.cpf_funcionario.trim()
      ]
    );

    const idVenda = insertVendaResult.insertId;

    // Atualiza estoque e cria relacao Produto_has_Venda.
    for (const [idProduto, quantidadeSolicitada] of consolidated.entries()) {
      await connection.query(
        'UPDATE Produto SET quantidade = quantidade - ? WHERE id_produto = ?',
        [quantidadeSolicitada, idProduto]
      );

      await connection.query(
        'INSERT INTO Produto_has_Venda (Produto_id_produto, Venda_id_venda, quantidade) VALUES (?, ?, ?)',
        [idProduto, idVenda, quantidadeSolicitada]
      );
    }

    await connection.commit();

    res.status(201).json({
      message: 'Venda registrada com sucesso.',
      id_venda: idVenda,
      valor_total: Number(valorTotal.toFixed(2))
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }
    console.error('Erro ao registrar venda:', error);
    return res.status(500).json({
      message: `Falha ao finalizar compra: ${error.message || 'erro interno na transacao de venda.'}`
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
});

// Relatorio de vendas com JOIN em 3 tabelas.
app.get('/api/relatorio/vendas', async (_req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT
        v.id_venda,
        v.data_hora,
        c.nome AS nome_cliente,
        f.nome AS nome_funcionario,
        v.valor AS valor_total
      FROM Venda v
      INNER JOIN Cliente c ON v.Cliente_cpf = c.cpf
      INNER JOIN Funcionario f ON v.Funcionario_cpf = f.cpf
      ORDER BY v.data_hora DESC`
    );

    res.json(rows);
  } catch (error) {
    console.error('Erro ao gerar relatorio de vendas:', error);
    res.status(500).json({ message: 'Erro interno ao gerar relatorio de vendas.' });
  }
});

// ENDPOINT: Estatisticas de categorias para gráfico de setores.
// Retorna contagem de vendas por categoria usando JOINs múltiplos.
// Apenas categorias com ao menos uma venda são incluídas no resultado.
app.get('/api/estatisticas-categorias', async (_req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT
        c.id_categoria,
        c.nome AS categoria,
        COUNT(phv.Venda_id_venda) AS quantidade_total
      FROM Categoria c
      INNER JOIN Produto p ON c.id_categoria = p.Categoria_id_categoria
      INNER JOIN Produto_has_Venda phv ON p.id_produto = phv.Produto_id_produto
      GROUP BY c.id_categoria, c.nome
      HAVING COUNT(phv.Venda_id_venda) > 0
      ORDER BY quantidade_total DESC`
    );

    // rows é sempre um Array (mesmo vazio) quando o pool.query não lança exceção
    res.json(rows);
  } catch (error) {
    console.error('Erro ao gerar estatisticas de categorias:', error);
    res.status(500).json({ message: 'Erro interno ao gerar estatisticas de categorias.' });
  }
});

// ENDPOINT: Detalhamento de itens de uma venda específica.
// Cruza 3 tabelas com INNER JOIN: Venda → Produto_has_Venda → Produto.
// Nota: Produto_has_Venda registra cada produto associado à venda (1 linha por produto).
app.get('/api/vendas/:id_venda/itens', async (req, res) => {
  const idVenda = Number(req.params.id_venda);

  if (!Number.isInteger(idVenda) || idVenda <= 0) {
    return res.status(400).json({ message: 'ID de venda invalido.' });
  }

  try {
    const [rows] = await pool.query(
      `SELECT
        p.nome                     AS produto_nome,
        p.preco                    AS preco_unitario,
        phv.quantidade             AS quantidade,
        (p.preco * phv.quantidade) AS subtotal
      FROM Venda v
      INNER JOIN Produto_has_Venda phv ON v.id_venda = phv.Venda_id_venda
      INNER JOIN Produto p ON phv.Produto_id_produto = p.id_produto
      WHERE v.id_venda = ?
      ORDER BY p.nome ASC`,
      [idVenda]
    );

    // Retorna array vazio se a venda não tiver itens (ou não existir)
    res.json(rows);
  } catch (error) {
    console.error('Erro ao buscar itens da venda:', error);
    res.status(500).json({ message: 'Erro interno ao buscar itens da venda.' });
  }
});

// Fallback para SPA simples.
app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});


// Sobe o servidor e valida conectividade com o banco.
app.listen(PORT, async () => {
  try {
    const connection = await pool.getConnection();
    await connection.ping();
    connection.release();
    console.log(`Servidor ativo em http://localhost:${PORT}`);
    console.log('Conexao com MySQL validada com sucesso.');
  } catch (error) {
    console.error('Servidor iniciado, mas falhou ao validar conexao MySQL:', error.message);
  }
});
