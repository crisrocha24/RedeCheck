/* =========================================================
   1. ELEMENTOS DA INTERFACE
   Seleção dos elementos utilizados pelo JavaScript.
   ========================================================= */

const botoesMenu = document.querySelectorAll(".menu-lateral nav a");
const botaoExportar = document.getElementById("botao-exportar");
const conteudoTerminal = document.querySelector(".terminal-conteudo");
const campoGateway = document.getElementById("valor-gateway");
const campoDns = document.getElementById("valor-dns");
const campoInternet = document.getElementById("valor-internet");
const campoLatencia = document.getElementById("valor-latencia");
const campoIpv4 = document.getElementById("valor-ipv4");
const campoMascara = document.getElementById("valor-mascara");

/* =========================================================
   ELEMENTOS DO MONITORAMENTO DE DISPOSITIVOS
   ========================================================= */

const campoNomeDispositivo = document.getElementById("nome-dispositivo");
const campoIpDispositivo = document.getElementById("ip-dispositivo");
const botaoAdicionarDispositivo = document.getElementById("botao-adicionar-dispositivo");
const listaDispositivos = document.getElementById("lista-dispositivos");
const contadorDispositivos = document.getElementById("contador-dispositivos");

const campoStatusDNS = document.getElementById("status-dns");
const campoStatusConfiguracao = document.getElementById("status-configuracao");

const mensagemTerminal = document.getElementById("mensagem-terminal");


/* =========================================================
   7. HISTÓRICO DE DIAGNÓSTICOS
   Armazena e recupera os resultados no navegador.
   ========================================================= */

const listaHistorico = document.getElementById("lista-historico");
const contadorHistorico = document.getElementById("contador-historico");
const CHAVE_HISTORICO = "redecheck_historico";

/* =========================================================
   DADOS DOS DISPOSITIVOS MONITORADOS
   Armazena os equipamentos no navegador.
   ========================================================= */

const CHAVE_DISPOSITIVOS = "redecheck_dispositivos";

let dispositivosMonitorados = JSON.parse(
    localStorage.getItem(CHAVE_DISPOSITIVOS) || "[]"
);

// Recupera os registros salvos no navegador.
function obterHistorico() {
    try {
        return JSON.parse(localStorage.getItem(CHAVE_HISTORICO)) || [];
    } catch (erro) {
        console.error("Erro ao recuperar histórico:", erro);
        return [];
    }
}

// Atualiza a tabela com os registros armazenados.
function atualizarHistorico() {
    const historico = obterHistorico();

    listaHistorico.textContent = "";

    contadorHistorico.textContent =
        `${historico.length} ${historico.length === 1 ? "REGISTRO" : "REGISTROS"}`;

    if (historico.length === 0) {
        const linha = document.createElement("tr");
        const celula = document.createElement("td");

        celula.colSpan = 5;
        celula.className = "tabela-vazia";
        celula.textContent = "Nenhum diagnóstico registrado.";

        linha.appendChild(celula);
        listaHistorico.appendChild(linha);

        return;
    }

    historico.forEach((registro) => {
        const linha = document.createElement("tr");

        const data = new Date(registro.data).toLocaleString("pt-BR");

        const valores = [
            data,
            registro.gateway,
            registro.internet,
            registro.dns,
            registro.latencia !== null
                ? `${registro.latencia} ms`
                : "--"
        ];


        valores.forEach((valor, indice) => {
            const celula = document.createElement("td");

            celula.textContent = valor;

            // Destaca visualmente os resultados dos testes.
            if (indice >= 1 && indice <= 3) {
                celula.classList.add("status-historico");

                if (valor === "ONLINE") {
                    celula.classList.add("online");
                } else {
                    celula.classList.add("erro");
                }
            }

            linha.appendChild(celula);
        });

        listaHistorico.appendChild(linha);
    });
}

// Salva um novo diagnóstico e atualiza a tabela.
function registrarHistorico(registro) {
    const historico = obterHistorico();

    historico.unshift(registro);

    // Mantém somente os 50 registros mais recentes.
    const historicoLimitado = historico.slice(0, 50);

    localStorage.setItem(
        CHAVE_HISTORICO,
        JSON.stringify(historicoLimitado)
    );

    atualizarHistorico();
}


