CREATE DATABASE projetoSupermercado;
USE projetoSupermercado;

-- ----------------------------------------------------------------------------
-- REMOÇÃO DAS TABELAS (Ordem inversa das FKs para permitir reexecução limpa)
-- ----------------------------------------------------------------------------
DROP TABLE IF EXISTS `Produto_has_Venda`;
DROP TABLE IF EXISTS `Venda`;
DROP TABLE IF EXISTS `Produto`;
DROP TABLE IF EXISTS `Cliente`;
DROP TABLE IF EXISTS `Funcionario`;
DROP TABLE IF EXISTS `Fornecedor`;
DROP TABLE IF EXISTS `Categoria`;

-- ----------------------------------------------------------------------------
-- 1. TABELA: Categoria
-- ----------------------------------------------------------------------------
CREATE TABLE Categoria (
    id_categoria INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(30) NOT NULL,
    descricao VARCHAR(255) NULL
);

-- ----------------------------------------------------------------------------
-- 2. TABELA: Fornecedor
-- ----------------------------------------------------------------------------
CREATE TABLE Fornecedor (
    cnpj VARCHAR(14) NOT NULL PRIMARY KEY, 
    id_fornecedor INT NOT NULL UNIQUE AUTO_INCREMENT,
    razao_social VARCHAR(100) NOT NULL,
    telefone VARCHAR(15) NULL
);

-- ----------------------------------------------------------------------------
-- 3. TABELA: Produto
-- ----------------------------------------------------------------------------
CREATE TABLE Produto (
    id_produto INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    codigo_barras VARCHAR(50) NULL,
    nome VARCHAR(30) NOT NULL,
    preco DECIMAL(10,2) NOT NULL CHECK (preco >= 0.00),
    quantidade INT NOT NULL CHECK (quantidade >= 0),
    Fornecedor_cnpj VARCHAR(14) NOT NULL,
    Categoria_id_categoria INT NOT NULL,
    
    FOREIGN KEY (Fornecedor_cnpj) REFERENCES Fornecedor (cnpj) ON DELETE RESTRICT ON UPDATE CASCADE,
    FOREIGN KEY (Categoria_id_categoria) REFERENCES Categoria (id_categoria) ON DELETE RESTRICT ON UPDATE CASCADE
);

-- ----------------------------------------------------------------------------
-- 4. TABELA: Funcionario
-- ----------------------------------------------------------------------------
CREATE TABLE Funcionario (
    cpf VARCHAR(11) NOT NULL PRIMARY KEY,
    id_funcionario INT NOT NULL UNIQUE AUTO_INCREMENT,
    nome VARCHAR(40) NOT NULL,
    cargo VARCHAR(40) NOT NULL
);

-- ----------------------------------------------------------------------------
-- 5. TABELA: Cliente
-- ----------------------------------------------------------------------------
CREATE TABLE Cliente (
    cpf VARCHAR(11) NOT NULL PRIMARY KEY,
    id_cliente INT NOT NULL UNIQUE AUTO_INCREMENT,
    nome VARCHAR(40) NOT NULL,
    data_cadastro VARCHAR(45) NOT NULL
);

-- ----------------------------------------------------------------------------
-- 6. TABELA: Venda
-- ----------------------------------------------------------------------------
CREATE TABLE Venda (
    id_venda INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    data_hora VARCHAR(45) NOT NULL,
    valor DECIMAL(10,2) NOT NULL CHECK (valor >= 0.00),
    Cliente_cpf VARCHAR(11) NOT NULL,
    Funcionario_cpf VARCHAR(11) NOT NULL,
    
    FOREIGN KEY (Cliente_cpf) REFERENCES Cliente (cpf) ON DELETE RESTRICT ON UPDATE CASCADE,
    FOREIGN KEY (Funcionario_cpf) REFERENCES Funcionario (cpf) ON DELETE RESTRICT ON UPDATE CASCADE
);

-- ----------------------------------------------------------------------------
-- 7. TABELA ASSOCIATIVA: Produto_has_Venda (Relacionamento N:N)
-- ----------------------------------------------------------------------------
CREATE TABLE Produto_has_Venda (
    Produto_id_produto INT NOT NULL,
    Venda_id_venda INT NOT NULL,
    quantidade INT NOT NULL,
    
    PRIMARY KEY (Produto_id_produto, Venda_id_venda),
    
    FOREIGN KEY (Produto_id_produto) REFERENCES Produto (id_produto) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (Venda_id_venda) REFERENCES Venda (id_venda) ON DELETE CASCADE ON UPDATE CASCADE
);

