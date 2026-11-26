INSERT INTO usuarios (nome, email, senha, documento, endereco, tipo, ponto_coleta, is_admin, pontos, pecas_doadas, data_cadastro)
VALUES
('Beatriz Melo', 'beatriz@fatec.sp.gov.br', '123456', '123.456.789-00', 'Rua das Flores, 120 - Centro, Itapetininga/SP', 'pf', false, false, 450, 12, CURRENT_TIMESTAMP),
('Faculdade de Tecnologia (FATEC)', 'fatec@fatec.sp.gov.br', 'fatec123', '43.123.456/0001-88', 'Av. Dr. Lobo, 512 - Centro, Itapetininga/SP', 'pj', true, false, 1500, 85, CURRENT_TIMESTAMP),
('Administrador Geral', 'admin@reveste.com.br', 'admin123', '00.000.000/0001-99', 'Central Administrativa ReVeste · FATEC', 'admin', true, true, 9999, 520, CURRENT_TIMESTAMP);

INSERT INTO itens_doacao (codigo, titulo, descricao, categoria, tamanho, quantidade, modalidade, preco, ponto_coleta, doador, whatsapp, status, pontos_sustentaveis, data_cadastro)
VALUES 
('REV-8841', 'Lote de Inverno Sustentável', '3 Casacos, 2 Calças em ótimo estado higienizadas para doação', 'Jaquetas', 'M / G', 5, 'Doação', NULL, 'ONG Mãos Dadas', 'Beatriz Melo', '15999990000', 'Validado pela ONG', 150, CURRENT_TIMESTAMP),
('REV-9823', 'Camisetas Básicas Algodão', 'Kit com 3 camisetas masculinas em perfeito estado para distribuição solidária', 'Camisas', 'G', 3, 'Doação', NULL, 'Faculdade de Tecnologia (FATEC)', 'Beatriz Melo', '15998765432', 'Aguardando entrega', 90, CURRENT_TIMESTAMP),
('REV-8104', 'Suéter de Tricô Artesanal Bege', 'Suéter grosso em lã macia para campanha do agasalho de inverno', 'Agasalhos', 'M', 1, 'Doação', NULL, 'Fundo Social de Solidariedade', 'Ana Carolina', '15997654321', 'Recebido no ponto', 50, CURRENT_TIMESTAMP),
('REV-7412', 'Calça Sarja Reta Sustentável', 'Calça casual sem desgastes, excelente para recolocação profissional', 'Calças', '42', 1, 'Troca', NULL, 'Faculdade de Tecnologia (FATEC)', 'Beatriz Melo', '15996543210', 'Aguardando entrega', 40, CURRENT_TIMESTAMP),
('REV-6320', 'Ecobag Confeccionada em Retalhos', 'Bolsa ecológica produzida por cooperativa a partir de sobras têxteis', 'Acessórios', 'Único', 2, 'Venda', 25.00, 'EcoPonto Central', 'Carlos Eduardo', '15995432109', 'Validado pela ONG', 30, CURRENT_TIMESTAMP);

INSERT INTO campanhas (nome, organizador, local, descricao, itens_prioritarios, periodo, arrecadado, meta, familias_atendidas, status, data_cadastro)
VALUES
('Agasalho Solidário 2026', 'Fundo Social de Solidariedade', 'Praça dos Três Poderes, Centro · Itapetininga/SP', 'Arrecadação emergencial de agasalhos, cobertores e meias para famílias em vulnerabilidade durante o período de frentes frias.', 'Casacos de frio, Cobertores, Meias adultas e infantis, Moletom', '01 Jun – 30 Out 2026', 1420, 2000, 310, 'Ativa', CURRENT_TIMESTAMP),
('Volta às Aulas Circular', 'ONG Mãos Dadas & FATEC', 'Vila Rio Branco · Itapetininga/SP', 'Reaproveitamento de uniformes escolares, mochilas, agasalhos juvenis e calçados infantis para crianças da rede pública.', 'Camisetas de uniforme, Mochilas, Tênis infantil, Agasalhos escolares', '15 Ago – 30 Nov 2026', 480, 600, 145, 'Ativa', CURRENT_TIMESTAMP),
('Moda Consciente no Campus', 'FATEC Itapetininga', 'Hall Principal · FATEC Itapetininga', 'Mutirão universitário de troca e doação de peças casuais, jeans e livros para incentivar a economia circular entre estudantes.', 'Calças Jeans, Camisas e Camisetas, Jaquetas, Acessórios', '01 Out – 15 Dez 2026', 315, 500, 90, 'Ativa', CURRENT_TIMESTAMP);