/* =========================================================
   2. NAVEGAÇÃO DO MENU
   Destaca a opção selecionada na barra lateral.
   ========================================================= */
   
botoesMenu.forEach((botao) => {
    botao.addEventListener("click", () => {

        // Remove a seleção das demais opções.
        botoesMenu.forEach((item) => {
            item.classList.remove("ativo");
        });

        // Destaca a opção clicada.
        botao.classList.add("ativo");

    });
});

/* =========================================================
   3. FUNÇÕES AUXILIARES
   Organizam os horários e as consultas à API.
   ========================================================= */

// Retorna o horário atual no formato HH:MM:SS.
function obterHorario() {
    return new Date().toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
    });
}

// Consulta uma API e valida a resposta recebida.
async function consultarAPI(endereco) {
    const resposta = await fetch(endereco);

    if (!resposta.ok) {
        throw new Error(`Falha na consulta: ${endereco}`);
    }

    const dados = await resposta.json();

    if (dados.erro) {
        throw new Error(dados.erro);
    }

    return dados;
}


/* =========================================================
   TESTE DE CONECTIVIDADE DE DISPOSITIVOS
   Consulta o backend para verificar um endereço IPv4.
   ========================================================= */

async function testarConectividadeDispositivo(ip) {

    const resposta = await fetch("/api/dispositivos/diagnostico", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ ip: ip })
    });

    const dados = await resposta.json();

    if (!resposta.ok) {
        throw new Error(dados.erro || "Falha ao consultar dispositivo.");
    }

    return dados.dispositivo;
}



/* =========================================================
   ATUALIZAÇÃO DA LISTA DE DISPOSITIVOS
   Exibe os dispositivos e permite remover cadastros.
   ========================================================= */

function atualizarListaDispositivos() {

    listaDispositivos.innerHTML = "";

    contadorDispositivos.textContent =
        `${dispositivosMonitorados.length} DISPOSITIVOS`;

    if (dispositivosMonitorados.length === 0) {

        listaDispositivos.innerHTML = `
            <tr>
                <td colspan="6" class="tabela-vazia">
                    Nenhum dispositivo cadastrado.
                </td>
            </tr>
        `;

        return;
    }

    dispositivosMonitorados.forEach((dispositivo) => {

        const linha = document.createElement("tr");

        const nome = document.createElement("td");
        nome.textContent = dispositivo.nome;

        const ip = document.createElement("td");
        ip.textContent = dispositivo.ip;

        const tipo = document.createElement("td");
        tipo.textContent = dispositivo.tipo;

        const status = document.createElement("td");
        status.textContent = dispositivo.status;
        status.classList.add("status-historico");

        // Exibe a latência do dispositivo.
        const latencia = document.createElement("td");

        latencia.textContent =
            dispositivo.latencia !== null &&
                dispositivo.latencia !== undefined
                ? `${dispositivo.latencia} ms`
                : "--";

        if (dispositivo.status === "ONLINE") {
            status.classList.add("online");
        } else {
            status.classList.add("erro");
        }

        // Cria a coluna de ações.
        const acao = document.createElement("td");

        const botaoRemover = document.createElement("button");
        botaoRemover.textContent = "Remover";
        botaoRemover.classList.add("botao-remover");

        botaoRemover.addEventListener("click", () => {
            removerDispositivo(dispositivo.ip);
        });

        acao.appendChild(botaoRemover);

        linha.append(nome, ip, tipo, status, latencia, acao);

        listaDispositivos.appendChild(linha);

    });
}


/* =========================================================
   REMOÇÃO DE DISPOSITIVOS
   Exclui o equipamento da lista e do armazenamento.
   ========================================================= */

function removerDispositivo(ip) {

    const confirmar = confirm(
        "Deseja realmente remover este dispositivo?"
    );

    if (!confirmar) {
        return;
    }

    // Remove o dispositivo pelo endereço IP.
    dispositivosMonitorados = dispositivosMonitorados.filter(
        (dispositivo) => dispositivo.ip !== ip
    );

    // Atualiza o armazenamento do navegador.
    localStorage.setItem(
        CHAVE_DISPOSITIVOS,
        JSON.stringify(dispositivosMonitorados)
    );

    // Atualiza a tabela.
    atualizarListaDispositivos();
}

