# CustomStore (demonstração)

Protótipo navegável, apenas frontend, de uma plataforma de e-commerce com loja virtual, painel administrativo e PDV para loja física.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # gera dist/
```

- `/` tela inicial (escolher loja ou painel)
- `/loja` loja virtual — catálogo, produto, carrinho, checkout (PIX/cartão/boleto simulados), conta do cliente
- `/admin` painel — dashboard, produtos, estoque, pedidos, clientes, financeiro, relatórios, marketing, anúncios, SEO, cupons, avaliações, fornecedores, frete, pagamentos, usuários, configurações
- `/admin/pdv` frente de caixa · `/admin/caixa` abertura/fechamento, sangrias e vendedores

Todos os dados são fictícios e ficam no `localStorage` do navegador. Use o botão **Demo** (canto inferior) ou *Configurações → Restaurar dados* para voltar ao estado original. Não há back-end, gateways, transportadoras ou credenciais reais.

Stack: Vite, React 18, TypeScript, Tailwind CSS, Zustand, Recharts, lucide-react.
Para deploy estático, `public/_redirects` (Netlify) e `vercel.json` já fazem o fallback de SPA.
