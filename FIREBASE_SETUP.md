# Configuração do Firebase (Plano Spark 100% Grátis — Sem Cartão!)

Todas as **50 respostas** foram removidas do navegador (`act1.js`..`act5.js`). A validação acontece **diretamente no servidor do Firestore via Security Rules** contra a coleção privada `phase_secrets/1..50` (`allow read, write: if false`).

- **Zero Cloud Functions**
- **Zero cartão de crédito (Plano Spark grátis)**
- **Zero respostas no código-fonte do navegador**
- **Impossível pular fases pelo F12 / localStorage**

---

## Passo a Passo (3 minutos)

### 1. Ativar Auth Google e Firestore no Console do Firebase
1. Abra seu projeto em https://console.firebase.google.com/
2. **Criação → Authentication → Começar → Sign-in method** → ative **Google** e salve.
3. **Criação → Firestore Database → Criar banco de dados** → região **`southamerica-east1` (São Paulo)** → **Modo de produção**.

### 2. Colar o `firebaseConfig` em `js/firebaseConfig.js`
1. Clique em **⚙ Configurações do projeto → Seus aplicativos → `</>` (Web)** → registre o app e copie o `firebaseConfig`.
2. Cole as chaves em `js/firebaseConfig.js`.

### 3. Popular as 50 respostas privadas (`phase_secrets`) e subir as Rules + Hosting
1. Em **⚙ Configurações do projeto → Contas de serviço**, clique em **Gerar nova chave privada** e salve o JSON como `serviceAccountKey.json` na raiz de `VanceProtocol` *(já protegido pelo `.gitignore`!)*.
2. Execute no terminal dentro de `VanceProtocol`:

```powershell
# Instala apenas o firebase-admin para rodar o seed local uma única vez
cd functions; npm install; cd ..

# Grava os 50 documentos secretos na coleção phase_secrets/1..50
node scripts/seed-secrets.mjs

# Faz login no Firebase CLI e publica Rules + Hosting (sem Functions!)
npx firebase-tools login
npx firebase-tools use --add
npx firebase-tools deploy --only firestore:rules,hosting
```

Pronto! Seu jogo estará no ar em `https://SEU_PROJETO.web.app` 100% blindado e gratuito!
