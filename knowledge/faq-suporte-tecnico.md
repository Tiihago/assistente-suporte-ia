# Perguntas frequentes de suporte técnico

Base inicial do assistente. As respostas foram resumidas e reescritas a partir das páginas oficiais indicadas em cada item, consultadas em 16/12/2026. Os nomes dos menus podem mudar com atualizações do Windows.

## Meu computador não conecta ao Wi-Fi. O que faço?
Também perguntam: internet sem fio não funciona, notebook não acha a rede, rede wireless caiu, não entra na rede

1. Clique no ícone de rede na barra de tarefas e confirme que o Wi-Fi está ligado.
2. Em Configurações > Rede e Internet, veja se o modo avião está desligado.
3. Em Rede e Internet > Wi-Fi > Gerenciar redes conhecidas, escolha sua rede, clique em Esquecer e conecte de novo com a senha.
4. Tire o modem e o roteador da tomada, espere cerca de 30 segundos e ligue primeiro o modem, depois o roteador.
5. Teste com outro aparelho. Se ele também não conectar, o problema deve estar na rede, e não no computador.

Fonte: https://support.microsoft.com/pt-br/windows/experience/connectivity-networking/fix-wi-fi-connection-issues-in-windows

## O Wi-Fi está conectado, mas aparece "Sem Internet". Como resolver?
Também perguntam: conectado sem acesso à internet, páginas não abrem, site não carrega, rede sem navegação, IP 169.254

1. Desligue o Wi-Fi, ligue de novo e reconecte.
2. Em Configurações > Rede e Internet > Proxy, desative o proxy manual, se não for uma exigência da sua empresa.
3. Abra o Prompt de Comando como administrador e execute, nesta ordem: ipconfig /release, ipconfig /renew e ipconfig /flushdns.
4. Execute ipconfig e olhe o endereço IP. Se começar com 169.254, o computador não recebeu um IP do roteador. Verifique se o DHCP do roteador está ativo.

Fonte: https://support.microsoft.com/pt-br/windows/experience/connectivity-networking/fix-wi-fi-connection-issues-in-windows

## A internet está lenta. O que posso verificar?
Também perguntam: conexão devagar, velocidade baixa, wifi lento, rede travando, download demorado

1. Aproxime o computador do roteador e evite paredes e obstáculos no caminho.
2. Se houver redes de 2,4 GHz e 5 GHz, experimente a outra.
3. Abra o Gerenciador de Tarefas (Ctrl + Shift + Esc) e feche programas que estejam usando muita rede.
4. Teste em outro aparelho. Se também estiver lento, o problema pode ser o roteador ou o provedor.

Fonte: https://support.microsoft.com/pt-br/windows/experience/connectivity-networking/fix-wi-fi-connection-issues-in-windows

## Quais comandos restauram a rede do Windows?
Também perguntam: resetar rede, winsock, limpar DNS, renovar IP, redefinição de rede, comandos no prompt

Abra o Prompt de Comando como administrador e execute, nesta ordem:

1. netsh winsock reset
2. netsh int ip reset
3. ipconfig /release
4. ipconfig /renew
5. ipconfig /flushdns

Se nada resolver, use a Redefinição de rede como último recurso. No Windows 11, ela fica em Configurações > Rede e Internet > Configurações de rede avançadas. No Windows 10, em Rede e Internet > Status. Depois disso, pode ser preciso configurar a VPN de novo.

Fonte: https://support.microsoft.com/pt-br/windows/experience/connectivity-networking/fix-wi-fi-connection-issues-in-windows

## A impressora aparece como offline. Como resolver?
Também perguntam: impressora não imprime, impressora desconectada, não consigo imprimir, impressora não responde

1. Desligue a impressora, tire da tomada, espere 30 segundos e ligue de novo.
2. Confirme que a impressora e o computador estão na mesma rede Wi-Fi.
3. Em Configurações > Bluetooth e dispositivos > Impressoras e scanners, escolha a impressora e defina como padrão.
4. Na mesma tela, abra a fila de impressão e cancele todos os documentos parados.
5. Reinicie o serviço Spooler de Impressão: pesquise por Serviços, clique com o botão direito em Spooler de Impressão e escolha Reiniciar.
6. Se continuar, remova a impressora, adicione de novo e reinicie o computador.

Fonte: https://support.microsoft.com/pt-br/windows/hardware/printer/troubleshooting-offline-printer-problems-in-windows

## Um documento ficou preso na fila de impressão. Como limpar?
Também perguntam: fila da impressora travada, impressão parada, cancelar impressão, spooler travado, arquivo não sai da fila