-- ----------------------------------------------------------------------------
-- 1. POPULANDO: Categoria
-- ----------------------------------------------------------------------------
INSERT INTO Categoria (nome, descricao) VALUES 
('Frios', 'Queijos, massas e outros alimentos'),
('Alimentos', 'Produtos alimentícios, grãos e mercearia em geral'),
('Bebidas', 'Sucos, refrigerantes, águas e bebidas alcoólicas'),
('Hortifruti', 'Frutas, verduras e legumes frescos.'),
('Limpeza', 'Produtos para limpeza domestica e utilitarios.'),
('Padaria', 'Paes, bolos, biscoitos e itens de confeitaria.'),
('Acougue', 'Carnes bovinas, suinas, aves e cortes especiais.'),
('Higiene Pessoal', 'Cuidados pessoais, beleza e higiene diaria.'),
('Congelados', 'Alimentos congelados e refeicoes prontas.'),
('Laticinios', 'Leites, queijos, iogurtes e derivados.');

-- ----------------------------------------------------------------------------
-- 2. POPULANDO: Fornecedor
-- ----------------------------------------------------------------------------
INSERT INTO Fornecedor (cnpj, razao_social, telefone) VALUES 
('12345678000199', 'Tech Distribuidora de Alimentos Ltda', '11999998888'),
('98765432000188', 'Ambev S.A. Distribuição', '1130001111'),
('45612378000122', 'Atacadão de Alimentos S.A.', '2122223333');

-- ----------------------------------------------------------------------------
-- 3. POPULANDO: Funcionario
-- ----------------------------------------------------------------------------
INSERT INTO Funcionario (cpf, nome, cargo) VALUES 
('11122233344', 'João Silva', 'Vendedor'),
('55566677788', 'Maria Souza', 'Operadora de Caixa'),
('99988877766', 'Carlos Oliveira', 'Gerente de Loja');

-- ----------------------------------------------------------------------------
-- 4. POPULANDO: Cliente
-- ----------------------------------------------------------------------------
INSERT INTO Cliente (cpf, nome, data_cadastro) VALUES 
('12345678901', 'Ana Costa', '2026-01-15'),
('98765432109', 'Pedro Santos', '2026-02-20'),
('45678912300', 'Lucas Almeida', '2026-03-10');

-- ----------------------------------------------------------------------------
-- 5. POPULANDO: Produto
-- ----------------------------------------------------------------------------
INSERT INTO Produto (codigo_barras, nome, preco, quantidade, Fornecedor_cnpj, Categoria_id_categoria) VALUES 
('7891000123456', 'Mussarela', 40.00, 10, '12345678000199', 1), -- Categoria 1, Forn 1
('7891000654321', 'Arroz 5kg', 25.50, 50, '45612378000122', 2),    -- Categoria 2, Forn 3
('7891000777777', 'Refrigerante Cola 2L', 8.90, 100, '98765432000188', 3), -- Categoria 3, Forn 2
('7891000888888', 'Presunto', 120.00, 25, '12345678000199', 1); -- Categoria 1, Forn 1

-- ----------------------------------------------------------------------------
-- 6. POPULANDO: Venda
-- ----------------------------------------------------------------------------
INSERT INTO Venda (data_hora, valor, Cliente_cpf, Funcionario_cpf) VALUES 
('2026-05-25 10:30:00', 160.00, '12345678901', '11122233344'), -- Venda para Ana, por João
('2026-05-25 14:15:00', 25.50, '98765432109', '55566677788'),  -- Venda para Pedro, por Maria
('2026-05-26 16:45:00', 17.80, '45678912300', '11122233344');  -- Venda para Lucas, por João

-- ----------------------------------------------------------------------------
-- 7. POPULANDO TABELA ASSOCIATIVA: Produto_has_Venda
-- ----------------------------------------------------------------------------
INSERT INTO Produto_has_Venda (Produto_id_produto, Venda_id_venda, quantidade) VALUES 
-- A Venda 1 incluiu MAIS DE UM produto -> (Cardinalidade 1:N da Venda)
(1, 1, 2), 
(4, 1, 1), 

-- A Venda 2 incluiu apenas o Arroz (ID 2)
(2, 2, 1),

-- A Venda 3 incluiu o Refrigerante (ID 3)
(3, 3, 2);

SELECT 
    v.id_venda, 
    v.data_hora, 
    c.nome AS nome_cliente, 
    f.nome AS nome_funcionario, 
    v.valor AS valor_total
FROM Venda v
INNER JOIN Cliente c ON v.Cliente_cpf = c.cpf
INNER JOIN Funcionario f ON v.Funcionario_cpf = f.cpf
ORDER BY v.data_hora DESC;

SELECT 
    p.nome AS produto, 
    p.preco, 
    forn.razao_social AS fornecedor
FROM Produto p
INNER JOIN Fornecedor forn ON p.Fornecedor_cnpj = forn.cnpj
ORDER BY p.nome ASC;

SELECT 
    id_produto, 
    nome AS produto, 
    quantidade AS qtd_em_estoque
FROM Produto
WHERE quantidade <= 25
ORDER BY quantidade ASC;

SELECT 
    f.nome AS funcionario, 
    SUM(v.valor) AS total_vendido
FROM Venda v
INNER JOIN Funcionario f ON v.Funcionario_cpf = f.cpf
GROUP BY f.nome
ORDER BY total_vendido DESC;

