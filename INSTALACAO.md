# NEXUS STUDY — projeto corrigido

1. Extraia este ZIP em uma nova pasta. Abra no VS Code a pasta `nexus-study` que contém `package.json`.
2. No terminal, execute `npm ci` para restaurar as dependências e depois `npm run dev`.
3. Abra http://localhost:3000 e clique em Inteligência (ou abra http://localhost:3000/intelligence).
4. Para ativar os agentes, configure uma chave de API válida em `.env.local` na raiz (não compartilhe a chave). O modelo é configurável por `OPENAI_MODEL`; use um modelo disponível na sua conta que suporte as ferramentas usadas pelo projeto. A cobrança da API é separada. Reinicie o servidor.

O ZIP não inclui node_modules, .next, .git ou chaves de API. O dashboard mantém suas chaves de armazenamento local. Se você utilizar outro endereço/porta, o navegador terá um armazenamento diferente. A versão anterior de matemática com 48 questões não estava presente no ZIP recebido; não foi adicionada aqui.