1. Em Configurações > Bluetooth e dispositivos > Impressoras e scanners, escolha a impressora e clique em Abrir fila de impressão.
2. Clique com o botão direito em cada documento e escolha Cancelar.
3. Se não sumirem, pressione Windows + R, digite services.msc e pressione Enter.
4. Clique com o botão direito em Spooler de Impressão e escolha Reiniciar.

Fonte: https://support.microsoft.com/pt-br/windows/hardware/printer/fix-print-job-stuck-in-queue-errors-in-windows

## O computador está muito lento. O que fazer?
Também perguntam: PC travando, notebook devagar, demora para abrir programas, melhorar desempenho, máquina lenta

1. Reinicie o computador e abra só os programas necessários.
2. Instale as atualizações em Configurações > Windows Update.
3. Faça uma verificação rápida em Segurança do Windows > Proteção contra vírus e ameaças.
4. Libere espaço em Configurações > Sistema > Armazenamento.
5. Abra o Gerenciador de Tarefas (Ctrl + Shift + Esc) e veja, na guia Processos, o que consome mais recursos.
6. Desative programas que abrem sozinhos, na parte de aplicativos de inicialização do Gerenciador de Tarefas.

Fonte: https://support.microsoft.com/pt-br/windows/experience/performance-optimization/tips-to-improve-pc-performance-in-windows

## Como impedir que programas abram sozinhos ao ligar o computador?
Também perguntam: inicialização automática, programas na inicialização, desativar app no boot, demora para iniciar

1. Pressione Ctrl + Shift + Esc para abrir o Gerenciador de Tarefas.
2. Abra a parte de aplicativos de inicialização.
3. Clique com o botão direito no programa e escolha Desativar.

O programa continua instalado. Ele só deixa de abrir sozinho.

Fonte: https://support.microsoft.com/pt-br/windows/experience/performance-optimization/tips-to-improve-pc-performance-in-windows

## O disco está cheio. Como liberar espaço?
Também perguntam: armazenamento cheio, falta de memória no HD, SSD lotado, apagar arquivos temporários, limpar o computador

1. Abra Configurações > Sistema > Armazenamento.
2. Veja as recomendações de limpeza e apague o que não precisa.
3. Ative o Sensor de Armazenamento, que remove sozinho itens como arquivos temporários e conteúdo da Lixeira.
4. Desinstale programas sem uso em Configurações > Aplicativos > Aplicativos instalados.

Confira a pasta Downloads e a Lixeira antes de apagar, para não perder arquivos importantes.

Fonte: https://support.microsoft.com/pt-br/windows/experience/storage-filemanagement/free-up-drive-space-in-windows

## Apareceu uma tela azul com código de erro. O que fazer?
Também perguntam: blue screen, BSOD, computador reinicia sozinho, código de parada, stop code, tela preta de erro

1. Anote o código de erro que aparece na tela.
2. Se você instalou alguma peça ou aparelho há pouco tempo, desligue o computador, remova e teste de novo.
3. Se o Windows não iniciar normalmente, entre no Modo de Segurança.
4. No Gerenciador de Dispositivos, procure itens com ponto de exclamação e atualize o driver.
5. Confira se há de 10% a 15% de espaço livre no disco.
6. Instale as atualizações do Windows.

Se o erro continuar, use um ponto de restauração do sistema ou peça ajuda ao suporte com o código anotado.

Fonte: https://support.microsoft.com/pt-br/help/14238/windows-10-troubleshoot-blue-screen-errors

## O Windows Update não instala as atualizações. Como corrigir?
Também perguntam: erro ao atualizar o Windows, atualização falhou, update travado, atualização não baixa

1. Abra Configurações > Sistema > Solução de problemas > Outras soluções de problemas.
2. Localize Windows Update, clique em Executar e siga as instruções.
3. Confira se há espaço livre no disco, porque a falta de espaço atrapalha a instalação.
4. Reinicie o computador e procure atualizações de novo.

Fonte: https://support.microsoft.com/pt-br/windows/solucionar-problemas-de-atualiza%C3%A7%C3%A3o-do-windows-188c2b0f-10a7-d72f-65b8-32d177eb136c

## A câmera não funciona em reuniões. O que verificar?
Também perguntam: webcam não liga, câmera preta no Teams, câmera bloqueada, vídeo não aparece na chamada, zoom sem imagem

1. Veja se a câmera tem tampa, botão ou tecla de desligar no notebook.
2. Se for externa, confira o cabo USB e teste em outro computador.
3. Em Configurações > Privacidade e segurança > Câmera, ative o acesso à câmera e o acesso dos aplicativos.
4. Abra o aplicativo Câmera. Se funcionar nele, o problema está na configuração do programa de reunião.
5. Feche outros programas que possam estar usando a câmera.
6. Reinicie o computador.

