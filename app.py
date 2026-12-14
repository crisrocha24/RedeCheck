# =========================================================
# 1. IMPORTAÇÕES
# =========================================================

from flask import Flask, jsonify, send_from_directory, abort, request
import socket
import subprocess
import re
import platform
import time
import ipaddress

# =========================================================
# 2. INICIALIZAÇÃO DO FLASK
# =========================================================

app = Flask(__name__)


# =========================================================
# 3. IDENTIFICAÇÃO DO ENDEREÇO IPv4
# =========================================================

def obter_ipv4():
    try:
        conexao = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        conexao.connect(("192.0.2.1", 80))

        endereco = conexao.getsockname()[0]
        conexao.close()

        return endereco

    except OSError:
        return "Não identificado"


# =========================================================
# 4. IDENTIFICAÇÃO DAS CONFIGURAÇÕES DE REDE
# =========================================================

def obter_configuracao_rede():
    try:
        resultado = subprocess.run(
            ["ipconfig", "/all"],
            capture_output=True,
            text=True,
            encoding="cp850",
            errors="replace",
            check=True
        )

        texto = resultado.stdout

        gateway = re.search(
            r"Gateway Padr[aã]o[ .]*:\s*([\d.]+)",
            texto
        )

        mascara = re.search(
            r"M[aá]scara de Sub-rede[ .]*:\s*([\d.]+)",
            texto
        )

        dns = re.findall(
            r"Servidores DNS[ .]*:\s*([\d.]+)",
            texto
        )

        return {
            "ipv4": obter_ipv4(),
            "mascara": mascara.group(1) if mascara else "Não identificado",
            "gateway": gateway.group(1) if gateway else "Não identificado",
            "dns": list(dict.fromkeys(dns))
        }

    except (OSError, subprocess.SubprocessError) as erro:
        return {
            "erro": f"Não foi possível obter as configurações: {erro}"
        }


# =========================================================
# 5. TESTE DE CONECTIVIDADE DO GATEWAY
# Utiliza o comando ping do Windows.
# =========================================================

def testar_gateway():
    configuracao = obter_configuracao_rede()
    gateway = configuracao.get("gateway")

    if not gateway or gateway == "Não identificado":
        return {
            "status": "INDISPONÍVEL",
            "mensagem": "Gateway não identificado.",
            "latencia": None
        }

    comando = ["ping", "-n", "1", "-w", "2000", gateway]

    try:
        inicio = time.perf_counter()

        resultado = subprocess.run(
            comando,
            capture_output=True,
            text=True,
            encoding="cp850",
            errors="replace",
            timeout=4
        )

        fim = time.perf_counter()
        latencia = round((fim - inicio) * 1000, 2)

        if resultado.returncode == 0:
            return {
                "status": "ONLINE",
                "mensagem": "Gateway respondeu ao teste.",
                "latencia": latencia
            }

        return {
            "status": "SEM RESPOSTA",
            "mensagem": "Gateway não respondeu ao ping. Pode haver bloqueio de ICMP.",
            "latencia": None
        }

    except subprocess.TimeoutExpired:
        return {
            "status": "SEM RESPOSTA",
            "mensagem": "Tempo limite do teste excedido.",
            "latencia": None
        }

    except OSError as erro:
        return {
            "status": "ERRO",
            "mensagem": str(erro),
            "latencia": None
        }

# =========================================================
# TESTE DE CONEXÃO COM A INTERNET
# Verifica a comunicação com um endereço externo.
# =========================================================

def testar_internet():
    endereco = "1.1.1.1"

    comando = ["ping", "-n", "1", "-w", "3000", endereco]

    try:
        resultado = subprocess.run(
            comando,
            capture_output=True,
            text=True,
            encoding="cp850",
            errors="replace",
            timeout=5
        )

        if resultado.returncode == 0:
            return {
                "status": "ONLINE",
                "mensagem": "Conexão externa identificada."
            }

        return {
            "status": "SEM CONEXÃO",
            "mensagem": "O endereço externo não respondeu ao ping."
        }

    except subprocess.TimeoutExpired:
        return {
            "status": "SEM RESPOSTA",
            "mensagem": "Tempo limite do teste excedido."
        }

    except OSError as erro:
        return {
            "status": "ERRO",
            "mensagem": str(erro)
        }

# =========================================================
# TESTE DE RESOLUÇÃO DNS
# Verifica se um domínio pode ser convertido em endereço IP.
# =========================================================

def testar_dns():

    dominio = "google.com"

    try:
        inicio = time.perf_counter()

        endereco_ip = socket.gethostbyname(dominio)

        fim = time.perf_counter()
        latencia = round((fim - inicio) * 1000, 2)

        return {
            "status": "ONLINE",
            "mensagem": "Resolucao DNS realizada com sucesso.",
            "dominio": dominio,
            "ip": endereco_ip,
            "latencia": latencia
        }

    except socket.gaierror as erro:
        return {
            "status": "ERRO",
            "mensagem": f"Falha na resolucao DNS: {erro}",
            "dominio": dominio,
            "ip": None,
            "latencia": None
        }

    except OSError as erro:
        return {
            "status": "ERRO",
            "mensagem": str(erro),
            "dominio": dominio,
            "ip": None,
            "latencia": None
        }

