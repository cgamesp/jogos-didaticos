# Portal comum (rascunho de integração)
O portal em `docs/index.html` fica no mesmo domínio GitHub Pages; os quatro endereços dos jogos permanecem inalterados. A API já está instalada no projeto europeu Jogos Didáticos (Supabase); usa Auth e uma Edge Function. A chave presente no cliente é **publicável**. As credenciais de serviço ficam exclusivamente no servidor. As tabelas privadas têm RLS e o acesso direto pelo cliente está negado. A função valida a sessão e a relação pai/jogador.

## Primeira utilização
1. Ativar a conta dos pais com um código privado de utilização única, entregue fora do GitHub. Escolher nome e palavra-passe.
2. Criar uma conta de jogador. Antes de jogar com ela, importar o progresso antigo na área dos pais, no navegador que o contém, ou com os códigos de progresso dos jogos. A importação não altera as chaves antigas. Não importar o mesmo progresso em várias contas.
3. Entrar como jogador e abrir os jogos pelo portal. Os links diretos sem `?conta=1` permanecem no modo local antigo. A loja central e a área parental são usadas no modo com conta.
4. Os corações de Matemática e Ilha do Farol, incluindo bónus, e os vales existentes entram uma única vez na carteira comum durante a importação. Ciências e História mantêm bolotas/contas de cosmética e passam a dar também corações por desafios inéditos. Desafios antigos não são remunerados novamente.
5. O servidor rejeita a sincronização concorrente com revisão desatualizada; a cópia pendente fica no navegador. Não jogar o mesmo jogo simultaneamente em dois dispositivos. A segurança protege saldos contra repetições acidentais; não é uma prova criptográfica de que os exercícios foram resolvidos, pois o jogo executa no navegador.
6. Os pais devem terminar a respetiva sessão antes de deixar o navegador ao jogador. Não usar dados pessoais em usernames. A palavra-passe local antiga foi retirada do código; PINs locais personalizados ainda funcionam em modo antigo.

## Testes antes de publicar
Executar `node testes/portal-unit.cjs`. Os jogos 3D devem ser reconstruídos e servidos por HTTP. Testar importação num perfil cópia e, em particular, transição jogo → portal, repetição dos desafios, bónus, compra de um cosmético e troca de um presente em dois dispositivos. Não publicar sem verificar o funcionamento nos dispositivos efetivos.