Fonte: https://support.microsoft.com/en-us/windows/hardware/camera/camera-doesn-t-work-in-windows

## O computador está sem som. Como resolver?
Também perguntam: áudio não funciona, alto-falante mudo, fone sem som, volume não sai, caixa de som

1. Veja se o som não está no mudo e se o volume está alto o bastante, inclusive no mixer de volume.
2. Em Configurações > Sistema > Som, confira se o aparelho de saída escolhido é o certo e se não está desativado.
3. Em Configurações > Sistema > Solução de problemas > Outras soluções de problemas, execute a opção de áudio.
4. Se continuar, atualize ou reinstale o driver de áudio no Gerenciador de Dispositivos.

Fonte: https://support.microsoft.com/pt-br/windows/corrigir-problemas-de-som-ou-%C3%A1udio-no-windows-73025246-b61c-40fb-671a-2535c7cd56c8

## O som parou depois de uma atualização do Windows. O que fazer?
Também perguntam: áudio sumiu após update, reverter driver de som, atualizou e ficou sem áudio

1. Em Configurações > Windows Update, instale as atualizações pendentes e reinicie.
2. No Gerenciador de Dispositivos, abra Controladores de som, vídeo e jogos.
3. Clique com o botão direito no aparelho de áudio e escolha Atualizar driver.
4. Se não resolver, abra Propriedades > Driver e escolha Reverter driver. Depois, reinicie.

Fonte: https://support.microsoft.com/pt-br/windows/hardware/audio/fix-audio-stops-working-after-a-windows-update-in-windows

## O computador pede a chave de recuperação do BitLocker. Onde encontro?
Também perguntam: bitlocker bloqueado, chave de 48 dígitos, disco criptografado, recovery key, tela de recuperação

1. Anote os 8 primeiros dígitos do ID da chave que aparece na tela.
2. Conta Microsoft pessoal: em outro aparelho, acesse https://aka.ms/myrecoverykey e procure a chave por esse ID.
3. Conta do trabalho ou da escola: acesse https://aka.ms/aadrecoverykey ou fale com a equipe de TI.
4. Procure também uma cópia impressa ou um pen drive, caso a chave tenha sido salva assim.

A Microsoft não consegue recuperar uma chave perdida. Sem ela, a saída é redefinir o computador, o que apaga todos os arquivos. Nunca envie a chave por mensagem ou neste chat.

Fonte: https://support.microsoft.com/pt-br/windows/security/encryption/find-your-bitlocker-recovery-key

## Esqueci a senha da conta local do Windows. Como redefinir?
Também perguntam: não lembro a senha do computador, perdi a senha do PC, perguntas de segurança, não consigo entrar no Windows

1. Na tela de entrada, tente uma senha. Quando aparecer o aviso de senha incorreta, clique em OK.
2. Escolha Redefinir senha.
3. Responda às perguntas de segurança cadastradas na criação da conta.
4. Crie a nova senha e entre com ela.

Em computador da empresa, fale com a equipe de TI.

Fonte: https://support.microsoft.com/pt-br/windows/security/identity-signin/change-or-reset-your-local-account-password-in-windows

## Esqueci a senha da conta Microsoft. O que fazer?
Também perguntam: recuperar conta Microsoft, senha do Outlook.com, senha do Hotmail, redefinir senha online

1. Na tela de entrada do Windows, clique em Esqueci minha senha.
2. Siga as instruções para confirmar sua identidade.
3. Crie a nova senha e entre com ela.

Se a opção não aparecer, abra Opções de entrada e escolha a entrada pela Web.

Fonte: https://support.microsoft.com/pt-br/accounts-billing/security/change-or-reset-your-microsoft-account-password-in-windows

## Esqueci o PIN do Windows. Como redefinir?
Também perguntam: PIN não funciona, trocar PIN, Windows Hello, código PIN errado

Com conta Microsoft: na tela de entrada, clique em Esqueci meu PIN e siga as instruções.

Com conta local: a opção Esqueci meu PIN não aparece. Escolha Opções de entrada, entre com a senha e redefina o PIN nas Configurações.

Fonte: https://support.microsoft.com/pt-br/windows/security/change-or-reset-your-pin-in-windows

## Como configurar uma VPN no Windows?
Também perguntam: acessar rede da empresa de casa, conectar VPN, trabalho remoto, adicionar conexão VPN

