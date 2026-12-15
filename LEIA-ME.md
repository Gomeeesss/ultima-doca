# Última Doca — servidor online (até 18 jogadores por sala)

Esta pasta é o jogo completo + o servidor. Depois de publicada, qualquer pessoa joga abrindo o link, sem instalar nada e sem criar conta.

## Como colocar no ar (grátis, uns 10 minutos) — Render

1. **GitHub:** crie uma conta em github.com (se ainda não tiver) → botão **New repository** → nome `ultima-doca` → **Create repository**.
2. Na página do repositório novo, clique em **uploading an existing file** e arraste **o conteúdo desta pasta** (`server.js`, `engine.js`, `package.json`, `render.yaml`, `.gitignore` e a pasta `public`). Clique em **Commit changes**.
3. **Render:** entre em render.com com a conta do GitHub → **New +** → **Web Service** → escolha o repositório `ultima-doca`.
4. Confira: *Runtime* **Node**, *Build Command* `npm install`, *Start Command* `node server.js`, *Instance Type* **Free**. Clique em **Create Web Service**.
5. Quando aparecer "Live", o endereço fica no topo (algo como `https://ultima-doca.onrender.com`). **Esse é o link para mandar às pessoas.**

## Como jogar com 18 pessoas
- Todos abrem o link, digitam um apelido.
- Uma pessoa clica em **Criar sala** e passa o código de 4 letras.
- As outras digitam o código e clicam em **Entrar** (até 18 por sala).
- Quem criou escolhe a dificuldade e clica em **Lançar operação**. Se houver menos de 8 pessoas, bots completam.
- Quem sair no meio da partida vira bot. Ninguém entra depois que a partida começa.

## Cuidados importantes
- **Plano grátis do Render "dorme"** após ~15 min sem visitas e leva cerca de 1 minuto para acordar. **Abra o link uns 5 minutos antes** de começar. Para evento ao vivo, o plano pago (Starter, ~US$ 7/mês) não dorme.
- O jogo carrega a biblioteca 3D (three.js) da internet (cdnjs). Precisa de internet normal nos computadores dos jogadores.
- Ajuste fino (opcional): variáveis `MAX_ROOMS` (padrão 40 salas) e `MAX_CONN` (padrão 600 conexões).
- Teste feito aqui: 18 jogadores simulados numa sala, partida inteira, servidor usando ~4% de CPU e ~85 MB de memória. Cada jogador consome cerca de 0,8 Mbps de internet.

## Rodar no seu computador (opcional)
Precisa do Node.js 18 ou mais novo:
```
npm install
npm start
```
Abra http://localhost:8080
