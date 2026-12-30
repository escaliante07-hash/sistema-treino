# SISTEMA TREINO — V1.5.1

Aplicativo pessoal de musculação e acompanhamento, instalável (PWA). Os dados são mantidos no navegador/dispositivo. Os guias são locais; demonstrações externas precisam de internet.

## Novidades
- V1.5.1: ordem das fichas de cima para baixo (ombros/trapézio, tronco, braços, pernas, esteira por último). Fichas novas e apenas abertas sem registros são reorganizadas; sessões com progresso e histórico permanecem intactos.
- Vila Velha: fichas ABC globais de 12 exercícios, 3 séries, descanso de 120 segundos e meta de 40 minutos de esteira conforme tolerância.
- Ciclo de 12 semanas, reiniciado na primeira sessão desta versão.
- Continuidade pelo cursor salvo; ao terminar o descanso, passa automaticamente à próxima série ou exercício. Exercícios pulados não interrompem a sequência; podem ser retomados pela ficha ou na tela de encerramento.
- IDs permanentes, ficha congelada por sessão, histórico e carga separados por exercício/equipamento e local.
- Selecione/cadastre um local em Configurações, ajuste o inventário e as três fichas. Substituições no treino são limitadas a alternativas cadastradas compatíveis, antes da primeira série.
- Preserva nutrição, saúde, hidratação, medidas, configurações e dados pessoais; reinicia somente as sessões e o ciclo antigos.
- A primeira abertura da V1.5 guarda uma cópia local do banco V1.4.1. Exporte-a em Configurações caso necessário. Exporte também o backup atual antes de atualizar e periodicamente; o GitHub não armazena os registros pessoais.

**Treino:** planejamento ajustável. Comece leve, respeite a tolerância e a técnica; valide a prescrição individualmente com um profissional. Não use falha muscular como objetivo obrigatório. Guias externos do MuscleWiki são referências de movimento; confira se a regulagem corresponde ao equipamento real.

## Validação
Na raiz do repositório, com Node.js:
```bash
node tests/training.test.cjs
node tests/sw.test.cjs
```
Testes de lógica com DOM e armazenamento simulados; teste do service worker com cache simulado. Para testar no navegador, sirva a raiz via HTTPS ou localhost, abra o app e valide o fluxo e a instalação offline antes do uso em campo.