/* =========================================================
   MONITORAMENTO AUTOMÁTICO DE DISPOSITIVOS
   Verifica periodicamente os dispositivos cadastrados.
   ========================================================= */

async function monitorarDispositivos() {

    // Não executa se não houver dispositivos cadastrados.
    if (dispositivosMonitorados.length === 0) {
        return;
    }

    // Testa cada dispositivo cadastrado.
    for (const dispositivo of dispositivosMonitorados) {

        try {

            const resultado = await testarConectividadeDispositivo(
                dispositivo.ip
            );

            // Atualiza o status e a latência.
            dispositivo.status = resultado.status;
            dispositivo.latencia = resultado.latencia;

        } catch (erro) {

            // Registra falha caso não consiga consultar o dispositivo.
            dispositivo.status = "ERRO";
            dispositivo.latencia = null;

        }
    }

    // Salva os resultados atualizados.
    localStorage.setItem(
        CHAVE_DISPOSITIVOS,
        JSON.stringify(dispositivosMonitorados)
    );

    // Atualiza a tabela na tela.
    atualizarListaDispositivos();
}


/* =========================================================
   VALIDAÇÃO DE ENDEREÇO IPv4
   ========================================================= */

function validarIPv4(ip) {

    const formatoIPv4 =
        /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)$/;

    return formatoIPv4.test(ip);
}


// AQUI CONTINUA SUA FUNÇÃO ORIGINAL:
async function adicionarDispositivo() {

    // Todo o código que você já tem continua aqui.

}


/* =========================================================
   CADASTRO DE DISPOSITIVOS
   Recebe os dados e executa o teste de conectividade.
   ========================================================= */

async function adicionarDispositivo() {

    const nome = campoNomeDispositivo.value.trim();
    const ip = campoIpDispositivo.value.trim();

    // Verifica se os campos foram preenchidos.
    if (!nome || !ip) {
        alert("Preencha o nome e o endereço IP do dispositivo.");
        return;
    }

    // Verifica se o endereço IPv4 possui um formato válido.
    if (!validarIPv4(ip)) {
        alert("Endereço IPv4 inválido. Exemplo: 192.168.1.1");
        return;
    }

    // Impede o cadastro de IPs já existentes.
    const dispositivoExistente = dispositivosMonitorados.some(
        (dispositivo) => dispositivo.ip === ip
    );

    if (dispositivoExistente) {
        alert("Este endereço IP já está cadastrado.");
        return;
    }

    botaoAdicionarDispositivo.disabled = true;

    botaoAdicionarDispositivo.innerHTML = `
        <i class="fa-solid fa-spinner fa-spin"></i>
        Testando...
    `;

    try {

        // Consulta o backend para testar o dispositivo.
        const resultado = await testarConectividadeDispositivo(ip);

        // Adiciona o equipamento à lista.
        dispositivosMonitorados.push({
            nome: nome,
            ip: resultado.ip,
            tipo: resultado.tipo || "Não identificado",
            status: resultado.status,
            latencia: resultado.latencia
        });

        // Salva os dispositivos no armazenamento do navegador.
        localStorage.setItem(
            CHAVE_DISPOSITIVOS,
            JSON.stringify(dispositivosMonitorados)
        );

        // Atualiza a tabela.
        atualizarListaDispositivos();

        // Limpa os campos após o cadastro.
        campoNomeDispositivo.value = "";
        campoIpDispositivo.value = "";

    } catch (erro) {

        console.error("Erro ao cadastrar dispositivo:", erro);

        alert("Não foi possível testar o dispositivo: " + erro.message);

    } finally {

        botaoAdicionarDispositivo.disabled = false;

        botaoAdicionarDispositivo.innerHTML = `
            <i class="fa-solid fa-plus"></i>
            Adicionar dispositivo
        `;
    }
}

/* =========================================================
   EVENTO DO BOTÃO DE CADASTRO
   Executa o cadastro ao clicar no botão.
   ========================================================= */

botaoAdicionarDispositivo.addEventListener("click", adicionarDispositivo);

