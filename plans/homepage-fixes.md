# Plano para Corrigir Erros de Compilação no HomePage.tsx

## Problemas Identificados

### 1. Classes CSS Faltando
O arquivo `HomePage.tsx` usa várias classes CSS que não estão definidas no `styles.css`:
- `.hero`, `.hero-content`, `.hero-title`, `.hero-accent`, `.hero-desc`
- `.search-bar`, `.search-icon`, `.search-input`
- `.hero-visual`, `.vinyl-disc`, `.vinyl-inner`
- `.genre-tabs`, `.genre-tab`, `.active` (para genre-tab)
- `.section-title`
- `.badge`, `.badge-promo`, `.badge-free`
- `.empty-state`, `.empty-icon`
- `.footer`, `.footer-sub`

### 2. Problemas de Lógica
- A variável `activeGenre` é definida mas não usada no filtro de álbuns
- O filtro atual só considera a busca (`search`), não o gênero selecionado

### 3. Possíveis Problemas de TypeScript
- A interface `Album` pode não corresponder exatamente à resposta da API
- Verificar se todas as propriedades usadas existem na interface

## Plano de Correção

### Passo 1: Adicionar Classes CSS Faltantes
Adicionar as seguintes classes ao arquivo `web/src/styles.css`:

```css
/* Hero Section */
.hero {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4rem 2rem;
  max-width: 1200px;
  margin: 0 auto;
  gap: 3rem;
}

.hero-content {
  flex: 1;
}

.hero-title {
  font-size: 3.5rem;
  font-weight: 800;
  line-height: 1.1;
  margin: 0 0 1rem;
}

.hero-accent {
  color: #facc15;
}

.hero-desc {
  font-size: 1.2rem;
  color: #cbd5e1;
  margin-bottom: 2rem;
  max-width: 600px;
}

/* Search Bar */
.search-bar {
  position: relative;
  max-width: 500px;
}

.search-icon {
  position: absolute;
  left: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: #94a3b8;
}

.search-input {
  width: 100%;
  padding: 1rem 1rem 1rem 3rem;
  border-radius: 999px;
  border: 1px solid rgba(148, 163, 184, 0.4);
  background: rgba(15, 23, 42, 0.8);
  color: white;
  font-size: 1rem;
}

.search-input:focus {
  outline: none;
  border-color: #facc15;
}

/* Hero Visual */
.hero-visual {
  flex: 0 0 300px;
}

.vinyl-disc {
  width: 300px;
  height: 300px;
  border-radius: 50%;
  background: linear-gradient(45deg, #1e293b, #0f172a);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.5);
}

.vinyl-disc::before {
  content: '';
  position: absolute;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: repeating-conic-gradient(
    from 0deg,
    #0f172a 0deg 10deg,
    #1e293b 10deg 20deg
  );
}

.vinyl-inner {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  background: #020617;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 3rem;
  color: #facc15;
  z-index: 1;
}

/* Genre Tabs */
.genre-tabs {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
  margin-bottom: 2rem;
}

.genre-tab {
  padding: 0.5rem 1.2rem;
  border-radius: 999px;
  border: 1px solid rgba(148, 163, 184, 0.4);
  background: rgba(15, 23, 42, 0.8);
  color: #cbd5e1;
  cursor: pointer;
  font-size: 0.9rem;
  transition: all 0.2s;
}

.genre-tab:hover {
  border-color: #facc15;
  color: #facc15;
}

.genre-tab.active {
  background: #facc15;
  color: #0f172a;
  border-color: #facc15;
  font-weight: 600;
}

/* Section Title */
.section-title {
  font-size: 2rem;
  font-weight: 700;
  margin: 2rem 0 1rem;
}

/* Badges */
.badge {
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  padding: 0.2rem 0.6rem;
  border-radius: 999px;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.badge-promo {
  background: #10b981;
  color: #064e3b;
}

.badge-free {
  background: #3b82f6;
  color: #1e40af;
}

/* Empty State */
.empty-state {
  grid-column: 1 / -1;
  text-align: center;
  padding: 3rem;
  color: #94a3b8;
}

.empty-icon {
  font-size: 3rem;
  display: block;
  margin-bottom: 1rem;
}

/* Footer */
.footer {
  margin-top: auto;
  padding: 2rem;
  text-align: center;
  border-top: 1px solid rgba(148, 163, 184, 0.3);
  background: rgba(15, 23, 42, 0.9);
}

.footer-sub {
  font-size: 0.9rem;
  color: #94a3b8;
  margin-top: 0.5rem;
}
```

### Passo 2: Corrigir a Lógica de Filtro
Atualizar a função `filtered` no `HomePage.tsx` para incluir o filtro por gênero:

```typescript
const filtered = albums.filter((a) => {
  const matchSearch = a.title.toLowerCase().includes(search.toLowerCase());
  const matchGenre = activeGenre === "Todos" || a.genre === activeGenre;
  return matchSearch && matchGenre;
});
```

**Nota**: Precisamos adicionar a propriedade `genre` à interface `Album`:

```typescript
interface Album {
  id: string;
  title: string;
  coverImageUrl?: string;
  price: number;
  isPaid: boolean;
  isPromotional: boolean;
  description?: string;
  genre?: string; // Adicionar esta propriedade
}
```

### Passo 3: Verificar a Interface Album
Verificar se a resposta da API `/api/catalog/albums` corresponde à interface `Album`. Se necessário, ajustar a interface.

### Passo 4: Testar a Compilação
1. Executar `npm run dev` no diretório `web/` para testar se os erros de compilação foram resolvidos
2. Verificar se a página carrega corretamente no navegador
3. Testar a funcionalidade de busca e filtro por gênero

## Prioridade
1. **Alta**: Adicionar classes CSS faltantes (resolve erros de compilação imediatos)
2. **Média**: Corrigir lógica de filtro (melhora funcionalidade)
3. **Baixa**: Refinar interface TypeScript (melhora type safety)

## Recursos Necessários
- Acesso ao backend para verificar a estrutura real dos dados de álbuns
- Testes manuais no navegador após as correções

## Próximos Passos
1. Implementar as correções de CSS
2. Atualizar a lógica de filtro
3. Testar a compilação
4. Verificar se há outros erros relacionados