1. Peça à equipe de TI o endereço do servidor, o tipo de VPN e a forma de entrada.
2. Abra Configurações > Rede e Internet > VPN > Adicionar VPN.
3. Em Provedor VPN, escolha Windows (nativo).
4. Dê um nome à conexão e preencha os dados recebidos.
5. Salve e clique em Conectar.

Fonte: https://support.microsoft.com/pt-br/windows/conectar-se-a-uma-vpn-no-windows-3d29aeb1-f497-f6b7-7633-115722c1009c

## Meu e-mail ficou preso na Caixa de Saída do Outlook. Como enviar?
Também perguntam: Outlook não envia, mensagem não sai, email travado, anexo grande, trabalhar offline

1. Confirme que a internet está funcionando.
2. Clique em Enviar/Receber > Trabalhar Offline, para a mensagem parar de tentar sair.
3. Abra a Caixa de Saída, começando pela mensagem mais antiga.
4. Se ela tiver anexo com mais de 20 MB, remova o anexo e envie um arquivo menor ou um link.
5. Clique de novo em Trabalhar Offline para desmarcar a opção e envie.

Fonte: https://support.microsoft.com/pt-br/office/n%C3%A3o-consigo-enviar-ou-receber-mensagens-no-outlook-97748418-bbd5-4743-a05b-581f22a466dd

## O Outlook trava ou não abre. O que fazer?
Também perguntam: Outlook não responde, Outlook congelado, parado em Processando, suplemento com erro, modo de segurança do Outlook

1. Feche o Outlook.
2. Pressione Windows + R, digite outlook.exe /safe e pressione Enter. Isso abre o Outlook clássico sem suplementos.
3. Se ele abrir assim, o problema deve ser um suplemento. Desative os suplementos e reative um por vez para achar o culpado.

Fonte: https://support.microsoft.com/pt-br/outlook/getstarted/outlook-for-windows-not-responding-hangs-freezes-or-stops-working

## Recebi uma mensagem suspeita. Como saber se é golpe?
Também perguntam: phishing, e-mail falso, link estranho, boleto suspeito, SMS do banco, cliquei em um link

1. Desconfie mesmo quando a mensagem parece vir de um conhecido. A conta dele pode ter sido invadida.
2. Não clique no link na dúvida. Acesse o site digitando o endereço ou use o aplicativo oficial.
3. Nunca informe senhas nem códigos de verificação, nem por imagem de QR Code.
4. Se você já informou a senha, troque imediatamente e ative a verificação em duas etapas.
5. Em mensagem recebida no trabalho, avise a equipe de TI.

Fonte: https://cartilha.cert.br/fasciculos/golpes-evite-fraudes/fasciculo-golpes-evite-fraudes.pdf

## Como fazer backup dos meus arquivos do jeito certo?
Também perguntam: cópia de segurança, salvar arquivos na nuvem, perder dados, ransomware, HD externo

1. Tenha pelo menos duas cópias dos dados.
2. Guarde as cópias em lugares diferentes, como uma na nuvem e outra em um pen drive ou HD externo.
3. Programe o backup para acontecer sozinho, sempre que possível.
4. Ative a verificação em duas etapas no serviço de nuvem.

Ter mais de uma cópia protege você se uma delas falhar na hora de restaurar.

Fonte: https://cartilha.cert.br/fasciculos/backup/fasciculo-backup.pdf

## Como proteger minhas contas com senhas seguras?
Também perguntam: senha forte, gerenciador de senhas, verificação em duas etapas, 2FA, repetir senha, dois fatores

1. Use uma senha diferente em cada conta. Se uma vazar, as outras continuam protegidas.
2. Guarde as senhas em um gerenciador de senhas.
3. Ative a verificação em duas etapas, principalmente em e-mail, VPN e serviços de nuvem.
4. Não compartilhe senhas nem códigos de verificação com ninguém, nem com o suporte.

Fonte: https://cartilha.cert.br/fasciculos/trabalho-remoto/fasciculo-trabalho-remoto-alta.pdf

## Acho que minha senha vazou ou meu computador tem vírus. O que fazer?
Também perguntam: malware, conta invadida, hackearam minha conta, vazamento de senha, antivírus encontrou ameaça

1. Use outro aparelho, que seja confiável, para trocar a senha da conta afetada.
2. Troque também as senhas de outras contas em que você usava a mesma senha.
3. Ative a verificação em duas etapas.
4. No computador suspeito, faça uma verificação em Segurança do Windows > Proteção contra vírus e ameaças.
5. Em computador da empresa, avise a equipe de TI antes de continuar usando.

Fonte: https://cartilha.cert.br/fasciculos/codigos-maliciosos/fasciculo-codigos-maliciosos.pdf