/* =========================================================
   4. DIAGNÓSTICO COMPLETO
   Executa as verificações em sequência e monta o relatório.
   ========================================================= */

async function executarDiagnosticoCompleto() {

    const relatorio = [];

    // Resultados que serão armazenados no histórico.
    let statusGateway = "ERRO";
    let statusInternet = "ERRO";
    let statusDNS = "ERRO";
    let latenciaGateway = null;

    // Adiciona uma linha ao relatório com horário.
    function registrar(mensagem) {
        relatorio.push(`[${obterHorario()}] ${mensagem}`);
    }

    // Inicializa o terminal.
    mensagemTerminal.textContent = "Executando diagnóstico de rede...";

    relatorio.push("========================================");
    relatorio.push("REDECHECK - RELATÓRIO DE REDE");
    relatorio.push("========================================");
    relatorio.push("");

    console.log("RedeCheck iniciado com sucesso.");


    /* -----------------------------------------------------
       4.1 CONFIGURAÇÃO DE REDE
       ----------------------------------------------------- */

    try {
        const dados = await consultarAPI("/api/rede");

        campoGateway.textContent = dados.gateway || "Não identificado";

        campoDns.textContent = dados.dns?.length
            ? dados.dns.join(", ")
            : "Não identificado";

        campoIpv4.textContent = dados.ipv4 || "Não identificado";
        campoMascara.textContent = dados.mascara || "Não identificado";

        campoStatusConfiguracao.textContent = "DADOS CARREGADOS";

        registrar("CONFIGURAÇÃO: Dados de rede carregados.");

    } catch (erro) {
        console.error("Erro na configuração de rede:", erro);

        campoStatusConfiguracao.textContent = "ERRO NA CONSULTA";

        campoGateway.textContent = "Indisponível";
        campoDns.textContent = "Indisponível";
        campoIpv4.textContent = "Indisponível";
        campoMascara.textContent = "Indisponível";

        registrar("CONFIGURAÇÃO: Não foi possível carregar os dados de rede.");
    }


    /* -----------------------------------------------------
       4.2 DIAGNÓSTICO DO GATEWAY
       ----------------------------------------------------- */

    try {
        const dados = await consultarAPI("/api/diagnostico");
        const gateway = dados.gateway;

        statusGateway = gateway.status;
        latenciaGateway = gateway.latencia;

        campoGateway.textContent = gateway.status;

        campoLatencia.textContent = gateway.latencia !== null
            ? `${gateway.latencia} ms`
            : "-- ms";

        registrar(`GATEWAY: ${gateway.status} - ${gateway.mensagem}`);

        registrar(
            `Latência: ${gateway.latencia !== null
                ? gateway.latencia + " ms"
                : "Não disponível"
            }`
        );

    } catch (erro) {
        console.error("Erro no diagnóstico do gateway:", erro);

        campoGateway.textContent = "ERRO";
        campoLatencia.textContent = "-- ms";

        registrar("GATEWAY: Não foi possível executar o diagnóstico.");
    }


    /* -----------------------------------------------------
       4.3 TESTE DE CONEXÃO COM A INTERNET
       ----------------------------------------------------- */

    try {
        const dados = await consultarAPI("/api/internet");
        const internet = dados.internet;

        statusInternet = internet.status;

        campoInternet.textContent = internet.status;

        registrar(`INTERNET: ${internet.status} - ${internet.mensagem}`);

    } catch (erro) {
        console.error("Erro no teste de internet:", erro);

        campoInternet.textContent = "ERRO";

        registrar("INTERNET: Não foi possível consultar a conexão.");
    }


    /* -----------------------------------------------------
       4.4 DIAGNÓSTICO DNS
       ----------------------------------------------------- */

    try {
        const dados = await consultarAPI("/api/dns");
        const dns = dados.dns;

        statusDNS = dns.status;

        campoStatusDNS.textContent = dns.status;

        registrar(`DNS: ${dns.status} - ${dns.mensagem}`);

        registrar(`Domínio: ${dns.dominio || "Não identificado"}`);

        registrar(`IP resolvido: ${dns.ip || "Não identificado"}`);

        registrar(
            `Tempo de resolução: ${dns.latencia !== null
                ? dns.latencia + " ms"
                : "Não disponível"
            }`
        );

    } catch (erro) {
        console.error("Erro no diagnóstico DNS:", erro);

        campoStatusDNS.textContent = "ERRO";

        registrar("DNS: Não foi possível executar a resolução de nomes.");
    }

    // Registra os resultados no histórico.
    registrarHistorico({
        data: new Date().toISOString(),
        gateway: statusGateway,
        internet: statusInternet,
        dns: statusDNS,
        latencia: latenciaGateway
    });

    /* -----------------------------------------------------
       4.5 FINALIZAÇÃO DO RELATÓRIO
       ----------------------------------------------------- */

    relatorio.push("");
    relatorio.push("----------------------------------------");
    registrar("DIAGNÓSTICO CONCLUÍDO.");
    relatorio.push("----------------------------------------");

    // Exibe todo o relatório de uma só vez.
    mensagemTerminal.textContent = relatorio.join("\n");

    console.log("Diagnóstico completo:", relatorio);
}


