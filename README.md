# Contact Cleaner Pro 🧹

Uma ferramenta moderna e eficiente para limpeza, formatação e organização de listas de contatos. Processamento rápido e seguro, rodando inteiramente no seu navegador.

![Project Status](https://img.shields.io/badge/status-active-success.svg)
![License](https://img.shields.io/badge/license-MIT-blue.svg)

## ✨ Funcionalidades

- **Multi-formato**: Suporte para arquivos `.csv`, `.xlsx`, `.xls` e `.txt`.
- **Validação Inteligente**: 
  - Normaliza números de telefone (foco no formato brasileiro).
  - Identifica e remove contatos sem número válido.
- **De-duplicação**: Detecta números repetidos automaticamente.
- **Visualização Filtrada**: Veja apenas duplicatas ou contatos inválidos com um clique.
- **Exportação Limpa**: Baixe sua lista higienizada pronta para uso em Excel.
- **Privacidade Total**: Todo o processamento é feito localmente no seu dispositivo (Client-side). Seus dados nunca saem do seu computador.

## 🛠️ Tecnologias Utilizadas

- [React](https://reactjs.org/) - Biblioteca UI
- [Vite](https://vitejs.dev/) - Build tool e dev server ultra-rápido
- [Tailwind CSS](https://tailwindcss.com/) - Estilização moderna
- [SheetJS (xlsx)](https://docs.sheetjs.com/) - Processamento de planilhas
- [PapaParse](https://www.papaparse.com/) - Parser de CSV poderoso
- [Lucide React](https://lucide.dev/) - Ícones belíssimos

## 🚀 Como Rodar Localmente

Certifique-se de ter o [Node.js](https://nodejs.org/) instalado.

1. **Clone o repositório**
   ```bash
   git clone https://github.com/Vinioliver07/contact-cleaner-pro.git
   cd contact-cleaner-pro
   ```

2. **Instale as dependências**
   ```bash
   npm install
   ```

3. **Inicie o servidor de desenvolvimento**
   ```bash
   npm run dev
   ```

4. **Acesse a aplicação**
   Abra seu navegador em `http://localhost:5173` (ou a porta indicada no terminal).

## 📦 Build para Produção

Para gerar a versão otimizada para deploy (ex: Vercel, Netlify):

```bash
npm run build
```

Os arquivos estáticos serão gerados na pasta `dist`.

## 🤝 Contribuição

Contribuições são bem-vindas! Sinta-se à vontade para abrir issues ou enviar pull requests.

---
Desenvolvido com 💙 por [Vinicius Oliver](https://github.com/Vinioliver07)