# =========================================================
# IDENTIFICAÇÃO DO TIPO DE DISPOSITIVO
# Analisa informações da rede e serviços disponíveis.
# =========================================================

def identificar_tipo_dispositivo(endereco_ip):

    configuracao = obter_configuracao_rede()

    gateway = configuracao.get("gateway")
    ipv4_local = configuracao.get("ipv4")

    # Verifica se o IP pertence ao gateway.
    if endereco_ip == gateway:
        return "Roteador / Gateway"

    # Verifica se o IP pertence ao computador local.
    if endereco_ip == ipv4_local:
        return "Computador local"

    # Verifica possíveis serviços de impressão.
    portas_impressao = [9100, 631, 515]

    for porta in portas_impressao:

        try:

            conexao = socket.create_connection(
                (endereco_ip, porta),
                timeout=1
            )

            conexao.close()

            return "Possível impressora"

        except OSError:
            continue

    return "Outro dispositivo"

# =========================================================
# TESTE DE CONECTIVIDADE DE DISPOSITIVOS
# Verifica a resposta de um endereco IPv4 informado.
# =========================================================

def testar_dispositivo(endereco_ip):

    try:
        # Valida o endereço IPv4.
        endereco = ipaddress.ip_address(endereco_ip)

        if endereco.version != 4:
            raise ValueError("Informe um endereço IPv4.")

        # Monta o comando de acordo com o sistema operacional.
        if platform.system() == "Windows":
            comando = ["ping", "-n", "1", "-w", "2000", str(endereco)]
        else:
            comando = ["ping", "-c", "1", "-W", "2", str(endereco)]

        inicio = time.perf_counter()

        resultado = subprocess.run(
            comando,
            capture_output=True,
            text=True,
            timeout=4
        )

        fim = time.perf_counter()

        latencia = round((fim - inicio) * 1000, 2)

        # Verifica se o dispositivo respondeu.
        if resultado.returncode == 0:

            # Identifica o tipo de equipamento.
            tipo = identificar_tipo_dispositivo(str(endereco))

            return {
                "status": "ONLINE",
                "mensagem": "Dispositivo respondeu ao teste.",
                "ip": str(endereco),
                "latencia": latencia,
                "tipo": tipo
            }

        return {
            "status": "SEM RESPOSTA",
            "mensagem": "Dispositivo nao respondeu ao ping.",
            "ip": str(endereco),
            "latencia": None,
            "tipo": "Não identificado"
        }

    except ValueError as erro:
        return {
            "status": "ERRO",
            "mensagem": str(erro),
            "ip": endereco_ip,
            "latencia": None,
            "tipo": "Não identificado"
        }

    except subprocess.TimeoutExpired:
        return {
            "status": "SEM RESPOSTA",
            "mensagem": "Tempo limite do teste excedido.",
            "ip": endereco_ip,
            "latencia": None,
            "tipo": "Não identificado"
        }

    except OSError as erro:
        return {
            "status": "ERRO",
            "mensagem": str(erro),
            "ip": endereco_ip,
            "latencia": None,
            "tipo": "Não identificado"
        }

# =========================================================
# 6. ROTA PRINCIPAL
# =========================================================

@app.route("/")
def pagina_inicial():
    return send_from_directory(app.root_path, "index.html")

@app.route("/api/internet", methods=["GET"])
def consultar_internet():
    return jsonify({
        "internet": testar_internet()
    })


@app.route("/api/dns", methods=["GET"])
def consultar_dns():
    return jsonify({
        "dns": testar_dns()
    })

# =========================================================
# 7. ARQUIVOS DA INTERFACE
# =========================================================

@app.route("/<path:arquivo>")
def arquivos_interface(arquivo):

    arquivos_permitidos = {
        "estilo.css",
        "script.js"
    }

    if arquivo not in arquivos_permitidos:
        abort(404)

    return send_from_directory(app.root_path, arquivo)


# =========================================================
# 8. API DE CONFIGURAÇÃO DE REDE
# =========================================================

@app.route("/api/rede", methods=["GET"])
def consultar_rede():
    return jsonify(obter_configuracao_rede())


# =========================================================
# 9. API DE DIAGNÓSTICO
# Disponibiliza o resultado do teste do gateway.
# =========================================================

@app.route("/api/diagnostico", methods=["GET"])
def consultar_diagnostico():
    return jsonify({
        "gateway": testar_gateway()
    })


# =========================================================
# 10. API DE MONITORAMENTO DE DISPOSITIVOS
# Recebe um IPv4 e executa o teste de conectividade.
# =========================================================

@app.route("/api/dispositivos/diagnostico", methods=["POST"])
def consultar_dispositivo():

    dados = request.get_json(silent=True) or {}

    endereco_ip = dados.get("ip", "")

    if not isinstance(endereco_ip, str) or not endereco_ip.strip():
        return jsonify({
            "erro": "Informe um endereco IPv4."
        }), 400

    resultado = testar_dispositivo(endereco_ip.strip())

    return jsonify({
        "dispositivo": resultado
    })

# =========================================================
# 10. INICIALIZAÇÃO DO SERVIDOR
# =========================================================

if __name__ == "__main__":
    app.run(debug=True, use_reloader=False)