/* =========================================================
   5. INICIALIZAÇÃO
   Executa o diagnóstico automaticamente ao abrir o painel.
   ========================================================= */

executarDiagnosticoCompleto();

/* =========================================================
   6. BOTÃO DE DIAGNÓSTICO MANUAL
   Permite repetir os testes sem atualizar a página.
   ========================================================= */

const botaoDiagnostico = document.getElementById("botao-diagnostico");

botaoDiagnostico.addEventListener("click", async () => {

    // Evita executar vários diagnósticos simultaneamente.
    if (botaoDiagnostico.disabled) {
        return;
    }

    botaoDiagnostico.disabled = true;

    botaoDiagnostico.innerHTML = `
        <i class="fa-solid fa-spinner fa-spin"></i>
        Executando...
    `;

    try {
        await executarDiagnosticoCompleto();

    } finally {
        botaoDiagnostico.disabled = false;

        botaoDiagnostico.innerHTML = `
            <i class="fa-solid fa-rotate"></i>
            Executar diagnóstico
        `;
    }
});

// Recupera os registros anteriores ao abrir o painel.
atualizarHistorico();

// Recupera os dispositivos salvos ao abrir o painel.
atualizarListaDispositivos();

// Inicia o monitoramento automático.
monitorarDispositivos();

// Repete o monitoramento a cada 30 segundos.
setInterval(monitorarDispositivos, 30000);

/* =========================================================
   8. LIMPEZA DO HISTÓRICO
   Remove os registros após confirmação.
   ========================================================= */

const botaoLimparHistorico = document.getElementById(
    "botao-limpar-historico"
);

botaoLimparHistorico.addEventListener("click", () => {

    const historico = obterHistorico();

    if (historico.length === 0) {
        alert("Não existem registros para excluir.");
        return;
    }

    const confirmar = confirm(
        "Deseja realmente apagar todo o histórico de diagnósticos?"
    );

    if (!confirmar) {
        return;
    }

    localStorage.removeItem(CHAVE_HISTORICO);

    atualizarHistorico();

    alert("Histórico apagado com sucesso!");
});

/* =========================================================
   EXPORTAÇÃO DO RELATÓRIO
   Gera um arquivo TXT com o conteúdo do diagnóstico.
   ========================================================= */

function exportarRelatorio() {

    // Captura o conteúdo apresentado no terminal.
    const relatorio = conteudoTerminal.innerText.trim();

    // Verifica se existe algum resultado para exportar.
    if (!relatorio) {
        alert("Não existe relatório disponível para exportação.");
        return;
    }

    // Cria o arquivo de texto.
    const arquivo = new Blob(
        [relatorio],
        { type: "text/plain;charset=utf-8" }
    );

    // Cria um endereço temporário para o arquivo.
    const enderecoArquivo = URL.createObjectURL(arquivo);

    // Cria um link para realizar o download.
    const linkDownload = document.createElement("a");

    linkDownload.href = enderecoArquivo;
    linkDownload.download = "relatorio-redecheck.txt";

    // Executa o download.
    linkDownload.click();

    // Libera o endereço temporário.
    URL.revokeObjectURL(enderecoArquivo);
}

// Evento do botão de exportação.
botaoExportar.addEventListener("click", exportarRelatorio);