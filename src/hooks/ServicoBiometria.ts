export const LGPD_CONSENT_VERSION = '1.0';

export interface RespostaConsentimentoLGPD {
  accepted: boolean;
}

export interface RespostaCadastroBiometria {
  success: boolean;
  message: string;
}

const DEV_SIMULACAO = import.meta.env.DEV;
let _devConsentAccepted = false;

function getHeaders(): Record<string, string> {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
  };
}

export async function verificarConsentimentoLGPD(): Promise<RespostaConsentimentoLGPD> {
  if (DEV_SIMULACAO) {
    return { accepted: _devConsentAccepted };
  }

  const resposta = await fetch("/api/lgpd/consent/status", {
    method: "GET",
    headers: getHeaders(),
  });

  if (!resposta.ok) {
    throw new Error(`Erro ao verificar consentimento LGPD: ${resposta.status}`);
  }

  return resposta.json();
}

export async function cadastrarBiometria(
  fotosBase64: string[]
): Promise<RespostaCadastroBiometria> {
  if (!fotosBase64 || fotosBase64.length !== 3) {
    throw new Error("São necessárias exatamente 3 fotos para o cadastro.");
  }

  if (DEV_SIMULACAO) {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    return { success: true, message: "Biometria cadastrada com sucesso (simulação)." };
  }

  const resposta = await fetch("/api/biometric/register", {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({ images: fotosBase64 }),
  });

  if (!resposta.ok) {
    let mensagemErro = "Erro ao registrar biometria.";
    try {
      const dadosErro = await resposta.json();
      mensagemErro = dadosErro.message || mensagemErro;
    } catch {
      // usa mensagem padrão
    }
    throw new Error(mensagemErro);
  }

  return resposta.json();
}

export async function registrarConsentimentoLGPD(dados: {
  version: string;
  accepted: boolean;
}): Promise<void> {
  if (DEV_SIMULACAO) {
    _devConsentAccepted = true;
    await new Promise((resolve) => setTimeout(resolve, 300));
    return;
  }

  const resposta = await fetch("/api/lgpd/consent", {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(dados),
  });

  if (!resposta.ok) {
    let mensagemErro = `Erro ao registrar consentimento LGPD: ${resposta.status}`;
    try {
      const dadosErro = await resposta.json();
      mensagemErro = dadosErro.message || mensagemErro;
    } catch {
      // usa mensagem padrão
    }
    throw new Error(mensagemErro);
  }
}

export async function revogarConsentimentoLGPD(): Promise<void> {
  if (DEV_SIMULACAO) {
    _devConsentAccepted = false;
    await new Promise((resolve) => setTimeout(resolve, 300));
    return;
  }

  const resposta = await fetch("/api/lgpd/consent/revoke", {
    method: "DELETE",
    headers: getHeaders(),
  });

  if (!resposta.ok) {
    let mensagemErro = `Erro ao revogar consentimento LGPD: ${resposta.status}`;
    try {
      const dadosErro = await resposta.json();
      mensagemErro = dadosErro.message || mensagemErro;
    } catch {
      // usa mensagem padrão
    }
    throw new Error(mensagemErro);
  }
}