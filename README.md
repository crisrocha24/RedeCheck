
# RedeCheck — Inteligência no Diagnóstico de Redes

Aplicação desenvolvida para diagnóstico de conectividade, identificação de dispositivos e monitoramento de redes locais.

O RedeCheck nasceu como um projeto prático de estudos em Ciência da Computação, com o objetivo de aplicar conhecimentos de programação, suporte técnico e infraestrutura de TI em uma ferramenta funcional.

## 🖥️ Interface do projeto

A imagem abaixo apresenta o painel principal do RedeCheck, com indicadores de conectividade, informações da rede e terminal de diagnóstico.

![Painel principal do RedeCheck](Redecheck.png)

## Sobre o projeto

O RedeCheck reúne verificações de rede em uma interface de monitoramento, permitindo consultar informações de conectividade, acompanhar dispositivos e visualizar resultados de diagnósticos.

A proposta é facilitar a análise inicial de problemas de rede e demonstrar, na prática, conceitos relacionados a TCP/IP, DNS, gateway, latência e comunicação entre dispositivos.

## Funcionalidades

- **Diagnóstico de rede:** consulta do endereço IPv4, máscara de sub-rede e gateway.
- **Monitoramento de gateway:** teste de conectividade com o roteador principal.
- **Verificação de internet:** teste de comunicação com um endereço externo.
- **Diagnóstico DNS:** verifica a resolução de nomes de domínio.
- **Monitoramento de dispositivos:** cadastro e acompanhamento de equipamentos por endereço IPv4.
- **Identificação de dispositivos:** reconhecimento do gateway, computador local e possíveis impressoras com base em evidências de rede.
- **Latência:** medição do tempo de resposta dos dispositivos.
- **Monitoramento automático:** atualização periódica das informações dos equipamentos cadastrados.
- **Histórico de diagnósticos:** armazenamento local dos resultados no navegador.

## Tecnologias utilizadas

| Tecnologia | Aplicação |
|---|---|
| Python | Lógica de diagnóstico e processamento |
| Flask | Criação da API e comunicação com o frontend |
| HTML5 | Estrutura da interface |
| CSS3 | Estilização e layout |
| JavaScript | Interatividade e atualização dos dados |
| LocalStorage | Persistência local do histórico e dispositivos |
| Git | Controle de versão |

## Como executar o projeto

### 1. Pré-requisitos

- Python instalado.
- Git instalado.
- Navegador atualizado.

### 2. Clonar o repositório

```bash
git clone URL_DO_REPOSITORIO
```

### 3. Acessar a pasta

```bash
cd RedeCheck
```

### 4. Instalar as dependências

Instale todas as dependências listadas no arquivo `requirements.txt`:

```bash
pip install -r requirements.txt
```

### 5. Executar a aplicação

```bash
python app.py
```

### 6. Acessar no navegador

Com a aplicação em execução, abra:

```text
http://127.0.0.1:5000/
```

## Estrutura do projeto

```text
RedeCheck/
│
├── app.py           # Backend e rotas da API
├── index.html       # Interface principal
├── estilo.css       # Estilos da aplicação
├── script.js        # Interatividade e integração com a API
├── requirements.txt # Dependências do projeto
├── README.md        # Documentação do projeto
└── .gitignore       # Arquivos ignorados pelo Git
```

## Aprendizados e conhecimentos aplicados

Durante o desenvolvimento, foram trabalhados conceitos e práticas de:

- Endereçamento IPv4 e configuração de rede.
- Comunicação entre cliente e servidor.
- Criação e consumo de APIs REST.
- Testes de conectividade utilizando comandos de rede.
- Resolução de nomes por DNS.
- Utilização de sockets em Python.
- Manipulação de dados com JavaScript.
- Armazenamento local de informações.
- Tratamento de erros e validação de entradas.
- Controle de versão com Git.

## Melhorias futuras

O projeto continua em desenvolvimento. Entre as melhorias planejadas estão:

- Aprimorar a identificação automática dos equipamentos.
- Expandir os recursos de diagnóstico.
- Melhorar os relatórios de monitoramento.
- Implementar novas funcionalidades de análise de rede.

## Observação

Os testes de conectividade dependem das configurações da rede e das permissões do sistema. Alguns dispositivos podem bloquear respostas a ping ou conexões em determinadas portas, o que pode limitar a identificação automática.

Utilize o monitoramento somente em dispositivos e redes próprios ou para os quais exista autorização.

---

**Desenvolvido por Cristina Rocha**

Estudante de Ciência da Computação | Desenvolvimento Full Stack | Interesse em Suporte Técnico e Infraestrutura de TI.

[GitHub](https://github.com/crisrocha24)
