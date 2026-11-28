# dressed. — Frontend v2

Interface React + TypeScript + Vite, reformulada a partir dos oito prints de revisão. Este pacote contém **apenas o frontend**. Ele mantém a integração com a API Node/Express, as contas individuais, o PostgreSQL e o serviço Rembg que já existem no backend do projeto.

## Instalar no projeto atual

1. Faça backup da pasta `frontend` antiga.
2. Substitua a pasta `frontend` pela que está neste ZIP (não substitua o backend).
3. Na pasta principal do projeto, confira que PostgreSQL (Docker), backend (porta 3001) e Rembg (porta 7000, se quiser remover fundos) estão em execução.
4. Em um terminal na pasta `frontend`, execute:

```powershell
npm install
npm run dev
```

Abra o endereço informado pelo Vite, geralmente `http://localhost:5173`.

Para verificar tipos e tentar gerar a versão de produção:

```powershell
npm run typecheck
npm run build
```

O `vite.config.ts` encaminha `/api` para `http://127.0.0.1:3001`. Não foi necessário alterar nenhuma rota da API.

## O que mudou

- **Marca:** LookLoop → **dressed.**, incluindo login, navegação, aba e favicon.
- **Início:** layout mais simples, estatísticas, últimas peças e favoritos; retirados o cartão lateral e o rodapé decorativo. Pesquisa do topo encaminha para Meu closet ao pressionar Enter.
- **Meu closet:** sem banner grande ou cabeçalhos redundantes; busca, filtros, favoritar e edição preservados.
- **Adicionar peça:** foto dentro da área de upload; Rembg disponível com comparação entre original e sem fundo, sem avisos técnicos excessivos; campo "Informações adicionais". A API permite cadastrar peças sem imagem.
- **Montador:** área livre para até 12 peças por look; clique/arraste, mova, sobreponha, redimensione e gire; controles "Surpreenda-me" e "Limpar" na barra do canvas.
- **Looks salvos:** removido o banner repetitivo; filtros, favoritos e detalhes preservados; prévia do arranjo livre quando salva neste navegador.
- **Inspirações:** novo título, ações juntas e opção "Ajustar no montador" para cada sugestão.
- **Configurações:** removidas as opções de dicas/e-mail/inspiração que não tinham implementação visível. Cor de destaque está em Preferências; esvaziar closet mantém confirmação obrigatória.

### Limitação importante do montador livre

A API existente salva as **peças, nome, ocasião e observações** de cada look, mas não tem campos de posição/tamanho/rotação. Para preservar a compatibilidade sem modificar o backend, a posição visual das peças fica no `localStorage` do **navegador atual**, separada por conta e look. As roupas e os looks continuam no PostgreSQL.

Se você abrir o mesmo look em outro navegador/computador, as peças serão carregadas do banco, mas o arranjo livre específico poderá voltar a uma posição padrão. Para sincronizar o posicionamento entre dispositivos, será necessário adicionar campos de layout à API e ao banco em uma próxima versão.

## Organização

- `src/components/`: layout, cards, prévias de roupas e looks.
- `src/pages/`: Home, Closet, AddItem, Builder, Saved, Suggestions, Settings, AuthPage.
- `src/context/`: autenticação e acesso à API.
- `src/services/api.ts`: cliente HTTP e imagens/Rembg.
- `src/utils/canvasLayout.ts`: posições do editor visual em armazenamento local por conta.
- `src/styles.css`: estilos legados compatíveis + refinamento visual do dressed.

**Não inclua** `node_modules`, `.env`, fotos privadas nem `.venv` ao publicar este frontend no GitHub.

## Ajuste da tela de autenticação (v2.1)

- Marca `dressed.` acompanhada do símbolo ✳, lado a lado, inclusive em telas menores.
- Mensagem principal à esquerda alterada para `SEU ESTILO. SEM LIMITES.`
- Rodapé decorativo inferior esquerdo retirado.
- Formulário de entrada e cadastro preservado.


## Ajustes da versão 2.2 — autenticação e Home

- Marca **dressed.** com símbolo alinhado ao nome na entrada/cadastro.
- Novo slogan de entrada: “Seu estilo. Sem limites.” e retirada do rodapé decorativo.
- Home reorganizada para caber numa única altura de tela em desktop e telas móveis usuais, sem rolagem vertical; páginas internas continuam rolando normalmente.
- Em alturas extremamente baixas (abaixo de 560 px, incluindo zoom elevado), a rolagem é liberada para não esconder botões ou conteúdo de usuários com necessidades de acessibilidade.
