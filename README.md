# Nós dois

App web para um casal se ver no mapa, conversar, enviar fotos, tocar o celular do outro e pedir socorro.
Os dois instalam, os dois se veem e cada um pode pausar quando quiser.

## Como colocar no ar

1. **Supabase:** crie um projeto gratuito, abra o *SQL Editor*, cole o conteúdo de `banco.sql` e clique em *Run*.
2. **GitHub Pages:** com o repositório público (exigência do plano gratuito), em *Settings > Pages*, escolha *Deploy from a branch*, `main` e `/ (root)`.
3. **Primeiro iPhone:** abra o endereço no Safari, adicione à Tela de Início, abra pelo ícone e toque em *Sou o primeiro a configurar*. Informe o endereço do projeto e a chave pública do Supabase.
4. **Segundo iPhone:** instale do mesmo jeito e cole o convite, que fica em *Ajustes > Copiar convite* no primeiro.

Nunca coloque o convite nem chaves neste repositório: ele é público.

## Privacidade

Localização, mensagens e fotos são criptografadas no celular (AES-GCM). O banco guarda sem criptografia apenas horários, tipo de alerta e nível da bateria.
O mapa vem do OpenStreetMap, que recebe a área exibida na tela.

## Limites

A localização e o som só funcionam com o app aberto. Ainda não há notificações com o app fechado.
O socorro depende de internet e não substitui o 190.
